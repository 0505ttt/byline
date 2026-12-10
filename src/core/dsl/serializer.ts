import type { StoryBlock, StoryDocument } from './types';

export function serializeSingleBlock(block: StoryBlock): string {
  switch (block.type) {
    case 'prose':
      return block.markdown;

    case 'hero': {
      const lines = [':::hero'];
      if (block.eyebrow) lines.push(`eyebrow: ${block.eyebrow}`);
      lines.push(`title: ${block.title}`);
      if (block.subtitle) lines.push(`subtitle: ${block.subtitle}`);
      if (block.meta) lines.push(`meta: ${block.meta}`);
      if (block.media) lines.push(`media: ${block.media}`);
      if (block.caption) lines.push(`caption: ${block.caption}`);
      lines.push(':::');
      return lines.join('\n');
    }

    case 'sticky-split': {
      const lines = [':::sticky-split', `layout: ${block.layout}`];
      for (const step of block.steps) {
        lines.push('===');
        if (step.media) lines.push(`media: ${step.media}`);
        if (step.tag) lines.push(`tag: ${step.tag}`);
        lines.push(`title: ${step.title}`);
        if (step.caption) lines.push(`caption: ${step.caption}`);
        if (step.body) lines.push(step.body);
      }
      lines.push(':::');
      return lines.join('\n');
    }

    case 'metric-strip': {
      const lines = [':::metric-strip'];
      for (const item of block.items) {
        const parts = [`value: ${item.value}`, `label: ${item.label}`];
        if (item.delta) parts.push(`delta: ${item.delta}`);
        lines.push(`- ${parts.join(' | ')}`);
      }
      lines.push(':::');
      return lines.join('\n');
    }

    case 'compare-slider': {
      const lines = [
        ':::compare-slider',
        `before: ${block.beforeMedia} | ${block.beforeLabel}`,
        `after: ${block.afterMedia} | ${block.afterLabel}`,
      ];
      if (block.caption) lines.push(`caption: ${block.caption}`);
      lines.push(`initial: ${Math.round(block.initial)}`);
      lines.push(':::');
      return lines.join('\n');
    }

    case 'bento-showcase': {
      const lines = [':::bento-showcase'];
      if (block.caption) lines.push(`caption: ${block.caption}`);
      for (const item of block.items) {
        const parts = [
          `media: ${item.media}`,
          `title: ${item.title}`,
          `span: ${item.span}`,
        ];
        if (item.caption) parts.push(`caption: ${item.caption}`);
        lines.push(`- ${parts.join(' | ')}`);
      }
      lines.push(':::');
      return lines.join('\n');
    }

    case 'pull-quote': {
      const lines = [':::pull-quote', `quote: ${block.quote}`];
      if (block.author) lines.push(`author: ${block.author}`);
      if (block.role) lines.push(`role: ${block.role}`);
      lines.push(':::');
      return lines.join('\n');
    }

    case 'chapter-break': {
      const lines = [
        ':::chapter-break',
        `number: ${block.number}`,
        `title: ${block.title}`,
      ];
      if (block.subtitle) lines.push(`subtitle: ${block.subtitle}`);
      lines.push(':::');
      return lines.join('\n');
    }

    case 'spotlight': {
      const lines = [':::spotlight'];
      if (block.eyebrow) lines.push(`eyebrow: ${block.eyebrow}`);
      if (block.title) lines.push(`title: ${block.title}`);
      if (block.media) lines.push(`media: ${block.media}`);
      if (block.caption) lines.push(`caption: ${block.caption}`);
      for (const spot of block.spots) {
        const parts = [`x: ${spot.x}`, `y: ${spot.y}`];
        if (spot.label) parts.push(`label: ${spot.label}`);
        parts.push(`title: ${spot.title}`);
        if (spot.body) parts.push(`body: ${spot.body.replace(/\n+/g, ' ')}`);
        lines.push(`- ${parts.join(' | ')}`);
      }
      lines.push(':::');
      return lines.join('\n');
    }

    case 'timeline': {
      const lines = [':::timeline'];
      if (block.eyebrow) lines.push(`eyebrow: ${block.eyebrow}`);
      if (block.title) lines.push(`title: ${block.title}`);
      for (const item of block.items) {
        lines.push('===');
        lines.push(`date: ${item.date}`);
        lines.push(`title: ${item.title}`);
        if (item.metric) lines.push(`metric: ${item.metric}`);
        if (item.media) lines.push(`media: ${item.media}`);
        if (item.body) lines.push(item.body);
      }
      lines.push(':::');
      return lines.join('\n');
    }

    case 'switch-deck': {
      const lines = [':::switch-deck'];
      if (block.eyebrow) lines.push(`eyebrow: ${block.eyebrow}`);
      if (block.title) lines.push(`title: ${block.title}`);
      for (const tab of block.tabs) {
        lines.push('===');
        lines.push(`label: ${tab.label}`);
        lines.push(`title: ${tab.title}`);
        if (tab.metric) lines.push(`metric: ${tab.metric}`);
        if (tab.metricLabel) lines.push(`metricLabel: ${tab.metricLabel}`);
        if (tab.media) lines.push(`media: ${tab.media}`);
        if (tab.caption) lines.push(`caption: ${tab.caption}`);
        if (tab.body) lines.push(tab.body);
      }
      lines.push(':::');
      return lines.join('\n');
    }
  }
}

export function serializeStoryDsl(doc: StoryDocument): string {
  const fmLines = ['---', `title: ${doc.frontmatter.title}`];
  if (doc.frontmatter.subtitle) {
    fmLines.push(`subtitle: ${doc.frontmatter.subtitle}`);
  }
  fmLines.push(`theme: ${doc.frontmatter.theme}`);
  if (doc.frontmatter.author) {
    fmLines.push(`author: ${doc.frontmatter.author}`);
  }
  if (doc.frontmatter.meta) {
    fmLines.push(`meta: ${doc.frontmatter.meta}`);
  }
  if (doc.frontmatter.coverImage) {
    fmLines.push(`coverImage: ${doc.frontmatter.coverImage}`);
  }
  fmLines.push('---');

  const serializedBlocks = doc.blocks.map(serializeSingleBlock);
  return [fmLines.join('\n'), ...serializedBlocks].join('\n\n') + '\n';
}
