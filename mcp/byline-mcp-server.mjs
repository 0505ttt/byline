#!/usr/bin/env node
/**
 * Byline MCP Server (Zero-Dependency Node.js Stdio Bridge)
 *
 * Connects local AI agents (Antigravity, Claude Code, Codex, Cursor, Windsurf, etc.)
 * to a local or remote Byline instance over HTTP.
 *
 * Works with both NDJSON (`{...}\n`) and LSP-style `Content-Length:` stdio framing.
 * Never writes non-protocol logs to stdout (diagnostics go to stderr only).
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const SERVER_NAME = 'byline';
const SERVER_VERSION = '0.1.0';
const SUPPORTED_PROTOCOL_VERSIONS = ['2025-03-26', '2024-11-05'];

function parseCliUrl(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--url' && argv[i + 1]) {
      return argv[i + 1];
    }
    if (argv[i].startsWith('--url=')) {
      return argv[i].slice('--url='.length);
    }
  }
  return '';
}

const BYLINE_URL = (
  parseCliUrl(process.argv.slice(2)) ||
  process.env.BYLINE_URL ||
  'http://127.0.0.1:3100'
).replace(/\/+$/, '');

const BYLINE_AGENT_API_KEY = (process.env.BYLINE_AGENT_API_KEY || '').trim();

const EXT_TO_MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
};

function agentHeaders(extra = {}) {
  const headers = { 'X-Byline-Client': 'byline-mcp', ...extra };
  if (BYLINE_AGENT_API_KEY) {
    headers['X-Byline-Agent-Key'] = BYLINE_AGENT_API_KEY;
    headers['Authorization'] = `Bearer ${BYLINE_AGENT_API_KEY}`;
  }
  return headers;
}

async function fetchJson(pathname, init = {}, includeAgentAuth = true) {
  const url = `${BYLINE_URL}${pathname}`;
  const baseHeaders = includeAgentAuth ? agentHeaders() : {};
  let res;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        ...baseHeaders,
        ...(init.headers || {}),
      },
    });
  } catch (err) {
    throw new Error(
      `Cannot reach Byline at ${BYLINE_URL} (${err instanceof Error ? err.message : String(err)}). Ensure Byline is running.`
    );
  }

  const text = await res.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }

  if (!res.ok) {
    const detail =
      parsed && typeof parsed === 'object'
        ? parsed.error || parsed.message || JSON.stringify(parsed)
        : text.slice(0, 400);
    throw new Error(`HTTP ${res.status} from ${pathname}: ${detail}`);
  }

  return parsed;
}

async function fetchText(pathname, init = {}, includeAgentAuth = true) {
  const url = `${BYLINE_URL}${pathname}`;
  const baseHeaders = includeAgentAuth ? agentHeaders() : {};
  let res;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        ...baseHeaders,
        ...(init.headers || {}),
      },
    });
  } catch (err) {
    throw new Error(
      `Cannot reach Byline at ${BYLINE_URL} (${err instanceof Error ? err.message : String(err)}). Ensure Byline is running.`
    );
  }

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${pathname}: ${text.slice(0, 400)}`);
  }
  return text;
}

const TOOLS = [
  {
    name: 'byline_get_guide',
    description:
      'Fetch the complete Byline 10-block narrative DSL grammar, 4 theme hex palettes (editorial, keynote, swiss, gallery), Nano Banana 3 art direction guidelines, and HTTP API contract.',
    inputSchema: {
      type: 'object',
      properties: {
        format: {
          type: 'string',
          enum: ['md', 'json'],
          description: 'Return Markdown guide ("md", default) or structured JSON ("json").',
        },
      },
    },
  },
  {
    name: 'byline_upload_image',
    description:
      'Upload a local image file (PNG/JPG/WebP/GIF/AVIF/SVG), base64 payload, or self-contained static SVG to Byline. Returns a permanent /api/media/... URL usable in any Byline DSL block (Hero, StickySplit, CompareSlider, BentoShowcase, AnnotatedSpotlight, InteractiveTimeline, EditorialSwitch). Works for both local and remote Byline instances because local files are read on the client machine.',
    inputSchema: {
      type: 'object',
      properties: {
        filePath: {
          type: 'string',
          description:
            'Absolute or relative local file path to an image generated or stored on your computer (e.g. a Nano Banana 3 PNG/WebP or diagram).',
        },
        dataBase64: {
          type: 'string',
          description: 'Optional raw base64 or data:image/... URI when not uploading from disk.',
        },
        mimeType: {
          type: 'string',
          description: 'Optional MIME type (e.g. image/png, image/webp) when using dataBase64.',
        },
        svg: {
          type: 'string',
          description:
            'Optional self-contained static SVG markup (no scripts or external URLs) to rasterize into an optimized WebP asset.',
        },
      },
    },
  },
  {
    name: 'byline_validate_dsl',
    description:
      'Parse and validate a Byline narrative DSL document before staging or publishing. Checks block count, frontmatter, outline, and whether all referenced /api/media/* and /demo/* images exist.',
    inputSchema: {
      type: 'object',
      required: ['contentDsl'],
      properties: {
        contentDsl: {
          type: 'string',
          description: 'Full Byline story DSL starting with YAML frontmatter (--- ... ---).',
        },
      },
    },
  },
  {
    name: 'byline_create_studio_draft',
    description:
      'Stage a Byline DSL story as a live Studio draft and return a clickable studioUrl (/editor?draft=...) so the user can open, inspect, tweak in Beats Studio, or publish it in their browser.',
    inputSchema: {
      type: 'object',
      required: ['contentDsl'],
      properties: {
        contentDsl: {
          type: 'string',
          description: 'Full Byline narrative DSL document.',
        },
        theme: {
          type: 'string',
          enum: ['editorial', 'keynote', 'swiss', 'gallery'],
          description: 'Optional theme override.',
        },
        locale: {
          type: 'string',
          enum: ['zh', 'en', 'ja', 'ko'],
          description: 'Story locale (default "zh").',
        },
      },
    },
  },
  {
    name: 'byline_publish_story',
    description:
      'Publish a new Byline story to a permanent short link /s/[slug] with dynamic 1200x630 Open Graph card (/api/og/[slug]), or update an existing story when both slug and editToken are provided.',
    inputSchema: {
      type: 'object',
      required: ['contentDsl'],
      properties: {
        contentDsl: {
          type: 'string',
          description: 'Full Byline narrative DSL document.',
        },
        locale: {
          type: 'string',
          enum: ['zh', 'en', 'ja', 'ko'],
          description: 'Story locale (default "zh").',
        },
        slug: {
          type: 'string',
          description: 'Existing story slug (only when updating a published story).',
        },
        editToken: {
          type: 'string',
          description: 'Edit token returned from original publish (required when updating slug).',
        },
        remixedFromSlug: {
          type: 'string',
          description: 'Optional source slug if remixing an existing story.',
        },
      },
    },
  },
  {
    name: 'byline_export_html',
    description:
      'Compile a Byline story (by contentDsl or published slug) into a 100% offline, self-contained single-file .html with all local images inlined as base64 data URIs. Optionally write directly to outputPath.',
    inputSchema: {
      type: 'object',
      properties: {
        contentDsl: {
          type: 'string',
          description: 'Full Byline narrative DSL document (provide either contentDsl or slug).',
        },
        slug: {
          type: 'string',
          description: 'Published story slug (alternative to contentDsl).',
        },
        locale: {
          type: 'string',
          enum: ['zh', 'en', 'ja', 'ko'],
        },
        theme: {
          type: 'string',
          enum: ['editorial', 'keynote', 'swiss', 'gallery'],
        },
        outputPath: {
          type: 'string',
          description: 'Optional local file path to save the compiled standalone .html file.',
        },
        includeHtml: {
          type: 'boolean',
          description: 'If true and outputPath is omitted, include full HTML text in tool output.',
        },
      },
    },
  },
];

const RESOURCES = [
  {
    uri: 'byline://spec/dsl-and-themes',
    name: 'Byline 10-Block DSL & Theme Palette Guide',
    description:
      'Complete syntax reference for all 10 interactive Byline blocks, 4 magazine themes, and Nano Banana 3 visual direction.',
    mimeType: 'text/markdown',
  },
];

const PROMPTS = [
  {
    name: 'compose-illustrated-story',
    description:
      'Author an illustrated Byline magazine story using local AI image generation (preferring Google Nano Banana 3 / gemini-nano-banana-3) + Byline MCP tools.',
    arguments: [
      {
        name: 'topic',
        description: 'Topic, raw notes, or product story to turn into a Byline story.',
        required: true,
      },
      {
        name: 'theme',
        description: 'Visual theme: editorial | keynote | swiss | gallery (default: editorial).',
        required: false,
      },
      {
        name: 'locale',
        description: 'Output language: zh | en | ja | ko (default: zh).',
        required: false,
      },
    ],
  },
];

function toolResult(text, isError = false) {
  return {
    content: [{ type: 'text', text }],
    ...(isError ? { isError: true } : {}),
  };
}

async function handleToolCall(name, args = {}) {
  switch (name) {
    case 'byline_get_guide': {
      const format = args.format === 'json' ? 'json' : 'md';
      if (format === 'json') {
        const data = await fetchJson('/api/agent/spec');
        return toolResult(JSON.stringify(data, null, 2));
      }
      const md = await fetchText('/api/agent/spec?format=md');
      return toolResult(md);
    }

    case 'byline_upload_image': {
      let payload;
      if (typeof args.filePath === 'string' && args.filePath.trim()) {
        const resolved = path.resolve(args.filePath.trim());
        const ext = path.extname(resolved).toLowerCase();
        const fileBuf = await fs.readFile(resolved);
        if (ext === '.svg') {
          payload = { svg: fileBuf.toString('utf8') };
        } else {
          const inferredMime = EXT_TO_MIME[ext] || '';
          payload = {
            dataBase64: fileBuf.toString('base64'),
            mimeType:
              typeof args.mimeType === 'string' && args.mimeType.trim()
                ? args.mimeType.trim()
                : inferredMime,
          };
        }
      } else if (typeof args.svg === 'string' && args.svg.trim()) {
        payload = { svg: args.svg.trim() };
      } else if (typeof args.dataBase64 === 'string' && args.dataBase64.trim()) {
        payload = {
          dataBase64: args.dataBase64.trim(),
          ...(typeof args.mimeType === 'string' && args.mimeType.trim()
            ? { mimeType: args.mimeType.trim() }
            : {}),
        };
      } else {
        throw new Error(
          'Provide one of: filePath (local image file), dataBase64, or svg.'
        );
      }

      const uploaded = await fetchJson('/api/agent/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return toolResult(JSON.stringify(uploaded, null, 2));
    }

    case 'byline_validate_dsl': {
      if (typeof args.contentDsl !== 'string' || !args.contentDsl.trim()) {
        throw new Error('contentDsl is required.');
      }
      const result = await fetchJson('/api/agent/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentDsl: args.contentDsl }),
      });
      return toolResult(JSON.stringify(result, null, 2));
    }

    case 'byline_create_studio_draft': {
      if (typeof args.contentDsl !== 'string' || !args.contentDsl.trim()) {
        throw new Error('contentDsl is required.');
      }
      const created = await fetchJson('/api/agent/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentDsl: args.contentDsl,
          ...(args.theme ? { theme: args.theme } : {}),
          ...(args.locale ? { locale: args.locale } : {}),
        }),
      });
      return toolResult(JSON.stringify(created, null, 2));
    }

    case 'byline_publish_story': {
      if (typeof args.contentDsl !== 'string' || !args.contentDsl.trim()) {
        throw new Error('contentDsl is required.');
      }
      if (typeof args.slug === 'string' && args.slug.trim()) {
        if (typeof args.editToken !== 'string' || !args.editToken.trim()) {
          throw new Error('editToken is required when updating an existing slug.');
        }
        const updated = await fetchJson(
          `/api/stories/${encodeURIComponent(args.slug.trim())}`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contentDsl: args.contentDsl,
              editToken: args.editToken.trim(),
              ...(args.locale ? { locale: args.locale } : {}),
            }),
          },
          false
        );
        return toolResult(JSON.stringify(updated, null, 2));
      }

      const published = await fetchJson(
        '/api/stories',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contentDsl: args.contentDsl,
            ...(args.locale ? { locale: args.locale } : {}),
            ...(args.remixedFromSlug
              ? { remixedFromSlug: args.remixedFromSlug }
              : {}),
          }),
        },
        true
      );
      return toolResult(JSON.stringify(published, null, 2));
    }

    case 'byline_export_html': {
      if (
        (typeof args.contentDsl !== 'string' || !args.contentDsl.trim()) &&
        (typeof args.slug !== 'string' || !args.slug.trim())
      ) {
        throw new Error('Provide either contentDsl or slug.');
      }

      const html = await fetchText(
        '/api/export',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...(args.contentDsl ? { contentDsl: args.contentDsl } : {}),
            ...(args.slug ? { slug: args.slug } : {}),
            ...(args.locale ? { locale: args.locale } : {}),
            ...(args.theme ? { theme: args.theme } : {}),
          }),
        },
        false
      );

      const bytes = Buffer.byteLength(html, 'utf8');

      if (typeof args.outputPath === 'string' && args.outputPath.trim()) {
        const resolvedOut = path.resolve(args.outputPath.trim());
        await fs.mkdir(path.dirname(resolvedOut), { recursive: true });
        await fs.writeFile(resolvedOut, html, 'utf8');
        return toolResult(
          JSON.stringify(
            {
              savedPath: resolvedOut,
              bytes,
              offlineReady: true,
            },
            null,
            2
          )
        );
      }

      if (args.includeHtml) {
        return toolResult(html);
      }

      return toolResult(
        JSON.stringify(
          {
            bytes,
            offlineReady: true,
            preview: html.slice(0, 600),
            hint: 'Pass outputPath to write the standalone .html file to disk, or includeHtml: true to return full HTML.',
          },
          null,
          2
        )
      );
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

async function handleRequest(msg) {
  const { id, method, params = {} } = msg;

  // Notifications have no id and expect no reply
  if (id === undefined || id === null) {
    return null;
  }

  try {
    switch (method) {
      case 'initialize': {
        const requested =
          typeof params.protocolVersion === 'string'
            ? params.protocolVersion
            : SUPPORTED_PROTOCOL_VERSIONS[0];
        const protocolVersion =
          requested.startsWith('2024-') || requested.startsWith('2025-')
            ? requested
            : SUPPORTED_PROTOCOL_VERSIONS[0];
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: {
              name: SERVER_NAME,
              version: SERVER_VERSION,
            },
          },
        };
      }

      case 'ping':
        return { jsonrpc: '2.0', id, result: {} };

      case 'tools/list':
        return { jsonrpc: '2.0', id, result: { tools: TOOLS } };

      case 'tools/call': {
        const toolName = typeof params.name === 'string' ? params.name : '';
        const toolArgs =
          params.arguments && typeof params.arguments === 'object'
            ? params.arguments
            : {};
        try {
          const result = await handleToolCall(toolName, toolArgs);
          return { jsonrpc: '2.0', id, result };
        } catch (err) {
          return {
            jsonrpc: '2.0',
            id,
            result: toolResult(
              err instanceof Error ? err.message : String(err),
              true
            ),
          };
        }
      }

      case 'resources/list':
        return { jsonrpc: '2.0', id, result: { resources: RESOURCES } };

      case 'resources/read': {
        const uri = typeof params.uri === 'string' ? params.uri : '';
        if (uri !== 'byline://spec/dsl-and-themes') {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: `Unknown resource URI: ${uri}` },
          };
        }
        const md = await fetchText('/api/agent/spec?format=md');
        return {
          jsonrpc: '2.0',
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: 'text/markdown',
                text: md,
              },
            ],
          },
        };
      }

      case 'prompts/list':
        return { jsonrpc: '2.0', id, result: { prompts: PROMPTS } };

      case 'prompts/get': {
        const promptName = typeof params.name === 'string' ? params.name : '';
        if (promptName !== 'compose-illustrated-story') {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: `Unknown prompt: ${promptName}` },
          };
        }
        const pArgs =
          params.arguments && typeof params.arguments === 'object'
            ? params.arguments
            : {};
        const topic = String(pArgs.topic || '').trim() || 'An interactive magazine feature';
        const theme = String(pArgs.theme || 'editorial').trim();
        const locale = String(pArgs.locale || 'zh').trim();

        const promptText = [
          `Compose a complete, bespoke-illustrated Byline magazine story on the topic: "${topic}".`,
          `Theme: ${theme} | Locale: ${locale}`,
          '',
          'Workflow:',
          '1. Call `byline_get_guide` to load the exact 10-block DSL syntax and the target theme hex palette.',
          '2. Generate 1–3 bespoke editorial illustrations matching the exact theme hex palette using your local image generation tool (always prefer Google Nano Banana 3 / `gemini-nano-banana-3` with zero embedded text inside images).',
          '3. Upload each generated local image via `byline_upload_image({ filePath })` to receive permanent `/api/media/...` URLs.',
          '4. Author a rich Byline DSL using 5–8 distinct blocks (e.g., `:::hero`, `:::metric-strip`, `:::sticky-split`, `:::spotlight`, `:::timeline`, `:::switch-deck`, `:::pull-quote`, `:::bento-showcase`).',
          '5. Call `byline_validate_dsl` to verify zero warnings or missing images.',
          '6. Call `byline_create_studio_draft` (and optionally `byline_publish_story` if requested) and give the user the clickable `studioUrl`.',
        ].join('\n');

        return {
          jsonrpc: '2.0',
          id,
          result: {
            description: 'Compose a bespoke-illustrated Byline interactive magazine story.',
            messages: [
              {
                role: 'user',
                content: {
                  type: 'text',
                  text: promptText,
                },
              },
            ],
          },
        };
      }

      default:
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method not found: ${method}` },
        };
    }
  } catch (err) {
    return {
      jsonrpc: '2.0',
      id,
      error: {
        code: -32000,
        message: err instanceof Error ? err.message : String(err),
      },
    };
  }
}

// --- Dual-mode Stdio Transport (NDJSON + Content-Length) ---

let framingMode = null; // 'ndjson' | 'content-length'
let buffer = Buffer.alloc(0);

function writeMessage(obj) {
  const json = JSON.stringify(obj);
  if (framingMode === 'content-length') {
    const byteLength = Buffer.byteLength(json, 'utf8');
    process.stdout.write(`Content-Length: ${byteLength}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

function tryExtractMessages() {
  const messages = [];

  while (buffer.length > 0) {
    if (!framingMode) {
      // Trim leading whitespace before detecting framing
      let offset = 0;
      while (
        offset < buffer.length &&
        (buffer[offset] === 0x20 ||
          buffer[offset] === 0x09 ||
          buffer[offset] === 0x0d ||
          buffer[offset] === 0x0a)
      ) {
        offset += 1;
      }
      if (offset > 0) {
        buffer = buffer.subarray(offset);
      }
      if (buffer.length === 0) break;

      const prefix = buffer.subarray(0, 16).toString('ascii').toLowerCase();
      if (prefix.startsWith('content-length:')) {
        framingMode = 'content-length';
      } else if ('content-length:'.startsWith(prefix)) {
        // Need more bytes to know if this is Content-Length header
        break;
      } else {
        framingMode = 'ndjson';
      }
    }

    if (framingMode === 'content-length') {
      const sepCrlf = buffer.indexOf('\r\n\r\n');
      const sepLf = buffer.indexOf('\n\n');
      let headerEnd = -1;
      let sepLen = 0;
      if (sepCrlf !== -1 && (sepLf === -1 || sepCrlf < sepLf)) {
        headerEnd = sepCrlf;
        sepLen = 4;
      } else if (sepLf !== -1) {
        headerEnd = sepLf;
        sepLen = 2;
      }
      if (headerEnd === -1) break;

      const headerStr = buffer.subarray(0, headerEnd).toString('ascii');
      const match = headerStr.match(/content-length\s*:\s*(\d+)/i);
      if (!match) {
        process.stderr.write('[byline-mcp] Malformed header without Content-Length.\n');
        buffer = buffer.subarray(headerEnd + sepLen);
        continue;
      }
      const bodyLen = Number.parseInt(match[1], 10);
      const totalLen = headerEnd + sepLen + bodyLen;
      if (buffer.length < totalLen) break;

      const bodyStr = buffer
        .subarray(headerEnd + sepLen, totalLen)
        .toString('utf8');
      buffer = buffer.subarray(totalLen);
      try {
        messages.push(JSON.parse(bodyStr));
      } catch (err) {
        process.stderr.write(
          `[byline-mcp] Failed to parse JSON payload: ${err instanceof Error ? err.message : String(err)}\n`
        );
      }
    } else {
      const nlIdx = buffer.indexOf(0x0a);
      if (nlIdx === -1) break;

      const line = buffer.subarray(0, nlIdx).toString('utf8').trim();
      buffer = buffer.subarray(nlIdx + 1);
      if (!line) continue;

      try {
        messages.push(JSON.parse(line));
      } catch (err) {
        process.stderr.write(
          `[byline-mcp] Failed to parse NDJSON line: ${err instanceof Error ? err.message : String(err)}\n`
        );
      }
    }
  }

  return messages;
}

process.stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)]);
  const messages = tryExtractMessages();
  for (const msg of messages) {
    void handleRequest(msg)
      .then((response) => {
        if (response) writeMessage(response);
      })
      .catch((err) => {
        process.stderr.write(
          `[byline-mcp] Unhandled error: ${err instanceof Error ? err.message : String(err)}\n`
        );
      });
  }
});

process.stdin.on('end', () => {
  // Allow in-flight promises to flush naturally
});
