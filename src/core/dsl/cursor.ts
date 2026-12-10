import type { OutlineItem, StoryBlock, StoryDocument, ThemeId } from './types';

export function getLineFromOffset(text: string, offset: number): number {
  const safeOffset = Math.max(0, Math.min(offset, text.length));
  let line = 1;
  for (let i = 0; i < safeOffset; i += 1) {
    if (text.charCodeAt(i) === 10) {
      line += 1;
    }
  }
  return line;
}

export function getOffsetFromLine(text: string, targetLine: number): number {
  if (targetLine <= 1) return 0;
  let line = 1;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) {
      line += 1;
      if (line === targetLine) {
        return i + 1;
      }
    }
  }
  return text.length;
}

export function findBlockAtLine(
  doc: StoryDocument,
  line: number
): StoryBlock | null {
  if (doc.blocks.length === 0) return null;

  for (const block of doc.blocks) {
    if (line >= block.startLine && line <= block.endLine) {
      return block;
    }
  }

  // If cursor sits on a blank line between blocks, pick the closest preceding block
  let closest: StoryBlock | null = null;
  for (const block of doc.blocks) {
    if (block.startLine <= line) {
      closest = block;
    } else {
      break;
    }
  }
  return closest ?? doc.blocks[0];
}

export function extractOutlineItems(doc: StoryDocument): OutlineItem[] {
  const items: OutlineItem[] = [];
  for (const block of doc.blocks) {
    if (block.type === 'prose') continue;
    let label = '';
    switch (block.type) {
      case 'hero':
        label = `首屏 · ${block.title.slice(0, 18)}`;
        break;
      case 'chapter-break':
        label = `${block.number} · ${block.title.slice(0, 18)}`;
        break;
      case 'sticky-split':
        label = `吸顶分栏 (${block.steps.length} 步)`;
        break;
      case 'metric-strip':
        label = `数据跃升 (${block.items.length} 项)`;
        break;
      case 'compare-slider':
        label = '前后对比拉杆';
        break;
      case 'bento-showcase':
        label = `杂志画廊 (${block.items.length} 卡)`;
        break;
      case 'pull-quote':
        label = `引语 · ${block.quote.slice(0, 14)}`;
        break;
      case 'spotlight':
        label = `热区标注 (${block.spots.length} 点)`;
        break;
      case 'timeline':
        label = `时间轴 (${block.items.length} 节点)`;
        break;
      case 'switch-deck':
        label = `视角切换 (${block.tabs.length} 卡)`;
        break;
    }
    items.push({
      blockId: block.id,
      type: block.type,
      label,
      startLine: block.startLine,
    });
  }
  return items;
}

export function updateFrontmatterTheme(rawDsl: string, theme: ThemeId): string {
  const normalized = rawDsl.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');

  if (lines.length > 0 && /^---\s*$/.test(lines[0])) {
    let closingIdx = -1;
    for (let i = 1; i < lines.length; i += 1) {
      if (/^---\s*$/.test(lines[i])) {
        closingIdx = i;
        break;
      }
    }
    if (closingIdx !== -1) {
      let updated = false;
      for (let i = 1; i < closingIdx; i += 1) {
        if (/^theme\s*:/i.test(lines[i].trim())) {
          lines[i] = `theme: ${theme}`;
          updated = true;
          break;
        }
      }
      if (!updated) {
        lines.splice(closingIdx, 0, `theme: ${theme}`);
      }
      return lines.join('\n');
    }
  }

  return `---\ntitle: Untitled Story\ntheme: ${theme}\n---\n\n${normalized}`;
}
