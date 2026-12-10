import fs from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { getThemeTokens } from '@/core/themes';
import { storyRepository } from '@/lib/db/storyRepository';
import { getOgFontsForText } from '@/lib/og/fonts';
import { mediaStorage } from '@/lib/storage/mediaStorage';

export const runtime = 'nodejs';

// Cap libvips worker pool so concurrent X crawler requests stay well below VPS MemoryMax
sharp.concurrency(2);

const MAX_OG_CACHE_ENTRIES = 32;
const ogPngLruCache = new Map<string, ArrayBuffer>();

function getFromOgCache(key: string): ArrayBuffer | null {
  const hit = ogPngLruCache.get(key);
  if (!hit) return null;
  // Refresh LRU recency
  ogPngLruCache.delete(key);
  ogPngLruCache.set(key, hit);
  return hit;
}

function setInOgCache(key: string, value: ArrayBuffer): void {
  if (ogPngLruCache.has(key)) {
    ogPngLruCache.delete(key);
  } else if (ogPngLruCache.size >= MAX_OG_CACHE_ENTRIES) {
    const oldestKey = ogPngLruCache.keys().next().value;
    if (oldestKey) ogPngLruCache.delete(oldestKey);
  }
  ogPngLruCache.set(key, value);
}

function truncateText(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

async function resolveCoverAsPngDataUri(
  coverPath: string | null | undefined
): Promise<string | null> {
  if (!coverPath) return null;

  let rawBuffer: Buffer | null = null;
  if (coverPath.startsWith('/api/media/')) {
    const filename = coverPath.slice('/api/media/'.length);
    const media = await mediaStorage.readMedia(filename);
    if (media) rawBuffer = media.buffer;
  } else if (coverPath.startsWith('/demo/')) {
    const rel = coverPath.replace(/^\/+/, '');
    const publicDir = path.resolve(process.cwd(), 'public');
    const resolved = path.resolve(publicDir, rel);
    if (resolved.startsWith(publicDir + path.sep)) {
      try {
        rawBuffer = await fs.readFile(resolved);
      } catch {
        rawBuffer = null;
      }
    }
  }

  if (!rawBuffer) return null;

  try {
    // Convert WebP/JPEG/PNG to crisp 2x PNG Data URI so Satori never chokes on WebP
    const pngBuf = await sharp(rawBuffer)
      .resize(728, 592, { fit: 'cover', position: 'centre' })
      .png({ compressionLevel: 6 })
      .toBuffer();
    return `data:image/png;base64,${pngBuf.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const startedAt = performance.now();
  const { slug } = await context.params;
  const story = await storyRepository.getStoryBySlug(slug);

  if (!story) {
    return new Response('Story not found', { status: 404 });
  }

  const cacheKey = `${story.slug}:${story.updatedAt.getTime()}:${story.theme}:${story.locale}`;
  const cachedPng = getFromOgCache(cacheKey);
  if (cachedPng) {
    const renderMs = Math.round(performance.now() - startedAt);
    const rssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
    return new Response(cachedPng.slice(0), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
        'X-Byline-Og-Cache': 'HIT',
        'X-Byline-Render-Ms': String(renderMs),
        'X-Byline-Rss-Mb': String(rssMb),
      },
    });
  }

  const tokens = getThemeTokens(story.theme);
  const coverDataUri = await resolveCoverAsPngDataUri(story.coverImage);
  const hasCover = Boolean(coverDataUri);

  const displayTitle = truncateText(story.title, hasCover ? 48 : 64);
  const displaySubtitle = story.subtitle
    ? truncateText(story.subtitle, hasCover ? 76 : 110)
    : '';
  const topLabel = `FEATURE STORY · ${tokens.name.toUpperCase()}`;
  const slugLabel = `byline / s / ${story.slug}`;
  const isSerif = tokens.wordmarkVariant === 'serif';

  const fonts = await getOgFontsForText(
    `${displayTitle} ${displaySubtitle} ${topLabel} ${slugLabel} — Byline`
  );

  const displayFamily = isSerif
    ? 'BylineSerif, BylineCJK'
    : 'BylineSans, BylineCJK';
  const bodyFamily = 'BylineSans, BylineCJK';
  const borderColor =
    tokens.mode === 'dark'
      ? 'rgba(255, 255, 255, 0.16)'
      : 'rgba(23, 22, 20, 0.16)';

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          backgroundColor: tokens.colors.canvas,
          color: tokens.colors.fgPrimary,
          fontFamily: bodyFamily,
        }}
      >
        {/* Top Bar: 14px uppercase mono masthead + 1px extending hairline */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <span
            style={{
              fontFamily: 'BylineMono',
              fontSize: '14px',
              fontWeight: 500,
              letterSpacing: '0.16em',
              color: tokens.colors.accent,
              whiteSpace: 'nowrap',
            }}
          >
            {topLabel}
          </span>
          <div
            style={{
              flex: 1,
              height: '1px',
              marginLeft: '24px',
              backgroundColor: borderColor,
            }}
          />
        </div>

        {/* Middle Area: Full-width editorial OR 62% text + 34% cover image */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            flex: 1,
            paddingTop: '28px',
            paddingBottom: '28px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              width: hasCover ? '62%' : '100%',
              paddingRight: hasCover ? '32px' : '0px',
            }}
          >
            <div
              style={{
                fontFamily: displayFamily,
                fontSize: hasCover ? '52px' : '64px',
                fontWeight: 700,
                lineHeight: 1.18,
                letterSpacing: '-0.025em',
                color: tokens.colors.fgPrimary,
                wordBreak: 'break-word',
              }}
            >
              {displayTitle}
            </div>

            {displaySubtitle ? (
              <div
                style={{
                  marginTop: '24px',
                  fontFamily: bodyFamily,
                  fontSize: hasCover ? '23px' : '26px',
                  fontWeight: 400,
                  lineHeight: 1.48,
                  color: tokens.colors.fgPrimary,
                  opacity: 0.72,
                  wordBreak: 'break-word',
                }}
              >
                {displaySubtitle}
              </div>
            ) : null}
          </div>

          {hasCover && coverDataUri ? (
            <div
              style={{
                display: 'flex',
                width: '34%',
                height: '300px',
                borderRadius: '8px',
                overflow: 'hidden',
                border: `1px solid ${borderColor}`,
                backgroundColor: tokens.colors.surface,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverDataUri}
                alt=""
                width={364}
                height={300}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          ) : null}
        </div>

        {/* Footer Bar: 1px top hairline + "— Byline" left + "byline / s / slug" right */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            borderTop: `1px solid ${borderColor}`,
            paddingTop: '22px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              fontFamily: isSerif ? 'BylineSerif' : 'BylineSans',
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: isSerif ? '-0.025em' : '-0.04em',
              color: tokens.colors.fgPrimary,
            }}
          >
            — Byline
          </div>
          <div
            style={{
              fontFamily: 'BylineMono',
              fontSize: '14px',
              fontWeight: 500,
              color: tokens.colors.fgMuted,
            }}
          >
            {slugLabel}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts,
    }
  );

  const pngBytes = await imageResponse.arrayBuffer();
  setInOgCache(cacheKey, pngBytes);
  const renderMs = Math.round(performance.now() - startedAt);
  const rssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));

  return new Response(pngBytes.slice(0), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
      'X-Byline-Og-Cache': 'MISS',
      'X-Byline-Render-Ms': String(renderMs),
      'X-Byline-Rss-Mb': String(rssMb),
    },
  });
}
