import { NextResponse } from 'next/server';
import { getDictionary, isLocale, type Locale } from '@/core/i18n';
import { getClientIp } from '@/lib/security/rateLimit';

export const ALLOWED_AI_PROVIDERS = {
  deepseek: {
    baseUrl: 'https://api.deepseek.com',
    path: '/v1/chat/completions',
    defaultModel: 'deepseek-chat',
    thinkingModel: 'deepseek-reasoner',
  },
  openai: {
    baseUrl: 'https://api.openai.com',
    path: '/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
    thinkingModel: 'o3-mini',
  },
  openrouter: {
    baseUrl: 'https://openrouter.ai/api',
    path: '/v1/chat/completions',
    defaultModel: 'openai/gpt-4o-mini',
    thinkingModel: 'deepseek/deepseek-r1',
  },
} as const;

export type AllowedAiProviderId = keyof typeof ALLOWED_AI_PROVIDERS;

export const MAX_AI_INPUT_CHARS = 15_000;
const MAX_SSE_WIRE_BYTES = 8 * 1024 * 1024;
const MAX_EXTRACTED_CHARS = 128_000;
const UPSTREAM_IDLE_TIMEOUT_MS = 45_000;
const UPSTREAM_MAX_WALL_MS = 180_000;
const RATE_WINDOW_MS = 60_000;

export const KNOWN_DEMO_ASSET_URLS = new Set<string>([
  '/demo/swiss-cover.webp',
  '/demo/swiss-step-1.webp',
  '/demo/swiss-step-2.webp',
  '/demo/swiss-step-3.webp',
  '/demo/gallery-cover.webp',
  '/demo/gallery-before-dense.webp',
  '/demo/gallery-after-calm.webp',
  '/demo/keynote-cover.webp',
  '/demo/keynote-scroll-rhythm.webp',
  '/demo/compare-before-saas.webp',
  '/demo/compare-after-editorial.webp',
  '/demo/bento-type-scale.webp',
  '/demo/bento-motion-curve.webp',
  '/demo/bento-og-card.webp',
]);

export function sanitizeDemoAssetUrls(text: string): string {
  return text.replace(
    /\/demo\/[a-zA-Z0-9_/-]+\.(?:webp|png|jpg|jpeg|svg)(?=\s|\||$)/gm,
    (match) =>
      KNOWN_DEMO_ASSET_URLS.has(match) ? match : '/demo/bento-type-scale.webp'
  );
}

// In-memory sliding-window IP rate limiter (applies ONLY when using server BYLINE_AI_API_KEY)
const serverKeyRateBuckets = new Map<string, number[]>();

export function isAllowedAiProvider(value: unknown): value is AllowedAiProviderId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(ALLOWED_AI_PROVIDERS, value)
  );
}

export function getAiStatusPayload() {
  const serverKeyConfigured = Boolean(process.env.BYLINE_AI_API_KEY?.trim());
  const defaultProvider: AllowedAiProviderId = 'deepseek';
  return {
    serverKeyConfigured,
    defaultProvider,
    providers: Object.keys(ALLOWED_AI_PROVIDERS) as AllowedAiProviderId[],
  };
}

export function stripOuterCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(
    /^```(?:markdown|md|yaml|text)?\s*\n([\s\S]*?)\n```\s*$/i
  );
  return fenced ? fenced[1].trim() : trimmed;
}

function getRateLimitPerMinute(): number {
  const raw = process.env.BYLINE_AI_RATE_LIMIT_PER_MIN?.trim();
  if (!raw) return 12;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 12;
  return parsed;
}

