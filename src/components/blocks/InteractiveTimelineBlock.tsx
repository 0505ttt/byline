'use client';

import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { InteractiveTimelineBlockNode, ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';

interface InteractiveTimelineBlockProps {
  block: InteractiveTimelineBlockNode;
  theme: ThemeId;
}

export function InteractiveTimelineBlock({
  block,
  theme,
}: InteractiveTimelineBlockProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const reducedMotion = useReducedMotion();
  const tokens = getThemeTokens(theme);

  const items = block.items;
  const safeIdx = Math.min(activeIdx, Math.max(0, items.length - 1));
  const activeItem = items[safeIdx];
  const progress = items.length > 0 ? (safeIdx + 1) / items.length : 1;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (items.length <= 1) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % items.length);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + items.length) % items.length);
    }
  };

  return (
    <div
      className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-12 sm:py-16"
      onKeyDown={handleKeyDown}
    >
      {(block.eyebrow || block.title) && (
        <div className="mb-8 max-w-[780px]">
          {block.eyebrow && (
            <span
              className="byline-mono text-[11px] uppercase tracking-[0.14em] block mb-2"
              style={{ color: 'var(--byline-accent)' }}
            >
              {block.eyebrow}
            </span>
          )}
          {block.title && (
            <h3
              className="byline-display text-2xl sm:text-3xl"
              style={{ color: 'var(--byline-fg-primary)' }}
            >
              {block.title}
            </h3>
          )}
        </div>
      )}

      {/* Mobile horizontal node rail (< 760px container width) */}
      <div className="byline-timeline-rail-mobile mb-5">
        <div
          className="relative h-[2px] w-full mb-3 overflow-hidden"
          style={{ backgroundColor: 'var(--byline-border)' }}
        >
          <motion.div
            animate={{ scaleX: progress }}
            transition={{
              type: reducedMotion ? 'tween' : 'spring',
              duration: reducedMotion ? 0 : undefined,
              stiffness: 280,
              damping: 32,
            }}
            style={{
              transformOrigin: '0% 50%',
              backgroundColor: 'var(--byline-accent)',
              willChange: 'transform',
            }}
            className="w-full h-full"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {items.map((item, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={`${block.id}-mob-node-${idx}`}
                type="button"
                data-testid="timeline-node-mobile"
                data-node-index={idx}
                aria-selected={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                }}
                className="shrink-0 px-3 py-1.5 border text-left transition-colors cursor-pointer"
                style={{
                  borderColor: isActive
                    ? 'var(--byline-accent)'
                    : 'var(--byline-border)',
                  backgroundColor: isActive
                    ? 'var(--byline-accent)'
                    : 'var(--byline-bg-surface)',
                  color: isActive
                    ? 'var(--byline-accent-on)'
                    : 'var(--byline-fg-secondary)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
              >
                <span className="byline-mono text-[10px] uppercase tracking-[0.1em] block">
                  {item.date}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="byline-timeline-grid">
        {/* Desktop vertical progress rail (>= 760px container width) */}
        <div className="byline-timeline-rail-desktop relative pl-6">
          <div
            aria-hidden="true"
            className="absolute left-[7px] top-2 bottom-2 w-px"
            style={{ backgroundColor: 'var(--byline-border)' }}
          />
          <motion.div
            aria-hidden="true"
            animate={{ scaleY: progress }}
            transition={{
              type: reducedMotion ? 'tween' : 'spring',
              duration: reducedMotion ? 0 : undefined,
              stiffness: 260,
              damping: 30,
            }}
            style={{
              transformOrigin: '50% 0%',
              backgroundColor: 'var(--byline-accent)',
              willChange: 'transform',
            }}
            className="absolute left-[7px] top-2 bottom-2 w-[2px]"
          />

          <div className="flex flex-col gap-3" role="tablist">
            {items.map((item, idx) => {
              const isActive = idx === safeIdx;
              const isPassed = idx <= safeIdx;
              return (
                <button
                  key={`${block.id}-node-${idx}`}
                  type="button"
                  role="tab"
                  data-testid="timeline-node"
                  data-node-index={idx}
                  aria-selected={isActive}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIdx(idx);
                  }}
                  className="relative text-left px-4 py-3.5 border transition-colors cursor-pointer"
                  style={{
                    borderColor: isActive
                      ? 'var(--byline-accent)'
                      : 'var(--byline-border)',
                    backgroundColor: isActive
                      ? 'var(--byline-bg-surface)'
                      : 'transparent',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[22px] top-5 w-2.5 h-2.5 rounded-full border transition-transform duration-200"
                    style={{
                      backgroundColor: isPassed
                        ? 'var(--byline-accent)'
                        : 'var(--byline-bg-canvas)',
                      borderColor: isPassed
                        ? 'var(--byline-accent)'
                        : 'var(--byline-border-strong)',
                      transform: isActive ? 'scale(1.25)' : 'scale(1)',
                    }}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="byline-mono text-[11px] uppercase tracking-[0.12em]"
                      style={{
                        color: isActive
                          ? 'var(--byline-accent)'
                          : 'var(--byline-fg-muted)',
                      }}
                    >
                      {item.date}
                    </span>
                    {item.metric && (
                      <span
                        className="byline-mono text-[10px] truncate"
                        style={{ color: 'var(--byline-fg-muted)' }}
                      >
                        {item.metric}
                      </span>
                    )}
                  </div>
                  <div
                    className="mt-1.5 text-sm font-medium leading-snug"
                    style={{
                      color: isActive
                        ? 'var(--byline-fg-primary)'
                        : 'var(--byline-fg-secondary)',
                    }}
                  >
                    {item.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Milestone Detail Stage */}
        <div className="byline-timeline-stage">
          {activeItem && (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${block.id}-detail-${safeIdx}`}
                data-testid="timeline-detail"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.28,
                  ease: tokens.motion.easeTuple,
                }}
                style={{
                  borderColor: 'var(--byline-border)',
                  backgroundColor: 'var(--byline-bg-surface)',
                  borderRadius: 'var(--byline-radius-frame)',
                  willChange: 'transform, opacity',
                }}
                className="border p-6 sm:p-8"
              >
                <div
                  className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b"
                  style={{ borderColor: 'var(--byline-border)' }}
                >
                  <span
                    className="byline-mono text-xs uppercase tracking-[0.14em]"
                    style={{ color: 'var(--byline-accent)' }}
                  >
                    {String(safeIdx + 1).padStart(2, '0')} /{' '}
                    {String(items.length).padStart(2, '0')} · {activeItem.date}
                  </span>
                  {activeItem.metric && (
                    <span
                      className="byline-mono text-xs px-2.5 py-0.5 border"
                      style={{
                        borderColor: 'var(--byline-border-strong)',
                        color: 'var(--byline-fg-primary)',
                        backgroundColor: 'var(--byline-bg-canvas)',
                        borderRadius: 'var(--byline-radius-card)',
                      }}
                    >
                      {activeItem.metric}
                    </span>
                  )}
                </div>

                <h4
                  className="byline-display text-xl sm:text-2xl mb-3"
                  style={{ color: 'var(--byline-fg-primary)' }}
                >
                  {activeItem.title}
                </h4>

                {activeItem.body && (
                  <p
                    className="text-[15px] sm:text-base leading-[1.78] m-0"
                    style={{ color: 'var(--byline-fg-secondary)' }}
                  >
                    {activeItem.body}
                  </p>
                )}

                {activeItem.media && (
                  <div
                    className="mt-6 w-full aspect-[16/10] overflow-hidden border"
                    style={{
                      borderColor: 'var(--byline-border)',
                      borderRadius: 'var(--byline-radius-card)',
                      backgroundColor: 'var(--byline-bg-canvas)',
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeItem.media}
                      alt={activeItem.title}
                      className="w-full h-full object-cover block"
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
