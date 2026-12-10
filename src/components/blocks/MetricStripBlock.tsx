'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import type { MetricItem, MetricStripBlockNode, ThemeId } from '@/core/dsl';

interface MetricStripBlockProps {
  block: MetricStripBlockNode;
  theme: ThemeId;
}

interface ParsedMetricValue {
  prefix: string;
  target: number;
  decimals: number;
  useCommas: boolean;
  suffix: string;
  hasNumber: boolean;
}

function parseMetricValue(raw: string): ParsedMetricValue {
  const match = raw.match(/^([^0-9.-]*)(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if (!match) {
    return {
      prefix: '',
      target: 0,
      decimals: 0,
      useCommas: false,
      suffix: raw,
      hasNumber: false,
    };
  }
  const [, prefix, numStr, suffix] = match;
  const useCommas = numStr.includes(',');
  const clean = numStr.replace(/,/g, '');
  const dotIdx = clean.indexOf('.');
  const decimals = dotIdx === -1 ? 0 : clean.length - dotIdx - 1;
  const target = Number.parseFloat(clean);
  return {
    prefix,
    target: Number.isFinite(target) ? target : 0,
    decimals,
    useCommas,
    suffix,
    hasNumber: Number.isFinite(target),
  };
}

function formatMetricNumber(val: number, parsed: ParsedMetricValue): string {
  const fixed = val.toFixed(parsed.decimals);
  if (!parsed.useCommas) return `${parsed.prefix}${fixed}${parsed.suffix}`;
  const [intPart, decPart] = fixed.split('.');
  const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart
    ? `${parsed.prefix}${withCommas}.${decPart}${parsed.suffix}`
    : `${parsed.prefix}${withCommas}${parsed.suffix}`;
}

function AnimatedMetricCell({
  item,
  inView,
  reducedMotion,
  isSwiss,
  index,
}: {
  item: MetricItem;
  inView: boolean;
  reducedMotion: boolean;
  isSwiss: boolean;
  index: number;
}) {
  const parsed = parseMetricValue(item.value);
  const [display, setDisplay] = useState(item.value);

  useEffect(() => {
    if (!parsed.hasNumber || reducedMotion || !inView) {
      setDisplay(item.value);
      return;
    }

    let rafId = 0;
    const durationMs = 820;
    const startTime = performance.now() + index * 90;

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const t = Math.min(1, elapsed / durationMs);
      // Smooth exponential spring-like easeOutExpo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const current = parsed.target * eased;
      setDisplay(formatMetricNumber(current, parsed));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(item.value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, item.value, reducedMotion, index, parsed.hasNumber, parsed.target, parsed.decimals, parsed.useCommas, parsed.prefix, parsed.suffix]);

  return (
    <div
      className="py-7 sm:py-10 px-4 sm:px-7 border-b sm:border-b-0 sm:border-r last:border-b-0 last:border-r-0"
      style={{
        borderColor: 'var(--byline-border)',
        backgroundColor: isSwiss ? 'var(--byline-bg-surface)' : 'transparent',
      }}
    >
      <div
        className="byline-mono text-[clamp(2.1rem,4.5cqi,3.6rem)] font-bold tracking-[-0.04em] leading-none"
        style={{ color: 'var(--byline-fg-primary)' }}
      >
        {display}
      </div>
      <div
        className="mt-3 text-sm sm:text-[15px] font-medium"
        style={{ color: 'var(--byline-fg-secondary)' }}
      >
        {item.label}
      </div>
      {item.delta && (
        <div
          className="mt-2 inline-block byline-mono text-[11px] uppercase tracking-[0.08em]"
          style={{ color: 'var(--byline-accent)' }}
        >
          {item.delta}
        </div>
      )}
    </div>
  );
}

export function MetricStripBlock({ block, theme }: MetricStripBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.25 });
  const reducedMotion = Boolean(useReducedMotion());
  const cols = Math.min(Math.max(block.items.length, 1), 4);
  const isSwiss = theme === 'swiss';

  return (
    <div
      ref={containerRef}
      className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-8 sm:py-12"
    >
      <div
        className="byline-metrics-grid border-y"
        style={
          {
            '--metric-cols': cols,
            borderColor: isSwiss
              ? 'var(--byline-border-strong)'
              : 'var(--byline-border)',
          } as CSSProperties
        }
      >
        {block.items.map((item, idx) => (
          <AnimatedMetricCell
            key={`${block.id}-m-${idx}`}
            item={item}
            inView={inView}
            reducedMotion={reducedMotion}
            isSwiss={isSwiss}
            index={idx}
          />
        ))}
      </div>
    </div>
  );
}
