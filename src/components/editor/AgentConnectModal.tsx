'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Terminal, X } from 'lucide-react';
import type { ThemeId } from '@/core/dsl';
import { useLocale } from '@/core/i18n';
import { getThemeInlineStyle } from '@/core/themes';

interface AgentConnectModalProps {
  theme: ThemeId;
  configuredBaseUrl?: string;
  agentAuthRequired?: boolean;
  onClose: () => void;
}

type ConnectTab = 'mcp' | 'api' | 'prompt';

const MCP_TOOLS_SUMMARY = [
  {
    name: 'byline_get_guide',
    desc: '10-block DSL grammar, 4 theme hex palettes & Nano Banana 3 direction',
  },
  {
    name: 'byline_upload_image',
    desc: 'Upload local filePath, base64, or static SVG -> /api/media/*.webp',
  },
  {
    name: 'byline_validate_dsl',
    desc: 'Parse AST, verify all image references & return outline',
  },
  {
    name: 'byline_create_studio_draft',
    desc: 'Stage draft in SQLite and return clickable /editor?draft=... URL',
  },
  {
    name: 'byline_publish_story',
    desc: 'Publish permanent /s/[slug] + 1200x630 /api/og/[slug] card',
  },
  {
    name: 'byline_export_html',
    desc: 'Compile 100% offline single-file .html with inlined base64 assets',
  },
];

