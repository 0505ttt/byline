import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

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
    if (res.status() >= 400 && !res.url().includes('forged-auth-check')) {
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

test.describe('Milestone 2 — Publish, Token Auth Update, 4-Locale OG PNG & Remix Loop', () => {
  test('Publishes story from editor, renders SSR /s/[slug] with Meta/OG, updates via editToken, blocks forged token with 403, and increments Remix', async ({
    page,
    request,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/editor?new=1', { waitUntil: 'networkidle' });

    // Switch to zh and Source DSL mode for raw DSL publishing verification
    await page.getByTestId('editor-locale-zh').click();
    await page.getByTestId('editor-mode-dsl').click();

    const uniqueTitle = 'Byline 实测发布故事 · 跨平台离线渲染';
    const customDsl = `---
title: ${uniqueTitle}
subtitle: 这是一篇由 Playwright 真实发布并落盘 SQLite 的完整互动故事
theme: editorial
author: Byline QA Engineer
coverImage: /demo/compare-after-editorial.webp
---

:::hero
eyebrow: M2 E2E VERIFICATION
title: ${uniqueTitle}
subtitle: 验证发布短链、动态 OG 封面、editToken 鉴权更新与 Remix 克隆闭环。
meta: 2026.12 · 2 MIN READ
media: /demo/compare-after-editorial.webp
:::

:::metric-strip
- value: 1200 | label: OG 画布宽度 px | delta: 2x 清晰度
- value: 630 | label: OG 画布高度 px | delta: Twitter 大图比例
:::

:::pull-quote
quote: Give your work a stage, not a doc.
author: Byline Editorial
:::
`;

    await page.getByTestId('dsl-editor-textarea').fill(customDsl);

    // Click Publish button
    const publishResPromise = page.waitForResponse(
      (res) => res.url().endsWith('/api/stories') && res.request().method() === 'POST'
    );
    await page.getByTestId('editor-publish-button').click();
    const publishRes = await publishResPromise;
    expect(publishRes.status()).toBe(201);

    const publishJson = (await publishRes.json()) as {
      slug: string;
      url: string;
      ogUrl: string;
      editToken: string;
    };
    expect(publishJson.slug).toMatch(/^[a-z0-9-]+$/);
    expect(publishJson.editToken.length).toBeGreaterThanOrEqual(32);

    // Verify PublishPopover renders live URL and loaded OG cover preview
    const popover = page.getByTestId('publish-popover');
    await expect(popover).toBeVisible();
    await expect(page.getByTestId('publish-url-value')).toContainText(
      `/s/${publishJson.slug}`
    );
    const ogPreviewImg = page.getByTestId('publish-og-preview');
    await expect(ogPreviewImg).toBeVisible();
    await expect
      .poll(async () =>
        ogPreviewImg.evaluate((img) => (img as HTMLImageElement).naturalWidth)
      )
      .toBe(1200);

    // Persist published slug for the separate post-restart persistence test
    const markerFile = path.join(
      process.cwd(),
      'test-results',
      'm2-published-slug.json'
    );
    fs.mkdirSync(path.dirname(markerFile), { recursive: true });
    fs.writeFileSync(
      markerFile,
      JSON.stringify({
        slug: publishJson.slug,
        title: uniqueTitle,
      })
    );

    // Open public SSR page /s/[slug]
    await page.getByTestId('publish-open-link').click();
    await page.waitForURL(`**/s/${publishJson.slug}`);
    await expect(page).toHaveTitle(`${uniqueTitle} — Byline`);
    await expect(page.locator('h1')).toContainText(uniqueTitle);

    // Verify SSR OpenGraph & Twitter Card meta tags in document head
    const metaTags = await page.evaluate(() => ({
      ogImage: document
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content'),
      twitterCard: document
        .querySelector('meta[name="twitter:card"]')
        ?.getAttribute('content'),
      twitterImage: document
        .querySelector('meta[name="twitter:image"]')
        ?.getAttribute('content'),
      canonical: document
        .querySelector('link[rel="canonical"]')
        ?.getAttribute('href'),
    }));
    expect(metaTags.ogImage).toContain(`/api/og/${publishJson.slug}`);
    expect(metaTags.twitterCard).toBe('summary_large_image');
    expect(metaTags.twitterImage).toContain(`/api/og/${publishJson.slug}`);
    expect(metaTags.canonical).toContain(`/s/${publishJson.slug}`);

    // Verify forged editToken is rejected with HTTP 403
    const forgedPatch = await request.patch(`/api/stories/${publishJson.slug}`, {
      headers: {
        Authorization: 'Bearer forged-invalid-token-123456',
      },
      data: {
        contentDsl: customDsl,
      },
    });
    expect(forgedPatch.status()).toBe(403);

    // Return to /editor and update the published story in-place using stored editToken
    await page.goto('/editor', { waitUntil: 'networkidle' });
    await page.getByTestId('editor-mode-dsl').click();
    const updatedTitle = 'Byline 实测更新标题 · Token 鉴权通过';
    const updatedDsl = customDsl.replaceAll(uniqueTitle, updatedTitle);
    await page.getByTestId('dsl-editor-textarea').fill(updatedDsl);

    const patchPromise = page.waitForResponse(
      (res) =>
        res.url().includes(`/api/stories/${publishJson.slug}`) &&
        res.request().method() === 'PATCH'
    );
    await page.getByTestId('editor-publish-button').click();
    const patchRes = await patchPromise;
    expect(patchRes.status()).toBe(200);

    // Update marker title for post-restart check
    fs.writeFileSync(
      markerFile,
      JSON.stringify({
        slug: publishJson.slug,
        title: updatedTitle,
      })
    );

    // Visit /s/[slug] and verify updated title + Remix increment loop
    await page.goto(`/s/${publishJson.slug}`, { waitUntil: 'networkidle' });
    await expect(page).toHaveTitle(`${updatedTitle} — Byline`);
    await expect(page.locator('h1')).toContainText(updatedTitle);

    // Click restrained bottom colophon Remix button
    await page.getByTestId('public-remix-button').click();
    await page.waitForURL('**/editor**');
    await page.getByTestId('editor-mode-dsl').click();
    await expect(page.getByTestId('dsl-editor-textarea')).toHaveValue(
      new RegExp(updatedTitle)
    );

    // Verify remixCount incremented atomically in SQLite
    const afterRemixRes = await request.get(`/api/stories/${publishJson.slug}`);
    expect(afterRemixRes.status()).toBe(200);
    const afterRemixJson = (await afterRemixRes.json()) as {
      remixCount: number;
      editTokenHash?: string;
    };
    expect(afterRemixJson.remixCount).toBe(1);
    // Ensure editTokenHash is NEVER leaked in public GET response
    expect(afterRemixJson.editTokenHash).toBeUndefined();

    errors.assertClean();
  });

  test('Renders 1200x630 magazine-cover PNG via /api/og/[slug] across all 4 themes & 4 locales (zh/en/ja/ko) with timing & memory metrics', async ({
    request,
  }) => {
    const cases: Array<{
      locale: 'zh' | 'en' | 'ja' | 'ko';
      theme: 'editorial' | 'swiss' | 'keynote' | 'gallery';
      title: string;
      subtitle: string;
      coverImage?: string;
    }> = [
      {
        locale: 'zh',
        theme: 'editorial',
        title: '从零到一万用户：独立产品的三十天公开建造日志',
        subtitle: '不堆砌卡片与霓虹渐变，用互动杂志舞台建立第一眼信任感',
        coverImage: '/demo/compare-after-editorial.webp',
      },
      {
        locale: 'en',
        theme: 'swiss',
        title: 'Give Your Work a Stage, Not a Doc',
        subtitle: 'Architectural Swiss grids and tactile 60fps scrollytelling',
      },
      {
        locale: 'ja',
        theme: 'gallery',
        title: '情報密度を再設計する：2026年インタラクション作品集',
        subtitle: '余白と組版秩序で描く静謐なギャラリー体験',
        coverImage: '/demo/gallery-cover.webp',
      },
      {
        locale: 'ko',
        theme: 'keynote',
        title: '왜 90%의 소개 페이지는 3초 만에 사라지는가',
        subtitle: '어두운 무대 위 광학적 초점과 60fps 물리 리듬 해부',
        coverImage: '/demo/keynote-cover.webp',
      },
    ];

    for (const c of cases) {
      const dsl = `---
title: ${c.title}
subtitle: ${c.subtitle}
theme: ${c.theme}
author: Byline Benchmark
${c.coverImage ? `coverImage: ${c.coverImage}` : ''}
---

:::hero
title: ${c.title}
subtitle: ${c.subtitle}
:::
`;
      const createRes = await request.post('/api/stories', {
        data: { contentDsl: dsl, locale: c.locale },
      });
      expect(createRes.status()).toBe(201);
      const { slug } = (await createRes.json()) as { slug: string };

      const ogRes = await request.get(`/api/og/${slug}`);
      expect(ogRes.status(), `OG failed for ${c.locale}/${c.theme}`).toBe(200);
      expect(ogRes.headers()['content-type']).toContain('image/png');

      const buf = Buffer.from(await ogRes.body());
      expect(buf.byteLength).toBeGreaterThan(15_000);
      // Verify PNG magic signature: 89 50 4E 47
      expect(buf[0]).toBe(0x89);
      expect(buf[1]).toBe(0x50);
      expect(buf[2]).toBe(0x4e);
      expect(buf[3]).toBe(0x47);

      const meta = await sharp(buf).metadata();
      expect(meta.width).toBe(1200);
      expect(meta.height).toBe(630);

      console.log(
        `[OG BENCHMARK] locale=${c.locale} theme=${c.theme} cover=${Boolean(c.coverImage)} bytes=${buf.byteLength} renderMs=${ogRes.headers()['x-byline-render-ms']}ms rssMb=${ogRes.headers()['x-byline-rss-mb']}MB`
      );
    }
  });
});
