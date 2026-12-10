import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

function attachStrictErrorCollectors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedResponses: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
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

const STREAMED_STORY_CHUNKS = [
  `---\ntitle: 流式编排实测特稿：十分钟打造互动杂志\nsubtitle: 从零散笔记到全套 10 大积木的 60fps 实时生长\ntheme: swiss\nauthor: Byline AI Chief Editor\n---\n\n`,
  `:::hero\neyebrow: LIVE SSE ISSUE\ntitle: 流式编排实测特稿：十分钟打造互动杂志\nsubtitle: 每一帧增量文本都由容错解析器在 60fps 合成层上实时渲染。\nmeta: 2026.12 · STREAMED\nmedia: /demo/swiss-cover.webp\n:::\n\n`,
  `:::timeline\neyebrow: STREAMED MILESTONES\ntitle: 实时长出的演进时间轴\n===\ndate: STEP 01\ntitle: 第一帧先吐出封面与大纲\nmetric: 0.3s 首字响应\n思考过程在正文抵达第一帧时自动折叠，绝不遮挡舞台。\n===\ndate: STEP 02\ntitle: 底部弹出非破坏式审核胶囊\nmetric: 100% 可还原\n确认采纳前绝不污染本地正式草稿。\n:::\n\n`,
  `:::switch-deck\neyebrow: STREAMED DECK\ntitle: 两个核心视角对比\n===\nlabel: 流式体验\ntitle: 边生成边排版，零干等转圈\nmetric: 60fps\nmetricLabel: 画布生长帧率\n右侧互动杂志随 SSE 数据块一节节生长。\n===\nlabel: 绝对安全\ntitle: 严防 SSRF 与限流保护\nmetric: 400 / 429\nmetricLabel: 服务端双防线\n前端禁止自定义 URL，密钥绝不落盘 SQLite。\n:::\n`,
];

const SURGICAL_BLOCK_CHUNKS = [
  `:::pull-quote\n`,
  `quote: 外科手术级单块改造只触碰当前积木，前后章节保持字节级完好无损。\n`,
  `author: Byline Editorial Desk\n`,
  `role: Surgical Transform E2E\n`,
  `:::\n`,
];

