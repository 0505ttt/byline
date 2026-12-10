'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Pause, Play, X } from 'lucide-react';
import { getDictionary, useLocale, type Locale } from '@/core/i18n';

const GLIDE_SPEEDS = [0.75, 1, 1.5] as const;
type GlideSpeed = (typeof GLIDE_SPEEDS)[number];

interface AutoGlideBarProps {
  scrollContainerRef?: RefObject<HTMLElement | null>;
  isDark?: boolean;
  compact?: boolean;
  localeOverride?: Locale;
  onActiveChange?: (active: boolean) => void;
}

export function AutoGlideBar({
  scrollContainerRef,
  isDark = false,
  compact = false,
  localeOverride,
  onActiveChange,
}: AutoGlideBarProps) {
  const { locale: ctxLocale } = useLocale();
  const t = getDictionary(localeOverride ?? ctxLocale);

  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<GlideSpeed>(1);

  const virtualYRef = useRef<number>(0);
  const hudRef = useRef<HTMLDivElement>(null);

  const getMetrics = useCallback(() => {
    const container = scrollContainerRef?.current;
    if (container) {
      return {
        current: container.scrollTop,
        max: Math.max(0, container.scrollHeight - container.clientHeight),
      };
    }
    const max = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    return {
      current: window.scrollY,
      max,
    };
  }, [scrollContainerRef]);

  const setScrollY = useCallback(
    (y: number) => {
      const container = scrollContainerRef?.current;
      if (container) {
        container.scrollTop = y;
      } else {
        window.scrollTo(0, y);
      }
    },
    [scrollContainerRef]
  );

  const stopGlide = useCallback(() => {
    setActive(false);
    setPaused(false);
    onActiveChange?.(false);
  }, [onActiveChange]);

  const startGlide = useCallback(() => {
    const { current, max } = getMetrics();
    if (max <= 4) return;
    if (current >= max - 6) {
      virtualYRef.current = 0;
      setScrollY(0);
    } else {
      virtualYRef.current = current;
    }
    setPaused(false);
    setActive(true);
    onActiveChange?.(true);
  }, [getMetrics, onActiveChange, setScrollY]);

  const togglePause = useCallback(() => {
    setPaused((prev) => {
      if (prev) {
        virtualYRef.current = getMetrics().current;
      }
      return !prev;
    });
  }, [getMetrics]);

  // Smooth sub-pixel requestAnimationFrame cruise loop
  useEffect(() => {
    if (!active || paused) return;

    let rafId = 0;
    let lastTime = performance.now();
    const basePxPerSec = 128;

    const tick = (now: number) => {
      const dtMs = Math.min(50, Math.max(0, now - lastTime));
      lastTime = now;

      const { max } = getMetrics();
      const nextY = virtualYRef.current + (basePxPerSec * speed * dtMs) / 1000;

      if (nextY >= max - 1) {
        virtualYRef.current = max;
        setScrollY(max);
        stopGlide();
        return;
      }

      virtualYRef.current = nextY;
      setScrollY(nextY);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, paused, speed, getMetrics, setScrollY, stopGlide]);

  // Zero-hijack manual takeover: wheel / touch / scroll-keys immediately relinquish control
  useEffect(() => {
    if (!active) return;

    const target: EventTarget = scrollContainerRef?.current ?? window;

    const onManualTakeover = (e: Event) => {
      // Allow tapping HUD buttons on touch devices, but ALWAYS yield on wheel anywhere
      if (
        e.type !== 'wheel' &&
        e.target instanceof Node &&
        hudRef.current &&
        hudRef.current.contains(e.target)
      ) {
        return;
      }
      stopGlide();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
        return;
      }
      if (
        e.key === 'Escape' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Home' ||
        e.key === 'End'
      ) {
        stopGlide();
      }
    };

    target.addEventListener('wheel', onManualTakeover, { passive: true });
    target.addEventListener('touchstart', onManualTakeover, { passive: true });
    target.addEventListener('touchmove', onManualTakeover, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      target.removeEventListener('wheel', onManualTakeover);
      target.removeEventListener('touchstart', onManualTakeover);
      target.removeEventListener('touchmove', onManualTakeover);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, scrollContainerRef, stopGlide, togglePause]);

  if (!active) {
    return (
      <button
        type="button"
        data-testid="auto-glide-trigger"
        onClick={startGlide}
        className={`inline-flex items-center gap-1.5 rounded-full border byline-mono transition-all cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1 text-[11px]'
        }`}
        style={{
          backgroundColor: isDark
            ? 'rgba(255, 255, 255, 0.06)'
            : 'rgba(23, 22, 20, 0.04)',
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.16)'
            : 'rgba(23, 22, 20, 0.14)',
          color: isDark ? '#FAFAFA' : '#171614',
        }}
      >
        <Play className="w-3 h-3 shrink-0" />
        <span>{t.glide.start}</span>
      </button>
    );
  }

  const hudNode = (
    <div
      ref={hudRef}
      role="region"
      aria-label={t.glide.start}
      data-testid="auto-glide-hud"
      data-glide-paused={paused ? 'true' : 'false'}
      className={`${
        scrollContainerRef ? 'sticky bottom-4 float-right mr-4 z-50' : 'fixed bottom-5 right-5 z-[999]'
      } inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border backdrop-blur-md shadow-lg opacity-65 hover:opacity-100 transition-opacity duration-200`}
      style={{
        backgroundColor: isDark
          ? 'rgba(18, 18, 21, 0.88)'
          : 'rgba(255, 255, 255, 0.92)',
        borderColor: isDark
          ? 'rgba(255, 255, 255, 0.18)'
          : 'rgba(23, 22, 20, 0.16)',
        color: isDark ? '#FAFAFA' : '#171614',
      }}
    >
      <button
        type="button"
        data-testid="auto-glide-pause-toggle"
        onClick={togglePause}
        title={t.glide.hint}
        className="inline-flex items-center gap-1 px-2 py-1 rounded-full byline-mono text-[10px] hover:bg-current/10 cursor-pointer whitespace-nowrap"
      >
        {paused ? (
          <Play className="w-3 h-3 shrink-0" />
        ) : (
          <Pause className="w-3 h-3 shrink-0" />
        )}
        <span>{paused ? t.glide.resume : t.glide.pause}</span>
      </button>

      <span className="h-3 w-px bg-current/15" />

      <div className="inline-flex items-center gap-0.5" role="group" aria-label={t.glide.speed}>
        {GLIDE_SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            data-testid={`auto-glide-speed-${s}`}
            aria-pressed={speed === s}
            onClick={() => setSpeed(s)}
            className="px-1.5 py-0.5 rounded-full byline-mono text-[10px] cursor-pointer transition-colors"
            style={
              speed === s
                ? {
                    backgroundColor: isDark ? '#FAFAFA' : '#171614',
                    color: isDark ? '#09090B' : '#FBF9F5',
                  }
                : { opacity: 0.65 }
            }
          >
            {s}x
          </button>
        ))}
      </div>

      <span className="h-3 w-px bg-current/15" />

      <button
        type="button"
        data-testid="auto-glide-exit"
        onClick={stopGlide}
        aria-label={t.glide.exit}
        className="p-1 rounded-full hover:bg-current/10 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  if (!scrollContainerRef && typeof document !== 'undefined') {
    return createPortal(hudNode, document.body);
  }

  return hudNode;
}
