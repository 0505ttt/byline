import type { CSSProperties } from 'react';
import type { ThemeId } from '@/core/dsl';
import type { Locale } from '@/core/i18n';
import { getLocalizedThemeFonts, getThemeTokens } from './tokens';

export function getThemeCssVarRecord(
  themeId: ThemeId,
  locale: Locale = 'zh'
): Record<string, string> {
  const t = getThemeTokens(themeId);
  const fonts = getLocalizedThemeFonts(themeId, locale);

  return {
    '--byline-font-display': fonts.display,
    '--byline-font-body': fonts.body,
    '--byline-font-mono': fonts.mono,
    '--byline-display-tracking': t.typography.displayTracking,
    '--byline-display-leading': t.typography.displayLineHeight,
    '--byline-display-weight': t.typography.displayWeight,
    '--byline-body-leading': t.typography.bodyLineHeight,
    '--byline-bg-canvas': t.colors.canvas,
    '--byline-bg-surface': t.colors.surface,
    '--byline-bg-elevated': t.colors.elevated,
    '--byline-fg-primary': t.colors.fgPrimary,
    '--byline-ink-primary': t.colors.fgPrimary,
    '--byline-fg-secondary': t.colors.fgSecondary,
    '--byline-fg-muted': t.colors.fgMuted,
    '--byline-accent': t.colors.accent,
    '--byline-accent-subtle': t.colors.accentSubtle,
    '--byline-accent-on': t.colors.accentOn,
    '--byline-border': t.colors.border,
    '--byline-border-strong': t.colors.borderStrong,
    '--byline-ease': t.motion.easeCss,
    '--byline-radius-frame': t.radius.frame,
    '--byline-radius-card': t.radius.card,
  };
}

export function getThemeInlineStyle(
  themeId: ThemeId,
  locale: Locale = 'zh'
): CSSProperties {
  return getThemeCssVarRecord(themeId, locale) as unknown as CSSProperties;
}
