import { NextResponse } from 'next/server';
import { parseStoryDsl } from '@/core/dsl';
import { isLocale, type Locale } from '@/core/i18n';
import { getBylineBaseUrl } from '@/lib/config';
import { storyRepository } from '@/lib/db/storyRepository';
import { verifyEditToken } from '@/lib/security/token';
import { extractCoverImage } from '../route';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const story = await storyRepository.getStoryBySlug(slug);
  if (!story) {
    return NextResponse.json({ error: 'Story not found' }, { status: 404 });
  }

  return NextResponse.json({
    slug: story.slug,
    locale: story.locale,
    title: story.title,
    subtitle: story.subtitle,
    authorName: story.authorName,
    coverImage: story.coverImage,
    theme: story.theme,
    contentDsl: story.contentDsl,
    remixedFromSlug: story.remixedFromSlug,
    remixCount: story.remixCount,
    createdAt: story.createdAt,
    updatedAt: story.updatedAt,
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const existing = await storyRepository.getStoryBySlug(slug);
    if (!existing) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    const body = (await request.json()) as {
      contentDsl?: unknown;
      locale?: unknown;
      editToken?: unknown;
    };

    const authHeader = request.headers.get('authorization');
    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    const token =
      bearerToken ||
      (typeof body.editToken === 'string' ? body.editToken.trim() : '');

    if (!verifyEditToken(token, existing.editTokenHash)) {
      return NextResponse.json(
        { error: 'Invalid or missing edit token' },
        { status: 403 }
      );
    }

    if (
      typeof body.contentDsl !== 'string' ||
      body.contentDsl.trim().length === 0
    ) {
      return NextResponse.json(
        { error: 'contentDsl 不能为空。' },
        { status: 400 }
      );
    }

    const locale: Locale | undefined =
      typeof body.locale === 'string' && isLocale(body.locale)
        ? body.locale
        : undefined;

    const doc = parseStoryDsl(body.contentDsl);
    const updated = await storyRepository.updateStory(slug, {
      locale,
      title: doc.frontmatter.title,
      subtitle: doc.frontmatter.subtitle,
      authorName: doc.frontmatter.author,
      coverImage: extractCoverImage(doc),
      theme: doc.frontmatter.theme,
      contentDsl: body.contentDsl,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    const baseUrl = getBylineBaseUrl(request.headers);

    return NextResponse.json({
      slug: updated.slug,
      url: `${baseUrl}/s/${updated.slug}`,
      ogUrl: `${baseUrl}/api/og/${updated.slug}`,
      updatedAt: updated.updatedAt,
    });
  } catch (err) {
    console.error('[PATCH /api/stories/[slug]]', err);
    return NextResponse.json(
      { error: '更新故事失败，请稍后重试。' },
      { status: 500 }
    );
  }
}
