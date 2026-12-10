import { NextResponse } from 'next/server';
import { parseStoryDsl, type StoryDocument } from '@/core/dsl';
import { isLocale, type Locale } from '@/core/i18n';
import { getBylineBaseUrl } from '@/lib/config';
import { storyRepository } from '@/lib/db/storyRepository';
import { verifyAgentAuthForStoryPublish } from '@/lib/security/agentAuth';
import { enforceWriteRateLimit } from '@/lib/security/rateLimit';
import {
  generateEditToken,
  generateStorySlug,
  hashEditToken,
} from '@/lib/security/token';

export const runtime = 'nodejs';

const MAX_DSL_LENGTH = 250_000;

export function extractCoverImage(doc: StoryDocument): string | null {
  if (doc.frontmatter.coverImage) return doc.frontmatter.coverImage;
  for (const block of doc.blocks) {
    if (block.type === 'hero' && block.media) return block.media;
    if (block.type === 'bento-showcase' && block.items[0]?.media) {
      return block.items[0].media;
    }
    if (block.type === 'sticky-split' && block.steps[0]?.media) {
      return block.steps[0].media;
    }
  }
  return null;
}

export async function POST(request: Request) {
  const authError = verifyAgentAuthForStoryPublish(request);
  if (authError) return authError;

  const rateLimitError = enforceWriteRateLimit(request, 'stories');
  if (rateLimitError) return rateLimitError;

  try {
    const body = (await request.json()) as {
      contentDsl?: unknown;
      locale?: unknown;
      remixedFromSlug?: unknown;
    };

    if (
      typeof body.contentDsl !== 'string' ||
      body.contentDsl.trim().length === 0
    ) {
      return NextResponse.json(
        { error: 'contentDsl 不能为空。' },
        { status: 400 }
      );
    }

    if (body.contentDsl.length > MAX_DSL_LENGTH) {
      return NextResponse.json(
        { error: '故事内容超过长度上限。' },
        { status: 413 }
      );
    }

    const locale: Locale =
      typeof body.locale === 'string' && isLocale(body.locale)
        ? body.locale
        : 'zh';
    const remixedFromSlug =
      typeof body.remixedFromSlug === 'string' &&
      body.remixedFromSlug.trim().length > 0
        ? body.remixedFromSlug.trim().slice(0, 80)
        : null;

    const doc = parseStoryDsl(body.contentDsl);
    const editToken = generateEditToken();
    const editTokenHash = hashEditToken(editToken);
    const coverImage = extractCoverImage(doc);

    // Retry slug generation on rare collision
    let slug = generateStorySlug(doc.frontmatter.title);
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const existing = await storyRepository.getStoryBySlug(slug);
      if (!existing) break;
      slug = generateStorySlug(doc.frontmatter.title);
    }

    const created = await storyRepository.createStory({
      slug,
      editTokenHash,
      locale,
      title: doc.frontmatter.title,
      subtitle: doc.frontmatter.subtitle,
      authorName: doc.frontmatter.author,
      coverImage,
      theme: doc.frontmatter.theme,
      contentDsl: body.contentDsl,
      remixedFromSlug,
    });

    const baseUrl = getBylineBaseUrl(request.headers);

    return NextResponse.json(
      {
        slug: created.slug,
        url: `${baseUrl}/s/${created.slug}`,
        ogUrl: `${baseUrl}/api/og/${created.slug}`,
        editToken,
        story: {
          slug: created.slug,
          locale: created.locale,
          title: created.title,
          subtitle: created.subtitle,
          authorName: created.authorName,
          coverImage: created.coverImage,
          theme: created.theme,
          remixCount: created.remixCount,
          createdAt: created.createdAt,
          updatedAt: created.updatedAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/stories]', err);
    return NextResponse.json(
      { error: '发布失败，请稍后重试。' },
      { status: 500 }
    );
  }
}
