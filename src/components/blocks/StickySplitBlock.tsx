'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { StickySplitBlockNode, ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';

interface StickySplitBlockProps {
  block: StickySplitBlockNode;
  theme: ThemeId;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

export function StickySplitBlock({
  block,
  theme,
  scrollContainerRef,
}: StickySplitBlockProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tokens = getThemeTokens(theme);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const nodes = stepRefs.current.filter((n): n is HTMLDivElement => n !== null);
    if (nodes.length <= 1) return;

    const rootEl = scrollContainerRef?.current ?? null;
    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the most visible intersecting step
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            const idx = Number(entry.target.getAttribute('data-step-index'));
            if (Number.isFinite(idx)) {
              bestRatio = entry.intersectionRatio;
              bestIdx = idx;
            }
          }
        }
        if (bestIdx !== -1) {
          setActiveIndex(bestIdx);
        }
      },
      {
        root: rootEl,
        rootMargin: '-22% 0px -32% 0px',
        threshold: [0.15, 0.35, 0.6, 0.85],
      }
    );

    for (const node of nodes) {
      observer.observe(node);
    }
    return () => observer.disconnect();
  }, [block.steps.length, scrollContainerRef]);

  const safeActive = Math.min(activeIndex, Math.max(0, block.steps.length - 1));
  const isMediaRight = block.layout === 'media-right';
  const activeStep = block.steps[safeActive];

  return (
    <div className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-12 sm:py-20">
      <div className="byline-sticky-grid">
        {/* Desktop sticky visual stage */}
        <div
          className={`byline-sticky-stage-desktop col-span-7 sticky top-16 ${
            isMediaRight ? 'order-2' : 'order-1'
          }`}
        >
          <div
            className="relative w-full aspect-[4/3] overflow-hidden border"
            style={{
              borderColor: 'var(--byline-border)',
              borderRadius: 'var(--byline-radius-frame)',
              backgroundColor: 'var(--byline-bg-surface)',
            }}
          >
            {/* Step index badge */}
            <div
              className="absolute top-4 left-4 z-10 px-2.5 py-1 byline-mono text-[11px] uppercase tracking-[0.12em] border"
              style={{
                backgroundColor: 'var(--byline-bg-canvas)',
                color: 'var(--byline-fg-primary)',
                borderColor: 'var(--byline-border)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              {String(safeActive + 1).padStart(2, '0')} /{' '}
              {String(block.steps.length).padStart(2, '0')}
              {activeStep?.tag ? ` · ${activeStep.tag}` : ''}
            </div>

            {block.steps.map((step, idx) => {
              const isActive = idx === safeActive;
              return (
                <motion.div
                  key={`${block.id}-media-${idx}`}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    scale: reducedMotion ? 1 : isActive ? 1 : 0.985,
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.42,
                    ease: tokens.motion.easeTuple,
                  }}
                  style={{ willChange: 'opacity, transform' }}
                  className="absolute inset-0 w-full h-full"
                  aria-hidden={!isActive}
                >
                  {step.media ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={step.media}
                      alt={step.title}
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col justify-center items-center p-10 text-center">
                      <span
                        className="byline-mono text-xs uppercase tracking-[0.14em]"
                        style={{ color: 'var(--byline-accent)' }}
                      >
                        {step.tag || `STEP ${String(idx + 1).padStart(2, '0')}`}
                      </span>
                      <p className="byline-display mt-3 text-2xl">
                        {step.title}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {activeStep?.caption && (
            <p
              className="mt-3 byline-mono text-xs"
              style={{ color: 'var(--byline-fg-muted)' }}
            >
              {activeStep.caption}
            </p>
          )}
        </div>

        {/* Scrolling narrative column */}
        <div
          className={`col-span-5 flex flex-col gap-10 sm:gap-16 ${
            isMediaRight ? 'order-1' : 'order-2'
          }`}
        >
          {block.steps.map((step, idx) => {
            const isActive = idx === safeActive;
            return (
              <div
                key={`${block.id}-step-${idx}`}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                data-step-index={idx}
                onClick={() => setActiveIndex(idx)}
                className="cursor-pointer py-6 sm:py-16 border-t transition-opacity duration-300"
                style={{
                  borderColor: isActive
                    ? 'var(--byline-accent)'
                    : 'var(--byline-border)',
                  opacity: isActive ? 1 : 0.55,
                }}
              >
                {/* Mobile interleaved media (shown automatically below 760px container width) */}
                {step.media && (
                  <div
                    className="byline-sticky-media-mobile mb-5 w-full aspect-[16/10] overflow-hidden border"
                    style={{
                      borderColor: 'var(--byline-border)',
                      borderRadius: 'var(--byline-radius-frame)',
                      backgroundColor: 'var(--byline-bg-surface)',
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={step.media}
                      alt={step.title}
                      className="w-full h-full object-cover block"
                    />
                  </div>
                )}

                <span
                  className="byline-mono text-[11px] uppercase tracking-[0.14em] block mb-3"
                  style={{ color: 'var(--byline-accent)' }}
                >
                  {step.tag || `STEP ${String(idx + 1).padStart(2, '0')}`}
                </span>
                <h3
                  className="byline-display text-xl sm:text-2xl mb-3"
                  style={{ color: 'var(--byline-fg-primary)' }}
                >
                  {step.title}
                </h3>
                {step.body && (
                  <p
                    className="text-[15px] sm:text-base leading-[1.78]"
                    style={{ color: 'var(--byline-fg-secondary)' }}
                  >
                    {step.body}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
