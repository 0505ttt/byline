import {
  type AnnotatedSpotlightBlockNode,
  type BentoItem,
  type BentoShowcaseBlockNode,
  type ChapterBreakBlockNode,
  type CompareSliderBlockNode,
  type DirectiveBlockType,
  type EditorialSwitchBlockNode,
  type HeroBlockNode,
  type InteractiveTimelineBlockNode,
  isThemeId,
  type MetricItem,
  type MetricStripBlockNode,
  type ProseBlockNode,
  type PullQuoteBlockNode,
  type SpotlightPin,
  type StickySplitBlockNode,
  type StickySplitStep,
  type StoryBlock,
  type StoryDocument,
  type StoryFrontmatter,
  type SwitchDeckTab,
  type TimelineMilestone,
} from './types';

const KNOWN_DIRECTIVES = new Set<DirectiveBlockType>([
  'hero',
  'sticky-split',
  'metric-strip',
  'compare-slider',
  'bento-showcase',
  'pull-quote',
  'chapter-break',
  'spotlight',
  'timeline',
  'switch-deck',
]);

function isKnownDirective(name: string): name is DirectiveBlockType {
  return KNOWN_DIRECTIVES.has(name as DirectiveBlockType);
}

function parseKeyValueLine(line: string): [string, string] | null {
  const match = line.match(/^([a-zA-Z][a-zA-Z0-9_-]*)\s*:\s*(.*)$/);
  if (!match) return null;
  return [match[1].toLowerCase(), match[2].trim()];
}

function parsePipeFields(line: string): Record<string, string> {
  const cleaned = line.replace(/^\s*-\s*/, '').trim();
  const segments = cleaned.split('|');
  const fields: Record<string, string> = {};
  for (const segment of segments) {
    const kv = parseKeyValueLine(segment.trim());
    if (kv) {
      fields[kv[0]] = kv[1];
    }
  }
  return fields;
}

function parseMediaAndLabel(raw: string | undefined, fallbackLabel: string): {
  media: string;
  label: string;
} {
  if (!raw) return { media: '', label: fallbackLabel };
  const pipeIdx = raw.indexOf('|');
  if (pipeIdx === -1) {
    return { media: raw.trim(), label: fallbackLabel };
  }
  return {
    media: raw.slice(0, pipeIdx).trim(),
    label: raw.slice(pipeIdx + 1).trim() || fallbackLabel,
  };
}

function parseHeroBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): HeroBlockNode {
  const map: Record<string, string> = {};
  const extraLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const kv = parseKeyValueLine(trimmed);
    if (
      kv &&
      ['eyebrow', 'title', 'subtitle', 'meta', 'media', 'caption'].includes(kv[0])
    ) {
      map[kv[0]] = kv[1];
    } else {
      extraLines.push(trimmed);
    }
  }

  return {
    id,
    type: 'hero',
    startLine,
    endLine,
    eyebrow: map.eyebrow ?? '',
    title: map.title ?? extraLines[0] ?? 'Untitled Story',
    subtitle: map.subtitle ?? (extraLines.length > 1 ? extraLines.slice(1).join(' ') : ''),
    meta: map.meta ?? '',
    media: map.media || undefined,
    caption: map.caption || undefined,
  };
}

function parseStickySplitStep(stepLines: string[]): StickySplitStep | null {
  const fields: Record<string, string> = {};
  const bodyLines: string[] = [];
  let readingBody = false;

  for (const rawLine of stepLines) {
    const trimmed = rawLine.trim();
    if (!readingBody) {
      if (!trimmed) continue;
      const kv = parseKeyValueLine(trimmed);
      if (kv && ['media', 'tag', 'title', 'caption'].includes(kv[0])) {
        fields[kv[0]] = kv[1];
        continue;
      }
      readingBody = true;
    }
    bodyLines.push(rawLine);
  }

  const body = bodyLines.join('\n').trim();
  if (!fields.title && !fields.media && !fields.tag && !body) {
    return null;
  }

  return {
    tag: fields.tag || undefined,
    title: fields.title || '叙事节拍',
    body,
    media: fields.media || undefined,
    caption: fields.caption || undefined,
  };
}

function parseStickySplitBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): StickySplitBlockNode {
  let layout: 'media-left' | 'media-right' = 'media-left';
  const segments: string[][] = [[]];

  for (const line of lines) {
    if (/^===\s*$/.test(line.trim())) {
      segments.push([]);
      continue;
    }
    segments[segments.length - 1].push(line);
  }

  const steps: StickySplitStep[] = [];
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (i === 0) {
      // Check if segment 0 is header-only (e.g. layout: media-right) or mixed
      const remaining: string[] = [];
      for (const line of seg) {
        const kv = parseKeyValueLine(line.trim());
        if (kv && kv[0] === 'layout') {
          if (kv[1] === 'media-right' || kv[1] === 'media-left') {
            layout = kv[1];
          }
        } else {
          remaining.push(line);
        }
      }
      const parsed = parseStickySplitStep(remaining);
      if (parsed) steps.push(parsed);
    } else {
      const parsed = parseStickySplitStep(seg);
      if (parsed) steps.push(parsed);
    }
  }

  if (steps.length === 0) {
    steps.push({
      tag: 'STEP 01',
      title: '吸顶图文节拍',
      body: '在 === 分隔符下补充这一节拍的叙事正文与配图。',
    });
  }

  return {
    id,
    type: 'sticky-split',
    startLine,
    endLine,
    layout,
    steps,
  };
}

function parseMetricStripBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): MetricStripBlockNode {
  const items: MetricItem[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const fields = parsePipeFields(trimmed);
    if (fields.value || fields.label) {
      items.push({
        value: fields.value ?? '0',
        label: fields.label ?? '指标项',
        delta: fields.delta || undefined,
      });
    }
  }

  if (items.length === 0) {
    items.push({ value: '100%', label: '关键指标', delta: '待补充' });
  }

  return {
    id,
    type: 'metric-strip',
    startLine,
    endLine,
    items,
  };
}

function parseCompareSliderBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): CompareSliderBlockNode {
  const map: Record<string, string> = {};
  for (const line of lines) {
    const kv = parseKeyValueLine(line.trim());
    if (kv) {
      map[kv[0]] = kv[1];
    }
  }

  const before = parseMediaAndLabel(map.before, 'Before');
  const after = parseMediaAndLabel(map.after, 'After');
  const parsedInitial = Number.parseFloat(map.initial ?? '50');
  const initial = Number.isFinite(parsedInitial)
    ? Math.max(5, Math.min(95, parsedInitial))
    : 50;

  return {
    id,
    type: 'compare-slider',
    startLine,
    endLine,
    beforeMedia: before.media,
    beforeLabel: before.label,
    afterMedia: after.media,
    afterLabel: after.label,
    caption: map.caption || undefined,
    initial,
  };
}

function parseBentoShowcaseBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): BentoShowcaseBlockNode {
  let blockCaption: string | undefined;
  const items: BentoItem[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('-')) {
      const fields = parsePipeFields(trimmed);
      if (fields.media || fields.title) {
        items.push({
          media: fields.media ?? '',
          title: fields.title ?? '画廊切片',
          span: fields.span === 'wide' ? 'wide' : 'normal',
          caption: fields.caption || undefined,
        });
      }
      continue;
    }
    const kv = parseKeyValueLine(trimmed);
    if (kv && kv[0] === 'caption') {
      blockCaption = kv[1];
    }
  }

  return {
    id,
    type: 'bento-showcase',
    startLine,
    endLine,
    caption: blockCaption,
    items,
  };
}

function parsePullQuoteBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): PullQuoteBlockNode {
  const map: Record<string, string> = {};
  const fallbackQuoteLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const kv = parseKeyValueLine(trimmed);
    if (kv && ['quote', 'author', 'role'].includes(kv[0])) {
      map[kv[0]] = kv[1];
    } else {
      fallbackQuoteLines.push(trimmed);
    }
  }

  const quote = map.quote
    ? [map.quote, ...fallbackQuoteLines].join(' ').trim()
    : fallbackQuoteLines.join(' ').trim() || '在此输入高对比引语或核心论断。';

  return {
    id,
    type: 'pull-quote',
    startLine,
    endLine,
    quote,
    author: map.author || undefined,
    role: map.role || undefined,
  };
}

function parseChapterBreakBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number,
  autoNumber: number
): ChapterBreakBlockNode {
  const map: Record<string, string> = {};
  const extra: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const kv = parseKeyValueLine(trimmed);
    if (kv && ['number', 'title', 'subtitle'].includes(kv[0])) {
      map[kv[0]] = kv[1];
    } else {
      extra.push(trimmed);
    }
  }

  return {
    id,
    type: 'chapter-break',
    startLine,
    endLine,
    number: map.number || String(autoNumber).padStart(2, '0'),
    title: map.title || extra[0] || `第 ${autoNumber} 章`,
    subtitle: map.subtitle || undefined,
  };
}

function clampCoord(raw: string | undefined, fallback: number): number {
  const parsed = Number.parseFloat(raw ?? '');
  if (!Number.isFinite(parsed)) return fallback;
  return Math.round(Math.max(2, Math.min(98, parsed)) * 10) / 10;
}

function parseSpotlightBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): AnnotatedSpotlightBlockNode {
  const map: Record<string, string> = {};
  const spots: SpotlightPin[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('-')) {
      const fields = parsePipeFields(trimmed);
      if (fields.title || fields.body || fields.x || fields.y) {
        const idx = spots.length + 1;
        spots.push({
          x: clampCoord(fields.x, 50),
          y: clampCoord(fields.y, 50),
          label: fields.label || String(idx).padStart(2, '0'),
          title: fields.title || `标注 ${String(idx).padStart(2, '0')}`,
          body: fields.body || '',
        });
      }
      continue;
    }
    const kv = parseKeyValueLine(trimmed);
    if (kv && ['eyebrow', 'title', 'media', 'caption'].includes(kv[0])) {
      map[kv[0]] = kv[1];
    }
  }

  if (spots.length === 0) {
    spots.push({
      x: 50,
      y: 50,
      label: '01',
      title: '视觉焦点',
      body: '点击画面任意位置放置编号锚点，补充局部解读。',
    });
  }

  return {
    id,
    type: 'spotlight',
    startLine,
    endLine,
    eyebrow: map.eyebrow || undefined,
    title: map.title || undefined,
    media: map.media ?? '',
    caption: map.caption || undefined,
    spots,
  };
}

function parseTimelineSegment(segLines: string[]): TimelineMilestone | null {
  const fields: Record<string, string> = {};
  const bodyLines: string[] = [];
  let readingBody = false;

  for (const rawLine of segLines) {
    const trimmed = rawLine.trim();
    if (!readingBody) {
      if (!trimmed) continue;
      const kv = parseKeyValueLine(trimmed);
      if (kv && ['date', 'title', 'metric', 'media'].includes(kv[0])) {
        fields[kv[0]] = kv[1];
        continue;
      }
      readingBody = true;
    }
    bodyLines.push(rawLine);
  }

  const body = bodyLines.join('\n').trim();
  if (!fields.date && !fields.title && !fields.metric && !fields.media && !body) {
    return null;
  }

  return {
    date: fields.date || 'STEP',
    title: fields.title || '关键里程碑',
    body,
    metric: fields.metric || undefined,
    media: fields.media || undefined,
  };
}

function parseTimelineBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): InteractiveTimelineBlockNode {
  let eyebrow: string | undefined;
  let title: string | undefined;
  const segments: string[][] = [[]];
  let hasSeparator = false;

  for (const line of lines) {
    if (/^===\s*$/.test(line.trim())) {
      hasSeparator = true;
      segments.push([]);
      continue;
    }
    segments[segments.length - 1].push(line);
  }

  const items: TimelineMilestone[] = [];

  // Process header lines from segment 0
  const seg0Remaining: string[] = [];
  for (const line of segments[0]) {
    const trimmed = line.trim();
    if (!hasSeparator && trimmed.startsWith('-')) {
      const fields = parsePipeFields(trimmed);
      if (fields.date || fields.title || fields.body) {
        items.push({
          date: fields.date || `0${items.length + 1}`,
          title: fields.title || '关键里程碑',
          body: fields.body || '',
          metric: fields.metric || undefined,
          media: fields.media || undefined,
        });
      }
      continue;
    }
    const kv = parseKeyValueLine(trimmed);
    if (kv && kv[0] === 'eyebrow' && !eyebrow) {
      eyebrow = kv[1] || undefined;
    } else if (kv && kv[0] === 'title' && !title && (hasSeparator || items.length === 0)) {
      // Only treat segment 0 title as section title when === separates items OR bullets follow
      const seg0HasDateOrBody = segments[0].some((l) => {
        const lk = parseKeyValueLine(l.trim());
        return lk && (lk[0] === 'date' || lk[0] === 'metric');
      });
      if (hasSeparator && !seg0HasDateOrBody) {
        title = kv[1] || undefined;
      } else if (!hasSeparator && segments[0].some((l) => l.trim().startsWith('-'))) {
        title = kv[1] || undefined;
      } else {
        seg0Remaining.push(line);
      }
    } else {
      seg0Remaining.push(line);
    }
  }

  if (seg0Remaining.length > 0) {
    const parsed0 = parseTimelineSegment(seg0Remaining);
    if (parsed0) items.push(parsed0);
  }

  for (let i = 1; i < segments.length; i += 1) {
    const parsed = parseTimelineSegment(segments[i]);
    if (parsed) items.push(parsed);
  }

  if (items.length === 0) {
    items.push({
      date: 'DAY 01',
      title: '演进起点',
      body: '使用 === 分隔下一个演进节点，记录日期、核心标题与关键结论。',
    });
  }

  return {
    id,
    type: 'timeline',
    startLine,
    endLine,
    eyebrow,
    title,
    items,
  };
}

function parseSwitchDeckSegment(segLines: string[]): SwitchDeckTab | null {
  const fields: Record<string, string> = {};
  const bodyLines: string[] = [];
  let readingBody = false;

  for (const rawLine of segLines) {
    const trimmed = rawLine.trim();
    if (!readingBody) {
      if (!trimmed) continue;
      const kv = parseKeyValueLine(trimmed);
      if (
        kv &&
        ['label', 'title', 'metric', 'metriclabel', 'media', 'caption'].includes(
          kv[0]
        )
      ) {
        fields[kv[0]] = kv[1];
        continue;
      }
      readingBody = true;
    }
    bodyLines.push(rawLine);
  }

  const body = bodyLines.join('\n').trim();
  if (!fields.label && !fields.title && !fields.media && !body) {
    return null;
  }

  return {
    label: fields.label || '视角',
    title: fields.title || fields.label || '主题视角',
    body,
    metric: fields.metric || undefined,
    metricLabel: fields.metriclabel || undefined,
    media: fields.media || undefined,
    caption: fields.caption || undefined,
  };
}

