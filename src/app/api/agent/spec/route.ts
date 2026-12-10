import { NextResponse } from 'next/server';
import { getBylineBaseUrl } from '@/lib/config';
import { THEME_LIST } from '@/core/themes';

export const runtime = 'nodejs';

function buildAgentSpecObject(baseUrl: string) {
  const authRequired = Boolean(process.env.BYLINE_AGENT_API_KEY?.trim());
  const themes = THEME_LIST.map((t) => ({
    id: t.id,
    name: t.name,
    mode: t.mode,
    canvasHex: t.colors.canvas,
    surfaceHex: t.colors.surface,
    inkHex: t.colors.fgPrimary,
    accentHex: t.colors.accent,
    artDirection:
      t.id === 'editorial'
        ? 'Warm archival paper (#FBF9F5), deep ink (#171614), vermilion accent (#B83A2D). Natural daylight studio photography or tactile book-plate illustration. No neon gradients.'
        : t.id === 'swiss'
          ? 'Pure white (#FFFFFF), architectural jet black (#0A0A0A), international orange (#FF3B00). Crisp Bauhaus/Swiss modernist grid geometry, high-contrast studio plates.'
          : t.id === 'keynote'
            ? 'Obsidian black (#09090B), brushed titanium, subtle warm amber highlight (#E5A93C). Sculptural dark-stage product photography with optical rim light. Zero purple/cyberpunk neon.'
            : 'Soft museum plaster gray (#F4F4F2), charcoal slate (#1C1C1A), muted forest accent (#2E3A34). Generous breathing space, gallery exhibition photography.',
  }));

  return {
    name: 'Byline Agent API',
    version: '1.0.0',
    slogan: 'Give your work a stage, not a doc.',
    baseUrl,
    authRequired,
    authHeader: authRequired
      ? 'Authorization: Bearer <BYLINE_AGENT_API_KEY>'
      : 'None required on local studio (optional BYLINE_AGENT_API_KEY on remote deployments)',
    recommendedWorkflow: [
      '1. Pick one visual theme (editorial | swiss | keynote | gallery) and plan 3–5 custom visual plates locked to that theme palette.',
      '2. Generate bespoke illustrations/photos locally on your machine using your image tool (recommended: Google Nano Banana 3 / gemini-nano-banana-3) or clean custom SVG.',
      '3. Upload each image via POST /api/agent/media (multipart/form-data, base64 JSON, or sanitized SVG) — or MCP tool byline_upload_image(filePath) — to receive stable /api/media/media-*.webp URLs.',
      '4. Assemble the story in Byline 10-Block Narrative DSL referencing those returned /api/media/... URLs and optionally validate via POST /api/agent/validate.',
      '5. Hand off to Visual Beats Studio via POST /api/agent/drafts (returns clickable /editor?draft=... URL) OR publish live via POST /api/stories (returns /s/[slug], /api/og/[slug], editToken).',
    ],
    endpoints: {
      spec: {
        method: 'GET',
        url: `${baseUrl}/api/agent/spec`,
        markdownUrl: `${baseUrl}/api/agent/spec?format=md`,
      },
      mcpScript: {
        method: 'GET',
        url: `${baseUrl}/api/agent/mcp-script`,
        description: 'Download standalone zero-dependency byline-mcp-server.mjs stdio bridge',
      },
      uploadMedia: {
        method: 'POST',
        url: `${baseUrl}/api/agent/media`,
        accepts: [
          'multipart/form-data (field: file)',
          'application/json ({ dataBase64, mimeType? })',
          'application/json ({ svg }) — static SVG rasterized to high-DPI WebP',
        ],
        returns: '{ filename, url, absoluteUrl, mimeType, width, height, sizeBytes }',
      },
      validateDsl: {
        method: 'POST',
        url: `${baseUrl}/api/agent/validate`,
        body: '{ contentDsl }',
      },
      createStudioDraft: {
        method: 'POST',
        url: `${baseUrl}/api/agent/drafts`,
        body: '{ contentDsl, locale?: "zh"|"en"|"ja"|"ko", theme?: "editorial"|"swiss"|"keynote"|"gallery" }',
        returns: '{ draftId, studioUrl, title, theme, locale, blockCount }',
      },
      publishStory: {
        method: 'POST',
        url: `${baseUrl}/api/stories`,
        body: '{ contentDsl, locale?: "zh"|"en"|"ja"|"ko" }',
        returns: '{ slug, url, ogUrl, editToken }',
      },
      updateStory: {
        method: 'PATCH',
        url: `${baseUrl}/api/stories/{slug}`,
        headers: 'Authorization: Bearer <editToken>',
        body: '{ contentDsl, locale? }',
      },
      exportStandaloneHtml: {
        method: 'POST',
        url: `${baseUrl}/api/export`,
        body: '{ contentDsl, locale?, theme? }',
        returns: '100% offline self-contained text/html with Base64 inlined media',
      },
    },
    themes,
    blocks: [
      'hero (eyebrow, title, subtitle, meta, media, caption)',
      'chapter-break (number, title, subtitle)',
      'sticky-split (layout: media-left|media-right; separate steps with ===; fields: media, tag, title, caption, body lines)',
      'metric-strip (- value: ... | label: ... | delta: ...)',
      'compare-slider (before: url | label, after: url | label, caption, initial: 50)',
      'bento-showcase (caption, - media: url | title: ... | span: wide|normal | caption: ...)',
      'pull-quote (quote, author, role)',
      'spotlight (eyebrow, title, media, caption, - x: 25 | y: 35 | label: 01 | title: ... | body: ...)',
      'timeline (eyebrow, title; separate milestones with ===; fields: date, title, metric, media, body lines)',
      'switch-deck (eyebrow, title; separate tabs with ===; fields: label, title, metric, metricLabel, media, caption, body lines)',
      'prose (plain Markdown paragraphs with **bold**, `code`, links, and bullet lists)',
    ],
  };
}

