'use client';

import type { RefObject } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import type { StoryDocument, ThemeId } from '@/core/dsl';
import { LOCALE_META, useLocale, type Locale } from '@/core/i18n';
import { getThemeInlineStyle, getThemeTokens } from '@/core/themes';
import { HeroBlock } from './HeroBlock';
import { StickySplitBlock } from './StickySplitBlock';
import { MetricStripBlock } from './MetricStripBlock';
import { CompareSliderBlock } from './CompareSliderBlock';
import { BentoShowcaseBlock } from './BentoShowcaseBlock';
import { PullQuoteBlock } from './PullQuoteBlock';
import { ChapterBreakBlock } from './ChapterBreakBlock';
import { AnnotatedSpotlightBlock } from './AnnotatedSpotlightBlock';
import { InteractiveTimelineBlock } from './InteractiveTimelineBlock';
import { EditorialSwitchBlock } from './EditorialSwitchBlock';
import { ProseBlock } from './ProseBlock';
import { StoryColophon } from '@/components/chrome/StoryColophon';

interface StoryRendererProps {
  document: StoryDocument;
  themeOverride?: ThemeId;
  localeOverride?: Locale;
  scrollContainerRef?: RefObject<HTMLElement | null>;
  activeBlockId?: string | null;
  onSelectBlock?: (blockId: string) => void;
  showColophon?: boolean;
  remixHref?: string;
  colophonBottomPaddingClass?: string;
  isEmbeddedPreview?: boolean;
}

function ReadingProgressBar({
  scrollContainerRef,
  isEmbeddedPreview,
}: {
  scrollContainerRef?: RefObject<HTMLElement | null>;
  isEmbeddedPreview?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll(
    scrollContainerRef ? { container: scrollContainerRef } : undefined
  );
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    mass: 0.25,
  });

  return (
    <div
      aria-hidden="true"
      className={`${
        isEmbeddedPreview ? 'sticky' : 'fixed'
      } top-0 left-0 right-0 z-40 h-[2px] pointer-events-none`}
      style={{ backgroundColor: 'transparent' }}
    >
      <motion.div
        style={{
          scaleX: reducedMotion ? scrollYProgress : smoothProgress,
          transformOrigin: '0% 50%',
          backgroundColor: 'var(--byline-accent)',
          willChange: 'transform',
        }}
        className="w-full h-full"
      />
    </div>
  );
}

export function StoryRenderer({
  document,
  themeOverride,
  localeOverride,
  scrollContainerRef,
  activeBlockId = null,
  onSelectBlock,
  showColophon = true,
  remixHref = '/editor',
  colophonBottomPaddingClass,
  isEmbeddedPreview = false,
}: StoryRendererProps) {
  const { locale: ctxLocale } = useLocale();
  const activeLocale: Locale = localeOverride ?? ctxLocale;
  const activeTheme: ThemeId = themeOverride ?? document.frontmatter.theme;
  const tokens = getThemeTokens(activeTheme);
  const themeStyle = getThemeInlineStyle(activeTheme, activeLocale);

  return (
    <article
      data-testid="story-renderer"
      data-byline-theme={activeTheme}
      data-byline-locale={activeLocale}
      lang={LOCALE_META[activeLocale].htmlLang}
      style={{
        ...themeStyle,
        overflowX: 'clip',
      }}
      className="byline-story-scope min-h-full w-full relative"
    >
      {/* Ultra-restrained Nano Banana 3 theme atmosphere texture (zero scroll repaint) */}
      {tokens.atmosphere && (
        <div
          aria-hidden="true"
          data-testid="theme-atmosphere-layer"
          className="pointer-events-none select-none absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${tokens.atmosphere.textureUrl})`,
            backgroundRepeat:
              tokens.atmosphere.mode === 'tile' ? 'repeat' : 'no-repeat',
            backgroundSize:
              tokens.atmosphere.mode === 'tile' ? '640px auto' : '100% auto',
            backgroundPosition: 'top center',
            opacity: tokens.atmosphere.opacity,
            mixBlendMode: tokens.atmosphere.blendMode ?? 'normal',
          }}
        />
      )}

      <ReadingProgressBar
        scrollContainerRef={scrollContainerRef}
        isEmbeddedPreview={isEmbeddedPreview}
      />

      <div className="relative z-10 w-full">
        {document.blocks.map((block) => {
          const isActive = activeBlockId !== null && activeBlockId === block.id;
          return (
            <section
              key={block.id}
              data-block-id={block.id}
              data-block-type={block.type}
              data-block-active={isActive ? 'true' : 'false'}
              onClick={onSelectBlock ? () => onSelectBlock(block.id) : undefined}
              className={`relative w-full transition-colors duration-200 ${
                onSelectBlock ? 'cursor-pointer' : ''
              }`}
              style={
                isActive
                  ? {
                      boxShadow: onSelectBlock
                        ? 'inset 0 0 0 1px var(--byline-accent), inset 3px 0 0 var(--byline-accent)'
                        : 'inset 3px 0 0 var(--byline-accent)',
                    }
                  : undefined
              }
            >
              {block.type === 'hero' && (
                <HeroBlock
                  block={block}
                  theme={activeTheme}
                  scrollContainerRef={scrollContainerRef}
                />
              )}
              {block.type === 'sticky-split' && (
                <StickySplitBlock
                  block={block}
                  theme={activeTheme}
                  scrollContainerRef={scrollContainerRef}
                />
              )}
              {block.type === 'metric-strip' && (
                <MetricStripBlock block={block} theme={activeTheme} />
              )}
              {block.type === 'compare-slider' && (
                <CompareSliderBlock block={block} theme={activeTheme} />
              )}
              {block.type === 'bento-showcase' && (
                <BentoShowcaseBlock
                  block={block}
                  theme={activeTheme}
                  scrollContainerRef={scrollContainerRef}
                />
              )}
              {block.type === 'pull-quote' && (
                <PullQuoteBlock
                  block={block}
                  theme={activeTheme}
                  scrollContainerRef={scrollContainerRef}
                />
              )}
              {block.type === 'chapter-break' && (
                <ChapterBreakBlock
                  block={block}
                  theme={activeTheme}
                  scrollContainerRef={scrollContainerRef}
                />
              )}
              {block.type === 'spotlight' && (
                <AnnotatedSpotlightBlock block={block} theme={activeTheme} />
              )}
              {block.type === 'timeline' && (
                <InteractiveTimelineBlock block={block} theme={activeTheme} />
              )}
              {block.type === 'switch-deck' && (
                <EditorialSwitchBlock block={block} theme={activeTheme} />
              )}
              {block.type === 'prose' && <ProseBlock block={block} />}
            </section>
          );
        })}
      </div>

      {showColophon && (
        <div className="relative z-10">
          <StoryColophon
            remixHref={remixHref}
            bottomPaddingClass={colophonBottomPaddingClass}
            localeOverride={activeLocale}
            isDark={tokens.mode === 'dark'}
          />
        </div>
      )}
    </article>
  );
}