function parseSwitchDeckBlock(
  lines: string[],
  id: string,
  startLine: number,
  endLine: number
): EditorialSwitchBlockNode {
  let eyebrow: string | undefined;
  let title: string | undefined;
  const segments: string[][] = [[]];
  let hasSeparator = false;

  for (const line of lines) {
    if (/^===\s*$/.test(line.trim())) {
      hasSeparator = true;
      segments.push([]);
      continue;
    }
    segments[segments.length - 1].push(line);
  }

  const tabs: SwitchDeckTab[] = [];
  const seg0Remaining: string[] = [];

  for (const line of segments[0]) {
    const trimmed = line.trim();
    if (!hasSeparator && trimmed.startsWith('-')) {
      const fields = parsePipeFields(trimmed);
      if (fields.label || fields.title || fields.body) {
        tabs.push({
          label: fields.label || `Tab ${tabs.length + 1}`,
          title: fields.title || fields.label || '主题视角',
          body: fields.body || '',
          metric: fields.metric || undefined,
          metricLabel: fields.metriclabel || undefined,
          media: fields.media || undefined,
          caption: fields.caption || undefined,
        });
      }
      continue;
    }
    const kv = parseKeyValueLine(trimmed);
    if (kv && kv[0] === 'eyebrow' && !eyebrow) {
      eyebrow = kv[1] || undefined;
    } else if (kv && kv[0] === 'title' && !title && (hasSeparator || tabs.length === 0)) {
      const seg0HasLabel = segments[0].some((l) => {
        const lk = parseKeyValueLine(l.trim());
        return lk && lk[0] === 'label';
      });
      if (hasSeparator && !seg0HasLabel) {
        title = kv[1] || undefined;
      } else if (!hasSeparator && segments[0].some((l) => l.trim().startsWith('-'))) {
        title = kv[1] || undefined;
      } else {
        seg0Remaining.push(line);
      }
    } else {
      seg0Remaining.push(line);
    }
  }

  if (seg0Remaining.length > 0) {
    const parsed0 = parseSwitchDeckSegment(seg0Remaining);
    if (parsed0) tabs.push(parsed0);
  }

  for (let i = 1; i < segments.length; i += 1) {
    const parsed = parseSwitchDeckSegment(segments[i]);
    if (parsed) tabs.push(parsed);
  }

  if (tabs.length === 0) {
    tabs.push({
      label: '视角 01',
      title: '多视角切换卡',
      body: '使用 === 分隔不同对比视角，支持指标与配图平滑切换。',
    });
  }

  return {
    id,
    type: 'switch-deck',
    startLine,
    endLine,
    eyebrow,
    title,
    tabs,
  };
}