async function waitForHttpReady(url: string, timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait and retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

test.describe('Milestone 3.5 — 10-Block Interactive Engine, Beats Studio & Offline Export', () => {
  test.use({ locale: 'zh-CN' });

  test('Landing showcases render and interact cleanly with AnnotatedSpotlight, InteractiveTimeline, and EditorialSwitch', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    // 1. InteractiveTimeline on Build-in-Public showcase
    const timelineBlock = page.locator('[data-block-type="timeline"]').first();
    await timelineBlock.scrollIntoViewIfNeeded();
    const tlNodes = timelineBlock.getByTestId('timeline-node');
    await expect(tlNodes).toHaveCount(3);
    await expect(timelineBlock.getByTestId('timeline-detail')).toContainText('STAGE 01');
    await tlNodes.nth(2).click();
    await expect(tlNodes.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(timelineBlock.getByTestId('timeline-detail')).toContainText('STAGE 03');

    // 2. AnnotatedSpotlight on Build-in-Public showcase
    const spotlightBlock = page.locator('[data-block-type="spotlight"]').first();
    await spotlightBlock.scrollIntoViewIfNeeded();
    const pins = spotlightBlock.getByTestId('spotlight-pin');
    await expect(pins).toHaveCount(3);
    await expect(spotlightBlock.getByTestId('spotlight-card')).toContainText('1.25 Major Third');
    await pins.nth(1).click();
    await expect(pins.nth(1)).toHaveAttribute('aria-expanded', 'true');
    await expect(spotlightBlock.getByTestId('spotlight-card')).toContainText('1px 显式瑞士栏线');

    // Keyboard right arrow advances to pin 03
    await pins.nth(1).focus();
    await page.keyboard.press('ArrowRight');
    await expect(pins.nth(2)).toHaveAttribute('aria-expanded', 'true');
    await expect(spotlightBlock.getByTestId('spotlight-card')).toContainText('单一国际橙强调色');

    // 3. EditorialSwitch on Interaction Portfolio showcase
    await page.getByTestId('dock-story-interaction-portfolio').click();
    const switchBlock = page.locator('[data-block-type="switch-deck"]').first();
    await switchBlock.scrollIntoViewIfNeeded();
    const tabs = switchBlock.getByTestId('switch-deck-tab');
    await expect(tabs).toHaveCount(3);
    await expect(switchBlock.getByTestId('switch-deck-panel')).toContainText('-70%');
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(switchBlock.getByTestId('switch-deck-panel')).toContainText('60fps');
    await tabs.nth(2).click();
    await expect(switchBlock.getByTestId('switch-deck-panel')).toContainText('1200×630');

    errors.assertClean();
  });

  test('Default Beats visual studio inserts blocks via SVG gallery, edits inline, reorders, places Spotlight pins by clicking image, syncs preview clicks, and round-trips losslessly with Source DSL', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/editor?template=build-in-public&theme=swiss', {
      waitUntil: 'networkidle',
    });

    // Verify Beats mode is active by default
    await expect(page.getByTestId('editor-mode-beats')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(page.getByTestId('beats-visual-editor')).toBeVisible();

    // Insert EditorialSwitch via the visual Block Picker Gallery (with SVG wireframe thumbs)
    await page.getByTestId('insert-beat-at-1').click();
    const picker = page.getByTestId('slash-command-menu');
    await expect(picker).toBeVisible();
    await expect(picker.locator('svg').first()).toBeVisible();
    await page.getByTestId('slash-item-switch-deck').click();
    await expect(picker).toBeHidden();

    // Verify newly inserted switch-deck renders in right live preview
    const preview = page.getByTestId('editor-preview-viewport');
    await expect(preview.locator('[data-block-type="switch-deck"]')).toHaveCount(1);

    // Edit Hero title inline in Beats mode -> verify immediate live preview update (including spaces)
    const heroTitleInput = page.getByTestId('beat-input-title-hero-0');
    await heroTitleInput.fill('Beats Studio Live Title 2026');
    await expect(preview.locator('h1')).toContainText('Beats Studio Live Title 2026');

    // Reorder: move the newly inserted switch-deck down by 1 slot
    const moveDownBtn = page.getByTestId('beat-move-down-1');
    await moveDownBtn.click();
    const blockOrderAfterMove = await page
      .locator('[data-beat-index]')
      .evaluateAll((els) =>
        els.slice(0, 4).map((el) => el.getAttribute('data-beat-type'))
      );
    expect(blockOrderAfterMove[2]).toBe('switch-deck');

    // Click on AnnotatedSpotlight mini preview canvas to visually place a 4th hotspot pin
    const spotlightCanvas = page.getByTestId('beat-spotlight-canvas').first();
    await spotlightCanvas.scrollIntoViewIfNeeded();
    const initialPinCount = await page
      .locator('[data-spotlight-editor-pin]')
      .count();
    const canvasBox = await spotlightCanvas.boundingBox();
    expect(canvasBox).not.toBeNull();
    if (canvasBox) {
      await page.mouse.click(
        canvasBox.x + canvasBox.width * 0.42,
        canvasBox.y + canvasBox.height * 0.65
      );
    }
    await expect(page.locator('[data-spotlight-editor-pin]')).toHaveCount(
      initialPinCount + 1
    );
    await expect(
      preview.locator('[data-block-type="spotlight"] [data-testid="spotlight-pin"]')
    ).toHaveCount(initialPinCount + 1);

    // Bidirectional click-to-select ("点哪改哪"): click a block in right preview -> matching Beats card highlights
    const previewQuote = preview.locator('[data-block-type="pull-quote"]').first();
    await previewQuote.scrollIntoViewIfNeeded();
    await previewQuote.click();
    await expect(page.getByTestId('beat-card-pull-quote-0')).toHaveAttribute(
      'data-beat-active',
      'true'
    );

    // Switch to Source DSL mode -> verify 100% lossless synchronization
    await page.getByTestId('editor-mode-dsl').click();
    const dslTextarea = page.getByTestId('dsl-editor-textarea');
    await expect(dslTextarea).toBeVisible();
    const syncedDsl = await dslTextarea.inputValue();
    expect(syncedDsl).toContain('Beats Studio Live Title 2026');
    expect(syncedDsl).toContain(':::switch-deck');
    expect(syncedDsl).toContain(':::spotlight');
    expect(syncedDsl).toContain(':::timeline');

    // Switch back to Beats mode smoothly
    await page.getByTestId('editor-mode-beats').click();
    await expect(page.getByTestId('beats-visual-editor')).toBeVisible();

    errors.assertClean();
  });

  test('Offline single-file HTML export compiles and runs AnnotatedSpotlight, InteractiveTimeline, and EditorialSwitch air-gapped via file://', async ({
    request,
    browser,
  }) => {
    const combinedDsl = `---
title: Offline 10-Block Proof
subtitle: Air-gapped verification for spotlight, timeline, and switch-deck
theme: editorial
author: Byline QA
---

:::hero
eyebrow: OFFLINE EDITION
title: Offline 10-Block Proof
media: /demo/compare-after-editorial.webp
:::

:::spotlight
eyebrow: ANATOMY
title: Offline Spotlight Check
media: /demo/bento-type-scale.webp
- x: 25 | y: 35 | label: 01 | title: Spot Alpha | body: First offline hotspot description.
- x: 70 | y: 65 | label: 02 | title: Spot Beta | body: Second offline hotspot description.
:::

:::timeline
eyebrow: CHRONICLE
title: Offline Timeline Check
===
date: PHASE 01
title: Milestone One
metric: 100%
media: /demo/swiss-step-1.webp
First phase narrative copy.
===
date: PHASE 02
title: Milestone Two
metric: 200%
media: /demo/swiss-step-2.webp
Second phase narrative copy.
:::

:::switch-deck
eyebrow: LENSES
title: Offline SwitchDeck Check
===
label: Angle A
title: First Perspective
metric: 60fps
metricLabel: Frame rate
media: /demo/gallery-after-calm.webp
First angle copy.
===
label: Angle B
title: Second Perspective
metric: 0ms
metricLabel: Reflow
media: /demo/bento-motion-curve.webp
Second angle copy.
:::
`;

    const exportRes = await request.post('/api/export', {
      data: {
        contentDsl: combinedDsl,
        locale: 'en',
        theme: 'editorial',
      },
    });
    expect(exportRes.status()).toBe(200);
    const html = await exportRes.text();
    expect(html).not.toContain('src="/demo/');

    const exportDir = path.join(process.cwd(), 'test-results');
    fs.mkdirSync(exportDir, { recursive: true });
    const exportFile = path.join(exportDir, 'byline-m3_5-10blocks-offline.html');
    fs.writeFileSync(exportFile, html, 'utf8');

    const offlineCtx = await browser.newContext({ offline: true });
    const offlinePage = await offlineCtx.newPage();
    const offlineErrors: string[] = [];
    offlinePage.on('console', (m) => {
      if (m.type() === 'error') offlineErrors.push(m.text());
    });
    offlinePage.on('pageerror', (e) => offlineErrors.push(String(e)));

    await offlinePage.goto(pathToFileURL(exportFile).href, { waitUntil: 'load' });

    // 1. Offline AnnotatedSpotlight
    const spotPins = offlinePage.getByTestId('spotlight-pin');
    await expect(spotPins).toHaveCount(2);
    await expect(offlinePage.getByTestId('spotlight-card')).toContainText('Spot Alpha');
    await spotPins.nth(1).click();
    await expect(offlinePage.getByTestId('spotlight-card')).toContainText('Spot Beta');

    // 2. Offline InteractiveTimeline
    const tlNodes = offlinePage.getByTestId('timeline-node');
    await expect(tlNodes).toHaveCount(2);
    await tlNodes.nth(1).click();
    await expect(tlNodes.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(
      offlinePage.locator('[data-tl-panel-index="1"]')
    ).toBeVisible();

    // 3. Offline EditorialSwitch
    const swTabs = offlinePage.getByTestId('switch-deck-tab');
    await expect(swTabs).toHaveCount(2);
    await swTabs.nth(1).click();
    await expect(swTabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(
      offlinePage.locator('[data-sw-panel-index="1"]')
    ).toBeVisible();

    // All inlined images loaded offline
    const loadedImgs = await offlinePage.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLImageElement>('main img')).every(
        (img) => img.complete && img.naturalWidth > 0
      )
    );
    expect(loadedImgs).toBe(true);
    expect(offlineErrors).toEqual([]);

    await offlineCtx.close();
  });
});

