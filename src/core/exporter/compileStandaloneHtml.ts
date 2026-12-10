import type {
  AnnotatedSpotlightBlockNode,
  BentoShowcaseBlockNode,
  ChapterBreakBlockNode,
  CompareSliderBlockNode,
  EditorialSwitchBlockNode,
  HeroBlockNode,
  InteractiveTimelineBlockNode,
  MetricStripBlockNode,
  ProseBlockNode,
  PullQuoteBlockNode,
  StickySplitBlockNode,
  StoryBlock,
  StoryDocument,
  ThemeId,
} from '@/core/dsl';
import { getDictionary, LOCALE_META, type Locale } from '@/core/i18n';
import { getThemeCssVarRecord, getThemeTokens } from '@/core/themes';
import { STANDALONE_RUNTIME_JS } from './runtimeScript';

export interface CompileStandaloneOptions {
  locale: Locale;
  themeOverride?: ThemeId;
  assetMap?: Record<string, string>;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(input: string): string {
  return escapeHtml(input);
}

function resolveAsset(
  url: string | undefined,
  assetMap: Record<string, string>
): string {
  if (!url) return '';
  if (assetMap[url]) return assetMap[url];
  return url;
}

function renderInlineMarkdownToHtml(text: string): string {
  const escaped = escapeHtml(text);
  // Process links, bold, inline code, italic on already-escaped text
  return escaped
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="byline-link">$1</a>'
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="byline-strong">$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="byline-code">$1</code>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function renderHero(
  block: HeroBlockNode,
  themeName: string,
  assetMap: Record<string, string>
): string {
  const eyebrow = block.eyebrow || `FEATURE STORY · ${themeName.toUpperCase()}`;
  const mediaSrc = resolveAsset(block.media, assetMap);
  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="hero" class="b-wrap b-hero">
  <div class="b-hero-rail">
    <span class="byline-mono b-accent b-eyebrow">${escapeHtml(eyebrow)}</span>
    ${block.meta ? `<span class="byline-mono b-muted b-meta">${escapeHtml(block.meta)}</span>` : ''}
  </div>
  <div class="b-hero-head">
    <h1 class="byline-display b-h1">${escapeHtml(block.title)}</h1>
    ${block.subtitle ? `<p class="b-subtitle">${escapeHtml(block.subtitle)}</p>` : ''}
  </div>
  ${
    mediaSrc
      ? `<figure class="b-hero-fig">
    <div class="b-frame b-aspect-16-10"><img src="${escapeAttr(mediaSrc)}" alt="${escapeAttr(block.caption || block.title)}" class="b-img-cover" /></div>
    ${block.caption ? `<figcaption class="byline-mono b-muted b-cap">${escapeHtml(block.caption)}</figcaption>` : ''}
  </figure>`
      : ''
  }
</section>`;
}

function renderStickySplit(
  block: StickySplitBlockNode,
  assetMap: Record<string, string>
): string {
  const isRight = block.layout === 'media-right';
  const mediaFrames = block.steps
    .map((step, idx) => {
      const src = resolveAsset(step.media, assetMap);
      return `<div class="b-sticky-media" data-sticky-media-index="${idx}" data-media-active="${idx === 0 ? 'true' : 'false'}">
        ${
          src
            ? `<img src="${escapeAttr(src)}" alt="${escapeAttr(step.title)}" class="b-img-cover" />`
            : `<div class="b-sticky-fallback"><span class="byline-mono b-accent">${escapeHtml(step.tag || `STEP ${idx + 1}`)}</span><p class="byline-display">${escapeHtml(step.title)}</p></div>`
        }
      </div>`;
    })
    .join('\n');

  const stepsHtml = block.steps
    .map((step, idx) => {
      const src = resolveAsset(step.media, assetMap);
      const tagText = step.tag || `STEP ${String(idx + 1).padStart(2, '0')}`;
      return `<div class="b-sticky-step" data-step-index="${idx}" data-step-tag="${escapeAttr(tagText)}" data-step-active="${idx === 0 ? 'true' : 'false'}">
        ${
          src
            ? `<div class="b-sticky-mobile-img b-frame b-aspect-16-10"><img src="${escapeAttr(src)}" alt="${escapeAttr(step.title)}" class="b-img-cover" /></div>`
            : ''
        }
        <span class="byline-mono b-accent b-eyebrow">${escapeHtml(tagText)}</span>
        <h3 class="byline-display b-h3">${escapeHtml(step.title)}</h3>
        ${step.body ? `<p class="b-step-body">${escapeHtml(step.body)}</p>` : ''}
      </div>`;
    })
    .join('\n');

  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="sticky-split" class="b-wrap b-pad-lg">
  <div class="b-sticky-grid ${isRight ? 'b-sticky-right' : ''}">
    <div class="b-sticky-stage">
      <div class="b-frame b-aspect-4-3 b-sticky-frame">
        <div class="byline-mono b-sticky-badge" data-sticky-badge>01 / ${String(block.steps.length).padStart(2, '0')}</div>
        ${mediaFrames}
      </div>
    </div>
    <div class="b-sticky-col">${stepsHtml}</div>
  </div>
</section>`;
}

function renderMetricStrip(block: MetricStripBlockNode, isSwiss: boolean): string {
  const cols = Math.min(Math.max(block.items.length, 1), 4);
  const cells = block.items
    .map(
      (item) => `<div class="b-metric-cell ${isSwiss ? 'b-metric-swiss' : ''}">
      <div class="byline-mono b-metric-val" data-metric-raw="${escapeAttr(item.value)}">${escapeHtml(item.value)}</div>
      <div class="b-metric-label">${escapeHtml(item.label)}</div>
      ${item.delta ? `<div class="byline-mono b-accent b-metric-delta">${escapeHtml(item.delta)}</div>` : ''}
    </div>`
    )
    .join('\n');

  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="metric-strip" class="b-wrap b-pad-md">
  <div class="b-metrics-grid" style="--metric-cols:${cols}">${cells}</div>
</section>`;
}

function renderCompareSlider(
  block: CompareSliderBlockNode,
  assetMap: Record<string, string>,
  compareAria: string
): string {
  const beforeSrc = resolveAsset(block.beforeMedia, assetMap);
  const afterSrc = resolveAsset(block.afterMedia, assetMap);
  const pct = Math.max(2, Math.min(98, block.initial));
  const clipRight = (100 - pct).toFixed(2);

  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="compare-slider" class="b-wrap b-pad-md">
  <figure class="b-fig-reset">
    <div class="b-frame b-aspect-16-10 b-compare-stage" data-testid="compare-slider" data-slider-position="${pct.toFixed(1)}">
      <div class="b-abs-fill">${afterSrc ? `<img src="${escapeAttr(afterSrc)}" alt="${escapeAttr(block.afterLabel)}" draggable="false" class="b-img-cover b-no-ptr" />` : ''}</div>
      <div class="b-abs-fill" data-testid="compare-before-layer" style="clip-path:inset(0 ${clipRight}% 0 0);will-change:clip-path">${beforeSrc ? `<img src="${escapeAttr(beforeSrc)}" alt="${escapeAttr(block.beforeLabel)}" draggable="false" class="b-img-cover b-no-ptr" />` : ''}</div>
      <div class="byline-mono b-compare-tag b-tag-left">${escapeHtml(block.beforeLabel)}</div>
      <div class="byline-mono b-compare-tag b-tag-right">${escapeHtml(block.afterLabel)}</div>
      <div class="b-compare-line" data-compare-line style="left:${pct}%"></div>
      <div role="slider" tabindex="0" data-testid="compare-slider-handle" aria-label="${escapeAttr(compareAria)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" class="b-compare-handle byline-mono" style="left:${pct}%">‹ ›</div>
    </div>
    ${
      block.caption
        ? `<figcaption class="byline-mono b-muted b-cap-row"><span>${escapeHtml(block.caption)}</span><span data-compare-readout>${Math.round(pct)}% / ${Math.round(100 - pct)}%</span></figcaption>`
        : ''
    }
  </figure>
</section>`;
}

function renderBentoShowcase(
  block: BentoShowcaseBlockNode,
  assetMap: Record<string, string>,
  zoomLabel: string
): string {
  const hasWide = block.items.some((item) => item.span === 'wide');
  const cards = block.items
    .map((item, idx) => {
      const src = resolveAsset(item.media, assetMap);
      let spanCls = 'b-bento-normal';
      if (block.items.length === 1) spanCls = 'b-bento-full';
      else if (!hasWide) spanCls = 'b-bento-half';
      else if (item.span === 'wide') spanCls = 'b-bento-wide';
      else if (
        block.items.length === 3 &&
        idx > 0 &&
        block.items[0].span === 'wide'
      ) {
        spanCls = idx === 1 ? 'b-bento-normal' : 'b-bento-full';
      }
      return `<button type="button" data-testid="bento-card" data-bento-src="${escapeAttr(src)}" data-bento-title="${escapeAttr(item.title)}" data-bento-caption="${escapeAttr(item.caption || '')}" class="b-bento-card ${spanCls}">
        <div class="b-aspect-16-10 b-bento-img-wrap">${src ? `<img src="${escapeAttr(src)}" alt="${escapeAttr(item.title)}" class="b-img-cover" />` : ''}</div>
        <div class="b-bento-body">
          <div class="b-bento-head"><h4 class="byline-display b-h4">${escapeHtml(item.title)}</h4><span class="byline-mono b-accent b-zoom">${escapeHtml(zoomLabel)}</span></div>
          ${item.caption ? `<p class="b-bento-cap">${escapeHtml(item.caption)}</p>` : ''}
        </div>
      </button>`;
    })
    .join('\n');

  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="bento-showcase" class="b-wrap b-pad-md">
  <div class="b-bento-grid">${cards}</div>
  ${block.caption ? `<p class="byline-mono b-muted b-cap">${escapeHtml(block.caption)}</p>` : ''}
</section>`;
}

function renderPullQuote(block: PullQuoteBlockNode, theme: ThemeId): string {
  const centered = theme === 'keynote' || theme === 'editorial';
  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="pull-quote" class="b-quote-wrap">
  <blockquote class="b-quote ${centered ? 'b-quote-center' : 'b-quote-left'}">
    <p class="byline-display b-quote-text">“${escapeHtml(block.quote)}”</p>
    ${
      block.author || block.role
        ? `<footer class="byline-mono b-muted b-quote-foot">${block.author ? `<span class="b-primary">— ${escapeHtml(block.author)}</span>` : ''}${block.role ? ` <span>· ${escapeHtml(block.role)}</span>` : ''}</footer>`
        : ''
    }
  </blockquote>
</section>`;
}

function renderChapterBreak(block: ChapterBreakBlockNode): string {
  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="chapter-break" class="b-wrap b-chapter">
  <div class="b-chapter-rail">
    <span class="byline-mono b-accent b-chapter-num">CHAPTER ${escapeHtml(block.number)}</span>
    <span class="b-hairline-flex"></span>
  </div>
  <h2 class="byline-display b-h2">${escapeHtml(block.title)}</h2>
  ${block.subtitle ? `<p class="b-chapter-sub">${escapeHtml(block.subtitle)}</p>` : ''}
</section>`;
}

function renderSpotlight(
  block: AnnotatedSpotlightBlockNode,
  assetMap: Record<string, string>
): string {
  const src = resolveAsset(block.media, assetMap);
  const first = block.spots[0];
  const pinsHtml = block.spots
    .map((spot, idx) => {
      const badge = spot.label || String(idx + 1).padStart(2, '0');
      return `<button type="button" class="b-spot-pin byline-mono" data-testid="spotlight-pin" data-pin-index="${idx}" data-pin-active="${idx === 0 ? 'true' : 'false'}" data-spot-badge="${escapeAttr(badge)}" data-spot-title="${escapeAttr(spot.title)}" data-spot-body="${escapeAttr(spot.body)}" data-spot-x="${spot.x}" data-spot-y="${spot.y}" aria-expanded="${idx === 0 ? 'true' : 'false'}" style="left:${spot.x}%;top:${spot.y}%">${escapeHtml(badge)}</button>`;
    })
    .join('\n');

  const pillsHtml = block.spots
    .map((spot, idx) => {
      const badge = spot.label || String(idx + 1).padStart(2, '0');
      return `<button type="button" class="b-spot-pill" data-testid="spotlight-index-pill" data-pill-index="${idx}" aria-pressed="${idx === 0 ? 'true' : 'false'}"><span class="byline-mono b-spot-pill-num">${escapeHtml(badge)}</span><span>${escapeHtml(spot.title)}</span></button>`;
    })
    .join('\n');

  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="spotlight" class="b-wrap b-pad-md">
  ${
    block.eyebrow || block.title
      ? `<div class="b-sec-head">${block.eyebrow ? `<span class="byline-mono b-accent b-eyebrow">${escapeHtml(block.eyebrow)}</span>` : ''}${block.title ? `<h3 class="byline-display b-h3">${escapeHtml(block.title)}</h3>` : ''}</div>`
      : ''
  }
  <figure class="b-fig-reset">
    <div class="b-frame b-aspect-16-10 b-spot-stage" data-testid="spotlight-stage">
      ${src ? `<img src="${escapeAttr(src)}" alt="${escapeAttr(block.title || block.caption || 'Spotlight')}" class="b-img-cover b-no-ptr" />` : ''}
      ${pinsHtml}
    </div>
    ${
      first
        ? `<div class="b-spot-card" data-testid="spotlight-card">
      <div class="byline-mono b-accent b-spot-card-meta" data-spot-card-meta>${escapeHtml(first.label || '01')} / ${String(block.spots.length).padStart(2, '0')}</div>
      <h4 class="byline-display b-h4" data-spot-card-title>${escapeHtml(first.title)}</h4>
      <p class="b-spot-card-body" data-spot-card-body>${escapeHtml(first.body)}</p>
    </div>`
        : ''
    }
    <div class="b-spot-pills">${pillsHtml}</div>
    ${block.caption ? `<figcaption class="byline-mono b-muted b-cap">${escapeHtml(block.caption)}</figcaption>` : ''}
  </figure>
</section>`;
}

function renderTimeline(
  block: InteractiveTimelineBlockNode,
  assetMap: Record<string, string>
): string {
  const nodesHtml = block.items
    .map(
      (item, idx) => `<button type="button" role="tab" class="b-tl-node" data-testid="timeline-node" data-node-index="${idx}" aria-selected="${idx === 0 ? 'true' : 'false'}">
      <div class="b-tl-node-top byline-mono"><span class="b-tl-date">${escapeHtml(item.date)}</span>${item.metric ? `<span class="b-muted">${escapeHtml(item.metric)}</span>` : ''}</div>
      <div class="b-tl-node-title">${escapeHtml(item.title)}</div>
    </button>`
    )
    .join('\n');

  const panelsHtml = block.items
    .map((item, idx) => {
      const src = resolveAsset(item.media, assetMap);
      return `<div class="b-tl-detail" data-testid="timeline-detail" data-tl-panel-index="${idx}" ${idx === 0 ? '' : 'hidden'}>
        <div class="b-tl-detail-top byline-mono"><span class="b-accent">${String(idx + 1).padStart(2, '0')} / ${String(block.items.length).padStart(2, '0')} · ${escapeHtml(item.date)}</span>${item.metric ? `<span class="b-tl-metric">${escapeHtml(item.metric)}</span>` : ''}</div>
        <h4 class="byline-display b-h3">${escapeHtml(item.title)}</h4>
        ${item.body ? `<p class="b-step-body">${escapeHtml(item.body)}</p>` : ''}
        ${src ? `<div class="b-frame b-aspect-16-10 b-tl-media"><img src="${escapeAttr(src)}" alt="${escapeAttr(item.title)}" class="b-img-cover" /></div>` : ''}
      </div>`;
    })
    .join('\n');

  const initialRatio = block.items.length > 0 ? (1 / block.items.length).toFixed(4) : '1';
  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="timeline" class="b-wrap b-pad-md">
  ${
    block.eyebrow || block.title
      ? `<div class="b-sec-head">${block.eyebrow ? `<span class="byline-mono b-accent b-eyebrow">${escapeHtml(block.eyebrow)}</span>` : ''}${block.title ? `<h3 class="byline-display b-h3">${escapeHtml(block.title)}</h3>` : ''}</div>`
      : ''
  }
  <div class="b-tl-grid">
    <div class="b-tl-rail">
      <div class="b-tl-track"><div class="b-tl-progress" data-tl-progress style="transform:scaleY(${initialRatio})"></div></div>
      <div class="b-tl-nodes" role="tablist">${nodesHtml}</div>
    </div>
    <div class="b-tl-stage">${panelsHtml}</div>
  </div>
</section>`;
}

function renderSwitchDeck(
  block: EditorialSwitchBlockNode,
  assetMap: Record<string, string>
): string {
  const tabsHtml = block.tabs
    .map(
      (tab, idx) => `<button type="button" role="tab" class="b-sw-tab" data-testid="switch-deck-tab" data-tab-index="${idx}" aria-selected="${idx === 0 ? 'true' : 'false'}">${escapeHtml(tab.label)}</button>`
    )
    .join('\n');

  const panelsHtml = block.tabs
    .map((tab, idx) => {
      const src = resolveAsset(tab.media, assetMap);
      return `<div class="b-sw-panel ${src ? 'b-sw-split' : ''}" role="tabpanel" data-testid="switch-deck-panel" data-sw-panel-index="${idx}" ${idx === 0 ? '' : 'hidden'}>
        <div class="b-sw-copy">
          <span class="byline-mono b-accent b-eyebrow">${String(idx + 1).padStart(2, '0')} · ${escapeHtml(tab.label)}</span>
          <h4 class="byline-display b-h3">${escapeHtml(tab.title)}</h4>
          ${tab.body ? `<p class="b-step-body">${escapeHtml(tab.body)}</p>` : ''}
          ${tab.metric ? `<div class="b-sw-metric"><div class="byline-mono b-sw-metric-val">${escapeHtml(tab.metric)}</div>${tab.metricLabel ? `<div class="byline-mono b-muted b-sw-metric-lbl">${escapeHtml(tab.metricLabel)}</div>` : ''}</div>` : ''}
        </div>
        ${src ? `<figure class="b-sw-media b-fig-reset"><div class="b-frame b-aspect-16-10"><img src="${escapeAttr(src)}" alt="${escapeAttr(tab.title)}" class="b-img-cover" /></div>${tab.caption ? `<figcaption class="byline-mono b-muted b-cap">${escapeHtml(tab.caption)}</figcaption>` : ''}</figure>` : ''}
      </div>`;
    })
    .join('\n');

  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="switch-deck" class="b-wrap b-pad-md">
  <div class="b-sw-head">
    <div>${block.eyebrow ? `<span class="byline-mono b-accent b-eyebrow">${escapeHtml(block.eyebrow)}</span>` : ''}${block.title ? `<h3 class="byline-display b-h3">${escapeHtml(block.title)}</h3>` : ''}</div>
    <div class="b-sw-tablist" role="tablist" data-testid="switch-deck-tablist">${tabsHtml}</div>
  </div>
  <div class="b-sw-box">${panelsHtml}</div>
</section>`;
}

function renderProse(block: ProseBlockNode): string {
  const chunks = block.markdown
    .split(/\n{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);
  const parts = chunks.map((chunk) => {
    if (/^---+$/.test(chunk)) return '<hr class="b-hr" />';
    if (chunk.startsWith('### ')) {
      return `<h4 class="byline-display b-prose-h3">${renderInlineMarkdownToHtml(chunk.slice(4))}</h4>`;
    }
    if (chunk.startsWith('## ')) {
      return `<h3 class="byline-display b-prose-h2">${renderInlineMarkdownToHtml(chunk.slice(3))}</h3>`;
    }
    const lines = chunk.split('\n');
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      const lis = lines
        .map(
          (l) => `<li>${renderInlineMarkdownToHtml(l.replace(/^\s*[-*]\s+/, ''))}</li>`
        )
        .join('');
      return `<ul class="b-list">${lis}</ul>`;
    }
    return `<p class="b-p">${renderInlineMarkdownToHtml(chunk)}</p>`;
  });

  return `<section data-block-id="${escapeAttr(block.id)}" data-block-type="prose" class="b-prose">${parts.join('\n')}</section>`;
}

function renderBlock(
  block: StoryBlock,
  theme: ThemeId,
  themeName: string,
  assetMap: Record<string, string>,
  compareAria: string,
  zoomLabel: string
): string {
  switch (block.type) {
    case 'hero':
      return renderHero(block, themeName, assetMap);
    case 'sticky-split':
      return renderStickySplit(block, assetMap);
    case 'metric-strip':
      return renderMetricStrip(block, theme === 'swiss');
    case 'compare-slider':
      return renderCompareSlider(block, assetMap, compareAria);
    case 'bento-showcase':
      return renderBentoShowcase(block, assetMap, zoomLabel);
    case 'pull-quote':
      return renderPullQuote(block, theme);
    case 'chapter-break':
      return renderChapterBreak(block);
    case 'spotlight':
      return renderSpotlight(block, assetMap);
    case 'timeline':
      return renderTimeline(block, assetMap);
    case 'switch-deck':
      return renderSwitchDeck(block, assetMap);
    case 'prose':
      return renderProse(block);
  }
}

export function compileStandaloneHtml(
  doc: StoryDocument,
  options: CompileStandaloneOptions
): string {
  const locale = options.locale;
  const theme = options.themeOverride ?? doc.frontmatter.theme;
  const assetMap = options.assetMap ?? {};
  const tokens = getThemeTokens(theme);
  const cssVars = getThemeCssVarRecord(theme, locale);
  const dict = getDictionary(locale);
  const htmlLang = LOCALE_META[locale].htmlLang;
  const isDark = tokens.mode === 'dark';

  const cssVarLines = Object.entries(cssVars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');

  const textureUrl = tokens.atmosphere?.textureUrl
    ? resolveAsset(tokens.atmosphere.textureUrl, assetMap)
    : '';
  const sealSrc = resolveAsset('/demo/editorial-seal.png', assetMap);

  const blocksHtml = doc.blocks
    .map((block) =>
      renderBlock(
        block,
        theme,
        tokens.name,
        assetMap,
        dict.blocks.compareAria,
        dict.blocks.zoomLabel
      )
    )
    .join('\n');

  const safeRuntimeScript = STANDALONE_RUNTIME_JS.replace(/<\/script/gi, '<\\/script');

  return `<!DOCTYPE html>
<html lang="${escapeAttr(htmlLang)}" data-byline-locale="${escapeAttr(locale)}" data-byline-theme="${escapeAttr(theme)}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(doc.frontmatter.title)} — Byline</title>
<style>
:root {
${cssVarLines}
}
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility; }
body {
  margin: 0; padding: 0;
  background-color: var(--byline-bg-canvas);
  color: var(--byline-fg-primary);
  font-family: var(--byline-font-body);
  line-height: var(--byline-body-leading);
}
[data-byline-locale="ko"] body, :lang(ko) body { word-break: keep-all; overflow-wrap: break-word; }
[data-byline-locale="ja"] body, [data-byline-locale="zh"] body { line-break: strict; overflow-wrap: break-word; }
.byline-display {
  font-family: var(--byline-font-display);
  letter-spacing: var(--byline-display-tracking);
  line-height: var(--byline-display-leading);
  font-weight: var(--byline-display-weight);
  margin: 0;
}
.byline-mono { font-family: var(--byline-font-mono); font-variant-numeric: tabular-nums; }
.b-accent { color: var(--byline-accent); }
.b-muted { color: var(--byline-fg-muted); }
.b-primary { color: var(--byline-fg-primary); }
.b-stage { position: relative; min-height: 100vh; overflow-x: clip; }
.b-atmosphere {
  position: absolute; inset: 0; z-index: 0; pointer-events: none; user-select: none;
  background-position: top center;
}
.b-progress { position: fixed; top: 0; left: 0; right: 0; height: 2px; z-index: 60; pointer-events: none; }
.b-progress-fill { width: 100%; height: 100%; background: var(--byline-accent); transform-origin: 0% 50%; transform: scaleX(0); will-change: transform; }
.b-content { position: relative; z-index: 10; }
.b-wrap { width: 100%; max-width: 1160px; margin: 0 auto; padding-left: 20px; padding-right: 20px; }
@media (min-width: 640px) { .b-wrap { padding-left: 32px; padding-right: 32px; } }
.b-masthead { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 24px; padding-bottom: 8px; }
.b-wordmark { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; }
.b-wordmark-line { display: inline-block; width: 14px; height: 1px; background: currentColor; opacity: 0.45; }
.b-wordmark-text { font-family: ${tokens.wordmarkVariant === 'sans' ? 'var(--byline-font-body)' : 'var(--byline-font-display)'}; font-weight: ${tokens.wordmarkVariant === 'sans' ? 500 : 600}; letter-spacing: ${tokens.wordmarkVariant === 'sans' ? '-0.04em' : '-0.025em'}; }
.b-glide-btn {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 999px;
  border: 1px solid var(--byline-border); background: ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(23,22,20,0.04)'};
  color: var(--byline-fg-primary); font-size: 11px; cursor: pointer;
}
.b-glide-hud {
  position: fixed; right: 20px; bottom: 20px; z-index: 70;
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 999px;
  border: 1px solid var(--byline-border-strong);
  background: ${isDark ? 'rgba(18,18,21,0.88)' : 'rgba(255,255,255,0.92)'};
  color: var(--byline-fg-primary); backdrop-filter: blur(10px); opacity: 0.65; transition: opacity 200ms ease;
}
.b-glide-hud:hover { opacity: 1; }
.b-glide-hud[hidden], .b-glide-btn[hidden], .b-lightbox[hidden] { display: none !important; }
.b-hud-btn {
  border: 0; background: transparent; color: inherit; padding: 4px 8px; border-radius: 999px;
  font-size: 10px; cursor: pointer;
}
.b-hud-btn[aria-pressed="true"] { background: var(--byline-fg-primary); color: var(--byline-bg-canvas); }
.b-hero { padding-top: 40px; padding-bottom: 56px; }
.b-hero-rail { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 16px; margin-bottom: 36px; border-bottom: 1px solid var(--byline-border); }
.b-eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; font-weight: 500; }
.b-meta { font-size: 11px; letter-spacing: 0.06em; }
.b-hero-head { max-width: 960px; }
.b-h1 { font-size: clamp(2rem, 5.2vw, 4.4rem); }
.b-subtitle { margin: 24px 0 0; max-width: 44rem; font-size: clamp(1.02rem, 1.8vw, 1.3rem); line-height: 1.7; color: var(--byline-fg-secondary); }
.b-hero-fig, .b-fig-reset { margin: 40px 0 0; }
.b-frame { position: relative; width: 100%; overflow: hidden; border: 1px solid var(--byline-border); border-radius: var(--byline-radius-frame); background: var(--byline-bg-surface); }
.b-aspect-16-10 { aspect-ratio: 16 / 10; }
.b-aspect-4-3 { aspect-ratio: 4 / 3; }
.b-img-cover { width: 100%; height: 100%; object-fit: cover; display: block; }
.b-no-ptr { pointer-events: none; user-select: none; }
.b-cap { margin-top: 12px; font-size: 11px; line-height: 1.6; }
.b-cap-row { margin-top: 12px; font-size: 11px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; }
.b-pad-md { padding-top: 36px; padding-bottom: 48px; }
.b-pad-lg { padding-top: 48px; padding-bottom: 64px; }
.b-sticky-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 36px; }
.b-sticky-stage { display: none; }
.b-sticky-mobile-img { display: block; margin-bottom: 20px; }
@media (min-width: 760px) {
  .b-sticky-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 48px; align-items: start; }
  .b-sticky-stage { display: block; grid-column: span 7; position: sticky; top: 64px; }
  .b-sticky-col { grid-column: span 5; }
  .b-sticky-right .b-sticky-stage { order: 2; }
  .b-sticky-right .b-sticky-col { order: 1; }
  .b-sticky-mobile-img { display: none; }
}
.b-sticky-frame { position: relative; }
.b-sticky-badge { position: absolute; top: 16px; left: 16px; z-index: 10; padding: 4px 10px; font-size: 11px; border: 1px solid var(--byline-border); background: var(--byline-bg-canvas); color: var(--byline-fg-primary); }
.b-sticky-media { position: absolute; inset: 0; opacity: 0; transform: scale(0.985); transition: opacity 380ms var(--byline-ease), transform 380ms var(--byline-ease); }
.b-sticky-media[data-media-active="true"] { opacity: 1; transform: scale(1); }
.b-sticky-fallback { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 32px; text-align: center; }
.b-sticky-col { display: flex; flex-direction: column; gap: 40px; }
.b-sticky-step { padding: 28px 0; border-top: 1px solid var(--byline-border); opacity: 0.55; transition: opacity 260ms ease, border-color 260ms ease; cursor: pointer; }
.b-sticky-step[data-step-active="true"] { opacity: 1; border-color: var(--byline-accent); }
.b-h3 { font-size: 1.45rem; margin: 10px 0 12px; }
.b-step-body { margin: 0; font-size: 15.5px; line-height: 1.78; color: var(--byline-fg-secondary); }
.b-metrics-grid { display: grid; grid-template-columns: minmax(0, 1fr); border-top: 1px solid var(--byline-border); border-bottom: 1px solid var(--byline-border); }
@media (min-width: 640px) { .b-metrics-grid { grid-template-columns: repeat(var(--metric-cols, 3), minmax(0, 1fr)); } }
.b-metric-cell { padding: 28px 24px; border-bottom: 1px solid var(--byline-border); }
@media (min-width: 640px) { .b-metric-cell { border-bottom: 0; border-right: 1px solid var(--byline-border); } .b-metric-cell:last-child { border-right: 0; } }
.b-metric-swiss { background: var(--byline-bg-surface); }
.b-metric-val { font-size: clamp(2rem, 4.4vw, 3.4rem); font-weight: 700; letter-spacing: -0.04em; line-height: 1; }
.b-metric-label { margin-top: 12px; font-size: 14px; font-weight: 500; color: var(--byline-fg-secondary); }
.b-metric-delta { margin-top: 8px; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; }
.b-compare-stage { user-select: none; touch-action: none; cursor: ew-resize; }
.b-abs-fill { position: absolute; inset: 0; width: 100%; height: 100%; }
.b-compare-tag { position: absolute; top: 12px; z-index: 10; padding: 4px 10px; font-size: 11px; max-width: 44%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border: 1px solid var(--byline-border); background: var(--byline-bg-canvas); color: var(--byline-fg-primary); pointer-events: none; }
.b-tag-left { left: 12px; }
.b-tag-right { right: 12px; }
.b-compare-line { position: absolute; top: 0; bottom: 0; z-index: 20; width: 2px; background: var(--byline-accent); transform: translateX(-50%); pointer-events: none; }
.b-compare-handle { position: absolute; top: 50%; z-index: 30; width: 40px; height: 40px; border-radius: 999px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--byline-accent); background: var(--byline-bg-canvas); color: var(--byline-fg-primary); transform: translate(-50%, -50%); font-size: 12px; font-weight: 600; }
.b-bento-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
@media (min-width: 640px) {
  .b-bento-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 24px; }
  .b-bento-wide { grid-column: span 7; }
  .b-bento-normal { grid-column: span 5; }
  .b-bento-half { grid-column: span 6; }
  .b-bento-full { grid-column: span 12; }
}
.b-bento-card { text-align: left; padding: 0; border: 1px solid var(--byline-border); border-radius: var(--byline-radius-card); background: var(--byline-bg-surface); color: inherit; overflow: hidden; display: flex; flex-direction: column; cursor: pointer; }
.b-bento-img-wrap { width: 100%; overflow: hidden; }
.b-bento-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 8px; }
.b-bento-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.b-h4 { font-size: 1.05rem; color: var(--byline-fg-primary); }
.b-zoom { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; flex-shrink: 0; }
.b-bento-cap { margin: 0; font-size: 13px; line-height: 1.6; color: var(--byline-fg-secondary); }
.b-quote-wrap { width: 100%; max-width: 920px; margin: 0 auto; padding: 56px 24px; }
.b-quote { margin: 0; }
.b-quote-center { border-top: 1px solid var(--byline-border); border-bottom: 1px solid var(--byline-border); padding: 40px 0; text-align: center; }
.b-quote-left { border-left: 3px solid var(--byline-accent); padding: 8px 0 8px 28px; }
.b-quote-text { font-size: clamp(1.4rem, 3vw, 2.35rem); line-height: 1.38; }
.b-quote-foot { margin-top: 20px; font-size: 12px; }
.b-chapter { padding-top: 64px; padding-bottom: 24px; }
.b-chapter-rail { display: flex; align-items: center; gap: 16px; padding-top: 24px; padding-bottom: 16px; border-top: 1px solid var(--byline-border); }
.b-chapter-num { font-size: 12px; font-weight: 600; letter-spacing: 0.14em; }
.b-hairline-flex { flex: 1; height: 1px; background: var(--byline-border); }
.b-h2 { font-size: clamp(1.6rem, 3.6vw, 2.8rem); max-width: 820px; }
.b-chapter-sub { margin: 12px 0 0; font-size: 17px; max-width: 660px; color: var(--byline-fg-secondary); }
.b-prose { width: 100%; max-width: 740px; margin: 0 auto; padding: 16px 24px; }
.b-p { margin: 0 0 20px; font-size: 17px; line-height: 1.82; color: var(--byline-fg-secondary); }
.b-prose-h2 { font-size: 1.75rem; margin: 24px 0 14px; }
.b-prose-h3 { font-size: 1.35rem; margin: 20px 0 10px; }
.b-list { padding-left: 20px; margin: 0 0 20px; color: var(--byline-fg-secondary); }
.b-hr { border: 0; border-top: 1px solid var(--byline-border); margin: 32px 0; }
.b-strong { color: var(--byline-fg-primary); font-weight: 600; }
.b-code { font-family: var(--byline-font-mono); font-size: 0.88em; padding: 2px 6px; border: 1px solid var(--byline-border); background: var(--byline-bg-surface); color: var(--byline-fg-primary); border-radius: 2px; }
.b-link { color: var(--byline-accent); text-underline-offset: 4px; }
.b-colophon { padding-top: 48px; padding-bottom: 72px; }
.b-colophon-inner { border-top: 1px solid var(--byline-border); padding-top: 24px; text-align: center; font-size: 12px; opacity: 0.72; display: flex; align-items: center; justify-content: center; gap: 8px; }
.b-seal { width: 16px; height: 16px; object-fit: contain; ${isDark ? 'filter: invert(1) brightness(1.15);' : ''} }
.b-lightbox { position: fixed; inset: 0; z-index: 90; background: rgba(0,0,0,0.86); display: flex; align-items: center; justify-content: center; padding: 24px; }
.b-lb-dialog { width: 100%; max-width: 960px; background: #0e0e10; color: #fafafa; border: 1px solid rgba(255,255,255,0.16); overflow: hidden; }
.b-lb-top { display: flex; align-items: center; justify-content: space-between; padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.1); font-size: 12px; }
.b-lb-stage { position: relative; background: #000; display: flex; align-items: center; justify-content: center; max-height: 72vh; }
.b-lb-stage img { max-height: 72vh; max-width: 100%; object-fit: contain; display: block; }
.b-lb-nav { position: absolute; top: 50%; transform: translateY(-50%); border: 1px solid rgba(255,255,255,0.25); background: rgba(0,0,0,0.65); color: #fff; padding: 8px 12px; cursor: pointer; }
.b-lb-prev { left: 12px; }
.b-lb-next { right: 12px; }
.b-lb-cap { padding: 14px 18px; font-size: 13px; color: rgba(255,255,255,0.78); border-top: 1px solid rgba(255,255,255,0.1); }
.b-sec-head { margin-bottom: 24px; max-width: 780px; }
.b-spot-stage { position: relative; }
.b-spot-pin { position: absolute; z-index: 20; width: 32px; height: 32px; border-radius: 999px; transform: translate(-50%,-50%); border: 1px solid var(--byline-border-strong); background: var(--byline-bg-canvas); color: var(--byline-fg-primary); font-size: 11px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(0,0,0,0.22); }
.b-spot-pin[data-pin-active="true"] { background: var(--byline-accent); color: var(--byline-accent-on); border-color: var(--byline-accent); }
.b-spot-card { margin-top: 14px; padding: 18px 20px; border: 1px solid var(--byline-border); background: var(--byline-bg-surface); border-radius: var(--byline-radius-card); }
.b-spot-card-meta { font-size: 11px; letter-spacing: 0.12em; margin-bottom: 6px; }
.b-spot-card-body { margin: 8px 0 0; font-size: 14px; line-height: 1.7; color: var(--byline-fg-secondary); }
.b-spot-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.b-spot-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border: 1px solid var(--byline-border); background: var(--byline-bg-surface); color: var(--byline-fg-secondary); font-size: 12px; border-radius: var(--byline-radius-card); cursor: pointer; }
.b-spot-pill[aria-pressed="true"] { background: var(--byline-accent); color: var(--byline-accent-on); border-color: var(--byline-accent); }
.b-spot-pill-num { font-size: 10px; font-weight: 600; }
.b-tl-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
@media (min-width: 760px) { .b-tl-grid { grid-template-columns: 4fr 8fr; gap: 36px; align-items: start; } }
.b-tl-rail { position: relative; padding-left: 18px; }
.b-tl-track { position: absolute; left: 4px; top: 6px; bottom: 6px; width: 2px; background: var(--byline-border); }
.b-tl-progress { width: 100%; height: 100%; background: var(--byline-accent); transform-origin: 50% 0%; transition: transform 280ms var(--byline-ease); }
.b-tl-nodes { display: flex; flex-direction: column; gap: 10px; }
.b-tl-node { text-align: left; padding: 12px 14px; border: 1px solid var(--byline-border); background: transparent; color: inherit; border-radius: var(--byline-radius-card); cursor: pointer; }
.b-tl-node[aria-selected="true"] { border-color: var(--byline-accent); background: var(--byline-bg-surface); }
.b-tl-node-top { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; }
.b-tl-date { color: var(--byline-accent); }
.b-tl-node-title { margin-top: 6px; font-size: 14px; font-weight: 500; color: var(--byline-fg-primary); }
.b-tl-detail { border: 1px solid var(--byline-border); background: var(--byline-bg-surface); border-radius: var(--byline-radius-frame); padding: 24px; }
.b-tl-detail[hidden], .b-sw-panel[hidden] { display: none !important; }
.b-tl-detail-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--byline-border); font-size: 11px; }
.b-tl-metric { padding: 2px 8px; border: 1px solid var(--byline-border-strong); background: var(--byline-bg-canvas); }
.b-tl-media { margin-top: 20px; }
.b-sw-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
.b-sw-tablist { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; border: 1px solid var(--byline-border); background: var(--byline-bg-surface); border-radius: var(--byline-radius-card); }
.b-sw-tab { border: 0; background: transparent; color: var(--byline-fg-secondary); padding: 6px 14px; font-size: 12px; font-weight: 500; border-radius: var(--byline-radius-card); cursor: pointer; }
.b-sw-tab[aria-selected="true"] { background: var(--byline-accent); color: var(--byline-accent-on); }
.b-sw-box { border: 1px solid var(--byline-border); background: var(--byline-bg-surface); border-radius: var(--byline-radius-frame); padding: 24px; }
.b-sw-split { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; align-items: center; }
@media (min-width: 760px) { .b-sw-split { grid-template-columns: 5fr 7fr; gap: 36px; } }
.b-sw-metric { margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--byline-border); }
.b-sw-metric-val { font-size: 2rem; font-weight: 700; letter-spacing: -0.04em; line-height: 1; }
.b-sw-metric-lbl { margin-top: 6px; font-size: 11px; }
@media (prefers-reduced-motion: reduce) { .b-sticky-media, .b-sticky-step, .b-tl-progress { transition: none; } }
</style>
</head>
<body>
<div class="b-stage">
  ${
    textureUrl && tokens.atmosphere
      ? `<div class="b-atmosphere" style="background-image:url('${escapeAttr(textureUrl)}');background-repeat:${tokens.atmosphere.mode === 'tile' ? 'repeat' : 'no-repeat'};background-size:${tokens.atmosphere.mode === 'tile' ? '640px auto' : '100% auto'};opacity:${tokens.atmosphere.opacity};mix-blend-mode:${tokens.atmosphere.blendMode ?? 'normal'}"></div>`
      : ''
  }
  <div class="b-progress" aria-hidden="true"><div class="b-progress-fill" data-testid="standalone-progress-bar"></div></div>
  <div class="b-content">
    <div class="b-wrap b-masthead">
      <span class="b-wordmark"><span class="b-wordmark-line"></span><span class="b-wordmark-text">Byline</span></span>
      <button type="button" class="b-glide-btn byline-mono" data-testid="auto-glide-trigger">▶ ${escapeHtml(dict.glide.start)}</button>
    </div>
    <main>${blocksHtml}</main>
    <footer class="b-wrap b-colophon">
      <div class="b-colophon-inner byline-mono">
        ${sealSrc ? `<img src="${escapeAttr(sealSrc)}" alt="" aria-hidden="true" class="b-seal" />` : ''}
        <span>${escapeHtml(dict.colophon.publishedOn)} · Standalone Edition</span>
      </div>
    </footer>
  </div>
</div>

<div class="b-glide-hud byline-mono" data-testid="auto-glide-hud" hidden>
  <button type="button" class="b-hud-btn" data-testid="auto-glide-pause-toggle">${escapeHtml(dict.glide.pause)}</button>
  <button type="button" class="b-hud-btn" data-glide-speed="0.75" aria-pressed="false">0.75x</button>
  <button type="button" class="b-hud-btn" data-glide-speed="1" aria-pressed="true">1x</button>
  <button type="button" class="b-hud-btn" data-glide-speed="1.5" aria-pressed="false">1.5x</button>
  <button type="button" class="b-hud-btn" data-testid="auto-glide-exit" aria-label="${escapeAttr(dict.glide.exit)}">✕</button>
</div>

<div class="b-lightbox" role="dialog" aria-modal="true" data-testid="standalone-lightbox" hidden>
  <div class="b-lb-dialog">
    <div class="b-lb-top byline-mono">
      <span data-lb-title></span>
      <button type="button" class="b-hud-btn" data-lb-close aria-label="${escapeAttr(dict.blocks.closeLightbox)}">✕</button>
    </div>
    <div class="b-lb-stage">
      <img data-lb-img alt="" />
      <button type="button" class="b-lb-nav b-lb-prev" data-lb-prev aria-label="${escapeAttr(dict.blocks.prevImage)}">‹</button>
      <button type="button" class="b-lb-nav b-lb-next" data-lb-next aria-label="${escapeAttr(dict.blocks.nextImage)}">›</button>
    </div>
    <div class="b-lb-cap" data-lb-caption></div>
  </div>
</div>

<script>${safeRuntimeScript}</script>
</body>
</html>`;
}
