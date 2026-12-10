'use client';

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { CompareSliderBlockNode, ThemeId } from '@/core/dsl';
import { useLocale } from '@/core/i18n';

interface CompareSliderBlockProps {
  block: CompareSliderBlockNode;
  theme: ThemeId;
}

export function CompareSliderBlock({ block }: CompareSliderBlockProps) {
  const { t } = useLocale();
  const [percent, setPercent] = useState<number>(block.initial);
  const [isDragging, setIsDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const updatePositionFromClientX = useCallback((clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(2, Math.min(98, raw));
    setPercent(clamped);
  }, []);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture was already released
      }
      setIsDragging(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPercent((prev) => Math.max(2, prev - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPercent((prev) => Math.min(98, prev + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPercent(2);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPercent(98);
    }
  };

  const clipInsetRight = (100 - percent).toFixed(2);

  return (
    <figure className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-10 sm:py-16">
      <div
        ref={stageRef}
        data-testid="compare-slider"
        data-slider-position={percent.toFixed(1)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full aspect-[16/10] select-none touch-none overflow-hidden border cursor-ew-resize"
        style={{
          borderColor: 'var(--byline-border)',
          borderRadius: 'var(--byline-radius-frame)',
          backgroundColor: 'var(--byline-bg-surface)',
        }}
      >
        {/* Base layer: After */}
        <div className="absolute inset-0 w-full h-full">
          {block.afterMedia ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={block.afterMedia}
              alt={block.afterLabel}
              draggable={false}
              className="w-full h-full object-cover block pointer-events-none"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center byline-mono text-xs">
              {block.afterLabel}
            </div>
          )}
        </div>

        {/* Clipped overlay: Before (pure GPU clip-path, zero layout reflow) */}
        <div
          data-testid="compare-before-layer"
          className="absolute inset-0 w-full h-full"
          style={{
            clipPath: `inset(0 ${clipInsetRight}% 0 0)`,
            willChange: 'clip-path',
          }}
        >
          {block.beforeMedia ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={block.beforeMedia}
              alt={block.beforeLabel}
              draggable={false}
              className="w-full h-full object-cover block pointer-events-none"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center byline-mono text-xs"
              style={{ backgroundColor: 'var(--byline-bg-elevated)' }}
            >
              {block.beforeLabel}
            </div>
          )}
        </div>

        {/* Corner labels */}
        <div
          className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 byline-mono text-[10px] sm:text-[11px] max-w-[44%] truncate border"
          style={{
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-primary)',
            borderColor: 'var(--byline-border)',
          }}
        >
          {block.beforeLabel}
        </div>
        <div
          className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-1 byline-mono text-[10px] sm:text-[11px] max-w-[44%] truncate border"
          style={{
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-primary)',
            borderColor: 'var(--byline-border)',
          }}
        >
          {block.afterLabel}
        </div>

        {/* Divider line + tactile handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px]"
          style={{
            left: `${percent}%`,
            transform: 'translateX(-50%)',
            backgroundColor: 'var(--byline-accent)',
            willChange: 'left',
          }}
        />
        <div
          role="slider"
          tabIndex={0}
          data-testid="compare-slider-handle"
          aria-label={t.blocks.compareAria}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          onKeyDown={handleKeyDown}
          className="absolute top-1/2 z-30 flex items-center justify-center w-10 h-10 rounded-full border shadow-sm focus:outline-none focus-visible:ring-2"
          style={{
            left: `${percent}%`,
            transform: 'translate(-50%, -50%)',
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-primary)',
            borderColor: 'var(--byline-accent)',
          }}
        >
          <span className="byline-mono text-xs font-semibold tracking-tighter select-none">
            ‹ ›
          </span>
        </div>
      </div>

      {block.caption && (
        <figcaption
          className="mt-3 flex flex-wrap items-center justify-between gap-2 byline-mono text-[11px] sm:text-xs"
          style={{ color: 'var(--byline-fg-muted)' }}
        >
          <span>{block.caption}</span>
          <span>{Math.round(percent)}% / {Math.round(100 - percent)}%</span>
        </figcaption>
      )}
    </figure>
  );
}
