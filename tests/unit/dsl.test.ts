import { describe, expect, it } from 'vitest';
import {
  duplicateBlockAt,
  extractOutlineItems,
  findBlockAtLine,
  getLineFromOffset,
  insertBlockAt,
  moveBlock,
  parseStoryDsl,
  removeBlockAt,
  replaceSingleBlockWithDsl,
  serializeStoryDsl,
  updateFrontmatterTheme,
} from '@/core/dsl';

const FULL_SAMPLE_DSL = `---
title: 从 0 到 10,000 用户：30 天公开建造日志
subtitle: 用杂志级叙事替代廉价模板
theme: swiss
author: Lin Zhou · Byline Editorial
---

:::hero
eyebrow: BUILD IN PUBLIC · ISSUE 01
title: 从 0 到 10,000 用户：30 天公开建造日志
subtitle: 当所有人都在堆仪表盘时，我们把产品做成了一本可交互杂志。
meta: 2026.12 · 4 MIN READ
media: /demo/swiss-cover.svg
caption: 图 01 — 首屏张力
:::

第一段正文，支持 **加粗** 与 Markdown 分割线：

---

第二段紧接其后，确保 \`---\` 绝不与 sticky-split 冲突。

:::chapter-break
number: 01
title: 砍掉登录墙
subtitle: 零摩擦漏斗背后的决策
:::

:::metric-strip
- value: 10,420 | label: 30 天自然用户 | delta: +312% MoM
- value: 4.6x | label: 社交卡片点击率 | delta: 对比传统页
:::

:::sticky-split
layout: media-right
===
media: /demo/step-1.svg
tag: DAY 01
title: 痛点切片
传统文档缺少情绪节拍。
===
media: /demo/step-2.svg
tag: DAY 12
title: 吸顶交互
一侧画面固定，另一侧文字随滚轮交叉淡入。
:::

:::compare-slider
before: /demo/before.svg | Before · 杂乱模板
after: /demo/after.svg | After · 瑞士网格
caption: 拖动对比
initial: 42
:::

:::pull-quote
quote: 好的排版是替读者安排呼吸的停顿。
author: Josef Müller-Brockmann
role: 瑞士网格设计先驱
:::

:::bento-showcase
caption: 核心工程切片
- media: /demo/b1.svg | title: 字阶系统 | span: wide | caption: 离线安全字体栈
- media: /demo/b2.svg | title: 60fps 曲线 | span: normal | caption: 零重排合成层
:::
`;