function checkServerKeyRateLimit(request: Request): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const ip = getClientIp(request);
  const limit = getRateLimitPerMinute();
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;

  const existing = serverKeyRateBuckets.get(ip) ?? [];
  const recent = existing.filter((ts) => ts > cutoff);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000)
    );
    serverKeyRateBuckets.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  serverKeyRateBuckets.set(ip, recent);

  // Prevent unbounded map growth
  if (serverKeyRateBuckets.size > 1000) {
    for (const [key, timestamps] of serverKeyRateBuckets.entries()) {
      if (timestamps.every((ts) => ts <= cutoff)) {
        serverKeyRateBuckets.delete(key);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function resolveUpstreamChatEndpoint(provider: AllowedAiProviderId): string {
  // Custom relay URL is ONLY allowed via server environment variable BYLINE_AI_BASE_URL
  const serverOverride = process.env.BYLINE_AI_BASE_URL?.trim();
  if (serverOverride) {
    const clean = serverOverride.replace(/\/+$/, '');
    return clean.endsWith('/chat/completions')
      ? clean
      : `${clean}/v1/chat/completions`;
  }
  const cfg = ALLOWED_AI_PROVIDERS[provider];
  return `${cfg.baseUrl}${cfg.path}`;
}

export interface ValidatedAiAuth {
  provider: AllowedAiProviderId;
  apiKey: string;
  model: string;
  locale: Locale;
  upstreamUrl: string;
}

export function validateAiRequestGuardrails(
  request: Request,
  body: Record<string, unknown>,
  inputText: string
): { ok: true; auth: ValidatedAiAuth } | { ok: false; response: NextResponse } {
  const locale: Locale =
    typeof body.locale === 'string' && isLocale(body.locale)
      ? body.locale
      : 'zh';

  // Hard Anti-SSRF guard: reject ANY client-supplied URL/endpoint fields outright
  if (
    'baseUrl' in body ||
    'base_url' in body ||
    'endpoint' in body ||
    'url' in body
  ) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          code: 'FORBIDDEN_CLIENT_URL',
          error:
            'Custom baseUrl or endpoint from client is forbidden for SSRF protection.',
        },
        { status: 400 }
      ),
    };
  }

  if (!isAllowedAiProvider(body.provider)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          code: 'INVALID_PROVIDER',
          error:
            'Unsupported provider. Allowed providers: deepseek, openai, openrouter.',
        },
        { status: 400 }
      ),
    };
  }

  if (!inputText.trim()) {
    return {
      ok: false,
      response: NextResponse.json(
        { code: 'EMPTY_INPUT', error: 'Input content cannot be empty.' },
        { status: 400 }
      ),
    };
  }

  if (inputText.length > MAX_AI_INPUT_CHARS) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          code: 'INPUT_TOO_LARGE',
          error: `Input exceeds maximum length of ${MAX_AI_INPUT_CHARS} characters.`,
        },
        { status: 413 }
      ),
    };
  }

  const ephemeralClientKey =
    typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
  const serverKey = process.env.BYLINE_AI_API_KEY?.trim() || '';
  const usingServerKey = !ephemeralClientKey && Boolean(serverKey);
  const resolvedKey = ephemeralClientKey || serverKey;

  if (!resolvedKey) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          code: 'MISSING_API_KEY',
          error:
            'No API key configured. Provide a personal BYOK key or configure BYLINE_AI_API_KEY on the server.',
        },
        { status: 400 }
      ),
    };
  }

  if (usingServerKey) {
    const rate = checkServerKeyRateLimit(request);
    if (!rate.allowed) {
      const dict = getDictionary(locale);
      return {
        ok: false,
        response: NextResponse.json(
          {
            code: 'RATE_LIMITED',
            retryAfterSec: rate.retryAfterSec,
            error: dict.ai.rateLimitedError,
          },
          {
            status: 429,
            headers: {
              'Retry-After': String(rate.retryAfterSec),
            },
          }
        ),
      };
    }
  }

  const providerCfg = ALLOWED_AI_PROVIDERS[body.provider];
  const thinkingMode = Boolean(body.thinkingMode);
  const envModel = process.env.BYLINE_AI_MODEL?.trim();
  const model = thinkingMode
    ? process.env.BYLINE_AI_THINKING_MODEL?.trim() ||
      envModel ||
      providerCfg.thinkingModel
    : envModel || providerCfg.defaultModel;

  return {
    ok: true,
    auth: {
      provider: body.provider,
      apiKey: resolvedKey,
      model,
      locale,
      upstreamUrl: resolveUpstreamChatEndpoint(body.provider),
    },
  };
}

