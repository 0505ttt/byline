import { NextResponse } from 'next/server';
import {
  isLocale,
  LOCALE_COOKIE_NAME,
  resolveLocaleFromAcceptLanguage,
  type Locale,
} from '@/core/i18n';

export type WriteRateScope = 'upload' | 'stories' | 'agent-media' | 'agent-drafts';

const RATE_WINDOW_MS = 60_000;
const MAX_BUCKET_ENTRIES = 2000;

const DEFAULT_SCOPE_LIMITS: Record<WriteRateScope, number> = {
  upload: 30,
  stories: 20,
  'agent-media': 30,
  'agent-drafts': 30,
};

const SCOPE_ENV_KEYS: Record<WriteRateScope, string> = {
  upload: 'BYLINE_UPLOAD_RATE_LIMIT_PER_MIN',
  stories: 'BYLINE_PUBLISH_RATE_LIMIT_PER_MIN',
  'agent-media': 'BYLINE_AGENT_MEDIA_RATE_LIMIT_PER_MIN',
  'agent-drafts': 'BYLINE_DRAFT_RATE_LIMIT_PER_MIN',
};

const WRITE_RATE_LIMIT_MESSAGES: Record<Locale, string> = {
  zh: '操作过于频繁，请稍候片刻再试。',
  en: 'Too many write requests in a short window. Please wait a moment and try again.',
  ja: 'リクエストが集中しています。少し時間をおいてから再度お試しください。',
  ko: '요청이 너무 빈번합니다. 잠시 후 다시 시도해 주세요.',
};

const writeRateBuckets = new Map<string, number[]>();

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip')?.split(',')[0]?.trim();
  if (cfIp) return cfIp;

  const xff = request.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  return 'loopback';
}

export function resolveRequestLocale(
  request: Request,
  explicitLocale?: unknown
): Locale {
  if (typeof explicitLocale === 'string' && isLocale(explicitLocale)) {
    return explicitLocale;
  }

  const cookieHeader = request.headers.get('cookie');
  if (cookieHeader) {
    const pattern = new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE_NAME}=([^;]+)`);
    const match = cookieHeader.match(pattern);
    const cookieVal = match ? decodeURIComponent(match[1].trim()) : '';
    if (isLocale(cookieVal)) {
      return cookieVal;
    }
  }

  return resolveLocaleFromAcceptLanguage(request.headers.get('accept-language'));
}

function parsePositiveInt(raw: string | undefined): number | null {
  if (!raw) return null;
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return null;
  return parsed;
}

export function getWriteScopeLimitPerMin(scope: WriteRateScope): number {
  const scopeSpecific = parsePositiveInt(process.env[SCOPE_ENV_KEYS[scope]]);
  if (scopeSpecific !== null) return scopeSpecific;

  const globalOverride = parsePositiveInt(process.env.BYLINE_WRITE_RATE_LIMIT_PER_MIN);
  if (globalOverride !== null) return globalOverride;

  return DEFAULT_SCOPE_LIMITS[scope];
}

export function enforceWriteRateLimit(
  request: Request,
  scope: WriteRateScope,
  explicitLocale?: unknown
): NextResponse | null {
  const ip = getClientIp(request);
  const limit = getWriteScopeLimitPerMin(scope);
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const bucketKey = `${scope}:${ip}`;

  const existing = writeRateBuckets.get(bucketKey) ?? [];
  const recent = existing.filter((ts) => ts > cutoff);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000)
    );
    writeRateBuckets.set(bucketKey, recent);

    const locale = resolveRequestLocale(request, explicitLocale);
    return NextResponse.json(
      {
        code: 'RATE_LIMITED',
        error: WRITE_RATE_LIMIT_MESSAGES[locale],
        retryAfterSec,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfterSec),
        },
      }
    );
  }

  recent.push(now);
  writeRateBuckets.set(bucketKey, recent);

  // Prevent unbounded memory growth under rotating IPs
  if (writeRateBuckets.size > MAX_BUCKET_ENTRIES) {
    for (const [key, timestamps] of writeRateBuckets.entries()) {
      if (timestamps.every((ts) => ts <= cutoff)) {
        writeRateBuckets.delete(key);
      }
    }
  }

  return null;
}

export function resetWriteRateLimitBucketsForTest() {
  writeRateBuckets.clear();
}
