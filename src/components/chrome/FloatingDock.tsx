'use client';

import Link from 'next/link';
import { Plus, Sparkles } from 'lucide-react';
import type { ThemeId } from '@/core/dsl';
import { useLocale } from '@/core/i18n';
import { getLocalizedShowcaseTemplates } from '@/core/templates';
import { THEME_LIST, getThemeTokens } from '@/core/themes';
import { BrandWordmark } from './BrandWordmark';
import { LocaleSwitcher } from './LocaleSwitcher';

interface FloatingDockProps {
  activeStoryId: string;
  activeTheme: ThemeId;
  onSelectStory: (storyId: string) => void;
  onSelectTheme: (theme: ThemeId) => void;
}

export function FloatingDock({
  activeStoryId,
  activeTheme,
  onSelectStory,
  onSelectTheme,
}: FloatingDockProps) {
  const { locale, t } = useLocale();
  const tokens = getThemeTokens(activeTheme);
  const isDark = tokens.mode === 'dark';
  const showcases = getLocalizedShowcaseTemplates(locale);

  return (
    <nav
      aria-label={t.dock.navAria}
      data-testid="floating-dock"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-[1080px]"
    >
      <div
        className="mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2 lg:gap-2.5 px-3 py-2.5 lg:px-4 lg:py-2 rounded-2xl lg:rounded-full border backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.14)]"
        style={{
          backgroundColor: isDark
            ? 'rgba(18, 18, 21, 0.86)'
            : 'rgba(255, 255, 255, 0.88)',
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.16)'
            : 'rgba(23, 22, 20, 0.13)',
          color: isDark ? '#FAFAFA' : '#171614',
        }}
      >
        {/* Left: Wordmark + 3 Showcase Stories */}
        <div className="flex items-center justify-between lg:justify-start gap-2 min-w-0">
          <div className="hidden xl:flex items-center pr-2.5 border-r border-current/15 shrink-0">
            <BrandWordmark theme={activeTheme} className="text-sm" />
          </div>

          <div
            className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0 max-w-full"
            role="tablist"
            aria-label={t.dock.storiesAria}
          >
            {showcases.map((tpl) => {
              const selected = tpl.id === activeStoryId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`dock-story-${tpl.id}`}
                  onClick={() => onSelectStory(tpl.id)}
                  className="px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0"
                  style={
                    selected
                      ? {
                          backgroundColor: isDark ? '#FAFAFA' : '#171614',
                          color: isDark ? '#09090B' : '#FBF9F5',
                        }
                      : {
                          color: isDark ? '#A1A1AA' : '#57534E',
                        }
                  }
                >
                  {tpl.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: 4 Themes + 4 Locales + Remix/New CTAs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-2 pt-1.5 lg:pt-0 border-t lg:border-t-0 lg:border-l border-current/10 lg:pl-2.5 min-w-0">
          <div className="flex items-center justify-between sm:justify-start gap-2 overflow-x-auto no-scrollbar min-w-0 max-w-full">
            <div
              className="flex items-center gap-0.5 shrink-0"
              role="group"
              aria-label={t.dock.themesAria}
            >
              {THEME_LIST.map((themeItem) => {
                const selected = themeItem.id === activeTheme;
                return (
                  <button
                    key={themeItem.id}
                    type="button"
                    data-testid={`dock-theme-${themeItem.id}`}
                    aria-pressed={selected}
                    onClick={() => onSelectTheme(themeItem.id)}
                    className="px-2 py-1 rounded-full byline-mono text-[10px] sm:text-[11px] transition-colors cursor-pointer border whitespace-nowrap"
                    style={
                      selected
                        ? {
                            borderColor: tokens.colors.accent,
                            color: tokens.colors.accent,
                            backgroundColor: isDark
                              ? 'rgba(255,255,255,0.06)'
                              : 'rgba(23,22,20,0.04)',
                          }
                        : {
                            borderColor: 'transparent',
                            color: isDark ? '#A1A1AA' : '#57534E',
                          }
                    }
                  >
                    {themeItem.name}
                  </button>
                );
              })}
            </div>

            <span className="h-3.5 w-px bg-current/15 shrink-0" />

            <LocaleSwitcher
              isDark={isDark}
              compact={true}
              testIdPrefix="dock-locale"
            />
          </div>

          <div className="flex items-center justify-end gap-1.5 shrink-0">
            <Link
              href={`/editor?template=${encodeURIComponent(activeStoryId)}&theme=${encodeURIComponent(activeTheme)}`}
              data-testid="dock-remix-cta"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: tokens.colors.accent,
                color: tokens.colors.accentOn,
              }}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{t.dock.remixCta}</span>
            </Link>
            <Link
              href="/editor?new=1"
              data-testid="dock-new-cta"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap"
              style={{
                borderColor: isDark
                  ? 'rgba(255,255,255,0.20)'
                  : 'rgba(23,22,20,0.18)',
              }}
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>{t.dock.newCta}</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
