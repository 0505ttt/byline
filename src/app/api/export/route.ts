import { NextResponse } from 'next/server';
import { isThemeId, parseStoryDsl, type ThemeId } from '@/core/dsl';
import {
  collectDocumentAssetUrls,
  inlineLocalAssetsAsDataUris,
} from '@/core/exporter/assetInliner';
import { compileStandaloneHtml } from '@/core/exporter/compileStandaloneHtml';
import { isLocale, type Locale } from '@/core/i18n';
import { storyRepository } from '@/lib/db/storyRepository';

export const runtime = 'nodejs';

function toSafeFilename(titleOrSlug: string): string {
  const clean = titleOrSlug
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return clean || 'byline-story';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      slug?: unknown;
      contentDsl?: unknown;
      locale?: unknown;
      theme?: unknown;
    };

    let contentDsl =
      typeof body.contentDsl === 'string' ? body.contentDsl : '';
    let locale: Locale =
      typeof body.locale === 'string' && isLocale(body.locale)
        ? body.locale
        : 'zh';
    let themeOverride: ThemeId | undefined =
      typeof body.theme === 'string' && isThemeId(body.theme)
        ? body.theme
        : undefined;
    let fileBase = 'byline-story';

    if (!contentDsl && typeof body.slug === 'string' && body.slug.trim()) {
      const story = await storyRepository.getStoryBySlug(body.slug.trim());
      if (!story) {
        return NextResponse.json({ error: 'Story not found' }, { status: 404 });
      }
      contentDsl = story.contentDsl;
      locale = story.locale;
      themeOverride = story.theme;
      fileBase = story.slug;
    }

    if (!contentDsl.trim()) {
      return NextResponse.json(
        { error: 'Missing contentDsl or slug' },
        { status: 400 }
      );
    }

    const doc = parseStoryDsl(contentDsl);
    const activeTheme = themeOverride ?? doc.frontmatter.theme;
    const assetUrls = collectDocumentAssetUrls(doc, activeTheme);
    const assetMap = await inlineLocalAssetsAsDataUris(assetUrls);

    const html = compileStandaloneHtml(doc, {
      locale,
      themeOverride: activeTheme,
      assetMap,
    });

    if (fileBase === 'byline-story' && doc.frontmatter.title) {
      fileBase = toSafeFilename(doc.frontmatter.title);
    }

    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `attachment; filename="${fileBase}.html"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('[POST /api/export]', err);
    return NextResponse.json(
      { error: 'Export failed' },
      { status: 500 }
    );
  }
}