test.describe('Milestone 3.5 — True SSE Editorial AI Engine, Surgical Transform & Rate Limit', () => {
  test.use({ locale: 'zh-CN' });

  const AI_SERVER_PORT = 3105;
  const AI_BASE_URL = `http://127.0.0.1:${AI_SERVER_PORT}`;
  const SECRET_KEY = 'sk-test-byline-secret-never-leak-778899';

  let mockAiServer: http.Server | null = null;
  let mockAiPort = 0;
  let standaloneProc: ChildProcess | null = null;
  let tempDataDir = '';
  let abortedUpstreamCount = 0;

  test.beforeAll(async () => {
    tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'byline-m35-ai-'));

    // Start real lightweight OpenAI-compatible chunked SSE server
    mockAiServer = http.createServer((req, res) => {
      if (req.method !== 'POST' || !req.url?.includes('/chat/completions')) {
        res.writeHead(404);
        res.end();
        return;
      }

      let rawBody = '';
      req.on('data', (chunk) => {
        rawBody += chunk.toString('utf8');
      });
      req.on('end', () => {
        const parsed = JSON.parse(rawBody || '{}') as {
          messages?: Array<{ role: string; content: string }>;
        };
        const sysMsg = parsed.messages?.[0]?.content ?? '';
        const userMsg = parsed.messages?.[1]?.content ?? '';
        const isSurgical = sysMsg.includes('SURGICAL SINGLE-BLOCK');
        const isSlowAbortTest = userMsg.includes('SLOW_ABORT_TRIGGER');

        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        });
        res.flushHeaders();

        let closed = false;
        res.on('close', () => {
          if (!res.writableEnded) {
            closed = true;
            abortedUpstreamCount += 1;
          }
        });

        const sendChunk = (delta: Record<string, string>) => {
          if (closed || res.writableEnded) return;
          res.write(
            `data: ${JSON.stringify({ choices: [{ delta }] })}\n\n`
          );
        };

        const steps: Array<{ delay: number; delta?: Record<string, string>; done?: boolean }> =
          isSlowAbortTest
            ? [
                { delay: 40, delta: { reasoning_content: '正在分析长篇结构...' } },
                { delay: 250, delta: { content: '---\ntitle: Mid-Stream Abort Draft\ntheme: swiss\n---\n\n:::hero\ntitle: Mid-Stream Abort Draft\n:::\n' } },
                { delay: 3000, delta: { content: '\nExtra slow tail...' } },
                { delay: 3200, done: true },
              ]
            : isSurgical
              ? [
                  { delay: 30, delta: { reasoning_content: '聚焦当前单个积木进行精修...' } },
                  ...SURGICAL_BLOCK_CHUNKS.map((chunk, i) => ({
                    delay: 110 + i * 55,
                    delta: { content: chunk },
                  })),
                  { delay: 110 + SURGICAL_BLOCK_CHUNKS.length * 55 + 40, done: true },
                ]
              : [
                  { delay: 30, delta: { reasoning_content: '第一阶段：确立 3 秒首屏钩子；' } },
                  { delay: 140, delta: { reasoning_content: '第二阶段：分配时间轴与多视角切换卡节奏。' } },
                  ...STREAMED_STORY_CHUNKS.map((chunk, i) => ({
                    delay: 320 + i * 160,
                    delta: { content: chunk },
                  })),
                  { delay: 320 + STREAMED_STORY_CHUNKS.length * 160 + 80, done: true },
                ];

        for (const step of steps) {
          setTimeout(() => {
            if (closed || res.writableEnded) return;
            if (step.done) {
              res.write('data: [DONE]\n\n');
              res.end();
            } else if (step.delta) {
              sendChunk(step.delta);
            }
          }, step.delay);
        }
      });
    });

    await new Promise<void>((resolve) => {
      mockAiServer!.listen(0, '127.0.0.1', () => {
        const addr = mockAiServer!.address();
        if (addr && typeof addr === 'object') {
          mockAiPort = addr.port;
        }
        resolve();
      });
    });

    // Launch isolated real .next/standalone/server.js with BYLINE_AI_BASE_URL & BYLINE_AI_API_KEY
    const standaloneDir = path.join(process.cwd(), '.next', 'standalone');
    standaloneProc = spawn(process.execPath, ['server.js'], {
      cwd: standaloneDir,
      env: {
        ...process.env,
        HOSTNAME: '127.0.0.1',
        PORT: String(AI_SERVER_PORT),
        BYLINE_BASE_URL: AI_BASE_URL,
        BYLINE_DATA_DIR: tempDataDir,
        BYLINE_AI_BASE_URL: `http://127.0.0.1:${mockAiPort}`,
        BYLINE_AI_API_KEY: SECRET_KEY,
        BYLINE_AI_RATE_LIMIT_PER_MIN: '5',
      },
      stdio: 'pipe',
    });

    await waitForHttpReady(`${AI_BASE_URL}/api/ai/status`);
  });

  test.afterAll(async () => {
    if (standaloneProc) {
      standaloneProc.kill('SIGTERM');
      await new Promise((r) => setTimeout(r, 300));
    }
    if (mockAiServer) {
      await new Promise<void>((resolve) => mockAiServer!.close(() => resolve()));
    }
    if (tempDataDir && fs.existsSync(tempDataDir)) {
      fs.rmSync(tempDataDir, { recursive: true, force: true });
    }
  });

  test('Verifies /api/ai/status zero-key-leak, ⌘K palette, live SSE thinking auto-collapse, mid-stream canvas growth, Stop abort, Review Dock Revert/Accept, surgical single-block isolation, SSRF 400 & Rate-Limit 429', async ({
    page,
    request,
  }) => {
    const errors = attachStrictErrorCollectors(page);

    // 1. GET /api/ai/status leaks ZERO key characters
    const statusRes = await request.get(`${AI_BASE_URL}/api/ai/status`);
    expect(statusRes.status()).toBe(200);
    const statusRaw = await statusRes.text();
    expect(statusRaw).not.toContain(SECRET_KEY);
    expect(statusRaw).not.toContain('778899');
    const statusJson = JSON.parse(statusRaw) as {
      serverKeyConfigured: boolean;
      providers: string[];
    };
    expect(statusJson.serverKeyConfigured).toBe(true);
    expect(statusJson.providers).toEqual(['deepseek', 'openai', 'openrouter']);

    // 2. Open /editor on the AI-enabled standalone server & invoke ⌘K Command Palette
    await page.goto(`${AI_BASE_URL}/editor?new=1`, { waitUntil: 'networkidle' });
    const originalTitle = await page.getByTestId('beats-frontmatter-title').inputValue();
    await page.getByTestId('editor-mode-dsl').click();
    const originalExactDsl = await page.getByTestId('dsl-editor-textarea').inputValue();
    await page.getByTestId('editor-mode-beats').click();

    await page.keyboard.press('ControlOrMeta+k');
    const palette = page.getByTestId('ai-composer-modal');
    await expect(palette).toBeVisible();
    // Auto-hidden API key input when serverKeyConfigured === true
    await expect(palette.getByTestId('ai-server-ready-badge')).toBeVisible();
    await expect(palette.getByTestId('ai-api-key-input')).toHaveCount(0);
    await expect(palette.locator('input[type="url"]')).toHaveCount(0);

    // 3. Full-story SSE streaming: verify Thinking strip visible, then auto-collapses when delta starts, and canvas grows live mid-stream!
    await page.getByTestId('ai-raw-notes-input').fill('30 天公开建造产品复盘笔记');
    await page.getByTestId('ai-compose-submit').click();

    const streamingBar = page.getByTestId('ai-streaming-bar');
    await expect(streamingBar).toBeVisible();

    const thinkingBar = page.getByTestId('ai-thinking-bar');
    await expect(thinkingBar).toBeVisible();
    await expect(thinkingBar).toHaveAttribute('data-collapsed', 'false');

    // Wait for first content delta -> thinking bar auto-collapses AND preview shows streamed title BEFORE review dock appears
    await expect(thinkingBar).toHaveAttribute('data-collapsed', 'true', {
      timeout: 5000,
    });
    const preview = page.getByTestId('editor-preview-viewport');
    await expect(preview).toContainText('流式编排实测特稿');

    // Wait for stream completion -> Review Dock appears
    const reviewDock = page.getByTestId('ai-review-dock');
    await expect(reviewDock).toBeVisible({ timeout: 5000 });
    await expect(preview.locator('[data-block-type="timeline"]')).toBeVisible();
    await expect(preview.locator('[data-block-type="switch-deck"]')).toBeVisible();

    // Verify formal localStorage draft was NOT overwritten before Accept!
    const storedBeforeReview = await page.evaluate(() => {
      const raw = window.localStorage.getItem('byline:draft:v1');
      return raw ? (JSON.parse(raw) as { dsl: string }).dsl : '';
    });
    expect(storedBeforeReview).toBe(originalExactDsl);

    // 4. Click Revert -> byte-exact restoration of original draft
    await page.getByTestId('ai-review-revert').click();
    await expect(reviewDock).toBeHidden();
    await page.getByTestId('editor-mode-dsl').click();
    expect(await page.getByTestId('dsl-editor-textarea').inputValue()).toBe(
      originalExactDsl
    );
    await page.getByTestId('editor-mode-beats').click();
    expect(await page.getByTestId('beats-frontmatter-title').inputValue()).toBe(
      originalTitle
    );

    // 5. Verify mid-stream Stop abort immediately terminates stream & keeps original draft intact
    await page.keyboard.press('ControlOrMeta+k');
    await page.getByTestId('ai-raw-notes-input').fill('SLOW_ABORT_TRIGGER');
    await page.getByTestId('ai-compose-submit').click();
    await expect(page.getByTestId('ai-streaming-bar')).toBeVisible();
    await page.waitForTimeout(350);
    await page.getByTestId('ai-stream-stop').click();
    await expect(page.getByTestId('ai-streaming-bar')).toBeHidden();
    await expect(page.getByTestId('ai-review-dock')).toBeHidden();
    await page.getByTestId('editor-mode-dsl').click();
    expect(await page.getByTestId('dsl-editor-textarea').inputValue()).toBe(
      originalExactDsl
    );
    await page.getByTestId('editor-mode-beats').click();

    // 6. Stream again and click Accept -> commits cleanly to Beats, DSL & localStorage
    await page.keyboard.press('ControlOrMeta+k');
    await page.getByTestId('ai-raw-notes-input').fill('完整生成并采纳');
    await page.getByTestId('ai-compose-submit').click();
    await expect(page.getByTestId('ai-review-dock')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('ai-review-accept').click();
    await expect(page.getByTestId('ai-review-dock')).toBeHidden();

    await expect(page.getByTestId('beats-frontmatter-title')).toHaveValue(
      '流式编排实测特稿：十分钟打造互动杂志'
    );
    await page.getByTestId('editor-mode-dsl').click();
    const acceptedDsl = await page.getByTestId('dsl-editor-textarea').inputValue();
    expect(acceptedDsl).toContain('实时长出的演进时间轴');
    expect(acceptedDsl).toContain('两个核心视角对比');
    await page.getByTestId('editor-mode-beats').click();

    // 7. Surgical single-block AI transform on the middle block (timeline-0): surrounding hero-0 & switch-deck-0 stay untouched!
    await page.getByTestId('beat-card-timeline-0').click();
    await expect(page.getByTestId('block-ai-bar-timeline-0')).toBeVisible();
    await page.getByTestId('block-ai-polish-timeline-0').click();
    await expect(page.getByTestId('ai-review-dock')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('ai-review-accept').click();

    await page.getByTestId('editor-mode-dsl').click();
    const afterSurgicalDsl = await page.getByTestId('dsl-editor-textarea').inputValue();
    // Target block transformed
    expect(afterSurgicalDsl).toContain('外科手术级单块改造只触碰当前积木');
    // Preceding hero and succeeding switch-deck remained completely intact
    expect(afterSurgicalDsl).toContain('流式编排实测特稿：十分钟打造互动杂志');
    expect(afterSurgicalDsl).toContain('两个核心视角对比');

    // 8. Check 375px mobile overflow on ⌘K palette across 4 locales
    await page.setViewportSize({ width: 375, height: 812 });
    for (const loc of ['zh', 'en', 'ja', 'ko'] as const) {
      await page.getByTestId(`editor-locale-compact-${loc}`).click();
      await page.getByTestId('open-ai-composer-button').click();
      await expect(page.getByTestId('ai-composer-modal')).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `375px AI palette overflow in locale=${loc}`).toBeLessThanOrEqual(0);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('ai-composer-modal')).toBeHidden();
    }

    errors.assertClean();

    // 9. Security regression: client baseUrl -> 400 FORBIDDEN_CLIENT_URL, and exceeding 5/min rate limit -> 429 RATE_LIMITED
    const ssrfRes = await request.post(`${AI_BASE_URL}/api/ai/transform`, {
      data: {
        provider: 'deepseek',
        baseUrl: 'http://169.254.169.254/latest/meta-data',
        blockDsl: ':::pull-quote\nquote: hi\n:::',
        action: 'polish',
      },
    });
    expect(ssrfRes.status()).toBe(400);
    expect(((await ssrfRes.json()) as { code: string }).code).toBe(
      'FORBIDDEN_CLIENT_URL'
    );

    // Fire requests until sliding-window limit (5/min) triggers HTTP 429
    let hit429 = false;
    for (let i = 0; i < 6; i += 1) {
      const r = await request.post(`${AI_BASE_URL}/api/ai/compose`, {
        data: {
          provider: 'deepseek',
          rawNotes: `Rate limit probe ${i}`,
          locale: 'zh',
        },
      });
      if (r.status() === 429) {
        const body = (await r.json()) as { code: string };
        expect(body.code).toBe('RATE_LIMITED');
        hit429 = true;
        break;
      }
    }
    expect(hit429, 'Expected server-key IP rate limiter to return HTTP 429').toBe(
      true
    );
  });
});
