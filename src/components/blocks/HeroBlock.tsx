'use client';

import { useRef, type RefObject } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import type { HeroBlockNode, ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';

interface HeroBlockProps {
  block: HeroBlockNode;
  theme: ThemeId;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

function splitRevealSegments(text: string): string[] {
  // Split cleanly on spaces while keeping punctuation & CJK phrase rhythm
  const parts = text.split(/(\s+|[：:，,。·—])/).filter((s) => s.length > 0);
  if (parts.length <= 2 && text.length > 8) {
    // Chunk pure CJK headline gently into 3-4 character beats for organic editorial reveal
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += 3) {
      chunks.push(text.slice(i, i + 3));
    }
    return chunks;
  }
  return parts;
}

export function HeroBlock({ block, theme, scrollContainerRef }: HeroBlockProps) {
  const tokens = getThemeTokens(theme);
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    container: scrollContainerRef,
    offset: ['start start', 'end start'],
  });

  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.055]);
  const mediaY = useTransform(scrollYProgress, [0, 1], [0, 26]);

  const segments = splitRevealSegments(block.title);

  return (
    <header
      ref={containerRef}
      className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-12 sm:pb-20"
    >
      {/* Top editorial eyebrow rail */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-8 sm:mb-12 border-b"
        style={{ borderColor: 'var(--byline-border)' }}
      >
        <span
          className="byline-mono text-[11px] sm:text-xs uppercase tracking-[0.14em] font-medium"
          style={{ color: 'var(--byline-accent)' }}
        >
          {block.eyebrow || `FEATURE STORY · ${tokens.name.toUpperCase()}`}
        </span>
        {block.meta && (
          <span
            className="byline-mono text-[11px] sm:text-xs tracking-[0.06em]"
            style={{ color: 'var(--byline-fg-muted)' }}
          >
            {block.meta}
          </span>
        )}
      </div>

      {/* Headline with segment-aware GPU reveal */}
      <div className="max-w-[960px]">
        <h1
          className="byline-display text-[clamp(2rem,5.2cqi,4.45rem)] break-words"
          style={{ color: 'var(--byline-fg-primary)' }}
        >
          {reducedMotion
            ? block.title
            : segments.map((seg, idx) => (
                <motion.span
                  key={`${idx}-${seg}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.48,
                    delay: Math.min(idx * 0.032, 0.42),
                    ease: tokens.motion.easeTuple,
                  }}
                  className="inline-block whitespace-pre-wrap"
                >
                  {seg}
                </motion.span>
              ))}
        </h1>

        {block.subtitle && (
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.52,
              delay: reducedMotion ? 0 : 0.18,
              ease: tokens.motion.easeTuple,
            }}
            className="mt-6 sm:mt-8 max-w-[44rem] text-[clamp(1.02rem,1.8cqi,1.3rem)] leading-[1.7]"
            style={{ color: 'var(--byline-fg-secondary)' }}
          >
            {block.subtitle}
          </motion.p>
        )}
      </div>

      {/* Framed parallax hero visual */}
      {block.media && (
        <figure className="mt-10 sm:mt-14">
          <div
            className="relative w-full aspect-[16/10] overflow-hidden border"
            style={{
              borderColor: 'var(--byline-border)',
              borderRadius: 'var(--byline-radius-frame)',
              backgroundColor: 'var(--byline-bg-surface)',
            }}
          >
            <motion.div
              style={
                reducedMotion
                  ? undefined
                  : { scale: mediaScale, y: mediaY, willChange: 'transform' }
              }
              className="w-full h-full"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={block.media}
                alt={block.caption || block.title}
                className="w-full h-full object-cover block"
              />
            </motion.div>
          </div>
          {block.caption && (
            <figcaption
              className="mt-3 flex items-center justify-between gap-4 byline-mono text-[11px] sm:text-xs leading-relaxed"
              style={{ color: 'var(--byline-fg-muted)' }}
            >
              <span>{block.caption}</span>
            </figcaption>
          )}
        </figure>
      )}
    </header>
  );
}
