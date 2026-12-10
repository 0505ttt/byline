import { getBylineBaseUrl } from '@/lib/config';
import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

function sha256Buf(val: string): Buffer {
  return crypto.createHash('sha256').update(val, 'utf8').digest();
}

/**
 * Optional server-side Bearer / X-Byline-Agent-Key guard for external MCP / Agent API requests.
 * - When BYLINE_AGENT_API_KEY is unset (default local studio), requests are allowed without auth.
 * - When BYLINE_AGENT_API_KEY is set (e.g. public VPS), constant-time verification is enforced.
 */
export function verifyAgentApiAuth(request: Request): NextResponse | null {
  const configured = process.env.BYLINE_AGENT_API_KEY?.trim();
  if (!configured) return null;

  const authHeader = request.headers.get('authorization')?.trim() ?? '';
  const bearer = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const headerKey = request.headers.get('x-byline-agent-key')?.trim() ?? '';
  const supplied = bearer || headerKey;

  if (!supplied) {
    return NextResponse.json(
      {
        code: 'AGENT_AUTH_REQUIRED',
        error:
          'Missing agent credentials. Pass Authorization: Bearer <BYLINE_AGENT_API_KEY>.',
      },
      { status: 401 }
    );
  }

  const expectedHash = sha256Buf(configured);
  const suppliedHash = sha256Buf(supplied);

  if (
    expectedHash.length !== suppliedHash.length ||
    !crypto.timingSafeEqual(expectedHash, suppliedHash)
  ) {
    return NextResponse.json(
      {
        code: 'AGENT_AUTH_INVALID',
        error: 'Invalid agent API key.',
      },
      { status: 401 }
    );
  }

  return null;
}

/**
 * Distinguishes interactive same-origin Browser Studio publish clicks from
 * external Agent / MCP / CLI / script API requests.
 */
export function isInteractiveBrowserStudioRequest(request: Request): boolean {
  if (
    request.headers.has('authorization') ||
    request.headers.has('x-byline-agent-key') ||
    request.headers.has('x-byline-client')
  ) {
    return false;
  }

  const fetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (fetchSite !== 'same-origin') {
    return false;
  }

  const origin = request.headers.get('origin')?.trim().replace(/\/+$/, '');
  if (!origin) return false;

  const expectedBase = getBylineBaseUrl(request.headers).replace(/\/+$/, '');
  if (origin === expectedBase) {
    return true;
  }

  const forwardedHost = request.headers
    .get('x-forwarded-host')
    ?.split(',')[0]
    ?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();
  if (host) {
    const forwardedProto = request.headers
      .get('x-forwarded-proto')
      ?.split(',')[0]
      ?.trim();
    const derivedProto =
      forwardedProto ||
      (host.startsWith('127.0.0.1') || host.startsWith('localhost')
        ? 'http'
        : 'https');
    if (origin === `${derivedProto}://${host}`) {
      return true;
    }
  }

  return false;
}

/**
 * Enforces BYLINE_AGENT_API_KEY on POST /api/stories whenever the request
 * arrives via an Agent/API/MCP path rather than an interactive same-origin
 * Browser Studio session.
 */
export function verifyAgentAuthForStoryPublish(
  request: Request
): NextResponse | null {
  const configured = process.env.BYLINE_AGENT_API_KEY?.trim();
  if (!configured) return null;

  if (isInteractiveBrowserStudioRequest(request)) {
    return null;
  }

  return verifyAgentApiAuth(request);
}
