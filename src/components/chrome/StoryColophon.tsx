'use client';

import Link from 'next/link';
import { getDictionary, useLocale, type Locale } from '@/core/i18n';

interface StoryColophonProps {
  remixHref?: string;
  bottomPaddingClass?: string;
  localeOverride?: Locale;
  isDark?: boolean;
}

export function StoryColophon({
  remixHref = '/editor',
  bottomPaddingClass = 'pb-28',
  localeOverride,
  isDark = false,
}: StoryColophonProps) {
  const { locale: ctxLocale } = useLocale();
  const t = getDictionary(localeOverride ?? ctxLocale);

  return (
    <footer
      data-testid="story-colophon"
      className={`w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 ${bottomPaddingClass}`}
    >
      <div
        className="border-t pt-6 flex items-center justify-center"
        style={{ borderColor: 'var(--byline-border)' }}
      >
        <p
          className="byline-mono text-[12px] tracking-[0.02em] opacity-70 hover:opacity-100 transition-opacity duration-200 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center"
          style={{ color: 'var(--byline-fg-secondary)' }}
        >
          {/* Subtle transparent PNG editorial press emblem */}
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
          <Link
            href={remixHref}
            data-testid="colophon-remix-link"
            className="underline underline-offset-4 decoration-1 hover:opacity-100"
            style={{ color: 'var(--byline-fg-primary)' }}
          >
            {t.colophon.remixLink}
          </Link>
        </p>
      </div>
    </footer>
  );
}
