import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  execFileSync,
  spawn,
  type ChildProcess,
  type ChildProcessWithoutNullStreams,
} from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { expect, test, type Page } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3100';
const MCP_SERVER_PATH = path.resolve(process.cwd(), 'mcp', 'byline-mcp-server.mjs');

function attachStrictErrorCollectors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedResponses: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(String(err));
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      failedResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  return {
    assertClean: () => {
      expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([]);
      expect(pageErrors, `Page errors: ${pageErrors.join('; ')}`).toEqual([]);
      expect(
        failedResponses,
        `HTTP >=400 responses: ${failedResponses.join('; ')}`
      ).toEqual([]);
    },
  };
}

class StdioMcpClient {
  private proc: ChildProcessWithoutNullStreams;
  private mode: 'ndjson' | 'content-length';
  private buf: Buffer = Buffer.alloc(0);
  private nextId = 1;
  private pending = new Map<
    number,
    { resolve: (v: Record<string, unknown>) => void; reject: (e: Error) => void }
  >();
  public stderrLog = '';

  constructor(
    mode: 'ndjson' | 'content-length',
    env: Record<string, string> = {},
    scriptPath: string = MCP_SERVER_PATH
  ) {
    this.mode = mode;
    this.proc = spawn(process.execPath, [scriptPath], {
      env: { ...process.env, BYLINE_URL: BASE_URL, ...env },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    this.proc.stderr.on('data', (chunk) => {
      this.stderrLog += chunk.toString('utf8');
    });

    this.proc.stdout.on('data', (chunk) => {
      this.buf = Buffer.concat([
        this.buf,
        Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk),
      ]);
      this.drain();
    });

    this.proc.on('exit', (code) => {
      for (const [, p] of this.pending) {
        p.reject(new Error(`MCP server exited early (code=${code}): ${this.stderrLog}`));
      }
      this.pending.clear();
    });
  }

  private drain() {
    while (this.buf.length > 0) {
      if (this.mode === 'content-length') {
        const sep = this.buf.indexOf('\r\n\r\n');
        if (sep === -1) break;
        const header = this.buf.subarray(0, sep).toString('ascii');
        const m = header.match(/content-length:\s*(\d+)/i);
        if (!m) break;
        const len = Number.parseInt(m[1], 10);
        const total = sep + 4 + len;
        if (this.buf.length < total) break;
        const body = this.buf.subarray(sep + 4, total).toString('utf8');
        this.buf = this.buf.subarray(total);
        this.dispatch(JSON.parse(body) as Record<string, unknown>);
      } else {
        const nl = this.buf.indexOf(0x0a);
        if (nl === -1) break;
        const line = this.buf.subarray(0, nl).toString('utf8').trim();
        this.buf = this.buf.subarray(nl + 1);
        if (!line) continue;
        this.dispatch(JSON.parse(line) as Record<string, unknown>);
      }
    }
  }

  private dispatch(msg: Record<string, unknown>) {
    const id = msg.id;
    if (typeof id === 'number' && this.pending.has(id)) {
      const waiter = this.pending.get(id)!;
      this.pending.delete(id);
      waiter.resolve(msg);
    }
  }

  request(method: string, params: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
    const id = this.nextId++;
    const payload = JSON.stringify({ jsonrpc: '2.0', id, method, params });
    const frame =
      this.mode === 'content-length'
        ? `Content-Length: ${Buffer.byteLength(payload, 'utf8')}\r\n\r\n${payload}`
        : `${payload}\n`;

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`MCP request ${method} timed out. stderr=${this.stderrLog}`));
      }, 15_000);
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      this.proc.stdin.write(frame);
    });
  }

  close() {
    this.proc.stdin.end();
    this.proc.kill('SIGTERM');
  }
}