export async function createEditorialSseResponse({
  request,
  auth,
  systemPrompt,
  userPrompt,
  temperature = 0.45,
}: {
  request: Request;
  auth: ValidatedAiAuth;
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
}): Promise<Response> {
  const upstreamAbort = new AbortController();
  let timedOut = false;

  const onClientAbort = () => {
    upstreamAbort.abort();
  };
  if (request.signal.aborted) {
    upstreamAbort.abort();
  } else {
    request.signal.addEventListener('abort', onClientAbort, { once: true });
  }

  let idleTimer: ReturnType<typeof setTimeout> | null = null;
  const resetIdleTimer = () => {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      timedOut = true;
      upstreamAbort.abort();
    }, UPSTREAM_IDLE_TIMEOUT_MS);
  };
  const wallTimer = setTimeout(() => {
    timedOut = true;
    upstreamAbort.abort();
  }, UPSTREAM_MAX_WALL_MS);

  const clearAllTimers = () => {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    clearTimeout(wallTimer);
    request.signal.removeEventListener('abort', onClientAbort);
  };

  resetIdleTimer();

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(auth.upstreamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.apiKey}`,
      },
      body: JSON.stringify({
        model: auth.model,
        temperature,
        stream: true,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: upstreamAbort.signal,
    });
  } catch {
    clearAllTimers();
    return NextResponse.json(
      {
        code: timedOut ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_UNREACHABLE',
        error: timedOut
          ? 'Upstream AI provider timed out.'
          : 'Unable to reach upstream AI provider.',
      },
      { status: timedOut ? 504 : 502 }
    );
  }

  if (!upstreamRes.ok) {
    clearAllTimers();
    return NextResponse.json(
      {
        code: 'UPSTREAM_ERROR',
        error: `Upstream provider returned HTTP ${upstreamRes.status}.`,
      },
      { status: 502 }
    );
  }

  const upstreamBody = upstreamRes.body;
  if (!upstreamBody) {
    clearAllTimers();
    return NextResponse.json(
      { code: 'EMPTY_UPSTREAM', error: 'Empty upstream response body.' },
      { status: 502 }
    );
  }

  resetIdleTimer();

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstreamBody.getReader();
      let buffer = '';
      let fullText = '';
      let thinkingChars = 0;
      let totalWireBytes = 0;
      let limitExceeded = false;

      const sendEvent = (payload: Record<string, unknown>) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        } catch {
          // Controller may already be closed on client abort
        }
      };

      const processLine = (rawLine: string) => {
        const line = rawLine.trim();
        if (!line || !line.startsWith('data:')) return;
        const dataStr = line.slice(5).trim();
        if (!dataStr || dataStr === '[DONE]') return;

        try {
          const parsed = JSON.parse(dataStr) as {
            choices?: Array<{
              delta?: {
                content?: string | null;
                reasoning_content?: string | null;
                thinking?: string | null;
              };
              message?: {
                content?: string | null;
                reasoning_content?: string | null;
              };
            }>;
          };

          const choice = parsed.choices?.[0];
          const thinkingDelta =
            choice?.delta?.reasoning_content ??
            choice?.delta?.thinking ??
            choice?.message?.reasoning_content ??
            null;
          if (typeof thinkingDelta === 'string' && thinkingDelta.length > 0) {
            thinkingChars += thinkingDelta.length;
            if (thinkingChars + fullText.length > MAX_EXTRACTED_CHARS) {
              limitExceeded = true;
              return;
            }
            sendEvent({ type: 'thinking', delta: thinkingDelta });
          }

          const contentDelta =
            choice?.delta?.content ?? choice?.message?.content ?? null;
          if (typeof contentDelta === 'string' && contentDelta.length > 0) {
            fullText += contentDelta;
            if (thinkingChars + fullText.length > MAX_EXTRACTED_CHARS) {
              limitExceeded = true;
              return;
            }
            sendEvent({ type: 'delta', delta: contentDelta });
          }
        } catch {
          // Ignore incomplete or non-JSON keepalive comments
        }
      };

      try {
        while (true) {
          if (request.signal.aborted) {
            await reader.cancel().catch(() => {});
            break;
          }
          const { done, value } = await reader.read();
          if (done) break;
          resetIdleTimer();

          totalWireBytes += value.byteLength;
          if (totalWireBytes > MAX_SSE_WIRE_BYTES) {
            await reader.cancel().catch(() => {});
            sendEvent({
              type: 'error',
              code: 'RESPONSE_TOO_LARGE',
              message: 'Upstream SSE stream exceeded maximum transport size.',
            });
            controller.close();
            return;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            processLine(line);
            if (limitExceeded) {
              await reader.cancel().catch(() => {});
              sendEvent({
                type: 'error',
                code: 'RESPONSE_TOO_LARGE',
                message: 'Model output exceeded maximum length limit.',
              });
              controller.close();
              return;
            }
          }
        }

        if (buffer.trim()) {
          // Handle non-streaming fallback JSON body gracefully if an upstream ignores stream:true
          if (buffer.trim().startsWith('{') && !fullText) {
            try {
              const jsonBody = JSON.parse(buffer.trim()) as {
                choices?: Array<{
                  message?: { content?: string; reasoning_content?: string };
                }>;
              };
              const msg = jsonBody.choices?.[0]?.message;
              if (msg?.reasoning_content) {
                sendEvent({ type: 'thinking', delta: msg.reasoning_content });
              }
              if (msg?.content) {
                fullText = msg.content;
                sendEvent({ type: 'delta', delta: msg.content });
              }
            } catch {
              processLine(buffer);
            }
          } else {
            processLine(buffer);
          }
        }

        if (!request.signal.aborted) {
          const cleaned = sanitizeDemoAssetUrls(stripOuterCodeFences(fullText));
          if (!cleaned) {
            sendEvent({
              type: 'error',
              code: 'INVALID_AI_OUTPUT',
              message: 'Model returned empty content.',
            });
          } else {
            sendEvent({ type: 'done', fullText: cleaned });
          }
        }
      } catch {
        if (!request.signal.aborted) {
          sendEvent({
            type: 'error',
            code: timedOut ? 'UPSTREAM_TIMEOUT' : 'STREAM_INTERRUPTED',
            message: timedOut
              ? 'Upstream AI timed out while streaming.'
              : 'Upstream AI stream was interrupted.',
          });
        }
      } finally {
        clearAllTimers();
        try {
          controller.close();
        } catch {
          // Already closed
        }
      }
    },
    cancel() {
      clearAllTimers();
      upstreamAbort.abort();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

export const BYLINE_TEN_BLOCK_GRAMMAR_GUIDE = [
  'Byline Narrative DSL Grammar (all 10 interactive blocks):',
  '1. YAML Frontmatter (only for full stories): ---\\ntitle: ...\\nsubtitle: ...\\ntheme: editorial|keynote|swiss|gallery\\nauthor: ...\\n---',
  '2. :::hero (eyebrow, title, subtitle, meta, optional media, caption)',
  '3. :::chapter-break (number, title, subtitle)',
  '4. :::metric-strip (- value: ... | label: ... | delta: ...)',
  '5. :::sticky-split (layout: media-left|media-right, separate steps with ===, fields: tag, title, optional media, body lines)',
  '6. :::compare-slider (before: url | label, after: url | label, caption, initial: 50)',
  '7. :::bento-showcase (caption, - media: url | title: ... | span: wide|normal | caption: ...)',
  '8. :::pull-quote (quote, author, role)',
  '9. :::spotlight (eyebrow, title, media, caption, - x: 25 | y: 35 | label: 01 | title: ... | body: ...)',
  '10. :::timeline (eyebrow, title, separate milestones with ===, fields: date, title, optional metric, optional media, body lines)',
  '11. :::switch-deck (eyebrow, title, separate tabs with ===, fields: label, title, optional metric, optional metricLabel, optional media, body lines)',
  'Rules: Separate steps/milestones/tabs strictly with === (NEVER ---). Do not wrap output in markdown code fences. NEVER invent external image URLs or new /demo/... filenames! Either omit media lines OR strictly choose ONLY from these exact existing plates: /demo/swiss-cover.webp, /demo/swiss-step-1.webp, /demo/swiss-step-2.webp, /demo/swiss-step-3.webp, /demo/gallery-cover.webp, /demo/gallery-before-dense.webp, /demo/gallery-after-calm.webp, /demo/keynote-cover.webp, /demo/keynote-scroll-rhythm.webp, /demo/compare-before-saas.webp, /demo/compare-after-editorial.webp, /demo/bento-type-scale.webp, /demo/bento-motion-curve.webp, /demo/bento-og-card.webp.',
].join('\n');
