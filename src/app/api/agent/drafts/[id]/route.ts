import { NextResponse } from 'next/server';
import { draftRepository } from '@/lib/db/draftRepository';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const draft = await draftRepository.getDraftById(id);

  if (!draft) {
    return NextResponse.json(
      { code: 'DRAFT_NOT_FOUND', error: 'Studio draft not found or expired.' },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      draftId: draft.id,
      title: draft.title,
      theme: draft.theme,
      locale: draft.locale,
      contentDsl: draft.contentDsl,
      createdAt: draft.createdAt,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
