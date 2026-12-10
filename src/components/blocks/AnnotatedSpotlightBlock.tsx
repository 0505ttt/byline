'use client';

import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { AnnotatedSpotlightBlockNode, ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';

interface AnnotatedSpotlightBlockProps {
  block: AnnotatedSpotlightBlockNode;
  theme: ThemeId;
}

export function AnnotatedSpotlightBlock({
  block,
  theme,
}: AnnotatedSpotlightBlockProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const reducedMotion = useReducedMotion();
  const tokens = getThemeTokens(theme);

  const spots = block.spots.length > 0 ? block.spots : [];
  const safeIdx = Math.min(activeIdx, Math.max(0, spots.length - 1));
  const activeSpot = spots[safeIdx];

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (spots.length <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % spots.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + spots.length) % spots.length);
    }
  };

  // Position desktop annotation plaque in the quadrant opposite the active pin so it never occludes it
  const desktopCardPositionClass = activeSpot
    ? `${activeSpot.y > 54 ? 'top-5' : 'bottom-5'} ${
        activeSpot.x > 54 ? 'left-5' : 'right-5'
      }`
    : 'bottom-5 right-5';

  return (
    <div
      className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-12 sm:py-16"
      onKeyDown={handleKeyDown}
    >
      {(block.eyebrow || block.title) && (
        <div className="mb-6 sm:mb-8 max-w-[780px]">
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

      <figure className="m-0">
        <div
          data-testid="spotlight-stage"
          className="relative w-full aspect-[16/10] overflow-hidden border"
          style={{
            borderColor: 'var(--byline-border)',
            borderRadius: 'var(--byline-radius-frame)',
            backgroundColor: 'var(--byline-bg-surface)',
          }}
        >
          {block.media ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={block.media}
              alt={block.title || block.caption || 'Annotated visual'}
              className="w-full h-full object-cover block select-none"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center">
              <span
                className="byline-mono text-xs uppercase tracking-[0.14em]"
                style={{ color: 'var(--byline-fg-muted)' }}
              >
                SPOTLIGHT STAGE
              </span>
            </div>
          )}

          {/* Subtle legibility gradient on dark/bright edges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.16) 100%)',
            }}
          />

          {/* Interactive Numbered Hotspot Pins */}
          {spots.map((spot, idx) => {
            const isActive = idx === safeIdx;
            const badge = spot.label || String(idx + 1).padStart(2, '0');
            return (
              <button
                key={`${block.id}-pin-${idx}`}
                type="button"
                data-testid="spotlight-pin"
                data-pin-index={idx}
                data-pin-active={isActive ? 'true' : 'false'}
                aria-expanded={isActive}
                aria-label={`${badge} · ${spot.title}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                }}
                style={{
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-20 group focus:outline-none cursor-pointer"
              >
                {/* GPU-composited breathing halo */}
                {!reducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    animate={
                      isActive
                        ? { scale: [1, 1.55, 1], opacity: [0.55, 0, 0.55] }
                        : { scale: [1, 1.32, 1], opacity: [0.32, 0, 0.32] }
                    }
                    transition={{
                      duration: isActive ? 2.1 : 3.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      backgroundColor: 'var(--byline-accent)',
                      willChange: 'transform, opacity',
                    }}
                  />
                )}
                <span
                  className="relative flex items-center justify-center w-8 h-8 rounded-full byline-mono text-[11px] font-semibold border transition-transform duration-200 group-hover:scale-110"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--byline-accent)'
                      : 'var(--byline-bg-canvas)',
                    color: isActive
                      ? 'var(--byline-accent-on)'
                      : 'var(--byline-fg-primary)',
                    borderColor: isActive
                      ? 'var(--byline-accent)'
                      : 'var(--byline-border-strong)',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.22)',
                  }}
                >
                  {badge}
                </span>
              </button>
            );
          })}

          {/* Desktop Docked Editorial Annotation Card (>= 760px container width) */}
          {activeSpot && (
            <div
              className={`byline-spotlight-overlay-desktop absolute z-30 w-[300px] max-w-[44%] pointer-events-auto ${desktopCardPositionClass}`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${block.id}-desk-card-${safeIdx}`}
                  data-testid="spotlight-card-desktop"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.24,
                    ease: tokens.motion.easeTuple,
                  }}
                  style={{
                    backgroundColor: 'var(--byline-bg-canvas)',
                    color: 'var(--byline-fg-primary)',
                    borderColor: 'var(--byline-border-strong)',
                    borderRadius: 'var(--byline-radius-card)',
                    willChange: 'transform, opacity',
                  }}
                  className="p-4 border shadow-lg backdrop-blur-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="byline-mono text-[10px] uppercase tracking-[0.14em]"
                      style={{ color: 'var(--byline-accent)' }}
                    >
                      {activeSpot.label || String(safeIdx + 1).padStart(2, '0')} /{' '}
                      {String(spots.length).padStart(2, '0')}
                    </span>
                    <span
                      className="byline-mono text-[10px]"
                      style={{ color: 'var(--byline-fg-muted)' }}
                    >
                      {Math.round(activeSpot.x)}% · {Math.round(activeSpot.y)}%
                    </span>
                  </div>
                  <h4
                    className="byline-display text-base mb-1.5"
                    style={{ color: 'var(--byline-fg-primary)' }}
                  >
                    {activeSpot.title}
                  </h4>
                  {activeSpot.body && (
                    <p
                      className="text-xs leading-[1.68] m-0"
                      style={{ color: 'var(--byline-fg-secondary)' }}
                    >
                      {activeSpot.body}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Mobile Non-Occluding Annotation Card (< 760px container width, e.g. 375px) */}
        {activeSpot && (
          <div className="byline-spotlight-card-mobile mt-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${block.id}-mob-card-${safeIdx}`}
                data-testid="spotlight-card-mobile"
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.22,
                  ease: tokens.motion.easeTuple,
                }}
                style={{
                  backgroundColor: 'var(--byline-bg-surface)',
                  color: 'var(--byline-fg-primary)',
                  borderColor: 'var(--byline-border)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
                className="p-4 border"
              >
                <span
                  className="byline-mono text-[10px] uppercase tracking-[0.14em] block mb-1"
                  style={{ color: 'var(--byline-accent)' }}
                >
                  {activeSpot.label || String(safeIdx + 1).padStart(2, '0')} /{' '}
                  {String(spots.length).padStart(2, '0')}
                </span>
                <h4
                  className="byline-display text-base mb-1"
                  style={{ color: 'var(--byline-fg-primary)' }}
                >
                  {activeSpot.title}
                </h4>
                {activeSpot.body && (
                  <p
                    className="text-[13px] leading-[1.68] m-0"
                    style={{ color: 'var(--byline-fg-secondary)' }}
                  >
                    {activeSpot.body}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* Numbered Index Pill Bar + Active Mirror Readout */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {spots.map((spot, idx) => {
            const isActive = idx === safeIdx;
            const badge = spot.label || String(idx + 1).padStart(2, '0');
            return (
              <button
                key={`${block.id}-pill-${idx}`}
                type="button"
                data-testid="spotlight-index-pill"
                data-pill-index={idx}
                aria-pressed={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-xs transition-colors cursor-pointer max-w-full"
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
                <span className="byline-mono text-[10px] font-semibold shrink-0">
                  {badge}
                </span>
                <span className="truncate">{spot.title}</span>
              </button>
            );
          })}
        </div>

        {/* Unified test-friendly active readout */}
        {activeSpot && (
          <div data-testid="spotlight-card" className="sr-only">
            {activeSpot.title}: {activeSpot.body}
          </div>
        )}

        {block.caption && (
          <figcaption
            className="mt-3 byline-mono text-xs leading-relaxed"
            style={{ color: 'var(--byline-fg-muted)' }}
          >
            {block.caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}
