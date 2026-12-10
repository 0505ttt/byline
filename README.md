# — Byline

**Give your work a stage, not a doc.**

An open-source interactive magazine & scrollytelling web story engine. Turn plain text and images into editorial-grade interactive web stories—with zero login wall, zero fragile external dependencies, 100% air-gapped single-file HTML export, and native local AI MCP support.

**Live Demo:** [https://byline.passmango.com/](https://byline.passmango.com/) · **License:** [MIT](./LICENSE)

---

## Why Byline

Static docs and wikis work well for internal notes, yet feel flat the moment you share a launch retrospective, portfolio study, or technical essay on a public timeline. Full visual site builders give you layout freedom, but carry steep setup overhead just to publish a single story.

Byline bridges that gap with a **narrative beat compiler**: write in structured visual cards or lightweight plain-text DSL, switch editorial themes instantaneously, publish a clean short link with an auto-rendered `1200×630` magazine cover, or export one self-contained `.html` file you own forever.

---

## Core Capabilities

- **4 Curated Magazine Themes** — Hand-tuned typography, spacing scales, and surface tokens without generic neon SaaS gradients:
  - `editorial` — Warm archival paper (`#FBF9F5`), deep ink (`#171614`), serif headlines, vermilion accent (`#B83A2D`).
  - `swiss` — Crisp white canvas (`#FFFFFF`), 1px explicit Swiss rules, monospace metadata, international orange accent (`#FF3B00`).
  - `keynote` — Deep obsidian stage (`#09090B`), tight-tracked display type, subtle warm amber highlight (`#E5A93C`).
  - `gallery` — Soft museum plaster (`#F4F4F2`), generous matting margins, understated exhibition captions.
- **10 Interactive Scrollytelling Blocks** — Pure GPU compositor animations (`transform`, `opacity`, `clip-path`), `prefers-reduced-motion` compliance, and responsive parity down to `375px` mobile viewports:
  - `Hero` · `StickySplit` · `MetricStrip` · `CompareSlider` · `BentoShowcase` · `PullQuote` · `ChapterBreak` · `AnnotatedSpotlight` · `InteractiveTimeline` · `EditorialSwitch`
- **Lossless Dual-Mode Studio (`Beats` ↔ `DSL`)** — Edit visually via minimal beat cards (inline inputs, drag/reorder, click-to-place spotlight pins, click-preview-to-focus sync) or switch seamlessly to plain-text narrative DSL with `/` slash commands.
- **4-Locale Typography (`zh` / `en` / `ja` / `ko`)** — Full UI & showcase localization, East Asian line-breaking rules (`word-break: keep-all` for Korean, `line-break: strict` for Chinese/Japanese), and bundled cross-platform fonts for dynamic `1200×630` Open Graph PNG cards (`/api/og/[slug]` & `/api/og/home`).
- **100% Offline Single-File `.html` Export** — Compiles any story into a standalone `.html` file with images inlined as Base64 data URIs and a tiny zero-dependency Vanilla JS runtime (reading progress, StickySplit, MetricStrip counters, CompareSlider drag/keyboard, Bento lightbox, Spotlight pins, Timeline, SwitchDeck, and offline Auto-Glide).
- **Auto-Glide Cinema Mode** — Distraction-free `requestAnimationFrame` cruise mode (`0.75x / 1x / 1.5x`, Space to pause, instant yield on manual scroll) for recording clean product demos.
- **Local AI MCP Server & HTTP OpenAPI** — Connect your local AI agents (Claude Code, Cursor, Codex, Antigravity, or custom scripts) via the bundled zero-dependency stdio bridge [`mcp/byline-mcp-server.mjs`](./mcp/byline-mcp-server.mjs) or `/api/agent/*` endpoints to read the 10-block spec, upload bespoke local images, validate DSL, and push live drafts straight into `/editor?draft=...`.
- **Optional Streaming Editorial AI (`⌘K` & Per-Block Actions)** — Supports BYOK (Bring Your Own Key) or optional server-side key for real-time SSE streaming with a non-destructive Review Dock and strict anti-SSRF provider allowlist. Core creation, publishing, OG cards, and offline export work 100% without any AI key.

---

## Quick Start

Requires **Node.js >= 20.9** (tested on Node 22 LTS).

```bash
npm install
npm run dev
# Open http://127.0.0.1:3000
```

All core features—visual Beats editing, local WebP image upload, SQLite persistence (`data/byline.db`), dynamic `1200×630` Open Graph covers, and offline single-file HTML export—work out of the box with zero external services or API keys.

---

## Connect Your Local AI via MCP

Byline ships a zero-dependency Node.js stdio MCP server (`mcp/byline-mcp-server.mjs`) exposing 6 tools (`byline_get_guide`, `byline_upload_image`, `byline_validate_dsl`, `byline_create_studio_draft`, `byline_publish_story`, `byline_export_html`). You can also download a pre-configured copy directly from any running Byline instance at `GET /api/agent/mcp-script` (or via the **MCP / API** button in the Studio header).

### Claude Code

```bash
claude mcp add byline \
  -e BYLINE_URL=http://127.0.0.1:3000 \
  -- node /path/to/byline-mcp-server.mjs
```

### Claude Desktop / Cursor / MCP Clients

```json
{
  "mcpServers": {
    "byline": {
      "command": "node",
      "args": ["/path/to/byline-mcp-server.mjs"],
      "env": {
        "BYLINE_URL": "http://127.0.0.1:3000"
      }
    }
  }
}
```

> When targeting a public self-hosted instance protected by `BYLINE_AGENT_API_KEY`, pass the same value in `env.BYLINE_AGENT_API_KEY`. Local file paths are read exclusively on the client machine and uploaded over standard HTTP to `/api/agent/media`.

---

## Architecture

```text
src/
├── core/
│   ├── dsl/         # Bidirectional Narrative DSL <-> StoryDocument AST parser & serializer
│   ├── themes/      # 4 curated theme Design Token packs (editorial / swiss / keynote / gallery)
│   ├── i18n/        # Strongly typed 4-locale (zh / en / ja / ko) dictionaries & SSR locale resolver
│   ├── templates/   # Localized built-in interactive showcase blueprints
│   └── exporter/    # Self-contained offline single-file HTML compiler + asset inliner
├── components/
│   ├── blocks/      # 10 interactive scrollytelling block components
│   ├── editor/      # Beats visual studio, DSL editor, slash gallery, AI palette, MCP modal
│   └── chrome/      # FloatingDock, AutoGlideBar, BrandWordmark, StoryColophon
├── lib/
│   ├── db/          # Drizzle ORM + libSQL SQLite repositories (stories & TTL agent_drafts)
│   ├── og/          # Cross-platform bundled font loader for 1200x630 ImageResponse PNGs
│   ├── storage/     # sharp WebP processor with disk quota circuit breaker (HTTP 507)
│   ├── security/    # Constant-time SHA-256 token & agent auth + per-IP sliding-window rate limits
│   └── ai/          # Anti-SSRF SSE Editorial AI stream engine
└── app/             # Next.js App Router pages (/, /editor, /s/[slug]) & REST API routes
mcp/
└── byline-mcp-server.mjs   # Zero-dependency stdio MCP bridge (NDJSON & Content-Length framing)
deploy/                     # Isolated Ubuntu systemd + Caddy production templates
```

---

## Verification & Self-Hosting

```bash
npm run typecheck          # TypeScript strict check
npm run test:unit          # Vitest unit tests (DSL, exporter, i18n, security)
npm run build:standalone   # Production standalone bundle + static/font/mcp sync
npm run test:e2e           # Playwright end-to-end suite
```

For production Linux deployments (Ubuntu + systemd + Caddy + SQLite isolation with `MemoryMax` limits and `BYLINE_MAX_UPLOADS_MB` disk quota protection), see [`deploy/README.md`](./deploy/README.md) and [`.env.example`](./.env.example).

---

## 中文简介

**Byline**（*Give your work a stage, not a doc.*）是一款开源的互动杂志级网页故事与展示页引擎，线上体验：[https://byline.passmango.com/](https://byline.passmango.com/)。

- **四套克制视觉母版**：社论纸感（`editorial`）、瑞士网格（`swiss`）、暗场发布会（`keynote`）、画廊策展（`gallery`），拒绝廉价霓虹渐变与仪表盘堆砌。
- **十大互动叙事积木**：`Hero`、`StickySplit`、`MetricStrip`、`CompareSlider`、`BentoShowcase`、`PullQuote`、`ChapterBreak`、`AnnotatedSpotlight`、`InteractiveTimeline`、`EditorialSwitch`，全合成层 60fps 动效并完整适配 `375px` 移动端。
- **零语法门槛双模编辑**：默认可视化 `Beats` 卡片工作室，与纯文本叙事 `DSL` 双向无损同步；免登录即可开写并一键发布短链 `/s/[slug]` 及 `1200×630` 动态杂志封面图。
- **100% 离线单文件导出**：内置图片自动 Base64 内联，导出的 `.html` 脱离后端双击即可离线交互与巡航演示（Auto-Glide）。
- **原生接入本机 AI（MCP + OpenAPI）**：内置零依赖 stdio MCP Server（`mcp/byline-mcp-server.mjs`），可让本机 AI 直接读取积木规范、上传本地定制配图并一键推入编辑器。

## License

Released under the [MIT License](./LICENSE).