describe('Byline Narrative DSL Parser & Serializer', () => {
  it('parses all 7 interactive blocks, prose, and frontmatter cleanly', () => {
    const doc = parseStoryDsl(FULL_SAMPLE_DSL);
    expect(doc.frontmatter.title).toBe('从 0 到 10,000 用户：30 天公开建造日志');
    expect(doc.frontmatter.theme).toBe('swiss');
    expect(doc.frontmatter.author).toBe('Lin Zhou · Byline Editorial');

    const types = doc.blocks.map((b) => b.type);
    expect(types).toEqual([
      'hero',
      'prose',
      'chapter-break',
      'metric-strip',
      'sticky-split',
      'compare-slider',
      'pull-quote',
      'bento-showcase',
    ]);

    const sticky = doc.blocks.find((b) => b.type === 'sticky-split');
    expect(sticky?.type).toBe('sticky-split');
    if (sticky?.type === 'sticky-split') {
      expect(sticky.layout).toBe('media-right');
      expect(sticky.steps).toHaveLength(2);
      expect(sticky.steps[0].tag).toBe('DAY 01');
      expect(sticky.steps[1].title).toBe('吸顶交互');
    }

    const prose = doc.blocks.find((b) => b.type === 'prose');
    expect(prose?.type).toBe('prose');
    if (prose?.type === 'prose') {
      expect(prose.markdown).toContain('---');
    }
  });

  it('round-trips losslessly through serializeStoryDsl -> parseStoryDsl', () => {
    const first = parseStoryDsl(FULL_SAMPLE_DSL);
    const serialized = serializeStoryDsl(first);
    const second = parseStoryDsl(serialized);

    // Strip line numbers when comparing semantic AST equality
    const stripLines = (blocks: typeof first.blocks) =>
      blocks.map(({ startLine: _s, endLine: _e, ...rest }) => rest);

    expect(second.frontmatter).toEqual(first.frontmatter);
    expect(stripLines(second.blocks)).toEqual(stripLines(first.blocks));
    expect(serialized).toContain('===');
  });

  it('gracefully handles unclosed directive blocks during live typing without throwing', () => {
    const partialEof = `---
title: 实时输入草稿
theme: editorial
---

:::metric-strip
- value: 99.9% | label: 实时容错率`;

    const doc1 = parseStoryDsl(partialEof);
    expect(doc1.blocks).toHaveLength(1);
    expect(doc1.blocks[0].type).toBe('metric-strip');
    if (doc1.blocks[0].type === 'metric-strip') {
      expect(doc1.blocks[0].items[0].value).toBe('99.9%');
    }

    const unclosedBeforeNext = `:::pull-quote
quote: 这句还没来得及敲闭合冒号

:::chapter-break
title: 下一章仍然正常解析
:::`;

    const doc2 = parseStoryDsl(unclosedBeforeNext);
    expect(doc2.blocks.map((b) => b.type)).toEqual(['pull-quote', 'chapter-break']);
    if (doc2.blocks[0].type === 'pull-quote') {
      expect(doc2.blocks[0].quote).toContain('还没来得及敲闭合冒号');
    }
  });

  it('maps editor cursor offsets and line numbers accurately to stable block IDs', () => {
    const doc = parseStoryDsl(FULL_SAMPLE_DSL);
    const quoteIdx = FULL_SAMPLE_DSL.indexOf('好的排版是替读者安排呼吸的停顿');
    const quoteLine = getLineFromOffset(FULL_SAMPLE_DSL, quoteIdx);
    const matched = findBlockAtLine(doc, quoteLine);

    expect(matched?.type).toBe('pull-quote');
    expect(matched?.id).toBe('pull-quote-0');

    const outline = extractOutlineItems(doc);
    expect(outline.some((o) => o.type === 'sticky-split')).toBe(true);
    expect(outline.some((o) => o.type === 'compare-slider')).toBe(true);
  });

  it('updates frontmatter theme cleanly without corrupting body blocks', () => {
    const updated = updateFrontmatterTheme(FULL_SAMPLE_DSL, 'keynote');
    const doc = parseStoryDsl(updated);
    expect(doc.frontmatter.theme).toBe('keynote');
    expect(doc.blocks).toHaveLength(8);
  });

  it('parses, round-trips losslessly, and handles unclosed fault tolerance for all 3 new blocks (spotlight, timeline, switch-deck)', () => {
    const tenBlockDsl = `${FULL_SAMPLE_DSL}
:::spotlight
eyebrow: GRID ANATOMY
title: 三处核心锚点
media: /demo/bento-type-scale.webp
caption: 点击编号锚点查看注解
- x: 24 | y: 36 | label: 01 | title: 字阶比例 | body: 1.25 Major Third 比例建立清晰层级。
- x: 72 | y: 68 | label: 02 | title: 呼吸留白 | body: 控制视觉噪音并突出主体。
:::

:::timeline
eyebrow: MILESTONES
title: 30 天建造轨迹
===
date: DAY 01
title: 发布互动杂志首页
metric: 120 种子用户
media: /demo/swiss-step-1.webp
去掉登录墙，让读者第 1 秒即进入阅读体验。
===
date: DAY 30
title: 自然突破一万创作者
metric: 10,420 创作者
media: /demo/swiss-step-3.webp
底部 12px 克制署名贡献了 41% 的新作者。
:::

:::switch-deck
eyebrow: PERSPECTIVES
title: 三个视角审视一次重构
===
label: 设计理念
title: 用留白取代盒子
metric: -70%
metricLabel: 装饰边框
media: /demo/gallery-after-calm.webp
caption: 焦点外退居幕后
正文与图版重新成为绝对主角。
===
label: 工程实现
title: 容器查询与合成层动画
metric: 60fps
metricLabel: 帧率预算
media: /demo/bento-motion-curve.webp
仅操作 transform 与 opacity。
:::
`;
    const first = parseStoryDsl(tenBlockDsl);
    expect(first.blocks.map((b) => b.type)).toEqual([
      'hero',
      'prose',
      'chapter-break',
      'metric-strip',
      'sticky-split',
      'compare-slider',
      'pull-quote',
      'bento-showcase',
      'spotlight',
      'timeline',
      'switch-deck',
    ]);

    const serialized = serializeStoryDsl(first);
    const second = parseStoryDsl(serialized);
    const stripLines = (blocks: typeof first.blocks) =>
      blocks.map(({ startLine: _s, endLine: _e, ...rest }) => rest);
    expect(second.frontmatter).toEqual(first.frontmatter);
    expect(stripLines(second.blocks)).toEqual(stripLines(first.blocks));

    // Unclosed live-streaming fault tolerance for new blocks
    const partialStream = `:::spotlight
title: 流式输入中的热区
media: /demo/swiss-cover.webp
- x: 35 | y: 45 | title: 尚未闭合的锚点`;
    const partialDoc = parseStoryDsl(partialStream);
    expect(partialDoc.blocks).toHaveLength(1);
    expect(partialDoc.blocks[0].type).toBe('spotlight');
    if (partialDoc.blocks[0].type === 'spotlight') {
      expect(partialDoc.blocks[0].spots[0].x).toBe(35);
      expect(partialDoc.blocks[0].spots[0].y).toBe(45);
    }

    const partialTimeline = `:::timeline
eyebrow: LIVE STREAM
===
date: DAY 01
title: 第一节点`;
    const partialTlDoc = parseStoryDsl(partialTimeline);
    expect(partialTlDoc.blocks[0].type).toBe('timeline');

    const partialSwitch = `:::switch-deck
===
label: 视角一
title: 正在流式生成`;
    const partialSwDoc = parseStoryDsl(partialSwitch);
    expect(partialSwDoc.blocks[0].type).toBe('switch-deck');
  });

  it('supports AST mutations and surgical single-block replacement without touching neighbors', () => {
    const base = parseStoryDsl(FULL_SAMPLE_DSL);
    const inserted = insertBlockAt(
      base,
      1,
      `:::pull-quote\nquote: Inserted cleanly\nauthor: Editor\n:::`
    );
    expect(inserted.blocks).toHaveLength(base.blocks.length + 1);
    expect(inserted.blocks[1].type).toBe('pull-quote');

    const duplicated = duplicateBlockAt(inserted, 1);
    expect(duplicated.blocks).toHaveLength(inserted.blocks.length + 1);

    const moved = moveBlock(duplicated, 1, 2);
    expect(moved.blocks[2].type).toBe('pull-quote');

    const removed = removeBlockAt(moved, 2);
    expect(removed.blocks).toHaveLength(inserted.blocks.length);

    // Surgical replace only target index 1 while leaving index 0 and index 2 byte-identical
    const surgical = replaceSingleBlockWithDsl(
      base,
      1,
      `:::pull-quote\nquote: Surgically upgraded block\nauthor: Chief Editor\n:::`
    );
    expect(surgical.blocks[0]).toMatchObject({ type: 'hero' });
    expect(surgical.blocks[1]).toMatchObject({
      type: 'pull-quote',
      quote: 'Surgically upgraded block',
    });
    expect(surgical.blocks[2]).toMatchObject({ type: 'chapter-break' });
  });
});