test.describe('M3.6 — MCP & Agent OpenAPI Mode', () => {
  test('1. Agent OpenAPI routes: spec, base64/SVG media upload, security guards, and DSL validation', async ({
    request,
  }) => {
    // 1.1 GET /api/agent/spec (JSON & Markdown)
    const specJsonRes = await request.get(`${BASE_URL}/api/agent/spec`);
    expect(specJsonRes.status()).toBe(200);
    const specJson = (await specJsonRes.json()) as {
      name: string;
      blocks: string[];
      themes: Array<{ id: string; canvasHex: string; accentHex: string }>;
      endpoints: Record<string, unknown>;
    };
    expect(specJson.name).toBe('Byline Agent API');
    expect(specJson.blocks.length).toBeGreaterThanOrEqual(10);
    const editorialTheme = specJson.themes.find((t) => t.id === 'editorial');
    expect(editorialTheme?.canvasHex).toBe('#FBF9F5');

    const specMdRes = await request.get(`${BASE_URL}/api/agent/spec?format=md`);
    expect(specMdRes.status()).toBe(200);
    const specMd = await specMdRes.text();
    expect(specMd).toContain('gemini-nano-banana-3');
    expect(specMd).toContain(':::spotlight');
    expect(specMd).toContain(':::timeline');
    expect(specMd).toContain(':::switch-deck');

    // 1.2 POST /api/agent/media rejects server filePath (SSRF/local file disclosure defense)
    const pathRejectRes = await request.post(`${BASE_URL}/api/agent/media`, {
      data: { filePath: '/etc/passwd' },
    });
    expect(pathRejectRes.status()).toBe(400);
    const pathRejectJson = (await pathRejectRes.json()) as { code: string };
    expect(pathRejectJson.code).toBe('FORBIDDEN_SERVER_PATH');

    // 1.3 POST /api/agent/media rejects unsafe SVG with <script>
    const unsafeSvgRes = await request.post(`${BASE_URL}/api/agent/media`, {
      data: {
        svg: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
      },
    });
    expect(unsafeSvgRes.status()).toBe(400);
    const unsafeSvgJson = (await unsafeSvgRes.json()) as { code: string };
    expect(unsafeSvgJson.code).toBe('UNSAFE_SVG');

    const externalSvgRes = await request.post(`${BASE_URL}/api/agent/media`, {
      data: {
        svg: '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://evil.example/x.png"/></svg>',
      },
    });
    expect(externalSvgRes.status()).toBe(400);
    expect(((await externalSvgRes.json()) as { code: string }).code).toBe('UNSAFE_SVG');

    // 1.3b Reject SVG > 512KB byte limit (413) & oversized SVG pixel bomb (400, zero OOM)
    const oversizedSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><!-- ${'x'.repeat(530 * 1024)} --></svg>`;
    const tooLargeSvgRes = await request.post(`${BASE_URL}/api/agent/media`, {
      data: { svg: oversizedSvg },
    });
    expect(tooLargeSvgRes.status()).toBe(413);
    expect(((await tooLargeSvgRes.json()) as { code: string }).code).toBe('SVG_TOO_LARGE');

    const pixelBombSvgRes = await request.post(`${BASE_URL}/api/agent/media`, {
      data: {
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="50000" height="50000"><rect width="50000" height="50000" fill="#171614"/></svg>',
      },
    });
    expect(pixelBombSvgRes.status()).toBe(400);
    expect(((await pixelBombSvgRes.json()) as { code: string }).code).toBe(
      'SVG_DIMENSIONS_TOO_LARGE'
    );

    // 1.4 POST /api/agent/media accepts clean static SVG -> rasterizes to WebP
    const cleanSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <rect width="800" height="450" fill="#FBF9F5"/>
      <rect x="64" y="64" width="672" height="322" fill="none" stroke="#171614" stroke-width="2"/>
      <circle cx="400" cy="225" r="72" fill="#B83A2D"/>
    </svg>`;
    const svgUploadRes = await request.post(`${BASE_URL}/api/agent/media`, {
      data: { svg: cleanSvg },
    });
    expect(svgUploadRes.status()).toBe(200);
    const svgUploadJson = (await svgUploadRes.json()) as {
      url: string;
      absoluteUrl: string;
      width: number;
      height: number;
      mimeType: string;
    };
    expect(svgUploadJson.url).toMatch(/^\/api\/media\/.+\.webp$/);
    expect(svgUploadJson.width).toBeGreaterThan(0);

    // 1.5 POST /api/agent/validate flags missing assets and validates clean DSL
    const validateBadRes = await request.post(`${BASE_URL}/api/agent/validate`, {
      data: {
        contentDsl: `---\ntitle: Validate Test\ntheme: editorial\n---\n\n:::hero\ntitle: Hello\nmedia: /demo/does-not-exist-plate.webp\n:::`,
      },
    });
    expect(validateBadRes.status()).toBe(200);
    const validateBad = (await validateBadRes.json()) as {
      valid: boolean;
      warnings: string[];
    };
    expect(validateBad.valid).toBe(true);
    expect(validateBad.warnings.some((w) => w.includes('does-not-exist-plate'))).toBe(true);

    const validateGoodRes = await request.post(`${BASE_URL}/api/agent/validate`, {
      data: {
        contentDsl: `---\ntitle: Clean Story\ntheme: editorial\n---\n\n:::hero\ntitle: Hello\nmedia: ${svgUploadJson.url}\n:::`,
      },
    });
    expect(validateGoodRes.status()).toBe(200);
    const validateGood = (await validateGoodRes.json()) as {
      valid: boolean;
      blockCount: number;
      warnings: string[];
    };
    expect(validateGood.valid).toBe(true);
    expect(validateGood.blockCount).toBe(1);
    expect(validateGood.warnings).toEqual([]);
  });

  test('2. Real stdio MCP server (NDJSON + Content-Length), Studio ?draft handoff, publish & offline HTML export', async ({
    page,
    browser,
  }) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'byline-mcp-e2e-'));
    const localPngPath = path.join(tmpDir, 'bespoke-plate.png');
    const exportedHtmlPath = path.join(tmpDir, 'mcp-exported.html');

    // Create a genuine local PNG on disk (simulating a local Nano Banana 3 output)
    await sharp({
      create: {
        width: 960,
        height: 540,
        channels: 4,
        background: { r: 251, g: 249, b: 245, alpha: 1 },
      },
    })
      .composite([
        {
          input: Buffer.from(
            `<svg width="960" height="540" xmlns="http://www.w3.org/2000/svg">
              <rect x="60" y="60" width="840" height="420" fill="none" stroke="#171614" stroke-width="3"/>
              <circle cx="480" cy="270" r="96" fill="#B83A2D"/>
            </svg>`
          ),
          top: 0,
          left: 0,
        },
      ])
      .png()
      .toFile(localPngPath);

    // 2.1 Verify Content-Length framing handshake as well
    const lspClient = new StdioMcpClient('content-length');
    try {
      const lspInit = await lspClient.request('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'playwright-lsp-probe', version: '1.0.0' },
      });
      const initResult = lspInit.result as { serverInfo: { name: string } };
      expect(initResult.serverInfo.name).toBe('byline');
    } finally {
      lspClient.close();
    }

    // 2.2 Full NDJSON MCP tool chain
    const mcp = new StdioMcpClient('ndjson');
    let studioUrl = '';
    let uploadedMediaUrl = '';
    let publishedSlug = '';

    try {
      const initRes = await mcp.request('initialize', {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'playwright-e2e', version: '1.0.0' },
      });
      expect((initRes.result as { serverInfo: { name: string } }).serverInfo.name).toBe(
        'byline'
      );

      const toolsRes = await mcp.request('tools/list');
      const tools = (toolsRes.result as { tools: Array<{ name: string }> }).tools;
      const toolNames = tools.map((t) => t.name);
      expect(toolNames).toEqual(
        expect.arrayContaining([
          'byline_get_guide',
          'byline_upload_image',
          'byline_validate_dsl',
          'byline_create_studio_draft',
          'byline_publish_story',
          'byline_export_html',
        ])
      );

      const resourceRes = await mcp.request('resources/read', {
        uri: 'byline://spec/dsl-and-themes',
      });
      const contents = (
        resourceRes.result as { contents: Array<{ text: string; mimeType: string }> }
      ).contents;
      expect(contents[0].mimeType).toBe('text/markdown');
      expect(contents[0].text).toContain('gemini-nano-banana-3');

      // Upload local PNG via MCP byline_upload_image({ filePath })
      const uploadRes = await mcp.request('tools/call', {
        name: 'byline_upload_image',
        arguments: { filePath: localPngPath },
      });
      const uploadPayload = JSON.parse(
        ((uploadRes.result as { content: Array<{ text: string }> }).content[0]).text
      ) as { url: string; width: number; height: number };
      expect(uploadPayload.url).toMatch(/^\/api\/media\/.+\.webp$/);
      expect(uploadPayload.width).toBe(960);
      uploadedMediaUrl = uploadPayload.url;

      const dsl = `---
title: MCP 协同创作实测：本机 AI 直连 Byline
subtitle: 零手动复制粘贴，本地定制插图与 10 大积木直通编辑器
theme: editorial
author: Local AI via Byline MCP
---

:::hero
eyebrow: MCP STUDIO HANDOFF
title: MCP 协同创作实测：本机 AI 直连 Byline
subtitle: 从本地生图到上传媒体再到可视化节拍编辑器，全程协议化完成。
meta: 2026.12 · MCP E2E
media: ${uploadedMediaUrl}
:::

:::metric-strip
- value: 6 | label: MCP 工具 | delta: 覆盖规范、生图上传与发布
- value: 100% | label: 离线可用 | delta: 单文件 HTML 完整内联媒体
:::

:::spotlight
eyebrow: VISUAL ANNOTATIONS
title: 本机上传的高清定制配图
media: ${uploadedMediaUrl}
===
x: 50
y: 50
title: 中心朱砂焦点
由本机 MCP 读取磁盘图片并经 sharp 自动优化为 WebP。
===
x: 15
y: 20
title: 社论安全留白
严格遵循 1px 细线与暖米白纸面底色。
:::

:::switch-deck
eyebrow: WORKFLOW COMPARE
title: 为什么选择 MCP 协同模式
===
label: 方案 A · 本机 AI + MCP
title: 任意生图模型与编辑引擎解耦
metric: 0 Key 托管
metricLabel: 本地工具直接协同
利用你电脑上已有的 Nano Banana 3 与本地 Agent 直接产出图文成稿。
===
label: 远程 VPS 同构
title: 同一套 MCP 连接本地与公网服务器
metric: Bearer 鉴权
metricLabel: 防路径穿越
本地读取图片后通过标准 HTTP 上传，服务端绝不触碰任意文件路径。
:::
`;

      // Validate DSL via MCP
      const valRes = await mcp.request('tools/call', {
        name: 'byline_validate_dsl',
        arguments: { contentDsl: dsl },
      });
      const valPayload = JSON.parse(
        ((valRes.result as { content: Array<{ text: string }> }).content[0]).text
      ) as { valid: boolean; blockCount: number; warnings: string[] };
      expect(valPayload.valid).toBe(true);
      expect(valPayload.blockCount).toBe(4);
      expect(valPayload.warnings).toEqual([]);

      // Stage live Studio draft via MCP
      const draftRes = await mcp.request('tools/call', {
        name: 'byline_create_studio_draft',
        arguments: { contentDsl: dsl, theme: 'editorial', locale: 'zh' },
      });
      const draftPayload = JSON.parse(
        ((draftRes.result as { content: Array<{ text: string }> }).content[0]).text
      ) as { draftId: string; studioUrl: string; blockCount: number };
      expect(draftPayload.draftId).toMatch(/^draft-/);
      expect(draftPayload.studioUrl).toContain(`/editor?draft=${draftPayload.draftId}`);
      studioUrl = draftPayload.studioUrl;

      // Publish story via MCP
      const pubRes = await mcp.request('tools/call', {
        name: 'byline_publish_story',
        arguments: { contentDsl: dsl, locale: 'zh' },
      });
      const pubPayload = JSON.parse(
        ((pubRes.result as { content: Array<{ text: string }> }).content[0]).text
      ) as { slug: string; url: string; ogUrl: string; editToken: string };
      expect(pubPayload.slug.length).toBeGreaterThan(3);
      expect(pubPayload.editToken.length).toBeGreaterThan(10);
      publishedSlug = pubPayload.slug;

      // Export offline HTML via MCP
      const expRes = await mcp.request('tools/call', {
        name: 'byline_export_html',
        arguments: { slug: publishedSlug, outputPath: exportedHtmlPath },
      });
      const expPayload = JSON.parse(
        ((expRes.result as { content: Array<{ text: string }> }).content[0]).text
      ) as { savedPath: string; bytes: number; offlineReady: boolean };
      expect(expPayload.offlineReady).toBe(true);
      expect(expPayload.bytes).toBeGreaterThan(5000);
      expect(fs.existsSync(exportedHtmlPath)).toBe(true);
    } finally {
      mcp.close();
    }

    // 2.3 Open MCP-created studioUrl in real browser and verify live Beats Studio hydration
    const errors = attachStrictErrorCollectors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(studioUrl, { waitUntil: 'networkidle' });

    await expect(page.getByTestId('beats-visual-editor')).toBeVisible();
    // URL should clean back to /editor after consuming draft
    await expect(page).toHaveURL(/\/editor$/);

    const preview = page.getByTestId('editor-preview-viewport');
    await expect(preview).toContainText('MCP 协同创作实测：本机 AI 直连 Byline');

    // Verify uploaded bespoke image loads cleanly inside preview
    const previewImgs = preview.locator(`img[src="${uploadedMediaUrl}"]`);
    expect(await previewImgs.count()).toBeGreaterThanOrEqual(1);
    const imgNaturalWidth = await previewImgs
      .first()
      .evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(imgNaturalWidth).toBe(960);

    // 2.4 Verify published /s/[slug] SSR renders uploaded image
    await page.goto(`${BASE_URL}/s/${publishedSlug}`, { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText('MCP 协同创作实测：本机 AI 直连 Byline');
    const pubImgWidth = await page
      .locator(`img[src="${uploadedMediaUrl}"]`)
      .first()
      .evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(pubImgWidth).toBe(960);

    errors.assertClean();

    // 2.5 Verify exported standalone HTML works 100% offline via file://
    const offlineCtx = await browser.newContext({ offline: true });
    const offlinePage = await offlineCtx.newPage();
    const offlineErrors = attachStrictErrorCollectors(offlinePage);
    try {
      await offlinePage.goto(pathToFileURL(exportedHtmlPath).toString(), {
        waitUntil: 'load',
      });
      await expect(offlinePage.locator('h1')).toContainText(
        'MCP 协同创作实测：本机 AI 直连 Byline'
      );
      const inlineCount = await offlinePage.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        return imgs.filter(
          (i) => i.src.startsWith('data:image/') && i.complete && i.naturalWidth > 0
        ).length;
      });
      expect(inlineCount).toBeGreaterThanOrEqual(2);
      offlineErrors.assertClean();
    } finally {
      await offlineCtx.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('3. GET /api/agent/mcp-script downloads executable script & AgentConnectModal has zero /Users/ paths or 375px overflow', async ({
    page,
    request,
  }) => {
    // 3.1 Verify GET /api/agent/mcp-script returns HTTP 200 executable Node ESM script
    const scriptRes = await request.get(`${BASE_URL}/api/agent/mcp-script`);
    expect(scriptRes.status()).toBe(200);
    expect(scriptRes.headers()['content-disposition']).toContain(
      'attachment; filename="byline-mcp-server.mjs"'
    );
    const scriptText = await scriptRes.text();
    expect(scriptText.startsWith('#!/usr/bin/env node')).toBe(true);
    expect(scriptText).not.toContain('/Users/');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'byline-mcp-dl-'));
    const downloadedScriptPath = path.join(tmpDir, 'byline-mcp-server.mjs');
    fs.writeFileSync(downloadedScriptPath, scriptText, 'utf8');
    try {
      execFileSync(process.execPath, ['--check', downloadedScriptPath]);
      const dlMcp = new StdioMcpClient('ndjson', {}, downloadedScriptPath);
      try {
        const initRes = await dlMcp.request('initialize', {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'downloaded-script-check', version: '1.0.0' },
        });
        expect((initRes.result as { serverInfo: { name: string } }).serverInfo.name).toBe(
          'byline'
        );
      } finally {
        dlMcp.close();
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    // 3.2 Verify AgentConnectModal UI across tabs & 375px mobile viewport
    const errors = attachStrictErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto(`${BASE_URL}/editor`, { waitUntil: 'networkidle' });

    await page.getByTestId('open-agent-connect-button').click();
    const modal = page.getByTestId('agent-connect-modal');
    await expect(modal).toBeVisible();

    const dlBtn = modal.getByTestId('download-mcp-script');
    await expect(dlBtn).toBeVisible();
    await expect(dlBtn).toHaveAttribute('href', '/api/agent/mcp-script');

    await expect(modal).toContainText('/path/to/byline-mcp-server.mjs');
    expect((await modal.textContent()) ?? '').not.toContain('/Users/');
    await expect(modal.getByTestId('mcp-tools-list')).toContainText(
      'byline_create_studio_draft'
    );

    // Switch to HTTP OpenAPI tab
    await modal.getByTestId('agent-connect-tab-api').click();
    await expect(modal).toContainText('/api/agent/media');
    await expect(modal).toContainText('/api/agent/drafts');
    expect((await modal.textContent()) ?? '').not.toContain('/Users/');

    // Switch to Authoring Prompt tab (includes Nano Banana 3 direction)
    await modal.getByTestId('agent-connect-tab-prompt').click();
    await expect(modal).toContainText('gemini-nano-banana-3');
    expect((await modal.textContent()) ?? '').not.toContain('/Users/');

    // 375px mobile viewport check while modal is open
    await page.setViewportSize({ width: 375, height: 812 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    await modal.getByTestId('agent-connect-close').click();
    await expect(modal).toBeHidden();
    errors.assertClean();
  });

  test('4. Production hardening: BYLINE_AGENT_API_KEY (401/201), write rate-limit (429), public BYLINE_BASE_URL, and disk quota circuit breaker (507)', async ({
    page,
    request,
  }) => {
    const standaloneDir = path.join(process.cwd(), '.next', 'standalone');
    const authPort = 3106;
    const quotaPort = 3107;
    const authBaseUrl = `http://127.0.0.1:${authPort}`;
    const quotaBaseUrl = `http://127.0.0.1:${quotaPort}`;
    const publicDisplayUrl = 'https://byline.prod-verify.example';
    const agentSecret = 'prod-seal-secret-2026-xyz';

    const authDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'byline-hardening-auth-'));
    const quotaDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'byline-hardening-quota-'));

    let authProc: ChildProcess | null = null;
    let quotaProc: ChildProcess | null = null;

    const waitReady = async (url: string) => {
      for (let i = 0; i < 60; i += 1) {
        try {
          const r = await fetch(url);
          if (r.ok) return;
        } catch {
          // Wait for startup
        }
        await new Promise((r) => setTimeout(r, 150));
      }
      throw new Error(`Timed out waiting for ${url}`);
    };

    // Noisy 600x600 PNG guaranteed to exceed 20KB after WebP encoding (> 0.001MB = 1048B)
    const noisyPngBuf = await sharp(crypto.randomBytes(600 * 600 * 3), {
      raw: { width: 600, height: 600, channels: 3 },
    })
      .png()
      .toBuffer();

    const smallPngBuf = await sharp({
      create: {
        width: 64,
        height: 64,
        channels: 4,
        background: { r: 251, g: 249, b: 245, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const minimalDsl = `---\ntitle: Hardening Seal Story\ntheme: editorial\n---\n\n:::hero\ntitle: Hardening Seal Story\n:::`;

    try {
      authProc = spawn(process.execPath, ['server.js'], {
        cwd: standaloneDir,
        env: {
          ...process.env,
          HOSTNAME: '127.0.0.1',
          PORT: String(authPort),
          BYLINE_DATA_DIR: authDataDir,
          BYLINE_BASE_URL: publicDisplayUrl,
          BYLINE_AGENT_API_KEY: agentSecret,
          BYLINE_WRITE_RATE_LIMIT_PER_MIN: '2',
          BYLINE_AI_API_KEY: '',
        },
        stdio: 'pipe',
      });

      quotaProc = spawn(process.execPath, ['server.js'], {
        cwd: standaloneDir,
        env: {
          ...process.env,
          HOSTNAME: '127.0.0.1',
          PORT: String(quotaPort),
          BYLINE_DATA_DIR: quotaDataDir,
          BYLINE_BASE_URL: quotaBaseUrl,
          BYLINE_MAX_UPLOADS_MB: '0.001',
          BYLINE_AI_API_KEY: '',
        },
        stdio: 'pipe',
      });

      await Promise.all([
        waitReady(`${authBaseUrl}/api/agent/spec`),
        waitReady(`${quotaBaseUrl}/api/agent/spec`),
      ]);

      // 4.1 Verify public BYLINE_BASE_URL appears in AgentConnectModal with ZERO 127.0.0.1 or /Users/ leaks,
      // AND interactive same-origin Browser Studio Publish still works when BYLINE_AGENT_API_KEY is active!
      const errors = attachStrictErrorCollectors(page);
      await page.goto(`${authBaseUrl}/editor?new=1`, { waitUntil: 'networkidle' });
      await page.getByTestId('open-agent-connect-button').click();
      const modal = page.getByTestId('agent-connect-modal');
      await expect(modal).toBeVisible();
      const modalText = (await modal.textContent()) ?? '';
      expect(modalText).toContain(publicDisplayUrl);
      expect(modalText).toContain('BYLINE_AGENT_API_KEY');
      expect(modalText).not.toContain(agentSecret);
      expect(modalText).not.toContain('127.0.0.1');
      expect(modalText).not.toContain('/Users/');
      await modal.getByTestId('agent-connect-close').click();

      const publishPromise = page.waitForResponse(
        (res) => res.url().includes('/api/stories') && res.request().method() === 'POST'
      );
      await page.getByTestId('editor-publish-button').click();
      const browserPublishRes = await publishPromise;
      expect(browserPublishRes.status()).toBe(201);
      errors.assertClean();

      // 4.2 BYLINE_AGENT_API_KEY: missing & wrong Bearer -> 401; valid Bearer -> 200/201
      const noKeyMedia = await request.post(`${authBaseUrl}/api/agent/media`, {
        headers: { 'CF-Connecting-IP': '198.51.100.1' },
        data: { dataBase64: smallPngBuf.toString('base64'), mimeType: 'image/png' },
      });
      expect(noKeyMedia.status()).toBe(401);

      const badKeyDraft = await request.post(`${authBaseUrl}/api/agent/drafts`, {
        headers: {
          'CF-Connecting-IP': '198.51.100.2',
          Authorization: 'Bearer invalid-key',
        },
        data: { contentDsl: minimalDsl },
      });
      expect(badKeyDraft.status()).toBe(401);

      const noKeyAgentStory = await request.post(`${authBaseUrl}/api/stories`, {
        headers: { 'CF-Connecting-IP': '198.51.100.3' },
        data: { contentDsl: minimalDsl, locale: 'en' },
      });
      expect(noKeyAgentStory.status()).toBe(401);

      const okMedia = await request.post(`${authBaseUrl}/api/agent/media`, {
        headers: {
          'CF-Connecting-IP': '198.51.100.4',
          Authorization: `Bearer ${agentSecret}`,
        },
        data: { dataBase64: smallPngBuf.toString('base64'), mimeType: 'image/png' },
      });
      expect(okMedia.status()).toBe(200);

      const okDraft = await request.post(`${authBaseUrl}/api/agent/drafts`, {
        headers: {
          'CF-Connecting-IP': '198.51.100.5',
          Authorization: `Bearer ${agentSecret}`,
        },
        data: { contentDsl: minimalDsl },
      });
      expect(okDraft.status()).toBe(201);

      const okAgentStory = await request.post(`${authBaseUrl}/api/stories`, {
        headers: {
          'CF-Connecting-IP': '198.51.100.6',
          Authorization: `Bearer ${agentSecret}`,
        },
        data: { contentDsl: minimalDsl, locale: 'en' },
      });
      expect(okAgentStory.status()).toBe(201);

      // Verify stdio MCP client forwards BYLINE_AGENT_API_KEY cleanly to POST /api/stories
      const authedMcp = new StdioMcpClient('ndjson', {
        BYLINE_URL: authBaseUrl,
        BYLINE_AGENT_API_KEY: agentSecret,
      });
      try {
        await authedMcp.request('initialize', {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'auth-mcp-test', version: '1.0.0' },
        });
        const mcpPub = await authedMcp.request('tools/call', {
          name: 'byline_publish_story',
          arguments: { contentDsl: minimalDsl, locale: 'zh' },
        });
        const mcpPubJson = JSON.parse(
          ((mcpPub.result as { content: Array<{ text: string }> }).content[0]).text
        ) as { slug: string; editToken: string };
        expect(mcpPubJson.slug.length).toBeGreaterThan(3);
      } finally {
        authedMcp.close();
      }

      // 4.3 Write rate-limit 429 verification across all 4 write routes with CF-Connecting-IP & 4 locales
      // (BYLINE_WRITE_RATE_LIMIT_PER_MIN=2 -> 1st & 2nd succeed, 3rd returns 429)
      for (const ip of ['203.0.113.10']) {
        for (let i = 0; i < 2; i += 1) {
          const r = await request.post(`${authBaseUrl}/api/upload`, {
            headers: { 'CF-Connecting-IP': ip, 'Accept-Language': 'zh-CN' },
            multipart: {
              file: { name: 'ok.png', mimeType: 'image/png', buffer: smallPngBuf },
            },
          });
          expect(r.status()).toBe(200);
        }
        const r3 = await request.post(`${authBaseUrl}/api/upload`, {
          headers: { 'CF-Connecting-IP': ip, 'Accept-Language': 'zh-CN' },
          multipart: {
            file: { name: 'ok.png', mimeType: 'image/png', buffer: smallPngBuf },
          },
        });
        expect(r3.status()).toBe(429);
        expect(r3.headers()['retry-after']).toBeTruthy();
        expect(((await r3.json()) as { code: string }).code).toBe('RATE_LIMITED');
      }

      for (const ip of ['203.0.113.11']) {
        for (let i = 0; i < 2; i += 1) {
          const r = await request.post(`${authBaseUrl}/api/stories`, {
            headers: {
              'CF-Connecting-IP': ip,
              Authorization: `Bearer ${agentSecret}`,
              'Accept-Language': 'en-US',
            },
            data: { contentDsl: minimalDsl, locale: 'en' },
          });
          expect(r.status()).toBe(201);
        }
        const r3 = await request.post(`${authBaseUrl}/api/stories`, {
          headers: {
            'CF-Connecting-IP': ip,
            Authorization: `Bearer ${agentSecret}`,
            'Accept-Language': 'en-US',
          },
          data: { contentDsl: minimalDsl, locale: 'en' },
        });
        expect(r3.status()).toBe(429);
        expect(((await r3.json()) as { code: string }).code).toBe('RATE_LIMITED');
      }

      for (const ip of ['203.0.113.12']) {
        for (let i = 0; i < 2; i += 1) {
          const r = await request.post(`${authBaseUrl}/api/agent/media`, {
            headers: {
              'CF-Connecting-IP': ip,
              Authorization: `Bearer ${agentSecret}`,
              'Accept-Language': 'ja-JP',
            },
            data: { dataBase64: smallPngBuf.toString('base64'), mimeType: 'image/png' },
          });
          expect(r.status()).toBe(200);
        }
        const r3 = await request.post(`${authBaseUrl}/api/agent/media`, {
          headers: {
            'CF-Connecting-IP': ip,
            Authorization: `Bearer ${agentSecret}`,
            'Accept-Language': 'ja-JP',
          },
          data: { dataBase64: smallPngBuf.toString('base64'), mimeType: 'image/png' },
        });
        expect(r3.status()).toBe(429);
        expect(((await r3.json()) as { code: string }).code).toBe('RATE_LIMITED');
      }

      for (const ip of ['203.0.113.13']) {
        for (let i = 0; i < 2; i += 1) {
          const r = await request.post(`${authBaseUrl}/api/agent/drafts`, {
            headers: {
              'CF-Connecting-IP': ip,
              Authorization: `Bearer ${agentSecret}`,
              'Accept-Language': 'ko-KR',
            },
            data: { contentDsl: minimalDsl },
          });
          expect(r.status()).toBe(201);
        }
        const r3 = await request.post(`${authBaseUrl}/api/agent/drafts`, {
          headers: {
            'CF-Connecting-IP': ip,
            Authorization: `Bearer ${agentSecret}`,
            'Accept-Language': 'ko-KR',
          },
          data: { contentDsl: minimalDsl },
        });
        expect(r3.status()).toBe(429);
        expect(((await r3.json()) as { code: string }).code).toBe('RATE_LIMITED');
      }

      // 4.4 Disk quota circuit breaker (BYLINE_MAX_UPLOADS_MB=0.001 -> 507 STORAGE_QUOTA_EXCEEDED)
      const quotaUploadRes = await request.post(`${quotaBaseUrl}/api/upload`, {
        multipart: {
          file: { name: 'noisy.png', mimeType: 'image/png', buffer: noisyPngBuf },
        },
      });
      expect(quotaUploadRes.status()).toBe(507);
      expect(((await quotaUploadRes.json()) as { code: string }).code).toBe(
        'STORAGE_QUOTA_EXCEEDED'
      );

      const quotaAgentMediaRes = await request.post(`${quotaBaseUrl}/api/agent/media`, {
        data: { dataBase64: noisyPngBuf.toString('base64'), mimeType: 'image/png' },
      });
      expect(quotaAgentMediaRes.status()).toBe(507);
      expect(((await quotaAgentMediaRes.json()) as { code: string }).code).toBe(
        'STORAGE_QUOTA_EXCEEDED'
      );

      const quotaUploadsDir = path.join(quotaDataDir, 'uploads');
      const writtenFiles = fs.existsSync(quotaUploadsDir)
        ? fs.readdirSync(quotaUploadsDir)
        : [];
      expect(writtenFiles).toEqual([]);
    } finally {
      if (authProc) {
        authProc.kill('SIGTERM');
        await new Promise((r) => setTimeout(r, 250));
      }
      if (quotaProc) {
        quotaProc.kill('SIGTERM');
        await new Promise((r) => setTimeout(r, 250));
      }
      fs.rmSync(authDataDir, { recursive: true, force: true });
      fs.rmSync(quotaDataDir, { recursive: true, force: true });
    }
  });
});
