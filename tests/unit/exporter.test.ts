import { describe, expect, it } from 'vitest';
import { parseStoryDsl } from '@/core/dsl';
import { compileStandaloneHtml } from '@/core/exporter/compileStandaloneHtml';
import { getShowcaseTemplateById } from '@/core/templates';

describe('Byline Standalone Offline HTML Compiler', () => {
  it('compiles a full story with all 7 blocks, theme tokens, East Asian lang attributes, and inlined asset Data URIs', () => {
    const tpl = getShowcaseTemplateById('build-in-public', 'ko');
    const doc = parseStoryDsl(tpl.dsl);

    const html = compileStandaloneHtml(doc, {
      locale: 'ko',
      themeOverride: 'swiss',
      assetMap: {
        '/demo/swiss-cover.webp': 'data:image/webp;base64,UklGRkAAAABXRUJQ',
        '/demo/editorial-seal.png': 'data:image/png;base64,iVBORw0KGgo=',
      },
    });

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('lang="ko"');
    expect(html).toContain('data-byline-locale="ko"');
    expect(html).toContain('data-byline-theme="swiss"');
    expect(html).toContain('word-break: keep-all');
    expect(html).toContain('line-break: strict');
    expect(html).toContain('data:image/webp;base64,UklGRkAAAABXRUJQ');
    expect(html).toContain('data-testid="compare-slider"');
    expect(html).toContain('data-testid="bento-card"');
    expect(html).toContain('data-testid="spotlight-pin"');
    expect(html).toContain('data-testid="timeline-node"');
    expect(html).toContain('data-testid="standalone-lightbox"');
    expect(html).toContain('data-testid="auto-glide-trigger"');

    // Also verify EditorialSwitch compiles cleanly from interaction-portfolio
    const portfolioTpl = getShowcaseTemplateById('interaction-portfolio', 'ja');
    const portfolioHtml = compileStandaloneHtml(parseStoryDsl(portfolioTpl.dsl), {
      locale: 'ja',
      themeOverride: 'gallery',
    });
    expect(portfolioHtml).toContain('data-testid="switch-deck-tab"');
    expect(portfolioHtml).toContain('data-testid="switch-deck-panel"');
  });

  it('escapes HTML and script injection safely in titles, quotes, and prose', () => {
    const maliciousDsl = `---
title: Safe <script>alert("xss")</script> Title
theme: editorial
---

:::hero
title: Hello <img src=x onerror=alert(1)>
:::

Paragraph with <script>evil()</script> inside.
`;
    const doc = parseStoryDsl(maliciousDsl);
    const html = compileStandaloneHtml(doc, { locale: 'en' });

    expect(html).not.toContain('<script>alert("xss")</script>');
    expect(html).not.toContain('<script>evil()</script>');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });
});
