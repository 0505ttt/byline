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

test.describe('Milestone 1.5 — Bespoke Visuals & 4-Locale i18n E2E', () => {
  test('All bespoke WebP plates and transparent PNG seal load with naturalWidth > 0 across 3 showcases', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    for (const storyId of [
      'build-in-public',
      'interaction-portfolio',
      'three-second-hook',
    ]) {
      await page.getByTestId(`dock-story-${storyId}`).click();
      await page.waitForTimeout(250);

      const imageStats = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(
          imgs.map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((resolve) => {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                })
          )
        );
        return imgs.map((img) => ({
          src: img.getAttribute('src') || '',
          complete: img.complete,
          naturalWidth: img.naturalWidth,
        }));
      });

      expect(imageStats.length).toBeGreaterThanOrEqual(6);
      for (const img of imageStats) {
        expect(img.src, `Legacy SVG found in ${storyId}: ${img.src}`).not.toContain('.svg');
        expect(img.complete, `Image not complete: ${img.src}`).toBe(true);
        expect(img.naturalWidth, `Broken image naturalWidth=0: ${img.src}`).toBeGreaterThan(0);
      }
    }

    // Verify theme atmosphere texture files return HTTP 200
    for (const tex of [
      '/demo/textures/editorial-paper.webp',
      '/demo/textures/keynote-glow.webp',
      '/demo/textures/gallery-plaster.webp',
      '/demo/editorial-seal.png',
    ]) {
      const res = await page.request.get(tex);
      expect(res.status(), `Failed loading ${tex}`).toBe(200);
      expect((await res.body()).byteLength).toBeGreaterThan(500);
    }

    errors.assertClean();
  });

  test('Switches zh / en / ja / ko seamlessly on landing page with East Asian CSS rules and zero-hydration reload persistence', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    const expectations: Array<{
      locale: 'zh' | 'en' | 'ja' | 'ko';
      htmlLang: string;
      h1Substr: string;
      remixText: string;
      colophonSubstr: string;
    }> = [
      {
        locale: 'zh',
        htmlLang: 'zh-CN',
        h1Substr: '公开建造日志',
        remixText: '以此骨架创作',
        colophonSubstr: '发布于 Byline',
      },
      {
        locale: 'en',
        htmlLang: 'en',
        h1Substr: 'Build-in-Public Chronicle',
        remixText: 'Remix Structure',
        colophonSubstr: 'Published on Byline',
      },
      {
        locale: 'ja',
        htmlLang: 'ja',
        h1Substr: '公開ビルド日誌',
        remixText: 'この構成で作成',
        colophonSubstr: 'Byline で公開',
      },
      {
        locale: 'ko',
        htmlLang: 'ko',
        h1Substr: '공개 빌드 일지',
        remixText: '이 구조로 시작',
        colophonSubstr: 'Byline에 게시됨',
      },
    ];

    const storyRenderer = page.getByTestId('story-renderer');

    for (const exp of expectations) {
      await page.getByTestId(`dock-locale-${exp.locale}`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', exp.htmlLang);
      await expect(storyRenderer).toHaveAttribute('data-byline-locale', exp.locale);
      await expect(page.locator('h1')).toContainText(exp.h1Substr);
      await expect(page.getByTestId('dock-remix-cta')).toContainText(exp.remixText);
      await expect(page.getByTestId('story-colophon')).toContainText(exp.colophonSubstr);

      const typoRules = await storyRenderer.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { wordBreak: cs.wordBreak, lineBreak: cs.lineBreak };
      });
      if (exp.locale === 'ko') {
        expect(typoRules.wordBreak).toBe('keep-all');
      }
      if (exp.locale === 'ja' || exp.locale === 'zh') {
        expect(typoRules.lineBreak).toBe('strict');
      }
    }

    // Reload while in Korean and verify SSR cookie persistence with zero hydration warnings
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
    await expect(page.locator('h1')).toContainText('공개 빌드 일지');

    // Switch to Japanese, reload, verify SSR persistence
    await page.getByTestId('dock-locale-ja').click();
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.locator('h1')).toContainText('公開ビルド日誌');

    errors.assertClean();
  });

  test('Editor localizes UI & slash menu across 4 languages while strictly preserving user-edited draft text', async ({
    page,
  }) => {
    const errors = attachStrictErrorCollectors(page);
    await page.goto('/editor?new=1', { waitUntil: 'networkidle' });
    // Switch from default visual Beats mode to Source DSL mode to test slash menu & textarea preservation
    await page.getByTestId('editor-mode-dsl').click();

    // Switch to English before editing -> untouched blank starter switches to English
    await page.getByTestId('editor-locale-en').click();
    await expect(page.getByTestId('open-slash-button')).toContainText('Insert (/)');
    await expect(page.getByTestId('editor-preview-viewport')).toContainText(
      'Write a Headline Worth Stopping For'
    );

    // Open slash menu in English
    await page.getByTestId('open-slash-button').click();
    await expect(page.getByTestId('slash-item-metric-strip')).toContainText(
      'MetricStrip Counters'
    );
    await page.keyboard.press('Escape');

    // User types custom content (marks draft as dirty)
    const textarea = page.getByTestId('dsl-editor-textarea');
    const customMarker = 'USER_AUTHORED_ORIGINAL_PARAGRAPH_2026';
    const currentVal = await textarea.inputValue();
    await textarea.fill(`${currentVal}\n\n${customMarker}\n`);
    await expect(page.getByTestId('editor-preview-viewport')).toContainText(
      customMarker
    );

    // Switch language to Japanese then Korean -> UI localizes, user text is NEVER overwritten
    await page.getByTestId('editor-locale-ja').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.getByTestId('open-slash-button')).toContainText('ブロック (/)');
    await expect(textarea).toHaveValue(new RegExp(customMarker));
    await expect(page.getByTestId('editor-preview-viewport')).toContainText(
      customMarker
    );

    await page.getByTestId('editor-locale-ko').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
    await expect(page.getByTestId('open-slash-button')).toContainText('블록 삽입 (/)');
    await expect(textarea).toHaveValue(new RegExp(customMarker));
    await expect(page.getByTestId('editor-preview-viewport')).toContainText(
      customMarker
    );

    errors.assertClean();
  });

  test('375px mobile viewport has zero horizontal overflow across all 4 locales x 4 themes on landing & editor', async ({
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

    for (const loc of ['zh', 'en', 'ja', 'ko'] as const) {
      await page.getByTestId(`dock-locale-${loc}`).click();
      for (const theme of ['editorial', 'swiss', 'keynote', 'gallery'] as const) {
        await page.getByTestId(`dock-theme-${theme}`).click();
        await assertNoOverflow(`landing 375px locale=${loc} theme=${theme}`);
      }
    }

    await page.goto('/editor', { waitUntil: 'networkidle' });
    for (const loc of ['zh', 'en', 'ja', 'ko'] as const) {
      await page.getByTestId(`editor-locale-compact-${loc}`).click();
      await assertNoOverflow(`editor 375px edit locale=${loc}`);
      await page.getByTestId('mobile-tab-preview').click();
      await assertNoOverflow(`editor 375px preview locale=${loc}`);
      await page.getByTestId('mobile-tab-edit').click();
    }

    errors.assertClean();
  });
});
