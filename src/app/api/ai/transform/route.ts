import { NextResponse } from 'next/server';
import { isThemeId, type ThemeId } from '@/core/dsl';
import { isLocale, type Locale } from '@/core/i18n';
import {
  BYLINE_TEN_BLOCK_GRAMMAR_GUIDE,
  createEditorialSseResponse,
  validateAiRequestGuardrails,
} from '@/lib/ai/editorialAi';

export const runtime = 'nodejs';

const VALID_ACTIONS = new Set([
  'polish',
  'condense',
  'upgrade',
  'translate',
  'custom',
]);

const VALID_UPGRADE_TARGETS = new Set([
  'sticky-split',
  'metric-strip',
  'spotlight',
  'timeline',
  'switch-deck',
  'pull-quote',
]);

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

  const blockDsl = typeof body.blockDsl === 'string' ? body.blockDsl.trim() : '';
  const action = typeof body.action === 'string' ? body.action : '';

  if (!VALID_ACTIONS.has(action)) {
    return NextResponse.json(
      {
        code: 'INVALID_ACTION',
        error:
          'Unsupported transform action. Allowed: polish, condense, upgrade, translate, custom.',
      },
      { status: 400 }
    );
  }

  const customInstruction =
    typeof body.customInstruction === 'string'
      ? body.customInstruction.trim()
      : '';
  const combinedInput = customInstruction
    ? `${blockDsl}\n${customInstruction}`
    : blockDsl;

  const check = validateAiRequestGuardrails(request, body, combinedInput);
  if (!check.ok) return check.response;

  const theme: ThemeId =
    typeof body.theme === 'string' && isThemeId(body.theme)
      ? body.theme
      : 'editorial';
  const targetLocale: Locale =
    typeof body.targetLocale === 'string' && isLocale(body.targetLocale)
      ? body.targetLocale
      : check.auth.locale;
  const targetBlockType =
    typeof body.targetBlockType === 'string' &&
    VALID_UPGRADE_TARGETS.has(body.targetBlockType)
      ? body.targetBlockType
      : 'pull-quote';

  let actionDirective = '';
  switch (action) {
    case 'polish':
      actionDirective =
        'Polish the copy to publication-grade magazine quality: remove filler, remove AI clichés, sharpen rhythm and imagery while keeping the exact same block directive type and media paths.';
      break;
    case 'condense':
      actionDirective =
        'Tighten and compress this block by roughly 30% to increase pacing tension and breathing room, while keeping the exact same block directive type and media paths.';
      break;
    case 'upgrade':
      actionDirective = `Transform the content of this block into a valid :::${targetBlockType} ... ::: interactive Byline block following exact Byline DSL syntax. Keep factual details and any existing media URLs intact.`;
      break;
    case 'translate':
      actionDirective = `Translate this block idiomatically into locale="${targetLocale}" (magazine-grade native phrasing, never stiff literal translation). Preserve the exact block directive type, field keys, coordinates, and media URLs.`;
      break;
    case 'custom':
      actionDirective = `Apply this exact editorial edit to the block: "${customInstruction || 'Improve clarity and pacing'}". Keep valid Byline DSL syntax.`;
      break;
  }

  const systemPrompt = [
    'You are performing a SURGICAL SINGLE-BLOCK edit inside Byline.',
    `Active theme: "${theme}".`,
    actionDirective,
    BYLINE_TEN_BLOCK_GRAMMAR_GUIDE,
    'CRITICAL: Return ONLY the transformed single Byline block (NO YAML frontmatter ---, NO surrounding blocks, NO explanation, NO markdown code fences).',
  ].join('\n\n');

  const userPrompt = `Source block DSL:\n\n${blockDsl}`;

  return createEditorialSseResponse({
    request,
    auth: check.auth,
    systemPrompt,
    userPrompt,
    temperature: 0.4,
  });
}
