import { ImageResponse } from 'next/og';
import { getThemeTokens } from '@/core/themes';
import { getOgFontsForText } from '@/lib/og/fonts';

export const runtime = 'nodejs';

const TOP_LABEL = 'INTERACTIVE EDITORIAL STUDIO';
const TITLE = 'Give your work a stage, not a doc.';
const SUBTITLE =
  'Turn plain text into magazine-grade interactive web stories. No login required.';
const BRAND_LEFT = '— Byline';
const DOMAIN_RIGHT = 'byline.passmango.com';

let cachedHomeOgPng: ArrayBuffer | null = null;
let inFlightHomeOgPromise: Promise<ArrayBuffer> | null = null;

async function renderHomeOgPng(): Promise<ArrayBuffer> {
  if (cachedHomeOgPng) return cachedHomeOgPng;
  if (inFlightHomeOgPromise) return inFlightHomeOgPromise;

  inFlightHomeOgPromise = (async () => {
    const tokens = getThemeTokens('editorial');
    const fonts = await getOgFontsForText(
      `${TOP_LABEL} ${TITLE} ${SUBTITLE} ${BRAND_LEFT} ${DOMAIN_RIGHT}`
    );
    const borderColor = 'rgba(23, 22, 20, 0.16)';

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
            fontFamily: 'BylineSans',
          }}
        >
          {/* Top Eyebrow + 1px Extending Hairline */}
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
              {TOP_LABEL}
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

          {/* Center Editorial Headline & Subtitle */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              width: '100%',
              flex: 1,
              paddingTop: '28px',
              paddingBottom: '28px',
            }}
          >
            <div
              style={{
                fontFamily: 'BylineSerif',
                fontSize: '68px',
                fontWeight: 700,
                lineHeight: 1.14,
                letterSpacing: '-0.025em',
                color: tokens.colors.fgPrimary,
                maxWidth: '820px',
              }}
            >
              {TITLE}
            </div>
            <div
              style={{
                marginTop: '24px',
                fontFamily: 'BylineSans',
                fontSize: '26px',
                fontWeight: 400,
                lineHeight: 1.48,
                color: tokens.colors.fgSecondary,
                maxWidth: '700px',
              }}
            >
              {SUBTITLE}
            </div>
          </div>

          {/* Footer Colophon Bar */}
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
                fontFamily: 'BylineSerif',
                fontSize: '22px',
                fontWeight: 700,
                letterSpacing: '-0.025em',
                color: tokens.colors.fgPrimary,
              }}
            >
              {BRAND_LEFT}
            </div>
            <div
              style={{
                fontFamily: 'BylineMono',
                fontSize: '14px',
                fontWeight: 500,
                letterSpacing: '0.02em',
                color: tokens.colors.fgMuted,
              }}
            >
              {DOMAIN_RIGHT}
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
    cachedHomeOgPng = pngBytes;
    return pngBytes;
  })().finally(() => {
    inFlightHomeOgPromise = null;
  });

  return inFlightHomeOgPromise;
}

export async function GET() {
  const startedAt = performance.now();
  const wasCached = cachedHomeOgPng !== null;
  const pngBytes = await renderHomeOgPng();
  const renderMs = Math.round(performance.now() - startedAt);
  const rssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));

  return new Response(pngBytes.slice(0), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Content-Length': String(pngBytes.byteLength),
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Byline-Og-Cache': wasCached ? 'HIT' : 'MISS',
      'X-Byline-Render-Ms': String(renderMs),
      'X-Byline-Rss-Mb': String(rssMb),
    },
  });
}
