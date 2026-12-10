import { NextResponse } from 'next/server';
import { isThemeId, type ThemeId } from '@/core/dsl';
import { isLocale, type Locale } from '@/core/i18n';
import {
  BYLINE_TEN_BLOCK_GRAMMAR_GUIDE,
  createEditorialSseResponse,
  getAiStatusPayload,
  validateAiRequestGuardrails,
} from '@/lib/ai/editorialAi';

export const runtime = 'nodejs';

const GENRE_PROMPTS: Record<string, string> = {
  'build-in-public':
    'Format: Build in Public Retrospective. Emphasize chronological milestones (:::timeline), real numbers (:::metric-strip), visual proof (:::spotlight or :::sticky-split), and crisp founder reflections.',
  feature:
    'Format: Deep Editorial Feature Story (NYT / Monocle style). Prioritize narrative arc, :::chapter-break pacing, :::sticky-split visual walkthroughs, :::pull-quote breaks, and :::switch-deck perspectives.',
  keynote:
    'Format: Product Keynote Stage. Use punchy tight headlines, :::metric-strip highlights, :::spotlight anatomy, and :::compare-slider contrast.',
  'case-study':
    'Format: Interaction Design & Engineering Case Study. Showcase problem-to-solution contrast (:::switch-deck, :::compare-slider), annotated craft details (:::spotlight), and measurable outcomes (:::metric-strip).',
};

const TONE_PROMPTS: Record<string, string> = {
  calm: 'Tone: Restrained, authoritative, calm editorial prose. Zero hype, zero exclamation marks, zero AI clichés.',
  sharp:
    'Tone: Crisp, incisive thesis-driven writing. Short punchy sentences, clear contrarian hooks, zero filler.',
  warm: 'Tone: Human, thoughtful narrative warmth. Grounded anecdotes, reflective pacing, vivid concrete details.',
};

export async function GET() {
  return NextResponse.json(getAiStatusPayload());
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { code: 'INVALID_JSON', error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const rawNotes = typeof body.rawNotes === 'string' ? body.rawNotes.trim() : '';
  const followUp =
    typeof body.followUp === 'string' ? body.followUp.trim() : '';
  const currentDsl =
    typeof body.currentDsl === 'string' ? body.currentDsl.trim() : '';

  const effectiveInput = followUp
    ? `${currentDsl}\n\n[REFINE]: ${followUp}`
    : rawNotes;

  const check = validateAiRequestGuardrails(request, body, effectiveInput);
  if (!check.ok) return check.response;

  const targetLocale: Locale =
    typeof body.targetLocale === 'string' && isLocale(body.targetLocale)
      ? body.targetLocale
      : check.auth.locale;
  const theme: ThemeId =
    typeof body.theme === 'string' && isThemeId(body.theme)
      ? body.theme
      : 'editorial';
  const genreKey =
    typeof body.genre === 'string' && body.genre in GENRE_PROMPTS
      ? body.genre
      : 'feature';
  const toneKey =
    typeof body.tone === 'string' && body.tone in TONE_PROMPTS
      ? body.tone
      : 'calm';

  const systemPrompt = [
    'You are the Editor-in-Chief of Byline, an interactive magazine story engine.',
    `Write publication-grade Byline Narrative DSL strictly in locale="${targetLocale}" with theme="${theme}".`,
    GENRE_PROMPTS[genreKey],
    TONE_PROMPTS[toneKey],
    BYLINE_TEN_BLOCK_GRAMMAR_GUIDE,
    'Return ONLY raw Byline DSL text with zero commentary and zero markdown code fences.',
  ].join('\n\n');

  const userPrompt = followUp
    ? `Refine the existing Byline DSL below according to this editorial instruction: "${followUp}". Preserve strong structure and return the complete updated Byline DSL.\n\nExisting DSL:\n${currentDsl}`
    : `Compile these rough notes into a rich, well-paced Byline interactive magazine story:\n\n${rawNotes}`;

  return createEditorialSseResponse({
    request,
    auth: check.auth,
    systemPrompt,
    userPrompt,
    temperature: 0.45,
  });
}
