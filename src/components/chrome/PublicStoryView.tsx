'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, Loader2 } from 'lucide-react';
import type { StoryDocument, ThemeId } from '@/core/dsl';
import { getDictionary, LOCALE_META, type Locale } from '@/core/i18n';
import { getThemeInlineStyle, getThemeTokens } from '@/core/themes';
import { StoryRenderer } from '@/components/blocks/StoryRenderer';
import { AutoGlideBar } from './AutoGlideBar';
import { BrandWordmark } from './BrandWordmark';

const DRAFT_STORAGE_KEY = 'byline:draft:v1';

interface PublicStoryViewProps {
  slug: string;
  document: StoryDocument;
  theme: ThemeId;
  locale: Locale;
  authorName: string;
}

export function PublicStoryView({
  slug,
  document,
  theme,
  locale,
  authorName,
}: PublicStoryViewProps) {
  const router = useRouter();
  const [remixing, setRemixing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [isGliding, setIsGliding] = useState(false);

  const tokens = getThemeTokens(theme);
  const themeStyle = getThemeInlineStyle(theme, locale);
  const t = getDictionary(locale);
  const isDark = tokens.mode === 'dark';

  const handleExportHtml = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = objectUrl;
      a.download = `${slug}.html`;
      window.document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } finally {
      setExporting(false);
    }
  };

  const handleRemix = async () => {
    if (remixing) return;
    setRemixing(true);
    try {
      const res = await fetch(`/api/stories/${encodeURIComponent(slug)}/remix`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          contentDsl: string;
          slug: string;
        };
        try {
          window.localStorage.setItem(
            DRAFT_STORAGE_KEY,
            JSON.stringify({
              dsl: data.contentDsl,
              updatedAt: Date.now(),
              isDirty: true,
              sourceTemplateId: null,
              publishedSlug: null,
              remixedFromSlug: data.slug,
            })
          );
        } catch {
          // Ignore storage quota errors
        }
        router.push('/editor');
        return;
      }
      router.push(`/editor?remix=${encodeURIComponent(slug)}`);
    } catch {
      router.push(`/editor?remix=${encodeURIComponent(slug)}`);
    } finally {
      setRemixing(false);
    }
  };

  return (
    <div
      lang={LOCALE_META[locale].htmlLang}
      data-byline-locale={locale}
      data-byline-theme={theme}
      style={{
        ...themeStyle,
        backgroundColor: 'var(--byline-bg-canvas)',
        color: 'var(--byline-fg-primary)',
      }}
      className="min-h-screen w-full"
    >
      {/* Minimalist magazine masthead */}
      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-3">
        <Link href="/" className="hover:opacity-75 transition-opacity shrink-0">
          <BrandWordmark theme={theme} className="text-base sm:text-lg" />
        </Link>

        <div className="flex items-center gap-2 min-w-0">
          {authorName && (
            <span
              className={`hidden md:inline-block byline-mono text-[11px] tracking-[0.04em] truncate transition-opacity duration-300 ${
                isGliding ? 'opacity-0' : 'opacity-100'
              }`}
              style={{ color: 'var(--byline-fg-muted)' }}
            >
              {authorName}
            </span>
          )}

          <button
            type="button"
            data-testid="public-export-html-button"
            disabled={exporting}
            onClick={handleExportHtml}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border byline-mono text-[11px] transition-all duration-300 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
              isGliding ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
            style={{
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(23, 22, 20, 0.03)',
              borderColor: isDark
                ? 'rgba(255, 255, 255, 0.16)'
                : 'rgba(23, 22, 20, 0.14)',
              color: isDark ? '#FAFAFA' : '#171614',
            }}
          >
            {exporting ? (
              <Loader2 className="w-3 h-3 animate-spin shrink-0" />
            ) : (
              <Download className="w-3 h-3 shrink-0" />
            )}
            <span>{exporting ? t.exporter.exporting : t.exporter.exportBtn}</span>
          </button>

          <AutoGlideBar
            isDark={isDark}
            localeOverride={locale}
            onActiveChange={setIsGliding}
          />
        </div>
      </div>

      <main>
        <StoryRenderer
          document={document}
          themeOverride={theme}
          localeOverride={locale}
          showColophon={false}
        />
      </main>

      {/* Restrained 12px single-line colophon with real Remix mutation */}
      <footer
        data-testid="public-story-colophon"
        className="relative z-10 w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 pb-20"
      >
        <div
          className="border-t pt-6 flex items-center justify-center"
          style={{ borderColor: 'var(--byline-border)' }}
        >
          <p
            className="byline-mono text-[12px] tracking-[0.02em] opacity-65 hover:opacity-100 transition-opacity duration-200 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center"
            style={{ color: 'var(--byline-fg-secondary)' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/demo/editorial-seal.png"
              alt=""
              aria-hidden="true"
              width={16}
              height={16}
              style={isDark ? { filter: 'invert(1) brightness(1.15)' } : undefined}
              className="w-4 h-4 object-contain opacity-75 inline-block shrink-0"
            />
            <span>{t.colophon.publishedOn}</span>
            <span className="opacity-45">·</span>
            <button
              type="button"
              data-testid="public-remix-button"
              disabled={remixing}
              onClick={handleRemix}
              className="underline underline-offset-4 decoration-1 cursor-pointer bg-transparent border-0 p-0 font-inherit disabled:opacity-50"
              style={{ color: 'var(--byline-fg-primary)' }}
            >
              {t.colophon.remixLink}
            </button>
          </p>
        </div>
      </footer>
    </div>
  );
}
