import { parseStoryDsl } from './parser';
import type { StoryBlock, StoryDocument, StoryFrontmatter } from './types';

function reindexBlockIds(blocks: StoryBlock[]): StoryBlock[] {
  const counts: Record<string, number> = {};
  return blocks.map((block) => {
    const idx = counts[block.type] ?? 0;
    counts[block.type] = idx + 1;
    return {
      ...block,
      id: `${block.type}-${idx}`,
    };
  });
}

export function updateDocumentFrontmatter(
  doc: StoryDocument,
  patch: Partial<StoryFrontmatter>
): StoryDocument {
  return {
    ...doc,
    frontmatter: {
      ...doc.frontmatter,
      ...patch,
    },
  };
}

export function updateBlockAt(
  doc: StoryDocument,
  index: number,
  nextBlock: StoryBlock
): StoryDocument {
  if (index < 0 || index >= doc.blocks.length) return doc;
  const nextBlocks = doc.blocks.slice();
  nextBlocks[index] = nextBlock;
  return {
    ...doc,
    blocks: nextBlocks,
  };
}

export function insertBlockAt(
  doc: StoryDocument,
  index: number,
  snippetOrBlock: string | StoryBlock
): StoryDocument {
  const safeIndex = Math.max(0, Math.min(index, doc.blocks.length));
  const incomingBlocks: StoryBlock[] =
    typeof snippetOrBlock === 'string'
      ? parseStoryDsl(snippetOrBlock).blocks
      : [snippetOrBlock];

  if (incomingBlocks.length === 0) return doc;

  const nextBlocks = [
    ...doc.blocks.slice(0, safeIndex),
    ...incomingBlocks,
    ...doc.blocks.slice(safeIndex),
  ];

  return {
    ...doc,
    blocks: reindexBlockIds(nextBlocks),
  };
}

export function duplicateBlockAt(
  doc: StoryDocument,
  index: number
): StoryDocument {
  if (index < 0 || index >= doc.blocks.length) return doc;
  const clone = structuredClone(doc.blocks[index]);
  const nextBlocks = [
    ...doc.blocks.slice(0, index + 1),
    clone,
    ...doc.blocks.slice(index + 1),
  ];
  return {
    ...doc,
    blocks: reindexBlockIds(nextBlocks),
  };
}

export function removeBlockAt(doc: StoryDocument, index: number): StoryDocument {
  if (index < 0 || index >= doc.blocks.length) return doc;
  const nextBlocks = [
    ...doc.blocks.slice(0, index),
    ...doc.blocks.slice(index + 1),
  ];
  return {
    ...doc,
    blocks: reindexBlockIds(nextBlocks),
  };
}

export function moveBlock(
  doc: StoryDocument,
  fromIndex: number,
  toIndex: number
): StoryDocument {
  if (
    fromIndex < 0 ||
    fromIndex >= doc.blocks.length ||
    toIndex < 0 ||
    toIndex >= doc.blocks.length ||
    fromIndex === toIndex
  ) {
    return doc;
  }
  const nextBlocks = doc.blocks.slice();
  const [moved] = nextBlocks.splice(fromIndex, 1);
  nextBlocks.splice(toIndex, 0, moved);
  return {
    ...doc,
    blocks: reindexBlockIds(nextBlocks),
  };
}

function stripOuterFencesAndFrontmatter(raw: string): string {
  let cleaned = raw.trim();
  const fenced = cleaned.match(/^```(?:markdown|md|yaml|text)?\s*\n([\s\S]*?)(?:\n```)?\s*$/i);
  if (fenced) {
    cleaned = fenced[1].trim();
  }
  // If an LLM accidentally outputs leading frontmatter for a single-block transform, strip it
  if (/^---\s*\n[\s\S]*?\n---\s*(\n|$)/.test(cleaned)) {
    cleaned = cleaned.replace(/^---\s*\n[\s\S]*?\n---\s*(\n|$)/, '').trim();
  }
  return cleaned;
}

export function replaceSingleBlockWithDsl(
  doc: StoryDocument,
  blockIndex: number,
  partialBlockDsl: string
): StoryDocument {
  if (blockIndex < 0 || blockIndex >= doc.blocks.length) return doc;
  const cleaned = stripOuterFencesAndFrontmatter(partialBlockDsl);
  if (!cleaned) return doc;

  const parsed = parseStoryDsl(cleaned);
  if (parsed.blocks.length === 0) return doc;

  const nextBlocks = [
    ...doc.blocks.slice(0, blockIndex),
    ...parsed.blocks,
    ...doc.blocks.slice(blockIndex + 1),
  ];

  return {
    ...doc,
    blocks: reindexBlockIds(nextBlocks),
  };
}
