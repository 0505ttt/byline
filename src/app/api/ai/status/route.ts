import { NextResponse } from 'next/server';
import { getAiStatusPayload } from '@/lib/ai/editorialAi';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json(getAiStatusPayload(), {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
