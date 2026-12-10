import type { ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';

export interface BrandWordmarkProps {
  variant?: 'serif' | 'sans';
  theme?: ThemeId;
  className?: string;
}

const SERIF_STACK =
  '"Iowan Old Style", "Palatino Linotype", Palatino, Charter, Georgia, "Songti SC", serif';
const SANS_STACK =
  '"SF Pro Display", "Helvetica Neue", Helvetica, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';

export function BrandWordmark({
  variant,
  theme,
  className = '',
}: BrandWordmarkProps) {
  const resolvedVariant =
    variant ?? (theme ? getThemeTokens(theme).wordmarkVariant : 'serif');

  return (
    <span
      data-testid="brand-wordmark"
      data-wordmark-variant={resolvedVariant}
      className={`inline-flex items-center gap-2 select-none leading-none ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-block w-[14px] h-px bg-current opacity-45 shrink-0"
      />
      <span
        className={
          resolvedVariant === 'sans'
            ? 'font-medium tracking-[-0.04em]'
            : 'font-semibold tracking-[-0.025em]'
        }
        style={{
          fontFamily: resolvedVariant === 'sans' ? SANS_STACK : SERIF_STACK,
        }}
      >
        Byline
      </span>
    </span>
  );
}
