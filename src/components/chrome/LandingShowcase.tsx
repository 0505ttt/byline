'use client';

import { useMemo, useState } from 'react';
import { parseStoryDsl, type ThemeId } from '@/core/dsl';
import { useLocale } from '@/core/i18n';
import { getShowcaseTemplateById, SHOWCASE_TEMPLATES } from '@/core/templates';
import { getThemeInlineStyle, getThemeTokens } from '@/core/themes';
import { StoryRenderer } from '@/components/blocks/StoryRenderer';
import { AutoGlideBar } from './AutoGlideBar';
import { BrandWordmark } from './BrandWordmark';
import { FloatingDock } from './FloatingDock';

export function LandingShowcase() {
  const { locale, t } = useLocale();
  const [storyId, setStoryId] = useState<string>(SHOWCASE_TEMPLATES[0].id);
  const [theme, setTheme] = useState<ThemeId>(SHOWCASE_TEMPLATES[0].defaultTheme);
  const [isGliding, setIsGliding] = useState(false);

  const template = useMemo(
    () => getShowcaseTemplateById(storyId, locale),
    [storyId, locale]
  );
  const document = useMemo(() => parseStoryDsl(template.dsl), [template.dsl]);
  const tokens = getThemeTokens(theme);
  const isDark = tokens.mode === 'dark';

  const handleSelectStory = (nextId: string) => {
    const nextTpl = getShowcaseTemplateById(nextId, locale);
    setStoryId(nextTpl.id);
    setTheme(nextTpl.defaultTheme);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const themeStyle = getThemeInlineStyle(theme, locale);

  return (
    <div
      style={{
        ...themeStyle,
        backgroundColor: 'var(--byline-bg-canvas)',
        color: 'var(--byline-fg-primary)',
      }}
      className="min-h-screen w-full transition-colors duration-300"
    >
      {/* Minimalist magazine masthead */}
      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-3">
        <BrandWordmark theme={theme} className="text-base sm:text-lg shrink-0" />

        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`hidden sm:inline-block byline-mono text-[11px] tracking-[0.06em] truncate transition-opacity duration-300 ${
              isGliding ? 'opacity-0' : 'opacity-100'
            }`}
            style={{ color: 'var(--byline-fg-muted)' }}
          >
            {t.meta.slogan}
          </span>
          <AutoGlideBar isDark={isDark} onActiveChange={setIsGliding} />
        </div>
      </div>

      <main>
        <StoryRenderer
          document={document}
          themeOverride={theme}
          localeOverride={locale}
          showColophon={true}
          remixHref={`/editor?template=${encodeURIComponent(storyId)}&theme=${encodeURIComponent(theme)}`}
          colophonBottomPaddingClass="pb-44 sm:pb-36 lg:pb-28"
        />
      </main>

      {/* Smoothly hide FloatingDock during active Auto-Glide cruise */}
      <div
        data-testid="floating-dock-wrapper"
        data-hidden-by-glide={isGliding ? 'true' : 'false'}
        className={`transition-all duration-300 ${
          isGliding ? 'opacity-0 pointer-events-none translate-y-4' : 'opacity-100'
        }`}
      >
        <FloatingDock
          activeStoryId={storyId}
          activeTheme={theme}
          onSelectStory={handleSelectStory}
          onSelectTheme={setTheme}
        />
      </div>
    </div>
  );
}
