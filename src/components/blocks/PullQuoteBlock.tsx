'use client';

import type { RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { PullQuoteBlockNode, ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';

interface PullQuoteBlockProps {
  block: PullQuoteBlockNode;
  theme: ThemeId;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

export function PullQuoteBlock({
  block,
  theme,
  scrollContainerRef,
}: PullQuoteBlockProps) {
  const tokens = getThemeTokens(theme);
  const reducedMotion = useReducedMotion();
  const isCentered = theme === 'keynote' || theme === 'editorial';

  return (
    <motion.blockquote
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', root: scrollContainerRef }}
      transition={{ duration: reducedMotion ? 0 : 0.52, ease: tokens.motion.easeTuple }}
      className="w-full max-w-[920px] mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <div
        className={
          isCentered
            ? 'border-y py-10 sm:py-14 text-center'
            : 'border-l-[3px] pl-6 sm:pl-10 py-2'
        }
        style={{
          borderColor: isCentered
            ? 'var(--byline-border)'
            : 'var(--byline-accent)',
        }}
      >
        <p
          className="byline-display text-[clamp(1.45rem,3.1cqi,2.45rem)] leading-[1.35]"
          style={{ color: 'var(--byline-fg-primary)' }}
        >
          “{block.quote}”
        </p>
        {(block.author || block.role) && (
          <footer
            className={`mt-6 flex flex-wrap items-center gap-2 byline-mono text-xs tracking-[0.06em] ${
              isCentered ? 'justify-center' : 'justify-start'
            }`}
            style={{ color: 'var(--byline-fg-muted)' }}
          >
            {block.author && (
              <span style={{ color: 'var(--byline-fg-primary)' }}>
                — {block.author}
              </span>
            )}
            {block.role && <span>· {block.role}</span>}
          </footer>
        )}
      </div>
    </motion.blockquote>
  );
}
