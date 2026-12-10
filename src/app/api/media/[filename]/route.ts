import { NextResponse } from 'next/server';
import { mediaStorage } from '@/lib/storage/mediaStorage';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const media = await mediaStorage.readMedia(filename);
  if (!media) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(media.buffer), {
    status: 200,
    headers: {
      'Content-Type': media.mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
