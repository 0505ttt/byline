import fs from 'node:fs/promises';
import path from 'node:path';
import type { StoryDocument, ThemeId } from '@/core/dsl';
import { getThemeTokens } from '@/core/themes';
import { mediaStorage } from '@/lib/storage/mediaStorage';

const ALLOWED_DEMO_EXT_MIME: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

export function collectDocumentAssetUrls(
  doc: StoryDocument,
  theme: ThemeId
): string[] {
  const urls = new Set<string>();
  const tokens = getThemeTokens(theme);

  if (tokens.atmosphere?.textureUrl) {
    urls.add(tokens.atmosphere.textureUrl);
  }
  urls.add('/demo/editorial-seal.png');

  if (doc.frontmatter.coverImage) {
    urls.add(doc.frontmatter.coverImage);
  }

  for (const block of doc.blocks) {
    if (block.type === 'hero' && block.media) {
      urls.add(block.media);
    } else if (block.type === 'sticky-split') {
      for (const step of block.steps) {
        if (step.media) urls.add(step.media);
      }
    } else if (block.type === 'compare-slider') {
      if (block.beforeMedia) urls.add(block.beforeMedia);
      if (block.afterMedia) urls.add(block.afterMedia);
    } else if (block.type === 'bento-showcase') {
      for (const item of block.items) {
        if (item.media) urls.add(item.media);
      }
    } else if (block.type === 'spotlight') {
      if (block.media) urls.add(block.media);
    } else if (block.type === 'timeline') {
      for (const item of block.items) {
        if (item.media) urls.add(item.media);
      }
    } else if (block.type === 'switch-deck') {
      for (const tab of block.tabs) {
        if (tab.media) urls.add(tab.media);
      }
    }
  }

  return Array.from(urls);
}

async function resolveSingleLocalAsset(url: string): Promise<string | null> {
  if (url.startsWith('/api/media/')) {
    const filename = url.slice('/api/media/'.length);
    const media = await mediaStorage.readMedia(filename);
    if (!media) return null;
    return `data:${media.mimeType};base64,${media.buffer.toString('base64')}`;
  }

  if (url.startsWith('/demo/')) {
    const rel = url.slice('/demo/'.length);
    if (!rel || rel.includes('..') || rel.includes('\\')) return null;
    const demoRoot = path.resolve(process.cwd(), 'public', 'demo');
    const resolved = path.resolve(demoRoot, rel);
    if (!resolved.startsWith(demoRoot + path.sep)) return null;

    const ext = path.extname(resolved).toLowerCase();
    const mime = ALLOWED_DEMO_EXT_MIME[ext];
    if (!mime) return null;

    try {
      const buf = await fs.readFile(resolved);
      return `data:${mime};base64,${buf.toString('base64')}`;
    } catch {
      return null;
    }
  }

  return null;
}

export async function inlineLocalAssetsAsDataUris(
  urls: string[]
): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const unique = Array.from(new Set(urls));

  await Promise.all(
    unique.map(async (url) => {
      const dataUri = await resolveSingleLocalAsset(url);
      if (dataUri) {
        result[url] = dataUri;
      }
    })
  );

  return result;
}
