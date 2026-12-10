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
    if (res.status() >= 400) {
      failedResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  return {
    assertClean: () => {
      expect(consoleErrors, `Console errors found: ${consoleErrors.join('; ')}`).toEqual([]);
      expect(pageErrors, `Page errors found: ${pageErrors.join('; ')}`).toEqual([]);
      expect(
        failedResponses,
        `HTTP >=400 responses found: ${failedResponses.join('; ')}`
      ).toEqual([]);
    },
  };
}

test.describe('Milestone 1 — Byline Core Engine & Studio E2E', () => {
  test.use({ locale: 'zh-CN' });
  test('Landing page renders Byline showcase, switches 4 themes with real CSS tokens, and drags CompareSlider', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page).toHaveTitle('Byline — Give your work a stage, not a doc.');
    await expect(page.getByTestId('brand-wordmark').first()).toBeVisible();
    await expect(page.getByTestId('brand-wordmark').first()).toContainText('Byline');

    const bodyText = await page.locator('body').innerText();
    expect(bodyText.toLowerCase()).not.toContain('lorem ipsum');
    expect(bodyText.toLowerCase()).not.toContain('cadence');

    // Switch through all 4 themes and verify DOM attribute + computed CSS vars + real RGB canvas color
    const expectedThemes: Array<{
      id: 'editorial' | 'swiss' | 'keynote' | 'gallery';
      hex: string;
      rgb: string;
    }> = [
      { id: 'editorial', hex: '#FBF9F5', rgb: 'rgb(251, 249, 245)' },
      { id: 'swiss', hex: '#FFFFFF', rgb: 'rgb(255, 255, 255)' },
      { id: 'keynote', hex: '#09090B', rgb: 'rgb(9, 9, 11)' },
      { id: 'gallery', hex: '#F4F4F2', rgb: 'rgb(244, 244, 242)' },
    ];

    const storyRenderer = page.getByTestId('story-renderer');
    for (const theme of expectedThemes) {
      await page.getByTestId(`dock-theme-${theme.id}`).click();
      await expect(storyRenderer).toHaveAttribute('data-byline-theme', theme.id);
      const tokenCheck = await storyRenderer.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          canvasVar: cs.getPropertyValue('--byline-bg-canvas').trim().toUpperCase(),
        };
      });
      expect(tokenCheck.canvasVar).toBe(theme.hex);
      await expect(storyRenderer).toHaveCSS('background-color', theme.rgb);
    }

    // Switch across all 3 built-in showcases
    await page.getByTestId('dock-story-interaction-portfolio').click();
    await expect(page.locator('h1')).toContainText('交互设计作品集');
    await page.getByTestId('dock-story-three-second-hook').click();
    await expect(page.locator('h1')).toContainText('3 秒内就被划走');
    await page.getByTestId('dock-story-build-in-public').click();
    await expect(page.locator('h1')).toContainText('公开建造日志');

    // Drag CompareSlider and verify clip-path geometry changes genuinely
    const slider = page.getByTestId('compare-slider').first();
    await slider.scrollIntoViewIfNeeded();
    const beforeLayer = slider.getByTestId('compare-before-layer');
    const initialPos = Number(await slider.getAttribute('data-slider-position'));
    const initialClip = await beforeLayer.evaluate(
      (el) => (el as HTMLElement).style.clipPath
    );
    expect(initialPos).toBeGreaterThan(35);
    expect(initialClip).toContain('inset(');

    const box = await slider.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5, {
        steps: 8,
      });
      await page.mouse.up();
    }

    const leftPos = Number(await slider.getAttribute('data-slider-position'));
    const leftClip = await beforeLayer.evaluate(
      (el) => (el as HTMLElement).style.clipPath
    );
    expect(leftPos).toBeLessThan(28);
    expect(leftClip).not.toBe(initialClip);

    // Drag right
    if (box) {
      await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5, {
        steps: 8,
      });
      await page.mouse.up();
    }
    const rightPos = Number(await slider.getAttribute('data-slider-position'));
    expect(rightPos).toBeGreaterThan(72);

    // Keyboard arrow control on handle
    const handle = slider.getByTestId('compare-slider-handle');
    await handle.focus();
    await page.keyboard.press('ArrowLeft');
    const afterKeyPos = Number(await slider.getAttribute('data-slider-position'));
    expect(afterKeyPos).toBeLessThan(rightPos);

    errors.assertClean();
  });

  test('Editor supports slash command block insertion, real PNG->WebP upload, and reload draft persistence', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    // Enter editor frictionlessly via Floating Dock "新建"
    await page.getByTestId('dock-new-cta').click();
    await page.waitForURL('**/editor**');
    // Switch from default visual Beats mode to Source DSL mode to test slash command typing
    await page.getByTestId('editor-mode-dsl').click();
    await expect(page.getByTestId('dsl-editor-textarea')).toBeVisible();

    // Ensure seed query param was cleaned to /editor for safe reload persistence
    await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search).toBe('/editor');

    // Trigger `/` slash command menu in textarea and insert MetricStrip block
    const textarea = page.getByTestId('dsl-editor-textarea');
    await textarea.click();
    await page.keyboard.press('Meta+ArrowDown').catch(() => {});
    const currentLen = await textarea.evaluate((el) => {
      const ta = el as HTMLTextAreaElement;
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
      return ta.value.length;
    });
    expect(currentLen).toBeGreaterThan(10);

    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await page.keyboard.type('/');

    const slashMenu = page.getByTestId('slash-command-menu');
    await expect(slashMenu).toBeVisible();
    await page.getByTestId('slash-item-metric-strip').click();
    await expect(slashMenu).toBeHidden();

    const previewViewport = page.getByTestId('editor-preview-viewport');
    await expect(
      previewViewport.locator('[data-block-type="metric-strip"]')
    ).toBeVisible();
    await expect(previewViewport).toContainText('12,800');

    // Generate a real 240x160 PNG with alpha channel and upload via /api/upload
    const pngBuffer = await sharp({
      create: {
        width: 240,
        height: 160,
        channels: 4,
        background: { r: 184, g: 58, b: 45, alpha: 0.92 },
      },
    })
      .png()
      .toBuffer();

    const uploadResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/upload') && res.request().method() === 'POST'
    );

    await page.getByTestId('editor-image-input').setInputFiles({
      name: 'byline-studio-sample.png',
      mimeType: 'image/png',
      buffer: pngBuffer,
    });

    const uploadRes = await uploadResponsePromise;
    expect(uploadRes.status()).toBe(200);
    const uploadJson = (await uploadRes.json()) as {
      url: string;
      filename: string;
      width: number;
      height: number;
      mimeType: string;
    };
    expect(uploadJson.url).toMatch(/^\/api\/media\/media-[a-f0-9-]+\.webp$/);
    expect(uploadJson.mimeType).toBe('image/webp');
    expect(uploadJson.width).toBe(240);
    expect(uploadJson.height).toBe(160);

    // Verify WebP file physically exists on disk in data/uploads
    const diskPath = path.join(process.cwd(), 'data', 'uploads', uploadJson.filename);
    expect(fs.existsSync(diskPath)).toBe(true);

    // Verify uploaded image renders visibly in right-hand live preview
    const uploadedImg = previewViewport.locator(`img[src="${uploadJson.url}"]`).first();
    await expect(uploadedImg).toBeVisible();
    await expect
      .poll(async () =>
        uploadedImg.evaluate((img) => (img as HTMLImageElement).naturalWidth)
      )
      .toBe(240);

    // Toggle 375px mobile preview frame on desktop and verify zero horizontal overflow AND full-width Bento cards
    await page.getByTestId('viewport-mobile').click();
    await expect(previewViewport).toHaveAttribute('data-viewport-mode', 'mobile');
    const mobileFrameCheck = await previewViewport.evaluate((el) => {
      const bentoCards = Array.from(el.querySelectorAll('[data-testid="bento-card"]'));
      const bentoWidths = bentoCards.map((c) => Math.round(c.getBoundingClientRect().width));
      return {
        clientWidth: el.clientWidth,
        scrollWidth: el.scrollWidth,
        bentoWidths,
      };
    });
    expect(mobileFrameCheck.clientWidth).toBeLessThanOrEqual(375);
    expect(mobileFrameCheck.scrollWidth).toBeLessThanOrEqual(
      mobileFrameCheck.clientWidth + 1
    );
    expect(mobileFrameCheck.bentoWidths.length).toBeGreaterThan(0);
    for (const w of mobileFrameCheck.bentoWidths) {
      expect(w, `Bento card width ${w}px was crushed inside 375px preview`).toBeGreaterThanOrEqual(260);
    }

    // Reload browser and verify both slash-inserted block AND uploaded WebP image persist cleanly
    await page.reload({ waitUntil: 'load' });
    await expect(
      page.getByTestId('editor-preview-viewport').locator('[data-block-type="metric-strip"]')
    ).toBeVisible();
    await expect(page.getByTestId('editor-preview-viewport')).toContainText('12,800');

    const persistedImg = page
      .getByTestId('editor-preview-viewport')
      .locator(`img[src="${uploadJson.url}"]`)
      .first();
    await expect(persistedImg).toBeVisible();
    await expect
      .poll(async () =>
        persistedImg.evaluate((img) => (img as HTMLImageElement).naturalWidth)
      )
      .toBe(240);

    errors.assertClean();
  });

  test('375px mobile viewport has zero horizontal overflow across all showcases, themes, and editor', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const assertNoOverflow = async (label: string) => {
      const dims = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        docScrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
      }));
      expect(
        dims.docScrollWidth,
        `${label}: docScrollWidth (${dims.docScrollWidth}) > innerWidth (${dims.innerWidth})`
      ).toBeLessThanOrEqual(dims.innerWidth);
      expect(
        dims.bodyScrollWidth,
        `${label}: bodyScrollWidth (${dims.bodyScrollWidth}) > innerWidth (${dims.innerWidth})`
      ).toBeLessThanOrEqual(dims.innerWidth);
    };

    for (const storyId of [
      'build-in-public',
      'interaction-portfolio',
      'three-second-hook',
    ]) {
      await page.getByTestId(`dock-story-${storyId}`).click();
      await assertNoOverflow(`landing story=${storyId}`);
    }

    for (const themeId of ['editorial', 'swiss', 'keynote', 'gallery']) {
      await page.getByTestId(`dock-theme-${themeId}`).click();
      await assertNoOverflow(`landing theme=${themeId}`);
    }

    // Check /editor at 375px mobile viewport
    await page.goto('/editor', { waitUntil: 'networkidle' });
    await assertNoOverflow('editor mobile edit pane');
    await page.getByTestId('mobile-tab-preview').click();
    await assertNoOverflow('editor mobile preview pane');

    errors.assertClean();
  });
});
