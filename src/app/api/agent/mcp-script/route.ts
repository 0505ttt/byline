import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { getBylineBaseUrl } from '@/lib/config';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const scriptPath = path.join(process.cwd(), 'mcp', 'byline-mcp-server.mjs');
    const rawScript = await fs.readFile(scriptPath, 'utf8');
    const baseUrl = getBylineBaseUrl(request.headers);

    // Pre-configure default BYLINE_URL to the current public origin while preserving --url & env overrides
    const configuredScript = rawScript.replace(
      "'http://127.0.0.1:3100'",
      JSON.stringify(baseUrl)
    );

    return new Response(configuredScript, {
      status: 200,
      headers: {
        'Content-Type': 'text/javascript; charset=utf-8',
        'Content-Disposition': 'attachment; filename="byline-mcp-server.mjs"',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (err) {
    console.error('[GET /api/agent/mcp-script]', err);
    return NextResponse.json(
      { code: 'MCP_SCRIPT_UNAVAILABLE', error: 'MCP server script is unavailable.' },
      { status: 500 }
    );
  }
}
