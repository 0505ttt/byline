import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { extractOutlineItems, parseStoryDsl } from '@/core/dsl';
import { collectDocumentAssetUrls } from '@/core/exporter/assetInliner';
import { verifyAgentApiAuth } from '@/lib/security/agentAuth';
import { mediaStorage } from '@/lib/storage/mediaStorage';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const authError = verifyAgentApiAuth(request);
  if (authError) return authError;

  try {
    const body = (await request.json()) as { contentDsl?: unknown };
    if (typeof body.contentDsl !== 'string' || !body.contentDsl.trim()) {
      return NextResponse.json(
        { code: 'EMPTY_DSL', error: 'contentDsl cannot be empty.' },
        { status: 400 }
      );
    }

    const doc = parseStoryDsl(body.contentDsl);
    const outline = extractOutlineItems(doc);
    const warnings: string[] = [];

    const referencedUrls = collectDocumentAssetUrls(doc, doc.frontmatter.theme);
    const demoRoot = path.resolve(process.cwd(), 'public', 'demo');

    for (const url of referencedUrls) {
      if (url === '/demo/editorial-seal.png' || url.startsWith('/demo/textures/')) {
        continue;
      }
      if (url.startsWith('/api/media/')) {
        const filename = url.slice('/api/media/'.length);
        const found = await mediaStorage.readMedia(filename);
        if (!found) {
          warnings.push(`Uploaded media not found: ${url}`);
        }
      } else if (url.startsWith('/demo/')) {
        const rel = url.slice('/demo/'.length);
        const full = path.resolve(demoRoot, rel);
        if (!full.startsWith(demoRoot + path.sep) || !fs.existsSync(full)) {
          warnings.push(`Built-in demo plate does not exist: ${url}`);
        }
      } else if (/^https?:\/\//i.test(url)) {
        warnings.push(
          `External image URL detected (${url}); upload via /api/agent/media so offline HTML export and OG cards work reliably.`
        );
      }
    }

    return NextResponse.json({
      valid: doc.blocks.length > 0,
      frontmatter: doc.frontmatter,
      blockCount: doc.blocks.length,
      blocks: doc.blocks.map((b) => ({ id: b.id, type: b.type })),
      outline,
      warnings,
    });
  } catch {
    return NextResponse.json(
      { code: 'INVALID_JSON', error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
}
