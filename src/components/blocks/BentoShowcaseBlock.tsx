'use client';

import { useEffect, useState, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BentoShowcaseBlockNode, ThemeId } from '@/core/dsl';
import { useLocale } from '@/core/i18n';
import { getThemeTokens } from '@/core/themes';

interface BentoShowcaseBlockProps {
  block: BentoShowcaseBlockNode;
  theme: ThemeId;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

export function BentoShowcaseBlock({
  block,
  theme,
  scrollContainerRef,
}: BentoShowcaseBlockProps) {
  const { t } = useLocale();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const tokens = getThemeTokens(theme);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % block.items.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + block.items.length) % block.items.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, block.items.length]);

  const hasWide = block.items.some((item) => item.span === 'wide');

  const getSpanClass = (span: 'wide' | 'normal', idx: number) => {
    if (block.items.length === 1) return 'byline-bento-full';
    if (!hasWide) return 'byline-bento-half';
    if (span === 'wide') return 'byline-bento-wide';
    // If two normal items follow a wide item on a 3-item grid, span full width on row 2 for card 3 (desktop >=640px only)
    if (block.items.length === 3 && idx > 0 && block.items[0].span === 'wide') {
      return idx === 1 ? 'byline-bento-normal' : 'byline-bento-full';
    }
    return 'byline-bento-normal';
  };

  const activeLightbox =
    lightboxIndex !== null ? block.items[lightboxIndex] : null;

  return (
    <div className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-10 sm:py-16">
      <div className="byline-bento-grid">
        {block.items.map((item, idx) => (
          <motion.button
            key={`${block.id}-card-${idx}`}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            data-testid="bento-card"
            initial={reducedMotion ? false : { opacity: 0.92, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{
              once: true,
              amount: 'some',
              root: scrollContainerRef,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.45,
              delay: reducedMotion ? 0 : idx * 0.06,
              ease: tokens.motion.easeTuple,
            }}
            className={`${getSpanClass(item.span, idx)} group text-left border overflow-hidden flex flex-col focus:outline-none focus-visible:ring-2`}
            style={{
              borderColor: 'var(--byline-border)',
              borderRadius: 'var(--byline-radius-card)',
              backgroundColor: 'var(--byline-bg-surface)',
            }}
          >
            <div className="relative w-full aspect-[16/10] overflow-hidden">
              {item.media ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.media}
                  alt={item.title}
                  className="w-full h-full object-cover block transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center byline-mono text-xs">
                  {item.title}
                </div>
              )}
            </div>
            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <h4
                  className="byline-display text-base sm:text-lg"
                  style={{ color: 'var(--byline-fg-primary)' }}
                >
                  {item.title}
                </h4>
                <span
                  className="byline-mono text-[10px] uppercase tracking-[0.12em] shrink-0 opacity-65 group-hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--byline-accent)' }}
                >
                  {t.blocks.zoomLabel}
                </span>
              </div>
              {item.caption && (
                <p
                  className="text-xs sm:text-[13px] leading-relaxed"
                  style={{ color: 'var(--byline-fg-secondary)' }}
                >
                  {item.caption}
                </p>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      {block.caption && (
        <p
          className="mt-4 byline-mono text-[11px] sm:text-xs"
          style={{ color: 'var(--byline-fg-muted)' }}
        >
          {block.caption}
        </p>
      )}

      {/* Flicker-free accessible Lightbox */}
      {activeLightbox && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10 bg-black/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl bg-[#0E0E10] text-[#FAFAFA] border border-white/15 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10">
              <span className="byline-mono text-xs text-white/70">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(block.items.length).padStart(2, '0')} · {activeLightbox.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label={t.blocks.closeLightbox}
                className="p-1.5 text-white/70 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[72vh] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.media}
                alt={activeLightbox.title}
                className="max-h-[72vh] w-auto max-w-full object-contain block"
              />
              {block.items.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label={t.blocks.prevImage}
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + block.items.length) %
                          block.items.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/60 hover:bg-black text-white border border-white/20"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.blocks.nextImage}
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % block.items.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/60 hover:bg-black text-white border border-white/20"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {activeLightbox.caption && (
              <div className="px-4 sm:px-6 py-3.5 text-xs sm:text-sm text-white/75 border-t border-white/10">
                {activeLightbox.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
