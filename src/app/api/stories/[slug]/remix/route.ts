import { NextResponse } from 'next/server';
import { storyRepository } from '@/lib/db/storyRepository';

export const runtime = 'nodejs';

export async function POST(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const updated = await storyRepository.incrementRemixCount(slug);
  if (!updated) {
    return NextResponse.json({ error: 'Story not found' }, { status: 404 });
  }

  return NextResponse.json({
    slug: updated.slug,
    remixCount: updated.remixCount,
    locale: updated.locale,
    theme: updated.theme,
    title: updated.title,
    contentDsl: updated.contentDsl,
  });
}
