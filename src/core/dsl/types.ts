export type ThemeId = 'editorial' | 'keynote' | 'swiss' | 'gallery';

export const THEME_IDS: readonly ThemeId[] = [
  'editorial',
  'keynote',
  'swiss',
  'gallery',
] as const;

export function isThemeId(value: string | undefined | null): value is ThemeId {
  return (
    value === 'editorial' ||
    value === 'keynote' ||
    value === 'swiss' ||
    value === 'gallery'
  );
}

export interface StoryFrontmatter {
  title: string;
  subtitle: string;
  theme: ThemeId;
  author: string;
  meta?: string;
  coverImage?: string;
}

export interface StoryBlockBase {
  id: string;
  startLine: number;
  endLine: number;
}

export interface HeroBlockNode extends StoryBlockBase {
  type: 'hero';
  eyebrow: string;
  title: string;
  subtitle: string;
  meta: string;
  media?: string;
  caption?: string;
}

export interface StickySplitStep {
  tag?: string;
  title: string;
  body: string;
  media?: string;
  caption?: string;
}

export interface StickySplitBlockNode extends StoryBlockBase {
  type: 'sticky-split';
  layout: 'media-left' | 'media-right';
  steps: StickySplitStep[];
}

export interface MetricItem {
  value: string;
  label: string;
  delta?: string;
}

export interface MetricStripBlockNode extends StoryBlockBase {
  type: 'metric-strip';
  items: MetricItem[];
}

export interface CompareSliderBlockNode extends StoryBlockBase {
  type: 'compare-slider';
  beforeMedia: string;
  beforeLabel: string;
  afterMedia: string;
  afterLabel: string;
  caption?: string;
  initial: number;
}

export interface BentoItem {
  media: string;
  title: string;
  span: 'wide' | 'normal';
  caption?: string;
}

export interface BentoShowcaseBlockNode extends StoryBlockBase {
  type: 'bento-showcase';
  caption?: string;
  items: BentoItem[];
}

export interface PullQuoteBlockNode extends StoryBlockBase {
  type: 'pull-quote';
  quote: string;
  author?: string;
  role?: string;
}

export interface ChapterBreakBlockNode extends StoryBlockBase {
  type: 'chapter-break';
  number: string;
  title: string;
  subtitle?: string;
}

export interface SpotlightPin {
  x: number;
  y: number;
  label?: string;
  title: string;
  body: string;
}

export interface AnnotatedSpotlightBlockNode extends StoryBlockBase {
  type: 'spotlight';
  eyebrow?: string;
  title?: string;
  media: string;
  caption?: string;
  spots: SpotlightPin[];
}

export interface TimelineMilestone {
  date: string;
  title: string;
  body: string;
  metric?: string;
  media?: string;
}

export interface InteractiveTimelineBlockNode extends StoryBlockBase {
  type: 'timeline';
  eyebrow?: string;
  title?: string;
  items: TimelineMilestone[];
}

export interface SwitchDeckTab {
  label: string;
  title: string;
  body: string;
  metric?: string;
  metricLabel?: string;
  media?: string;
  caption?: string;
}

export interface EditorialSwitchBlockNode extends StoryBlockBase {
  type: 'switch-deck';
  eyebrow?: string;
  title?: string;
  tabs: SwitchDeckTab[];
}

export interface ProseBlockNode extends StoryBlockBase {
  type: 'prose';
  markdown: string;
}

export type StoryBlock =
  | HeroBlockNode
  | StickySplitBlockNode
  | MetricStripBlockNode
  | CompareSliderBlockNode
  | BentoShowcaseBlockNode
  | PullQuoteBlockNode
  | ChapterBreakBlockNode
  | AnnotatedSpotlightBlockNode
  | InteractiveTimelineBlockNode
  | EditorialSwitchBlockNode
  | ProseBlockNode;

export type DirectiveBlockType = Exclude<StoryBlock['type'], 'prose'>;

export interface StoryDocument {
  frontmatter: StoryFrontmatter;
  blocks: StoryBlock[];
}

export interface OutlineItem {
  blockId: string;
  type: StoryBlock['type'];
  label: string;
  startLine: number;
}
