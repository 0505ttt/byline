import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseStoryDsl } from '@/core/dsl';
import {
  getDictionary,
  LOCALES,
  resolveLocaleFromAcceptLanguage,
} from '@/core/i18n';
import {
  getBlankTemplateDsl,
  getLocalizedShowcaseTemplates,
} from '@/core/templates';
import { THEME_LIST } from '@/core/themes';

describe('Byline 4-Locale i18n & Showcase Template Integrity', () => {
  it('resolves Accept-Language headers cleanly to zh / en / ja / ko', () => {
    expect(resolveLocaleFromAcceptLanguage('zh-CN,zh;q=0.9,en;q=0.8')).toBe('zh');
    expect(resolveLocaleFromAcceptLanguage('en-US,en;q=0.9')).toBe('en');
    expect(resolveLocaleFromAcceptLanguage('ja-JP,ja;q=0.9,en;q=0.8')).toBe('ja');
    expect(resolveLocaleFromAcceptLanguage('ko-KR,ko;q=0.9,en;q=0.8')).toBe('ko');
    expect(resolveLocaleFromAcceptLanguage('fr-FR;q=0.9,ja;q=0.7')).toBe('ja');
    expect(resolveLocaleFromAcceptLanguage(undefined)).toBe('zh');
  });

  it('parses all 4 locales x 3 showcase templates + blank starter and verifies every /demo/ asset exists as WebP/PNG', () => {
    const publicDir = path.join(process.cwd(), 'public');

    for (const locale of LOCALES) {
      const dict = getDictionary(locale);
      expect(dict.colophon.publishedOn.length).toBeGreaterThan(0);
      expect(dict.dock.remixCta.length).toBeGreaterThan(0);

      const templates = getLocalizedShowcaseTemplates(locale);
      expect(templates).toHaveLength(3);

      for (const tpl of templates) {
        expect(tpl.dsl).not.toContain('.svg');
        const doc = parseStoryDsl(tpl.dsl);
        expect(doc.frontmatter.title.length).toBeGreaterThan(5);
        expect(doc.blocks.some((b) => b.type === 'hero')).toBe(true);
        expect(doc.blocks.some((b) => b.type === 'sticky-split')).toBe(true);
        expect(doc.blocks.some((b) => b.type === 'metric-strip')).toBe(true);
        expect(doc.blocks.some((b) => b.type === 'compare-slider')).toBe(true);
        expect(doc.blocks.some((b) => b.type === 'bento-showcase')).toBe(true);
        expect(doc.blocks.some((b) => b.type === 'pull-quote')).toBe(true);
        expect(doc.blocks.some((b) => b.type === 'chapter-break')).toBe(true);

        // Verify all referenced /demo/ media files physically exist on disk
        const mediaPaths = new Set<string>();
        if (doc.frontmatter.coverImage) mediaPaths.add(doc.frontmatter.coverImage);
        for (const block of doc.blocks) {
          if (block.type === 'hero' && block.media) mediaPaths.add(block.media);
          if (block.type === 'sticky-split') {
            block.steps.forEach((s) => s.media && mediaPaths.add(s.media));
          }
          if (block.type === 'compare-slider') {
            mediaPaths.add(block.beforeMedia);
            mediaPaths.add(block.afterMedia);
          }
          if (block.type === 'bento-showcase') {
            block.items.forEach((item) => mediaPaths.add(item.media));
          }
          if (block.type === 'spotlight' && block.media) {
            mediaPaths.add(block.media);
          }
          if (block.type === 'timeline') {
            block.items.forEach((item) => item.media && mediaPaths.add(item.media));
          }
          if (block.type === 'switch-deck') {
            block.tabs.forEach((tab) => tab.media && mediaPaths.add(tab.media));
          }
        }

        for (const rel of mediaPaths) {
          expect(rel.endsWith('.webp')).toBe(true);
          const full = path.join(publicDir, rel.replace(/^\//, ''));
          expect(fs.existsSync(full), `Missing asset ${rel}`).toBe(true);
        }
      }

      // Ensure all 3 new M3.5 interactive blocks appear across the built-in showcase set for every locale
      const allLocaleBlocks = templates.flatMap((tpl) =>
        parseStoryDsl(tpl.dsl).blocks.map((b) => b.type)
      );
      expect(allLocaleBlocks).toContain('spotlight');
      expect(allLocaleBlocks).toContain('timeline');
      expect(allLocaleBlocks).toContain('switch-deck');

      const blankDoc = parseStoryDsl(getBlankTemplateDsl(locale));
      expect(blankDoc.blocks.some((b) => b.type === 'hero')).toBe(true);
    }

    // Verify theme atmosphere textures and transparent seal exist
    for (const theme of THEME_LIST) {
      if (theme.atmosphere?.textureUrl) {
        const full = path.join(
          publicDir,
          theme.atmosphere.textureUrl.replace(/^\//, '')
        );
        expect(fs.existsSync(full), `Missing texture ${theme.atmosphere.textureUrl}`).toBe(
          true
        );
      }
    }
    expect(fs.existsSync(path.join(publicDir, 'demo', 'editorial-seal.png'))).toBe(true);
  });
});