export function parseStoryDsl(rawInput: string): StoryDocument {
  const normalized = rawInput.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');

  const frontmatter: StoryFrontmatter = {
    title: 'Untitled Story',
    subtitle: '',
    theme: 'editorial',
    author: '',
  };

  let cursor = 0;

  // Parse leading YAML-like frontmatter if line 0 is ---
  if (lines.length > 0 && /^---\s*$/.test(lines[0])) {
    let closingIdx = -1;
    for (let i = 1; i < lines.length; i += 1) {
      if (/^---\s*$/.test(lines[i])) {
        closingIdx = i;
        break;
      }
    }
    if (closingIdx !== -1) {
      for (let i = 1; i < closingIdx; i += 1) {
        const kv = parseKeyValueLine(lines[i].trim());
        if (!kv) continue;
        const [key, val] = kv;
        if (key === 'title' && val) frontmatter.title = val;
        else if (key === 'subtitle') frontmatter.subtitle = val;
        else if (key === 'theme' && isThemeId(val)) frontmatter.theme = val;
        else if (key === 'author') frontmatter.author = val;
        else if (key === 'meta' || key === 'readtime') frontmatter.meta = val;
        else if (key === 'coverimage' || key === 'cover') frontmatter.coverImage = val;
      }
      cursor = closingIdx + 1;
    }
  }

  const blocks: StoryBlock[] = [];
  const typeCounts: Record<StoryBlock['type'], number> = {
    hero: 0,
    'sticky-split': 0,
    'metric-strip': 0,
    'compare-slider': 0,
    'bento-showcase': 0,
    'pull-quote': 0,
    'chapter-break': 0,
    spotlight: 0,
    timeline: 0,
    'switch-deck': 0,
    prose: 0,
  };

  const nextId = (type: StoryBlock['type']): string => {
    const idx = typeCounts[type];
    typeCounts[type] = idx + 1;
    return `${type}-${idx}`;
  };

  let chapterCounter = 0;
  let proseBuffer: string[] = [];
  let proseStartLine = -1;
  let proseEndLine = -1;

  const flushProse = () => {
    if (proseBuffer.length === 0) return;
    // Trim leading/trailing empty lines while keeping accurate startLine/endLine
    let firstNonEmpty = 0;
    while (firstNonEmpty < proseBuffer.length && proseBuffer[firstNonEmpty].trim() === '') {
      firstNonEmpty += 1;
    }
    let lastNonEmpty = proseBuffer.length - 1;
    while (lastNonEmpty >= firstNonEmpty && proseBuffer[lastNonEmpty].trim() === '') {
      lastNonEmpty -= 1;
    }

    if (firstNonEmpty <= lastNonEmpty) {
      const slice = proseBuffer.slice(firstNonEmpty, lastNonEmpty + 1);
      const startLine = proseStartLine + firstNonEmpty;
      const endLine = proseStartLine + lastNonEmpty;
      const block: ProseBlockNode = {
        id: nextId('prose'),
        type: 'prose',
        startLine,
        endLine,
        markdown: slice.join('\n'),
      };
      blocks.push(block);
    }

    proseBuffer = [];
    proseStartLine = -1;
    proseEndLine = -1;
  };

  const commitDirective = (
    directive: DirectiveBlockType,
    bodyLines: string[],
    startLine: number,
    endLine: number
  ) => {
    const id = nextId(directive);
    switch (directive) {
      case 'hero':
        blocks.push(parseHeroBlock(bodyLines, id, startLine, endLine));
        break;
      case 'sticky-split':
        blocks.push(parseStickySplitBlock(bodyLines, id, startLine, endLine));
        break;
      case 'metric-strip':
        blocks.push(parseMetricStripBlock(bodyLines, id, startLine, endLine));
        break;
      case 'compare-slider':
        blocks.push(parseCompareSliderBlock(bodyLines, id, startLine, endLine));
        break;
      case 'bento-showcase':
        blocks.push(parseBentoShowcaseBlock(bodyLines, id, startLine, endLine));
        break;
      case 'pull-quote':
        blocks.push(parsePullQuoteBlock(bodyLines, id, startLine, endLine));
        break;
      case 'chapter-break':
        chapterCounter += 1;
        blocks.push(
          parseChapterBreakBlock(bodyLines, id, startLine, endLine, chapterCounter)
        );
        break;
      case 'spotlight':
        blocks.push(parseSpotlightBlock(bodyLines, id, startLine, endLine));
        break;
      case 'timeline':
        blocks.push(parseTimelineBlock(bodyLines, id, startLine, endLine));
        break;
      case 'switch-deck':
        blocks.push(parseSwitchDeckBlock(bodyLines, id, startLine, endLine));
        break;
    }
  };

  let activeDirective: DirectiveBlockType | null = null;
  let activeBody: string[] = [];
  let activeStartLine = -1;

  for (let i = cursor; i < lines.length; i += 1) {
    const lineNo = i + 1;
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    const openMatch = trimmed.match(/^:::([a-z-]+)\s*$/);
    const isClose = /^:::\s*$/.test(trimmed);

    if (activeDirective !== null) {
      if (isClose) {
        commitDirective(activeDirective, activeBody, activeStartLine, lineNo);
        activeDirective = null;
        activeBody = [];
        activeStartLine = -1;
        continue;
      }
      // Fault-tolerance: another known directive starts before closing :::
      if (openMatch && isKnownDirective(openMatch[1])) {
        commitDirective(activeDirective, activeBody, activeStartLine, lineNo - 1);
        activeDirective = openMatch[1];
        activeBody = [];
        activeStartLine = lineNo;
        continue;
      }
      activeBody.push(rawLine);
      continue;
    }

    if (openMatch && isKnownDirective(openMatch[1])) {
      flushProse();
      activeDirective = openMatch[1];
      activeBody = [];
      activeStartLine = lineNo;
      continue;
    }

    if (proseStartLine === -1) {
      proseStartLine = lineNo;
    }
    proseEndLine = lineNo;
    proseBuffer.push(rawLine);
  }

  // Fault-tolerance: close any unclosed directive at EOF
  if (activeDirective !== null) {
    commitDirective(activeDirective, activeBody, activeStartLine, lines.length);
  } else {
    flushProse();
  }

  // Infer title/subtitle/coverImage from first hero if frontmatter left them default
  const firstHero = blocks.find((b): b is HeroBlockNode => b.type === 'hero');
  if (firstHero) {
    if (frontmatter.title === 'Untitled Story' && firstHero.title) {
      frontmatter.title = firstHero.title;
    }
    if (!frontmatter.subtitle && firstHero.subtitle) {
      frontmatter.subtitle = firstHero.subtitle;
    }
    if (!frontmatter.coverImage && firstHero.media) {
      frontmatter.coverImage = firstHero.media;
    }
  }

  return {
    frontmatter,
    blocks,
  };
}
