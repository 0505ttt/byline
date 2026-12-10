import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { getBylineBaseUrl } from '@/lib/config';
import { verifyAgentApiAuth } from '@/lib/security/agentAuth';
import { enforceWriteRateLimit } from '@/lib/security/rateLimit';
import { mediaStorage, MediaUploadError } from '@/lib/storage/mediaStorage';

export const runtime = 'nodejs';

const MAX_SVG_BYTES = 512 * 1024; // 512KB UTF-8 byte ceiling
const MAX_SVG_INPUT_PIXELS = 16_777_216; // 4096 x 4096 pixel ceiling to prevent SVG OOM bombs
const UNSAFE_SVG_PATTERN =
  /<script\b|<!ENTITY|<!DOCTYPE|\bon[a-z]+\s*=|javascript:|vbscript:|https?:\/\/|file:\/\/|@import/i;

function isUnsafeSvg(rawSvg: string): boolean {
  const withoutStdXmlns = rawSvg
    .replace(/\bxmlns\s*=\s*["']https?:\/\/www\.w3\.org\/2000\/svg["']/gi, '')
    .replace(/\bxmlns:xlink\s*=\s*["']https?:\/\/www\.w3\.org\/1999\/xlink["']/gi, '');
  return UNSAFE_SVG_PATTERN.test(withoutStdXmlns);
}

function stripDataUriPrefix(raw: string): { base64: string; inferredMime: string } {
  const trimmed = raw.trim();
  const match = trimmed.match(/^data:(image\/[a-z0-9.+-]+);base64,([\s\S]+)$/i);
  if (match) {
    return { inferredMime: match[1].toLowerCase(), base64: match[2].trim() };
  }
  return { inferredMime: '', base64: trimmed };
}

export async function POST(request: Request) {
  const authError = verifyAgentApiAuth(request);
  if (authError) return authError;

  const rateLimitError = enforceWriteRateLimit(request, 'agent-media');
  if (rateLimitError) return rateLimitError;

  const baseUrl = getBylineBaseUrl(request.headers);
  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();

  try {
    // 1. Standard multipart/form-data upload
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file');
      if (!(file instanceof File)) {
        return NextResponse.json(
          { code: 'MISSING_FILE', error: 'Missing multipart field "file".' },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const asset = await mediaStorage.saveImage(buffer, file.type);
      return NextResponse.json({
        ...asset,
        absoluteUrl: `${baseUrl}${asset.url}`,
      });
    }

    // 2. JSON upload: { dataBase64, mimeType? } OR { svg }
    const body = (await request.json()) as {
      dataBase64?: unknown;
      mimeType?: unknown;
      svg?: unknown;
      filePath?: unknown;
    };

    if ('filePath' in body) {
      return NextResponse.json(
        {
          code: 'FORBIDDEN_SERVER_PATH',
          error:
            'HTTP API does not read server file paths directly. Send dataBase64, multipart file, or use the local Byline MCP tool byline_upload_image(filePath).',
        },
        { status: 400 }
      );
    }

    if (typeof body.svg === 'string' && body.svg.trim().length > 0) {
      const rawSvg = body.svg.trim();
      const svgBuf = Buffer.from(rawSvg, 'utf8');
      if (svgBuf.byteLength > MAX_SVG_BYTES) {
        return NextResponse.json(
          { code: 'SVG_TOO_LARGE', error: 'SVG exceeds 512KB byte limit.' },
          { status: 413 }
        );
      }
      if (!/<svg\b/i.test(rawSvg) || isUnsafeSvg(rawSvg)) {
        return NextResponse.json(
          {
            code: 'UNSAFE_SVG',
            error:
              'SVG must be self-contained static vector markup with zero scripts, event handlers, or external URLs.',
          },
          { status: 400 }
        );
      }

      let rasterizedPng: Buffer;
      try {
        rasterizedPng = await sharp(svgBuf, {
          density: 192,
          limitInputPixels: MAX_SVG_INPUT_PIXELS,
        })
          .resize({
            width: 1920,
            height: 1920,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .png()
          .toBuffer();
      } catch (svgErr) {
        const msg = svgErr instanceof Error ? svgErr.message : '';
        if (/pixel limit|exceeds/i.test(msg)) {
          return NextResponse.json(
            {
              code: 'SVG_DIMENSIONS_TOO_LARGE',
              error: 'SVG raster dimensions exceed safety pixel limit.',
            },
            { status: 400 }
          );
        }
        return NextResponse.json(
          {
            code: 'SVG_RASTERIZE_FAILED',
            error: 'Failed to rasterize SVG safely.',
          },
          { status: 400 }
        );
      }

      const asset = await mediaStorage.saveImage(rasterizedPng, 'image/png');
      return NextResponse.json({
        ...asset,
        absoluteUrl: `${baseUrl}${asset.url}`,
      });
    }

    if (typeof body.dataBase64 === 'string' && body.dataBase64.trim().length > 0) {
      const { base64, inferredMime } = stripDataUriPrefix(body.dataBase64);
      const claimedMime =
        typeof body.mimeType === 'string' && body.mimeType.trim()
          ? body.mimeType.trim()
          : inferredMime;

      const buffer = Buffer.from(base64, 'base64');
      const asset = await mediaStorage.saveImage(buffer, claimedMime);
      return NextResponse.json({
        ...asset,
        absoluteUrl: `${baseUrl}${asset.url}`,
      });
    }

    return NextResponse.json(
      {
        code: 'EMPTY_MEDIA_PAYLOAD',
        error:
          'Provide multipart "file", JSON "dataBase64", or static JSON "svg".',
      },
      { status: 400 }
    );
  } catch (err) {
    if (err instanceof MediaUploadError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { code: 'MEDIA_PROCESS_FAILED', error: 'Failed to process agent media.' },
      { status: 400 }
    );
  }
}
