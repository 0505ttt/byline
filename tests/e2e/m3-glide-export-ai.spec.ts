import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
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

test.describe('Milestone 3 — Auto-Glide, Offline file:// HTML Export, Anti-SSRF AI & OG LRU', () => {
  test('Auto-Glide scrolls smoothly via rAF, hides FloatingDock, and stops immediately on manual wheel takeover', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    const initialY = await page.evaluate(() => window.scrollY);
    expect(initialY).toBe(0);

    // Trigger Auto-Glide
    await page.getByTestId('auto-glide-trigger').click();
    await expect(page.getByTestId('auto-glide-hud')).toBeVisible();
    await expect(page.getByTestId('floating-dock-wrapper')).toHaveAttribute(
      'data-hidden-by-glide',
      'true'
    );

    // Verify HUD controls are completely unoccluded and clickable (speed + pause + exit)
    await page.getByTestId('auto-glide-speed-1.5').click();
    await expect(page.getByTestId('auto-glide-speed-1.5')).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Verify smooth monotonic scrollY progression
    await page.waitForTimeout(550);
    const y1 = await page.evaluate(() => window.scrollY);
    expect(y1).toBeGreaterThan(30);

    await page.waitForTimeout(450);
    const y2 = await page.evaluate(() => window.scrollY);
    expect(y2).toBeGreaterThan(y1 + 25);

    // Dispatch real mouse wheel -> cruise must stop IMMEDIATELY and return 100% control
    await page.mouse.wheel(0, -100);
    await expect(page.getByTestId('auto-glide-hud')).toBeHidden();
    await expect(page.getByTestId('floating-dock-wrapper')).toHaveAttribute(
      'data-hidden-by-glide',
      'false'
    );

    await page.waitForTimeout(150);
    const yAfterWheel = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(500);
    const yLater = await page.evaluate(() => window.scrollY);
    expect(Math.abs(yLater - yAfterWheel)).toBeLessThanOrEqual(2);

    // Re-open Auto-Glide briefly and verify Exit button is directly clickable (unoccluded)
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByTestId('auto-glide-trigger').click();
    await expect(page.getByTestId('auto-glide-hud')).toBeVisible();
    await page.getByTestId('auto-glide-exit').click();
    await expect(page.getByTestId('auto-glide-hud')).toBeHidden();

    errors.assertClean();
  });

  test('Exports 100% offline single-file HTML that works air-gapped via file:// with inlined images, CompareSlider, Bento lightbox, and offline Auto-Glide', async ({
    page,
    browser,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/editor?template=build-in-public&theme=swiss', {
      waitUntil: 'networkidle',
    });

    // Upload a real PNG image so the exported HTML also tests inlining /api/media/*.webp
    const pngBuf = await sharp({
      create: {
        width: 220,
        height: 140,
        channels: 4,
        background: { r: 255, g: 59, b: 0, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const uploadPromise = page.waitForResponse(
      (res) => res.url().includes('/api/upload') && res.request().method() === 'POST'
    );
    await page.getByTestId('editor-image-input').setInputFiles({
      name: 'offline-inline-proof.png',
      mimeType: 'image/png',
      buffer: pngBuf,
    });
    const uploadRes = await uploadPromise;
    expect(uploadRes.status()).toBe(200);

    // Trigger real browser download from Export HTML button
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('editor-export-html-button').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.html$/);

    const exportDir = path.join(process.cwd(), 'test-results');
    fs.mkdirSync(exportDir, { recursive: true });
    const exportedPath = path.join(exportDir, 'byline-offline-export.html');
    await download.saveAs(exportedPath);

    const htmlContent = fs.readFileSync(exportedPath, 'utf8');
    expect(htmlContent).toContain('data:image/webp;base64,');
    expect(htmlContent).toContain('data:image/png;base64,');
    // Zero unresolved local backend URLs in exported HTML
    expect(htmlContent).not.toContain('src="/api/media/');
    expect(htmlContent).not.toContain('src="/demo/');

    errors.assertClean();

    // Open exported .html in a brand-new AIR-GAPPED OFFLINE browser context via file://
    const offlineContext = await browser.newContext({ offline: true });
    const offlinePage = await offlineContext.newPage();
    const offlineErrors: string[] = [];
    offlinePage.on('console', (msg) => {
      if (msg.type() === 'error') offlineErrors.push(msg.text());
    });
    offlinePage.on('pageerror', (err) => offlineErrors.push(String(err)));

    await offlinePage.goto(pathToFileURL(exportedPath).href, {
      waitUntil: 'load',
    });

    // Verify all content & colophon inlined images rendered with naturalWidth > 0 offline
    const imgChecks = await offlinePage.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLImageElement>('main img, footer img')).map((img) => ({
        srcPrefix: (img.getAttribute('src') || '').slice(0, 24),
        complete: img.complete,
        naturalWidth: img.naturalWidth,
      }))
    );
    expect(imgChecks.length).toBeGreaterThanOrEqual(8);
    for (const img of imgChecks) {
      expect(img.srcPrefix.startsWith('data:image/')).toBe(true);
      expect(img.complete).toBe(true);
      expect(img.naturalWidth).toBeGreaterThan(0);
    }

    // Verify CompareSlider works offline via mouse drag
    const slider = offlinePage.getByTestId('compare-slider').first();
    await slider.scrollIntoViewIfNeeded();
    const beforeLayer = slider.getByTestId('compare-before-layer');
    const initialClip = await beforeLayer.evaluate(
      (el) => (el as HTMLElement).style.clipPath
    );
    const box = await slider.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await offlinePage.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
      await offlinePage.mouse.down();
      await offlinePage.mouse.move(box.x + box.width * 0.22, box.y + box.height * 0.5, {
        steps: 6,
      });
      await offlinePage.mouse.up();
    }
    const draggedClip = await beforeLayer.evaluate(
      (el) => (el as HTMLElement).style.clipPath
    );
    expect(draggedClip).not.toBe(initialClip);

    // Verify BentoShowcase Lightbox opens & closes with Escape offline
    const firstBento = offlinePage.getByTestId('bento-card').first();
    await firstBento.scrollIntoViewIfNeeded();
    await firstBento.click();
    await expect(offlinePage.getByTestId('standalone-lightbox')).toBeVisible();
    await offlinePage.keyboard.press('Escape');
    await expect(offlinePage.getByTestId('standalone-lightbox')).toBeHidden();

    // Verify Offline Auto-Glide scrolls and yields on wheel
    await offlinePage.evaluate(() => window.scrollTo(0, 0));
    await offlinePage.getByTestId('auto-glide-trigger').click();
    await expect(offlinePage.getByTestId('auto-glide-hud')).toBeVisible();
    await offlinePage.waitForTimeout(450);
    const offlineY = await offlinePage.evaluate(() => window.scrollY);
    expect(offlineY).toBeGreaterThan(20);
    await offlinePage.mouse.wheel(0, -80);
    await expect(offlinePage.getByTestId('auto-glide-hud')).toBeHidden();

    expect(offlineErrors).toEqual([]);
    await offlineContext.close();
  });

  test('AI Composer enforces anti-SSRF allowlist, degrades gracefully without API key, and OG endpoint hits LRU cache', async ({
    page,
    request,
  }) => {
    // 1. Server-side Anti-SSRF checks (client baseUrl & invalid provider rejected with 400)
    const ssrfAttempt = await request.post('/api/ai/compose', {
      data: {
        provider: 'openai',
        baseUrl: 'http://127.0.0.1:3100',
        rawNotes: 'test ssrf',
      },
    });
    expect(ssrfAttempt.status()).toBe(400);
    const ssrfJson = (await ssrfAttempt.json()) as { code: string };
    expect(ssrfJson.code).toBe('FORBIDDEN_CLIENT_URL');

    const badProvider = await request.post('/api/ai/compose', {
      data: {
        provider: 'evil-internal-provider',
        rawNotes: 'test provider',
      },
    });
    expect(badProvider.status()).toBe(400);
    const badProviderJson = (await badProvider.json()) as { code: string };
    expect(badProviderJson.code).toBe('INVALID_PROVIDER');

    const missingKey = await request.post('/api/ai/compose', {
      data: {
        provider: 'deepseek',
        rawNotes: 'My launch story notes',
      },
    });
    expect(missingKey.status()).toBe(400);
    const missingKeyJson = (await missingKey.json()) as { code: string };
    expect(missingKeyJson.code).toBe('MISSING_API_KEY');

    // 2. Frontend AI Modal graceful fallback with ZERO console errors
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/editor?new=1', { waitUntil: 'networkidle' });
    await page.getByTestId('open-ai-composer-button').click();
    const modal = page.getByTestId('ai-composer-modal');
    await expect(modal).toBeVisible();
    // Confirm strictly zero custom URL input exists in modal
    await expect(modal.locator('input[type="url"]')).toHaveCount(0);
    await page.getByTestId('ai-raw-notes-input').fill('Day 1 built prototype. Day 30 hit 10k users.');
    await page.getByTestId('ai-compose-submit').click();
    await expect(page.getByTestId('ai-friendly-fallback')).toBeVisible();
    errors.assertClean();

    // 3. OG 32-entry LRU Cache HIT/MISS check
    const createRes = await request.post('/api/stories', {
      data: {
        locale: 'en',
        contentDsl: `---
title: LRU Cache Verification Story
subtitle: Verifying sub-millisecond warm OG cache hits
theme: swiss
---

:::hero
title: LRU Cache Verification Story
:::`,
      },
    });
    expect(createRes.status()).toBe(201);
    const { slug } = (await createRes.json()) as { slug: string };

    const firstOg = await request.get(`/api/og/${slug}`);
    expect(firstOg.status()).toBe(200);
    expect(firstOg.headers()['x-byline-og-cache']).toBe('MISS');

    const secondOg = await request.get(`/api/og/${slug}`);
    expect(secondOg.status()).toBe(200);
    expect(secondOg.headers()['x-byline-og-cache']).toBe('HIT');
    expect((await secondOg.body()).byteLength).toBeGreaterThan(15_000);
  });
});
