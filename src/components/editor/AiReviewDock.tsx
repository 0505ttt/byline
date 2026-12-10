'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ThemeId } from '@/core/dsl';
import { useLocale } from '@/core/i18n';
import { getThemeInlineStyle, getThemeTokens } from '@/core/themes';

interface AiReviewDockProps {
  theme: ThemeId;
  onAccept: () => void;
  onRevert: () => void;
  onRefine: (followUp: string) => void;
}

export function AiReviewDock({
  theme,
  onAccept,
  onRevert,
  onRefine,
}: AiReviewDockProps) {
  const { locale, t } = useLocale();
  const reducedMotion = useReducedMotion();
  const tokens = getThemeTokens(theme);
  const themeStyle = getThemeInlineStyle(theme, locale);

  const [refineOpen, setRefineOpen] = useState(false);
  const [refineText, setRefineText] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        e.preventDefault();
        onRevert();
      } else if (e.key === 'Enter' && !isInput) {
        e.preventDefault();
        onAccept();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onAccept, onRevert]);

  const handleSubmitRefine = () => {
    const trimmed = refineText.trim();
    if (!trimmed) return;
    setRefineText('');
    setRefineOpen(false);
    onRefine(trimmed);
  };

  return (
    <motion.div
      data-testid="ai-review-dock"
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.26,
        ease: tokens.motion.easeTuple,
      }}
      style={{
        ...themeStyle,
        willChange: 'transform, opacity',
      }}
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[540px]"
    >
      <div
        className="border shadow-2xl backdrop-blur-md px-3.5 py-2.5"
        style={{
          backgroundColor: 'var(--byline-bg-surface)',
          color: 'var(--byline-fg-primary)',
          borderColor: 'var(--byline-border-strong)',
          borderRadius: 'var(--byline-radius-frame)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-px shrink-0"
              style={{ backgroundColor: 'var(--byline-accent)' }}
            />
            <span
              className="byline-mono text-[11px] truncate"
              style={{ color: 'var(--byline-fg-secondary)' }}
            >
              {t.ai.reviewDock.readyLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              data-testid="ai-review-revert"
              onClick={onRevert}
              className="px-2.5 py-1 text-xs border cursor-pointer transition-opacity hover:opacity-80"
              style={{
                borderColor: 'var(--byline-border-strong)',
                backgroundColor: 'var(--byline-bg-canvas)',
                color: 'var(--byline-fg-secondary)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              {t.ai.reviewDock.revert}{' '}
              <span className="byline-mono text-[10px] opacity-65">Esc</span>
            </button>

            <button
              type="button"
              data-testid="ai-review-refine-toggle"
              onClick={() => setRefineOpen((prev) => !prev)}
              className="px-2.5 py-1 text-xs border cursor-pointer transition-opacity hover:opacity-85"
              style={{
                borderColor: refineOpen
                  ? 'var(--byline-accent)'
                  : 'var(--byline-border-strong)',
                backgroundColor: 'var(--byline-bg-canvas)',
                color: 'var(--byline-fg-primary)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              {t.ai.reviewDock.refine}
            </button>

            <button
              type="button"
              data-testid="ai-review-accept"
              onClick={onAccept}
              className="px-3 py-1 text-xs font-medium cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--byline-accent)',
                color: 'var(--byline-accent-on)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              {t.ai.reviewDock.accept}{' '}
              <span className="byline-mono text-[10px] opacity-80">↵</span>
            </button>
          </div>
        </div>

        {refineOpen && (
          <div
            className="mt-2.5 pt-2.5 border-t flex items-center gap-2"
            style={{ borderColor: 'var(--byline-border)' }}
          >
            <input
              type="text"
              data-testid="ai-review-refine-input"
              value={refineText}
              onChange={(e) => setRefineText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmitRefine();
                }
              }}
              placeholder={t.ai.reviewDock.refinePlaceholder}
              className="flex-1 min-w-0 h-8 px-2.5 text-xs border focus:outline-none"
              style={{
                borderColor: 'var(--byline-border-strong)',
                backgroundColor: 'var(--byline-bg-canvas)',
                color: 'var(--byline-fg-primary)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            />
            <button
              type="button"
              data-testid="ai-review-refine-submit"
              disabled={!refineText.trim()}
              onClick={handleSubmitRefine}
              className="h-8 px-3 text-xs font-medium cursor-pointer disabled:opacity-40 shrink-0"
              style={{
                backgroundColor: 'var(--byline-fg-primary)',
                color: 'var(--byline-bg-canvas)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              {t.ai.reviewDock.refineSubmit}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
