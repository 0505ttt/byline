import { NextResponse } from 'next/server';
import {
  isThemeId,
  parseStoryDsl,
  updateFrontmatterTheme,
} from '@/core/dsl';
import { isLocale, type Locale } from '@/core/i18n';
import { getBylineBaseUrl } from '@/lib/config';
import { draftRepository } from '@/lib/db/draftRepository';
import { verifyAgentApiAuth } from '@/lib/security/agentAuth';
import { enforceWriteRateLimit } from '@/lib/security/rateLimit';

export const runtime = 'nodejs';

const MAX_DSL_LENGTH = 250_000;

export async function POST(request: Request) {
  const authError = verifyAgentApiAuth(request);
  if (authError) return authError;

  const rateLimitError = enforceWriteRateLimit(request, 'agent-drafts');
  if (rateLimitError) return rateLimitError;

  try {
    const body = (await request.json()) as {
      contentDsl?: unknown;
      locale?: unknown;
      theme?: unknown;
    };

    if (
      typeof body.contentDsl !== 'string' ||
      body.contentDsl.trim().length === 0
    ) {
      return NextResponse.json(
        { code: 'EMPTY_DSL', error: 'contentDsl cannot be empty.' },
        { status: 400 }
      );
    }

    if (body.contentDsl.length > MAX_DSL_LENGTH) {
      return NextResponse.json(
        { code: 'DSL_TOO_LARGE', error: 'contentDsl exceeds 250KB limit.' },
        { status: 413 }
      );
    }

    const locale: Locale =
      typeof body.locale === 'string' && isLocale(body.locale)
        ? body.locale
        : 'zh';

    const finalDsl =
      typeof body.theme === 'string' && isThemeId(body.theme)
        ? updateFrontmatterTheme(body.contentDsl, body.theme)
        : body.contentDsl;

    const doc = parseStoryDsl(finalDsl);
    if (doc.blocks.length === 0) {
      return NextResponse.json(
        { code: 'NO_BLOCKS', error: 'No valid Byline story blocks found.' },
        { status: 400 }
      );
    }

    const created = await draftRepository.createDraft({
      locale,
      theme: doc.frontmatter.theme,
      title: doc.frontmatter.title,
      contentDsl: finalDsl,
    });

    const baseUrl = getBylineBaseUrl(request.headers);

    return NextResponse.json(
      {
        draftId: created.id,
        studioUrl: `${baseUrl}/editor?draft=${created.id}`,
        title: created.title,
        theme: created.theme,
        locale: created.locale,
        blockCount: doc.blocks.length,
        blocks: doc.blocks.map((b) => ({ id: b.id, type: b.type })),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/agent/drafts]', err);
    return NextResponse.json(
      { code: 'DRAFT_CREATE_FAILED', error: 'Failed to stage studio draft.' },
      { status: 500 }
    );
  }
}
