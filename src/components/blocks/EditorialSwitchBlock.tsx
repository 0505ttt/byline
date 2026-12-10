'use client';

import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { EditorialSwitchBlockNode, ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';

interface EditorialSwitchBlockProps {
  block: EditorialSwitchBlockNode;
  theme: ThemeId;
}

export function EditorialSwitchBlock({
  block,
  theme,
}: EditorialSwitchBlockProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const reducedMotion = useReducedMotion();
  const tokens = getThemeTokens(theme);

  const tabs = block.tabs;
  const safeIdx = Math.min(activeIdx, Math.max(0, tabs.length - 1));
  const activeTab = tabs[safeIdx];

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (tabs.length <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % tabs.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + tabs.length) % tabs.length);
    }
  };

  return (
    <div
      className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-12 sm:py-16"
      onKeyDown={handleKeyDown}
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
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

        {/* Shared-element layoutId capsule tab switcher */}
        <div
          role="tablist"
          data-testid="switch-deck-tablist"
          className="inline-flex flex-wrap items-center gap-1 p-1 border max-w-full"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-surface)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {tabs.map((tab, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={`${block.id}-tab-${idx}`}
                type="button"
                role="tab"
                data-testid="switch-deck-tab"
                data-tab-index={idx}
                aria-selected={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                }}
                className="relative px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer focus:outline-none"
                style={{
                  color: isActive
                    ? 'var(--byline-accent-on)'
                    : 'var(--byline-fg-secondary)',
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId={`switch-pill-${block.id}`}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 380, damping: 32 }
                    }
                    className="absolute inset-0 z-0"
                    style={{
                      backgroundColor: 'var(--byline-accent)',
                      borderRadius: 'var(--byline-radius-card)',
                      willChange: 'transform',
                    }}
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Perspective Content Panel */}
      {activeTab && (
        <div
          role="tabpanel"
          data-testid="switch-deck-panel"
          className="border p-6 sm:p-8"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-surface)',
            borderRadius: 'var(--byline-radius-frame)',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${block.id}-panel-${safeIdx}`}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{
                duration: reducedMotion ? 0 : 0.26,
                ease: tokens.motion.easeTuple,
              }}
              style={{ willChange: 'transform, opacity' }}
              className={activeTab.media ? 'byline-switch-grid' : 'max-w-[740px]'}
            >
              <div className="byline-switch-copy flex flex-col justify-between gap-6">
                <div>
                  <span
                    className="byline-mono text-[11px] uppercase tracking-[0.14em] block mb-2.5"
                    style={{ color: 'var(--byline-accent)' }}
                  >
                    {String(safeIdx + 1).padStart(2, '0')} · {activeTab.label}
                  </span>
                  <h4
                    className="byline-display text-xl sm:text-2xl mb-3"
                    style={{ color: 'var(--byline-fg-primary)' }}
                  >
                    {activeTab.title}
                  </h4>
                  {activeTab.body && (
                    <p
                      className="text-[15px] sm:text-base leading-[1.78] m-0"
                      style={{ color: 'var(--byline-fg-secondary)' }}
                    >
                      {activeTab.body}
                    </p>
                  )}
                </div>

                {activeTab.metric && (
                  <div
                    className="pt-5 border-t"
                    style={{ borderColor: 'var(--byline-border)' }}
                  >
                    <div
                      className="byline-mono text-3xl sm:text-4xl font-bold tracking-[-0.04em] leading-none"
                      style={{ color: 'var(--byline-fg-primary)' }}
                    >
                      {activeTab.metric}
                    </div>
                    {activeTab.metricLabel && (
                      <div
                        className="mt-2 byline-mono text-xs"
                        style={{ color: 'var(--byline-fg-muted)' }}
                      >
                        {activeTab.metricLabel}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {activeTab.media && (
                <figure className="byline-switch-media m-0">
                  <div
                    className="w-full aspect-[16/10] overflow-hidden border"
                    style={{
                      borderColor: 'var(--byline-border)',
                      borderRadius: 'var(--byline-radius-card)',
                      backgroundColor: 'var(--byline-bg-canvas)',
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeTab.media}
                      alt={activeTab.title}
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  {activeTab.caption && (
                    <figcaption
                      className="mt-2.5 byline-mono text-xs leading-relaxed"
                      style={{ color: 'var(--byline-fg-muted)' }}
                    >
                      {activeTab.caption}
                    </figcaption>
                  )}
                </figure>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