function buildMarkdownGuide(spec: ReturnType<typeof buildAgentSpecObject>): string {
  const themeLines = spec.themes
    .map(
      (t) =>
        `- **\`${t.id}\`** (${t.name}, ${t.mode}): canvas \`${t.canvasHex}\`, surface \`${t.surfaceHex}\`, ink \`${t.inkHex}\`, accent \`${t.accentHex}\` — ${t.artDirection}`
    )
    .join('\n');

  return `# Byline Agent Authoring Specification

> **Give your work a stage, not a doc.**
> Base URL: \`${spec.baseUrl}\` · Auth: ${spec.authRequired ? '`Authorization: Bearer <BYLINE_AGENT_API_KEY>`' : 'Open on local studio'}

## Recommended Workflow (Local AI + Nano Banana 3 Image Generation)
${spec.recommendedWorkflow.join('\n')}

## 4 Curated Visual Themes & Image Art-Direction Palettes
${themeLines}

When generating custom images (e.g. with **Google Nano Banana 3** / \`gemini-nano-banana-3\`), match the exact theme background & accent hex values above, keep compositions minimal and magazine-grade, avoid embedded text clutter, and upload each generated file via \`POST ${spec.baseUrl}/api/agent/media\` (or MCP tool \`byline_upload_image\`) to obtain \`/api/media/media-*.webp\` URLs.

## 10 Interactive Blocks + Prose DSL Syntax
Always start full stories with YAML frontmatter:
\`\`\`markdown
---
title: Your Headline
subtitle: One sharp editorial standfirst
theme: editorial
author: Your Name
meta: 2026.12 · 4 MIN READ
coverImage: /api/media/media-xxx.webp
---
\`\`\`

Important rule: Inside \`:::sticky-split\`, \`:::timeline\`, and \`:::switch-deck\`, ALWAYS separate steps/items/tabs with \`===\` on its own line (NEVER \`---\`).

### Block Grammar Summary
${spec.blocks.map((b) => `- ${b}`).join('\n')}

### Concrete Multi-Block Example
\`\`\`markdown
:::hero
eyebrow: FEATURE STORY
title: Designing Calm Tools
subtitle: How restraint turned an internal utility into a daily ritual.
meta: 2026.12 · 3 MIN READ
media: /api/media/media-hero.webp
caption: Plate 01 — Studio overview
:::

:::metric-strip
- value: 62% | label: Week-2 Retention | delta: +28 pts
- value: 1,800 | label: Daily Active Makers | delta: Day 14
:::

:::timeline
eyebrow: BUILD LOG
title: Fourteen Days of Subtraction
===
date: DAY 01
title: Removed Nested Folders
metric: 1 unified stream
media: /api/media/media-step1.webp
Replaced deep directory trees with a single chronological pulse.
===
date: DAY 14
title: Keyboard-First Calm
metric: 62% retention
media: /api/media/media-step2.webp
Instant search made capture effortless without visual clutter.
:::

:::spotlight
eyebrow: ANATOMY
title: Three Details That Carry the Frame
media: /api/media/media-spotlight.webp
- x: 26 | y: 34 | label: 01 | title: Typographic Scale | body: Clear hierarchy without nested borders.
- x: 68 | y: 60 | label: 02 | title: Focused Margin | body: Generous whitespace keeps attention steady.
:::

:::switch-deck
eyebrow: PERSPECTIVES
title: Before and After Architecture
===
label: Design
title: Quiet Archival Surface
metric: -70%
metricLabel: Chrome removed
media: /api/media/media-design.webp
Every line serves reading order.
===
label: Engineering
title: 60fps Compositor Motion
metric: 16.6ms
metricLabel: Frame budget
media: /api/media/media-eng.webp
Zero layout thrashing on scroll.
:::
\`\`\`

## REST Endpoints
- \`POST ${spec.baseUrl}/api/agent/media\` — Upload binary image (\`multipart/form-data\` or \`{ dataBase64, mimeType }\`) or safe static \`{ svg }\` -> returns \`{ url: "/api/media/media-*.webp", absoluteUrl, width, height }\`.
- \`POST ${spec.baseUrl}/api/agent/validate\` — Dry-run validate \`{ contentDsl }\`.
- \`POST ${spec.baseUrl}/api/agent/drafts\` — Push \`{ contentDsl, locale?, theme? }\` and get clickable \`studioUrl\` (\`${spec.baseUrl}/editor?draft=...\`) for live Visual Beats editing.
- \`POST ${spec.baseUrl}/api/stories\` — Publish live to \`/s/[slug]\` + dynamic \`1200×630\` \`/api/og/[slug]\` PNG cover.
- \`POST ${spec.baseUrl}/api/export\` — Compile 100% air-gapped offline single-file \`.html\`.
`;
}

export async function GET(request: Request) {
  const baseUrl = getBylineBaseUrl(request.headers);
  const spec = buildAgentSpecObject(baseUrl);
  const url = new URL(request.url);
  const accept = request.headers.get('accept') ?? '';
  const wantMarkdown =
    url.searchParams.get('format') === 'md' ||
    url.searchParams.get('format') === 'markdown' ||
    accept.includes('text/markdown');

  if (wantMarkdown) {
    return new Response(buildMarkdownGuide(spec), {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  return NextResponse.json(spec, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
