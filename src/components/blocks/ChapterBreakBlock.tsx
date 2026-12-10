'use client';

import type { RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ChapterBreakBlockNode, ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';

interface ChapterBreakBlockProps {
  block: ChapterBreakBlockNode;
  theme: ThemeId;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

export function ChapterBreakBlock({
  block,
  theme,
  scrollContainerRef,
}: ChapterBreakBlockProps) {
  const tokens = getThemeTokens(theme);
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', root: scrollContainerRef }}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: tokens.motion.easeTuple }}
      className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-14 sm:pt-24 pb-6 sm:pb-10"
    >
      <div
        className="flex items-center gap-4 pb-5 border-t pt-6"
        style={{ borderColor: 'var(--byline-border)' }}
      >
        <span
          className="byline-mono text-xs sm:text-sm font-semibold tracking-[0.14em] shrink-0"
          style={{ color: 'var(--byline-accent)' }}
        >
          CHAPTER {block.number}
        </span>
        <span
          className="h-px flex-1"
          style={{ backgroundColor: 'var(--byline-border)' }}
        />
      </div>

      <h2
        className="byline-display text-[clamp(1.65rem,3.6cqi,2.9rem)] max-w-[820px]"
        style={{ color: 'var(--byline-fg-primary)' }}
      >
        {block.title}
      </h2>

      {block.subtitle && (
        <p
          className="mt-3 text-base sm:text-lg max-w-[660px] leading-relaxed"
          style={{ color: 'var(--byline-fg-secondary)' }}
        >
          {block.subtitle}
        </p>
      )}
    </motion.div>
  );
}