export function AgentConnectModal({
  theme,
  configuredBaseUrl,
  agentAuthRequired = false,
  onClose,
}: AgentConnectModalProps) {
  const { locale, t } = useLocale();
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<ConnectTab>('mcp');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string>(() => {
    if (configuredBaseUrl) return configuredBaseUrl;
    if (typeof window !== 'undefined' && window.location.origin) {
      return window.location.origin;
    }
    return '';
  });

  useEffect(() => {
    setMounted(true);
    if (configuredBaseUrl) {
      setOrigin(configuredBaseUrl);
    } else if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, [configuredBaseUrl]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const resolvedOrigin = origin || '<YOUR_BYLINE_URL>';
  const mcpEnv: Record<string, string> = {
    BYLINE_URL: resolvedOrigin,
    ...(agentAuthRequired
      ? { BYLINE_AGENT_API_KEY: '<YOUR_AGENT_API_KEY>' }
      : {}),
  };

  const mcpJsonSnippet = JSON.stringify(
    {
      mcpServers: {
        byline: {
          command: 'node',
          args: ['/path/to/byline-mcp-server.mjs'],
          env: mcpEnv,
        },
      },
    },
    null,
    2
  );

  const claudeCliSnippet = agentAuthRequired
    ? `claude mcp add byline -e BYLINE_URL=${resolvedOrigin} -e BYLINE_AGENT_API_KEY=<YOUR_AGENT_API_KEY> -- node /path/to/byline-mcp-server.mjs`
    : `claude mcp add byline -e BYLINE_URL=${resolvedOrigin} -- node /path/to/byline-mcp-server.mjs`;

  const curlSnippet = `# 1. Read 10-block DSL & theme palette spec
curl -s "${resolvedOrigin}/api/agent/spec?format=md"

# 2. Upload a bespoke image (or static SVG)
curl -s -X POST "${resolvedOrigin}/api/agent/media" \\${
    agentAuthRequired
      ? '\n  -H "Authorization: Bearer <YOUR_AGENT_API_KEY>" \\'
      : ''
  }
  -F "file=@./cover.png"

# 3. Stage a live Studio draft & open studioUrl
curl -s -X POST "${resolvedOrigin}/api/agent/drafts" \\${
    agentAuthRequired
      ? '\n  -H "Authorization: Bearer <YOUR_AGENT_API_KEY>" \\'
      : ''
  }
  -H "Content-Type: application/json" \\
  -d '{"theme":"${theme}","locale":"${locale}","contentDsl":"---\\ntitle: Field Notes\\ntheme: ${theme}\\n---\\n\\n:::hero\\nTitle\\n:::"}'`;

  const promptSnippet =
    locale === 'zh'
      ? `请使用已接入的 Byline MCP，将以下主题创作成一篇带定制配图的互动杂志故事：
1. 先调用 byline_get_guide 读取 10 大积木语法与 ${theme} 母版精确色值。
2. 调用你本机的生图能力（优先使用 Google Nano Banana 3 / gemini-nano-banana-3，图片内不嵌入文字），按 ${theme} 色板生成 1–3 张专属社论主图/分镜图。
3. 用 byline_upload_image({ filePath }) 逐张上传获取 /api/media/... 永久地址。
4. 编排包含 hero、metric-strip、sticky-split / spotlight / timeline / switch-deck、pull-quote 等节拍的完整 DSL，并用 byline_validate_dsl 校验零告警。
5. 调用 byline_create_studio_draft 推送进编辑器，把可点击的 studioUrl 发给我验收。

主题与原始素材：
（在此粘贴你的笔记、产品复盘或想法）`
      : `Use the connected Byline MCP to author an illustrated interactive magazine story:
1. Call byline_get_guide to load the 10-block DSL grammar and exact "${theme}" theme hex palette.
2. Generate 1–3 bespoke editorial illustrations matching the "${theme}" palette using your local image generator (prefer Google Nano Banana 3 / gemini-nano-banana-3, with zero embedded text in images).
3. Upload each local image with byline_upload_image({ filePath }) to receive permanent /api/media/... URLs.
4. Compose a rich Byline DSL using hero, metric-strip, sticky-split / spotlight / timeline / switch-deck, and pull-quote blocks, then run byline_validate_dsl to confirm zero warnings.
5. Call byline_create_studio_draft and share the clickable studioUrl with me.

Topic & raw notes:
(Paste your notes or product story here)`;

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  if (!mounted) return null;

  const themeStyle = getThemeInlineStyle(theme, locale);
  const ac = t.agentConnect;

  return createPortal(
    <div
      data-testid="agent-connect-modal"
      style={themeStyle}
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 bg-black/45 backdrop-blur-xs overflow-y-auto"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ac.title}
        className="w-full max-w-[680px] border shadow-2xl overflow-hidden my-auto"
        style={{
          backgroundColor: 'var(--byline-bg-surface)',
          color: 'var(--byline-fg-primary)',
          borderColor: 'var(--byline-border-strong)',
          borderRadius: 'var(--byline-radius-card)',
        }}
      >
        {/* Top Masthead */}
        <div
          className="px-4 sm:px-6 pt-4 pb-3.5 border-b flex items-start justify-between gap-3"
          style={{ borderColor: 'var(--byline-border)' }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                aria-hidden="true"
                className="inline-block w-3 h-px shrink-0"
                style={{ backgroundColor: 'var(--byline-accent)' }}
              />
              <span
                className="byline-mono text-[10px] tracking-[0.14em] uppercase truncate"
                style={{ color: 'var(--byline-fg-muted)' }}
              >
                {ac.kicker}
              </span>
            </div>
            <h2 className="byline-heading text-lg sm:text-xl font-semibold tracking-tight">
              {ac.title}
            </h2>
            <p
              className="mt-1 text-xs sm:text-[13px] leading-relaxed"
              style={{ color: 'var(--byline-fg-secondary)' }}
            >
              {ac.subtitle}
            </p>
          </div>
          <button
            type="button"
            data-testid="agent-connect-close"
            onClick={onClose}
            aria-label={ac.closeBtn}
            className="p-1.5 border cursor-pointer shrink-0 transition-opacity hover:opacity-75"
            style={{
              borderColor: 'var(--byline-border)',
              color: 'var(--byline-fg-secondary)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div
          className="px-4 sm:px-6 py-2.5 border-b flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
          }}
        >
          {(
            [
              { id: 'mcp', label: ac.tabMcp },
              { id: 'api', label: ac.tabApi },
              { id: 'prompt', label: ac.tabPrompt },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`agent-connect-tab-${item.id}`}
                aria-pressed={active}
                onClick={() => setTab(item.id)}
                className="px-3 py-1.5 text-xs font-medium border cursor-pointer transition-colors whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: active
                    ? 'var(--byline-fg-primary)'
                    : 'var(--byline-bg-surface)',
                  color: active
                    ? 'var(--byline-bg-canvas)'
                    : 'var(--byline-fg-secondary)',
                  borderColor: active
                    ? 'var(--byline-fg-primary)'
                    : 'var(--byline-border)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="px-4 sm:px-6 py-4 space-y-4 max-h-[68vh] overflow-y-auto">
          {tab === 'mcp' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--byline-fg-secondary)' }}
                >
                  {ac.mcpIntro}
                </p>
                <a
                  href="/api/agent/mcp-script"
                  download="byline-mcp-server.mjs"
                  data-testid="download-mcp-script"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] byline-mono font-medium border shrink-0 transition-opacity hover:opacity-85 whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--byline-fg-primary)',
                    color: 'var(--byline-bg-canvas)',
                    borderColor: 'var(--byline-fg-primary)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{ac.downloadMcpBtn}</span>
                </a>
              </div>

              {/* MCP JSON Config */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="byline-mono text-[10.5px] uppercase tracking-[0.08em]"
                    style={{ color: 'var(--byline-fg-muted)' }}
                  >
                    {ac.mcpConfigLabel}
                  </span>
                  <button
                    type="button"
                    data-testid="copy-mcp-json"
                    onClick={() => handleCopy('mcp-json', mcpJsonSnippet)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] byline-mono border cursor-pointer shrink-0"
                    style={{
                      borderColor: 'var(--byline-border-strong)',
                      backgroundColor: 'var(--byline-bg-canvas)',
                      color: 'var(--byline-fg-primary)',
                      borderRadius: 'var(--byline-radius-card)',
                    }}
                  >
                    {copiedId === 'mcp-json' ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === 'mcp-json' ? ac.copiedBtn : ac.copyBtn}</span>
                  </button>
                </div>
                <pre
                  className="p-3 border text-[11.5px] leading-relaxed byline-mono overflow-x-auto"
                  style={{
                    backgroundColor: 'var(--byline-bg-canvas)',
                    borderColor: 'var(--byline-border)',
                    color: 'var(--byline-fg-primary)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  <code>{mcpJsonSnippet}</code>
                </pre>
              </div>

              {/* Claude Code One-liner */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="byline-mono text-[10.5px] uppercase tracking-[0.08em]"
                    style={{ color: 'var(--byline-fg-muted)' }}
                  >
                    {ac.mcpCliLabel}
                  </span>
                  <button
                    type="button"
                    data-testid="copy-mcp-cli"
                    onClick={() => handleCopy('mcp-cli', claudeCliSnippet)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] byline-mono border cursor-pointer shrink-0"
                    style={{
                      borderColor: 'var(--byline-border-strong)',
                      backgroundColor: 'var(--byline-bg-canvas)',
                      color: 'var(--byline-fg-primary)',
                      borderRadius: 'var(--byline-radius-card)',
                    }}
                  >
                    {copiedId === 'mcp-cli' ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === 'mcp-cli' ? ac.copiedBtn : ac.copyBtn}</span>
                  </button>
                </div>
                <pre
                  className="p-3 border text-[11.5px] leading-relaxed byline-mono overflow-x-auto"
                  style={{
                    backgroundColor: 'var(--byline-bg-canvas)',
                    borderColor: 'var(--byline-border)',
                    color: 'var(--byline-fg-primary)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  <code>{claudeCliSnippet}</code>
                </pre>
              </div>

              {/* Tool Matrix */}
              <div className="space-y-2">
                <div
                  className="byline-mono text-[10.5px] uppercase tracking-[0.08em]"
                  style={{ color: 'var(--byline-fg-muted)' }}
                >
                  {ac.mcpToolsTitle}
                </div>
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-1.5"
                  data-testid="mcp-tools-list"
                >
                  {MCP_TOOLS_SUMMARY.map((tool) => (
                    <div
                      key={tool.name}
                      className="px-2.5 py-2 border"
                      style={{
                        backgroundColor: 'var(--byline-bg-canvas)',
                        borderColor: 'var(--byline-border)',
                        borderRadius: 'var(--byline-radius-card)',
                      }}
                    >
                      <div className="byline-mono text-[11px] font-medium truncate">
                        {tool.name}
                      </div>
                      <div
                        className="mt-0.5 text-[11px] leading-snug"
                        style={{ color: 'var(--byline-fg-muted)' }}
                      >
                        {tool.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'api' && (
            <>
              <p
                className="text-xs leading-relaxed"
                style={{ color: 'var(--byline-fg-secondary)' }}
              >
                {ac.apiIntro}
              </p>

              <div className="space-y-1.5">
                <div
                  className="byline-mono text-[10.5px] uppercase tracking-[0.08em]"
                  style={{ color: 'var(--byline-fg-muted)' }}
                >
                  {ac.apiEndpointsLabel}
                </div>
                <div
                  className="border divide-y text-[11.5px] byline-mono"
                  style={{
                    backgroundColor: 'var(--byline-bg-canvas)',
                    borderColor: 'var(--byline-border)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  {[
                    ['GET', '/api/agent/spec?format=md', 'DSL & palette guide'],
                    ['POST', '/api/agent/media', 'Multipart / base64 / static SVG'],
                    ['POST', '/api/agent/validate', 'AST & asset check'],
                    ['POST', '/api/agent/drafts', 'Stage /editor?draft=...'],
                    ['POST', '/api/stories', 'Publish /s/[slug] + OG'],
                    ['POST', '/api/export', 'Offline single-file .html'],
                  ].map(([method, endpoint, note]) => (
                    <div
                      key={endpoint}
                      className="px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                      style={{ borderColor: 'var(--byline-border)' }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="text-[10px] px-1.5 py-0.5 border shrink-0"
                          style={{
                            borderColor: 'var(--byline-accent)',
                            color: 'var(--byline-accent)',
                            borderRadius: 'var(--byline-radius-card)',
                          }}
                        >
                          {method}
                        </span>
                        <span className="truncate">{endpoint}</span>
                      </div>
                      <span
                        className="text-[10.5px] font-sans"
                        style={{ color: 'var(--byline-fg-muted)' }}
                      >
                        {note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="byline-mono text-[10.5px] uppercase tracking-[0.08em]"
                    style={{ color: 'var(--byline-fg-muted)' }}
                  >
                    {ac.apiCurlLabel}
                  </span>
                  <button
                    type="button"
                    data-testid="copy-api-curl"
                    onClick={() => handleCopy('api-curl', curlSnippet)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] byline-mono border cursor-pointer shrink-0"
                    style={{
                      borderColor: 'var(--byline-border-strong)',
                      backgroundColor: 'var(--byline-bg-canvas)',
                      color: 'var(--byline-fg-primary)',
                      borderRadius: 'var(--byline-radius-card)',
                    }}
                  >
                    {copiedId === 'api-curl' ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === 'api-curl' ? ac.copiedBtn : ac.copyBtn}</span>
                  </button>
                </div>
                <pre
                  className="p-3 border text-[11.5px] leading-relaxed byline-mono overflow-x-auto"
                  style={{
                    backgroundColor: 'var(--byline-bg-canvas)',
                    borderColor: 'var(--byline-border)',
                    color: 'var(--byline-fg-primary)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  <code>{curlSnippet}</code>
                </pre>
              </div>
            </>
          )}

          {tab === 'prompt' && (
            <>
              <p
                className="text-xs leading-relaxed"
                style={{ color: 'var(--byline-fg-secondary)' }}
              >
                {ac.promptIntro}
              </p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="byline-mono text-[10.5px] uppercase tracking-[0.08em]"
                    style={{ color: 'var(--byline-fg-muted)' }}
                  >
                    {ac.promptLabel}
                  </span>
                  <button
                    type="button"
                    data-testid="copy-agent-prompt"
                    onClick={() => handleCopy('agent-prompt', promptSnippet)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] byline-mono border cursor-pointer shrink-0"
                    style={{
                      borderColor: 'var(--byline-border-strong)',
                      backgroundColor: 'var(--byline-bg-canvas)',
                      color: 'var(--byline-fg-primary)',
                      borderRadius: 'var(--byline-radius-card)',
                    }}
                  >
                    {copiedId === 'agent-prompt' ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>
                      {copiedId === 'agent-prompt' ? ac.copiedBtn : ac.copyBtn}
                    </span>
                  </button>
                </div>
                <pre
                  className="p-3.5 border text-xs leading-relaxed whitespace-pre-wrap font-sans"
                  style={{
                    backgroundColor: 'var(--byline-bg-canvas)',
                    borderColor: 'var(--byline-border)',
                    color: 'var(--byline-fg-primary)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  {promptSnippet}
                </pre>
              </div>
            </>
          )}
        </div>

        {/* Footer Security Note */}
        <div
          className="px-4 sm:px-6 py-3 border-t flex items-start gap-2 text-[11px] leading-relaxed"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-muted)',
          }}
        >
          <Terminal className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <span>{ac.securityNote}</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
