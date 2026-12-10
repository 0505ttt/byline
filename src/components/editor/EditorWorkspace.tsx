'use client';

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ChevronDown,
  ChevronRight,
  Download,
  ImagePlus,
  Loader2,
  Monitor,
  Plug,
  Send,
  Smartphone,
} from 'lucide-react';
import {
  findBlockAtLine,
  getLineFromOffset,
  getOffsetFromLine,
  insertBlockAt,
  isThemeId,
  parseStoryDsl,
  replaceSingleBlockWithDsl,
  serializeSingleBlock,
  serializeStoryDsl,
  updateFrontmatterTheme,
  type OutlineItem,
  type StoryBlock,
  type StoryDocument,
  type ThemeId,
} from '@/core/dsl';
import { useLocale, type UiDictionary } from '@/core/i18n';
import {
  getBlankTemplateDsl,
  getLocalizedShowcaseTemplates,
  getShowcaseTemplateById,
} from '@/core/templates';
import { getThemeInlineStyle, THEME_LIST } from '@/core/themes';
import { StoryRenderer } from '@/components/blocks/StoryRenderer';
import { AutoGlideBar } from '@/components/chrome/AutoGlideBar';
import { BrandWordmark } from '@/components/chrome/BrandWordmark';
import { LocaleSwitcher } from '@/components/chrome/LocaleSwitcher';
import { AgentConnectModal } from './AgentConnectModal';
import {
  AiCommandPalette,
  readStoredByok,
  type AiComposeSubmitPayload,
  type AiStatusInfo,
} from './AiCommandPalette';
import { AiReviewDock } from './AiReviewDock';
import { BeatsVisualEditor } from './BeatsVisualEditor';
import type { BlockAiTransformRequest } from './BlockAiActionBar';
import { ChapterOutlineBar } from './ChapterOutlineBar';
import { DslBeatEditor } from './DslBeatEditor';
import {
  PublishPopover,
  type PublishedStoryState,
} from './PublishPopover';

const DRAFT_STORAGE_KEY = 'byline:draft:v1';
const TOKENS_STORAGE_KEY = 'byline:tokens:v1';

const KNOWN_CLIENT_DEMO_ASSETS = new Set<string>([
  '/demo/swiss-cover.webp',
  '/demo/swiss-step-1.webp',
  '/demo/swiss-step-2.webp',
  '/demo/swiss-step-3.webp',
  '/demo/gallery-cover.webp',
  '/demo/gallery-before-dense.webp',
  '/demo/gallery-after-calm.webp',
  '/demo/keynote-cover.webp',
  '/demo/keynote-scroll-rhythm.webp',
  '/demo/compare-before-saas.webp',
  '/demo/compare-after-editorial.webp',
  '/demo/bento-type-scale.webp',
  '/demo/bento-motion-curve.webp',
  '/demo/bento-og-card.webp',
]);

function sanitizeClientStreamDemoUrls(text: string): string {
  return text.replace(
    /\/demo\/[a-zA-Z0-9_/-]+\.(?:webp|png|jpg|jpeg|svg)(?=\s|\||$)/gm,
    (match) =>
      KNOWN_CLIENT_DEMO_ASSETS.has(match)
        ? match
        : '/demo/bento-type-scale.webp'
  );
}

interface SavedDraftPayload {
  dsl: string;
  updatedAt: number;
  isDirty?: boolean;
  sourceTemplateId?: string | null;
  publishedSlug?: string | null;
  remixedFromSlug?: string | null;
}

type TokenVault = Record<string, { editToken: string; updatedAt: number }>;

interface AiDraftSession {
  status: 'streaming' | 'review';
  mode: 'full' | 'block';
  targetBlockIndex?: number;
  targetBlockId?: string;
  snapshotDsl: string;
  candidateDsl: string;
  thinkingText: string;
  thinkingElapsedMs: number;
  thinkingCollapsed: boolean;
  lastComposePayload?: AiComposeSubmitPayload;
}

function readTokenVault(): TokenVault {
  try {
    const raw = window.localStorage.getItem(TOKENS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as TokenVault;
  } catch {
    return {};
  }
}

function saveEditToken(slug: string, editToken: string) {
  try {
    const vault = readTokenVault();
    vault[slug] = { editToken, updatedAt: Date.now() };
    window.localStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(vault));
  } catch {
    // Ignore storage quota errors
  }
}

function buildLocalizedOutlineItems(
  doc: StoryDocument,
  t: UiDictionary
): OutlineItem[] {
  const items: OutlineItem[] = [];
  for (const block of doc.blocks) {
    if (block.type === 'prose') continue;
    let label = '';
    switch (block.type) {
      case 'hero':
        label = `${t.editor.outlineBlockNames.hero} · ${block.title.slice(0, 16)}`;
        break;
      case 'chapter-break':
        label = `${block.number} · ${block.title.slice(0, 16)}`;
        break;
      case 'sticky-split':
        label = t.editor.outlineBlockNames.stickySplit(block.steps.length);
        break;
      case 'metric-strip':
        label = t.editor.outlineBlockNames.metricStrip(block.items.length);
        break;
      case 'compare-slider':
        label = t.editor.outlineBlockNames.compareSlider;
        break;
      case 'bento-showcase':
        label = t.editor.outlineBlockNames.bentoShowcase(block.items.length);
        break;
      case 'pull-quote':
        label = `${t.editor.outlineBlockNames.pullQuote} · ${block.quote.slice(0, 12)}`;
        break;
      case 'spotlight':
        label = t.editor.outlineBlockNames.spotlight(block.spots.length);
        break;
      case 'timeline':
        label = t.editor.outlineBlockNames.timeline(block.items.length);
        break;
      case 'switch-deck':
        label = t.editor.outlineBlockNames.switchDeck(block.tabs.length);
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

interface EditorWorkspaceProps {
  configuredBaseUrl?: string;
  agentAuthRequired?: boolean;
}

export function EditorWorkspace({
  configuredBaseUrl,
  agentAuthRequired = false,
}: EditorWorkspaceProps = {}) {
  const searchParams = useSearchParams();
  const { locale, t } = useLocale();
  const showcases = useMemo(
    () => getLocalizedShowcaseTemplates(locale),
    [locale]
  );

  // Default to zero-syntax visual Beats mode (Source DSL via segmented toggle or ?mode=dsl)
  const [editorMode, setEditorMode] = useState<'beats' | 'dsl'>(() =>
    searchParams.get('mode') === 'dsl' ? 'dsl' : 'beats'
  );

  const [dslText, setDslText] = useState<string>(() =>
    getShowcaseTemplateById('build-in-public', locale).dsl
  );
  const [isDirty, setIsDirty] = useState(false);
  const [sourceTemplateId, setSourceTemplateId] = useState<string | null>(
    'build-in-public'
  );
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [remixedFromSlug, setRemixedFromSlug] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [uploadingQuick, setUploadingQuick] = useState(false);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [agentConnectOpen, setAgentConnectOpen] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatusInfo>({
    serverKeyConfigured: false,
    defaultProvider: 'deepseek',
    providers: ['deepseek', 'openai', 'openrouter'],
  });
  const [aiSession, setAiSession] = useState<AiDraftSession | null>(null);

  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedInfo, setPublishedInfo] =
    useState<PublishedStoryState | null>(null);

  const [hydrated, setHydrated] = useState(false);
  const [savedTimeStr, setSavedTimeStr] = useState<string | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const beatsScrollRef = useRef<HTMLDivElement>(null);
  const previewScrollRef = useRef<HTMLDivElement>(null);
  const quickFileInputRef = useRef<HTMLInputElement>(null);
  const aiAbortRef = useRef<AbortController | null>(null);
  const prevSyncedBlockIdRef = useRef<string | null>(null);
  const prevLocaleRef = useRef(locale);
  const initialHydrationDoneRef = useRef(false);

  // Probe GET /api/ai/status once (never returns keys)
  useEffect(() => {
    let mounted = true;
    fetch('/api/ai/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AiStatusInfo | null) => {
        if (mounted && data && typeof data.serverKeyConfigured === 'boolean') {
          setAiStatus(data);
        }
      })
      .catch(() => {
        // Silently ignore status probe issues
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Global ⌘K / Ctrl+K Editorial AI Command Palette shortcut + Esc to stop active stream
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAiError(null);
        setAiModalOpen((prev) => !prev);
      } else if (e.key === 'Escape' && aiSession?.status === 'streaming') {
        e.preventDefault();
        aiAbortRef.current?.abort();
        aiAbortRef.current = null;
        setAiSession(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aiSession?.status]);

  // Hydrate draft once from URL seed (?new=1 / ?template=... / ?remix=slug) OR localStorage
  useEffect(() => {
    if (initialHydrationDoneRef.current) return;
    initialHydrationDoneRef.current = true;

    const isNew = searchParams.get('new') === '1';
    const templateParam = searchParams.get('template');
    const themeParam = searchParams.get('theme');
    const remixParam = searchParams.get('remix');
    const draftParam = searchParams.get('draft');

    const finishSeed = (
      dsl: string,
      dirty: boolean,
      sourceId: string | null,
      pubSlug: string | null,
      remixFrom: string | null,
      cleanUrl: boolean
    ) => {
      setDslText(dsl);
      setIsDirty(dirty);
      setSourceTemplateId(sourceId);
      setPublishedSlug(pubSlug);
      setRemixedFromSlug(remixFrom);
      setHydrated(true);

      try {
        const payload: SavedDraftPayload = {
          dsl,
          updatedAt: Date.now(),
          isDirty: dirty,
          sourceTemplateId: sourceId,
          publishedSlug: pubSlug,
          remixedFromSlug: remixFrom,
        };
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        setStorageFailed(true);
      }

      if (cleanUrl && typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/editor');
      }
    };

    if (draftParam) {
      fetch(`/api/agent/drafts/${encodeURIComponent(draftParam)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { contentDsl?: string } | null) => {
          if (data?.contentDsl) {
            finishSeed(data.contentDsl, true, null, null, null, true);
          } else {
            finishSeed(
              getShowcaseTemplateById('build-in-public', locale).dsl,
              false,
              'build-in-public',
              null,
              null,
              true
            );
          }
        })
        .catch(() => {
          finishSeed(
            getShowcaseTemplateById('build-in-public', locale).dsl,
            false,
            'build-in-public',
            null,
            null,
            true
          );
        });
      return;
    }

    if (remixParam) {
      fetch(`/api/stories/${encodeURIComponent(remixParam)}/remix`, {
        method: 'POST',
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { contentDsl?: string; slug?: string } | null) => {
          if (data?.contentDsl) {
            finishSeed(data.contentDsl, true, null, null, data.slug ?? remixParam, true);
          } else {
            finishSeed(
              getShowcaseTemplateById('build-in-public', locale).dsl,
              false,
              'build-in-public',
              null,
              null,
              true
            );
          }
        })
        .catch(() => {
          finishSeed(
            getShowcaseTemplateById('build-in-public', locale).dsl,
            false,
            'build-in-public',
            null,
            null,
            true
          );
        });
      return;
    }

    if (isNew) {
      finishSeed(getBlankTemplateDsl(locale), false, 'blank', null, null, true);
      return;
    }

    if (templateParam) {
      const tpl = getShowcaseTemplateById(templateParam, locale);
      const seededDsl = isThemeId(themeParam)
        ? updateFrontmatterTheme(tpl.dsl, themeParam)
        : tpl.dsl;
      finishSeed(seededDsl, false, tpl.id, null, null, true);
      return;
    }

    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedDraftPayload>;
        if (typeof parsed.dsl === 'string' && parsed.dsl.trim().length > 0) {
          finishSeed(
            parsed.dsl,
            Boolean(parsed.isDirty ?? true),
            parsed.sourceTemplateId ?? null,
            parsed.publishedSlug ?? null,
            parsed.remixedFromSlug ?? null,
            false
          );
          return;
        }
      }
    } catch {
      // Ignore corrupted localStorage
    }

    finishSeed(
      getShowcaseTemplateById('build-in-public', locale).dsl,
      false,
      'build-in-public',
      null,
      null,
      false
    );
  }, [searchParams, locale]);

  // Switch untouched built-in template when locale changes, never overwrite user-edited drafts
  useEffect(() => {
    if (prevLocaleRef.current === locale) return;
    prevLocaleRef.current = locale;
    if (!hydrated || isDirty || !sourceTemplateId) return;

    const currentTheme = parseStoryDsl(dslText).frontmatter.theme;
    const nextSeed =
      sourceTemplateId === 'blank'
        ? getBlankTemplateDsl(locale)
        : getShowcaseTemplateById(sourceTemplateId, locale).dsl;
    setDslText(updateFrontmatterTheme(nextSeed, currentTheme));
  }, [locale, hydrated, isDirty, sourceTemplateId, dslText]);

  // Persist ONLY committed dslText to localStorage (AI preview streams never corrupt saved draft)
  useEffect(() => {
    if (!hydrated) return;
    try {
      const now = Date.now();
      const payload: SavedDraftPayload = {
        dsl: dslText,
        updatedAt: now,
        isDirty,
        sourceTemplateId,
        publishedSlug,
        remixedFromSlug,
      };
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      const d = new Date(now);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      setSavedTimeStr(`${hh}:${mm}:${ss}`);
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [dslText, hydrated, isDirty, sourceTemplateId, publishedSlug, remixedFromSlug]);

  // Effective DSL shown in editor & live preview (aiSession overrides display non-destructively)
  const effectiveDsl = aiSession ? aiSession.candidateDsl : dslText;
  const deferredDslText = useDeferredValue(effectiveDsl);
  const previewDoc = useMemo(
    () => parseStoryDsl(deferredDslText),
    [deferredDslText]
  );
  const currentDoc = useMemo(() => parseStoryDsl(effectiveDsl), [effectiveDsl]);
  const outlineItems = useMemo(
    () => buildLocalizedOutlineItems(previewDoc, t),
    [previewDoc, t]
  );

  const activeTheme: ThemeId = previewDoc.frontmatter.theme;

  const canUpdateExisting = Boolean(
    hydrated && publishedSlug && readTokenVault()[publishedSlug]?.editToken
  );

  const scrollPreviewToBlock = useCallback((blockId: string) => {
    const container = previewScrollRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(
      `[data-block-id="${blockId}"]`
    );
    if (!target) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const offsetTop =
      targetRect.top - containerRect.top + container.scrollTop - 28;
    container.scrollTo({
      top: Math.max(0, offsetTop),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, []);

  const scrollBeatsToBlock = useCallback((blockId: string) => {
    const container = beatsScrollRef.current;
    if (!container) return;
    const card = container.querySelector<HTMLElement>(
      `[data-testid="beat-card-${blockId}"]`
    );
    if (!card) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, []);

  const handleSelectBlockFromBeats = useCallback(
    (blockId: string) => {
      setActiveBlockId(blockId);
      if (blockId !== prevSyncedBlockIdRef.current) {
        prevSyncedBlockIdRef.current = blockId;
        scrollPreviewToBlock(blockId);
      }
    },
    [scrollPreviewToBlock]
  );

  // Bidirectional click-to-select ("点哪改哪"): clicking right preview highlights & scrolls left Beats card
  const handleSelectBlockFromPreview = useCallback(
    (blockId: string) => {
      setActiveBlockId(blockId);
      prevSyncedBlockIdRef.current = blockId;
      if (editorMode === 'beats') {
        scrollBeatsToBlock(blockId);
      } else {
        const matched = currentDoc.blocks.find((b) => b.id === blockId);
        const el = textareaRef.current;
        if (matched && el) {
          const offset = getOffsetFromLine(effectiveDsl, matched.startLine);
          el.focus();
          el.setSelectionRange(offset, offset);
        }
      }
    },
    [editorMode, scrollBeatsToBlock, currentDoc.blocks, effectiveDsl]
  );

  const handleCursorOffsetChange = useCallback(
    (offset: number) => {
      const line = getLineFromOffset(effectiveDsl, offset);
      const docNow = parseStoryDsl(effectiveDsl);
      const matched = findBlockAtLine(docNow, line);
      const nextId = matched?.id ?? null;
      setActiveBlockId(nextId);

      if (nextId && nextId !== prevSyncedBlockIdRef.current) {
        prevSyncedBlockIdRef.current = nextId;
        scrollPreviewToBlock(nextId);
      }
    },
    [effectiveDsl, scrollPreviewToBlock]
  );

  const handleUserEditDsl = (nextValue: string) => {
    if (aiSession) {
      // Editing manually commits current session first
      setAiSession(null);
    }
    setIsDirty(true);
    setDslText(nextValue);
  };

  const handleJumpOutline = (item: OutlineItem) => {
    setActiveBlockId(item.blockId);
    prevSyncedBlockIdRef.current = item.blockId;
    scrollPreviewToBlock(item.blockId);

    if (editorMode === 'beats') {
      scrollBeatsToBlock(item.blockId);
    } else {
      const el = textareaRef.current;
      if (el) {
        const offset = getOffsetFromLine(effectiveDsl, item.startLine);
        el.focus();
        el.setSelectionRange(offset, offset);
      }
    }
  };

  const handleSelectTheme = (nextTheme: ThemeId) => {
    setDslText((prev) => updateFrontmatterTheme(prev, nextTheme));
  };

  const handleLoadTemplate = (templateId: string) => {
    aiAbortRef.current?.abort();
    setAiSession(null);
    if (templateId === 'blank') {
      setDslText(getBlankTemplateDsl(locale));
      setSourceTemplateId('blank');
    } else {
      const tpl = getShowcaseTemplateById(templateId, locale);
      setDslText(tpl.dsl);
      setSourceTemplateId(tpl.id);
    }
    setIsDirty(false);
    setPublishedSlug(null);
    setRemixedFromSlug(null);
    setPublishedInfo(null);
    prevSyncedBlockIdRef.current = null;
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTo({ top: 0 });
    }
  };

  // Shared quick image upload available in BOTH Beats and DSL modes
  const handleQuickImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingQuick(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        url?: string;
        width?: number;
        height?: number;
      };
      if (!res.ok || !data.url) return;

      const cleanTitle =
        file.name.replace(/\.[^.]+$/, '').slice(0, 28) ||
        t.editor.uploadDefaultTitle;
      const w = data.width ?? 0;
      const h = data.height ?? 0;
      const snippet = `:::bento-showcase
caption: ${t.editor.uploadBlockCaption(w, h)}
- media: ${data.url} | title: ${cleanTitle} | span: wide | caption: ${t.editor.uploadItemCaption}
:::`;

      const docNow = parseStoryDsl(dslText);
      const nextDoc = insertBlockAt(docNow, docNow.blocks.length, snippet);
      const nextDsl = serializeStoryDsl(nextDoc);
      setIsDirty(true);
      setDslText(nextDsl);
      const lastBlock = nextDoc.blocks[nextDoc.blocks.length - 1];
      if (lastBlock) {
        setActiveBlockId(lastBlock.id);
        requestAnimationFrame(() => scrollPreviewToBlock(lastBlock.id));
      }
    } finally {
      setUploadingQuick(false);
    }
  };

  // Shared SSE stream runner for both full-story compose and single-block surgical transform
  const runSseStream = async ({
    endpoint,
    body,
    mode,
    snapshotDsl,
    targetBlockIndex,
    targetBlockId,
    lastComposePayload,
  }: {
    endpoint: string;
    body: Record<string, unknown>;
    mode: 'full' | 'block';
    snapshotDsl: string;
    targetBlockIndex?: number;
    targetBlockId?: string;
    lastComposePayload?: AiComposeSubmitPayload;
  }) => {
    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;

    const startTime = performance.now();
    const snapshotDoc = parseStoryDsl(snapshotDsl);

    setAiError(null);
    setAiModalOpen(false);
    setAiSession({
      status: 'streaming',
      mode,
      targetBlockIndex,
      targetBlockId,
      snapshotDsl,
      candidateDsl: snapshotDsl,
      thinkingText: '',
      thinkingElapsedMs: 0,
      thinkingCollapsed: false,
      lastComposePayload,
    });

    if (targetBlockId) {
      setActiveBlockId(targetBlockId);
      scrollPreviewToBlock(targetBlockId);
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          code?: string;
          error?: string;
        };
        setAiSession(null);
        const msg =
          errJson.code === 'RATE_LIMITED'
            ? t.ai.rateLimitedError
            : errJson.code === 'MISSING_API_KEY'
              ? t.ai.missingKeyFriendly
              : errJson.error || t.ai.requestFailed;
        setAiError(msg);
        setAiModalOpen(true);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setAiSession(null);
        setAiError(t.ai.requestFailed);
        return;
      }

      const decoder = new TextDecoder();
      let sseBuffer = '';
      let accumulatedText = '';
      let thinkingAcc = '';
      let firstContentArrived = false;
      let finishedCleanly = false;

      const computeCandidate = (rawFragment: string): string => {
        const sanitized = sanitizeClientStreamDemoUrls(rawFragment);
        if (mode === 'block' && typeof targetBlockIndex === 'number') {
          const patchedDoc = replaceSingleBlockWithDsl(
            snapshotDoc,
            targetBlockIndex,
            sanitized
          );
          return serializeStoryDsl(patchedDoc);
        }
        return sanitized;
      };

      const handleSsePayload = (payload: {
        type?: string;
        delta?: string;
        fullText?: string;
        message?: string;
      }) => {
        if (payload.type === 'thinking' && typeof payload.delta === 'string') {
          thinkingAcc += payload.delta;
          const elapsed = Math.max(100, Math.round(performance.now() - startTime));
          setAiSession((prev) =>
            prev
              ? {
                  ...prev,
                  thinkingText: thinkingAcc,
                  thinkingElapsedMs: elapsed,
                  thinkingCollapsed: firstContentArrived
                    ? prev.thinkingCollapsed
                    : false,
                }
              : prev
          );
        } else if (
          payload.type === 'delta' &&
          typeof payload.delta === 'string'
        ) {
          const isFirst = !firstContentArrived;
          firstContentArrived = true;
          accumulatedText += payload.delta;
          const nextCandidate = computeCandidate(accumulatedText);
          setAiSession((prev) =>
            prev
              ? {
                  ...prev,
                  candidateDsl: nextCandidate,
                  // Auto-collapse thinking strip on the VERY FIRST content frame
                  thinkingCollapsed: isFirst ? true : prev.thinkingCollapsed,
                }
              : prev
          );
        } else if (
          payload.type === 'done' &&
          typeof payload.fullText === 'string'
        ) {
          finishedCleanly = true;
          const finalCandidate = computeCandidate(payload.fullText);
          setAiSession((prev) =>
            prev
              ? {
                  ...prev,
                  status: 'review',
                  candidateDsl: finalCandidate,
                  thinkingCollapsed: true,
                }
              : prev
          );
        } else if (payload.type === 'error') {
          setAiSession(null);
          setAiError(payload.message || t.ai.requestFailed);
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });
        const lines = sseBuffer.split(/\r?\n/);
        sseBuffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const trimmed = rawLine.trim();
          if (!trimmed.startsWith('data:')) continue;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') continue;
          try {
            handleSsePayload(JSON.parse(jsonStr));
          } catch {
            // Ignore malformed SSE comments
          }
        }
      }

      if (!finishedCleanly && !controller.signal.aborted) {
        if (accumulatedText.trim()) {
          const finalCandidate = computeCandidate(accumulatedText);
          setAiSession((prev) =>
            prev
              ? {
                  ...prev,
                  status: 'review',
                  candidateDsl: finalCandidate,
                  thinkingCollapsed: true,
                }
              : prev
          );
        } else {
          setAiSession(null);
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setAiSession(null);
        return;
      }
      setAiSession(null);
      setAiError(t.ai.requestFailed);
    } finally {
      if (aiAbortRef.current === controller) {
        aiAbortRef.current = null;
      }
    }
  };

  const handleSubmitFullCompose = (payload: AiComposeSubmitPayload) => {
    void runSseStream({
      endpoint: '/api/ai/compose',
      body: {
        provider: payload.provider,
        apiKey: payload.apiKey,
        rawNotes: payload.rawNotes,
        genre: payload.genre,
        tone: payload.tone,
        targetLocale: payload.targetLocale,
        locale,
        theme: activeTheme,
        thinkingMode: payload.thinkingMode,
      },
      mode: 'full',
      snapshotDsl: dslText,
      lastComposePayload: payload,
    });
  };

  const handleRunBlockAiTransform = (
    blockIndex: number,
    block: StoryBlock,
    req: BlockAiTransformRequest
  ) => {
    const byok = readStoredByok();
    if (!aiStatus.serverKeyConfigured && !byok.apiKey.trim()) {
      setAiError(t.ai.missingKeyFriendly);
      setAiModalOpen(true);
      return;
    }

    const blockDsl = serializeSingleBlock(block);
    void runSseStream({
      endpoint: '/api/ai/transform',
      body: {
        provider: aiStatus.serverKeyConfigured
          ? aiStatus.defaultProvider
          : byok.provider,
        apiKey: byok.apiKey.trim() || undefined,
        blockDsl,
        action: req.action,
        targetBlockType: req.targetBlockType,
        targetLocale: req.targetLocale ?? locale,
        customInstruction: req.customInstruction,
        locale,
        theme: activeTheme,
      },
      mode: 'block',
      snapshotDsl: dslText,
      targetBlockIndex: blockIndex,
      targetBlockId: block.id,
    });
  };

  const handleStopStream = () => {
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiSession(null);
  };

  const handleAcceptAiDraft = useCallback(() => {
    if (!aiSession) return;
    setIsDirty(true);
    setDslText(aiSession.candidateDsl);
    setAiSession(null);
  }, [aiSession]);

  const handleRevertAiDraft = useCallback(() => {
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setAiSession(null);
  }, []);

  const handleRefineAiDraft = (followUp: string) => {
    if (!aiSession) return;
    const byok = readStoredByok();
    const basePayload = aiSession.lastComposePayload;

    if (aiSession.mode === 'block' && typeof aiSession.targetBlockIndex === 'number') {
      const candidateDoc = parseStoryDsl(aiSession.candidateDsl);
      const targetBlock = candidateDoc.blocks[aiSession.targetBlockIndex];
      if (!targetBlock) return;
      void runSseStream({
        endpoint: '/api/ai/transform',
        body: {
          provider: aiStatus.serverKeyConfigured
            ? aiStatus.defaultProvider
            : byok.provider,
          apiKey: byok.apiKey.trim() || undefined,
          blockDsl: serializeSingleBlock(targetBlock),
          action: 'custom',
          customInstruction: followUp,
          locale,
          theme: activeTheme,
        },
        mode: 'block',
        snapshotDsl: aiSession.snapshotDsl,
        targetBlockIndex: aiSession.targetBlockIndex,
        targetBlockId: aiSession.targetBlockId,
      });
      return;
    }

    void runSseStream({
      endpoint: '/api/ai/compose',
      body: {
        provider:
          basePayload?.provider ??
          (aiStatus.serverKeyConfigured ? aiStatus.defaultProvider : byok.provider),
        apiKey: basePayload?.apiKey ?? (byok.apiKey.trim() || undefined),
        currentDsl: aiSession.candidateDsl,
        followUp,
        genre: basePayload?.genre ?? 'feature',
        tone: basePayload?.tone ?? 'calm',
        targetLocale: basePayload?.targetLocale ?? locale,
        locale,
        theme: activeTheme,
        thinkingMode: basePayload?.thinkingMode ?? false,
      },
      mode: 'full',
      snapshotDsl: aiSession.snapshotDsl,
      lastComposePayload: basePayload,
    });
  };

  const handleExportHtml = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentDsl: effectiveDsl,
          locale,
          theme: activeTheme,
        }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = objectUrl;
      a.download = `${publishedSlug || 'byline-story'}.html`;
      window.document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } finally {
      setExporting(false);
    }
  };

  const handlePublishOrUpdate = async () => {
    if (publishing) return;
    setPublishing(true);
    setPublishError(null);
    try {
      const vault = readTokenVault();
      const existingToken =
        publishedSlug ? vault[publishedSlug]?.editToken : undefined;

      if (publishedSlug && existingToken) {
        const res = await fetch(
          `/api/stories/${encodeURIComponent(publishedSlug)}`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${existingToken}`,
            },
            body: JSON.stringify({
              contentDsl: effectiveDsl,
              locale,
            }),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            slug: string;
            url: string;
            ogUrl: string;
          };
          setPublishedInfo({
            slug: data.slug,
            url: data.url,
            ogUrl: data.ogUrl,
            title: previewDoc.frontmatter.title,
            versionTs: Date.now(),
          });
          return;
        }
      }

      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentDsl: effectiveDsl,
          locale,
          remixedFromSlug,
        }),
      });
      const data = (await res.json()) as {
        slug?: string;
        url?: string;
        ogUrl?: string;
        editToken?: string;
        error?: string;
      };
      if (!res.ok || !data.slug || !data.editToken || !data.url || !data.ogUrl) {
        setPublishError(data.error || 'Publish failed');
        return;
      }

      saveEditToken(data.slug, data.editToken);
      setPublishedSlug(data.slug);
      setPublishedInfo({
        slug: data.slug,
        url: data.url,
        ogUrl: data.ogUrl,
        title: previewDoc.frontmatter.title,
        versionTs: Date.now(),
      });
    } catch {
      setPublishError('Network error while publishing');
    } finally {
      setPublishing(false);
    }
  };

  const savedLabel = publishError
    ? publishError
    : storageFailed
      ? t.editor.storageUnavailable
      : savedTimeStr
        ? `${t.editor.savedLocallyPrefix} ${savedTimeStr}`
        : t.editor.draftReady;

  const previewThemeStyle = getThemeInlineStyle(activeTheme, locale);

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[#F4F4F2] text-[#171614]">
      {/* Minimalist Studio Header Bar */}
      <header className="h-13 shrink-0 px-3 sm:px-4 border-b border-black/10 bg-white flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/"
            className="hover:opacity-75 transition-opacity shrink-0"
            title={t.editor.backHomeTitle}
          >
            <BrandWordmark theme={activeTheme} className="text-sm sm:text-base" />
          </Link>

          <span className="hidden sm:inline-block h-4 w-px bg-black/10" />

          <select
            aria-label={t.editor.templatePlaceholder}
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                handleLoadTemplate(e.target.value);
                e.target.value = '';
              }
            }}
            className="hidden sm:block h-7 px-2.5 text-xs bg-[#F7F7F5] border border-black/10 rounded text-[#404040] cursor-pointer whitespace-nowrap shrink-0"
          >
            <option value="" disabled>
              {t.editor.templatePlaceholder}
            </option>
            {showcases.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.shortLabel} ({tpl.defaultTheme})
              </option>
            ))}
            <option value="blank">{t.editor.blankTemplateOption}</option>
          </select>

          <span
            data-testid="draft-save-status"
            className="hidden xl:inline-block byline-mono text-[11px] text-[#8A847C] whitespace-nowrap"
          >
            {savedLabel}
          </span>
        </div>

        {/* Center: 4 Visual Themes Switcher */}
        <div
          className="flex items-center gap-0.5 shrink-0"
          role="group"
          aria-label={t.editor.themeSwitcherAria}
        >
          {THEME_LIST.map((themeItem) => {
            const selected = themeItem.id === activeTheme;
            return (
              <button
                key={themeItem.id}
                type="button"
                data-testid={`editor-theme-${themeItem.id}`}
                aria-pressed={selected}
                onClick={() => handleSelectTheme(themeItem.id)}
                className={`px-2 py-1 rounded text-[11px] byline-mono transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-[#171614] text-[#FBF9F5]'
                    : 'text-[#57534E] hover:bg-black/5'
                }`}
              >
                {themeItem.name}
              </button>
            );
          })}
        </div>

        {/* Right: Locale + AI Palette + Desktop/375px + Export + Publish */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex items-center border-r border-black/10 pr-2">
            <LocaleSwitcher
              isDark={false}
              compact={true}
              testIdPrefix="editor-locale"
            />
          </div>

          {/* Local AI Agent MCP / OpenAPI Connect Modal Trigger */}
          <button
            type="button"
            data-testid="open-agent-connect-button"
            onClick={() => setAgentConnectOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] byline-mono border border-black/15 bg-white text-[#171614] hover:bg-[#F7F7F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plug className="w-3 h-3 shrink-0" />
            <span>{t.agentConnect.openBtn}</span>
          </button>

          {/* Editorial AI Command Palette Trigger (no sparkles/emojis/gradients) */}
          <button
            type="button"
            data-testid="open-ai-composer-button"
            onClick={() => {
              setAiError(null);
              setAiModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium border border-black/15 bg-[#FAF9F7] text-[#171614] hover:bg-[#F3EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span aria-hidden="true" className="inline-block w-2.5 h-px bg-[#B83A2D]" />
            <span>{t.ai.openBtn}</span>
            <span className="hidden sm:inline byline-mono text-[10px] text-[#8A847C]">
              ⌘K
            </span>
          </button>

          <div className="hidden md:flex items-center gap-1 p-0.5 rounded bg-[#F4F4F2] border border-black/10 shrink-0">
            <button
              type="button"
              data-testid="viewport-desktop"
              aria-pressed={viewportMode === 'desktop'}
              onClick={() => setViewportMode('desktop')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] cursor-pointer transition-colors whitespace-nowrap ${
                viewportMode === 'desktop'
                  ? 'bg-white text-[#171614] shadow-xs font-medium'
                  : 'text-[#737373] hover:text-[#171614]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 shrink-0" />
              <span>{t.editor.desktopViewport}</span>
            </button>
            <button
              type="button"
              data-testid="viewport-mobile"
              aria-pressed={viewportMode === 'mobile'}
              onClick={() => setViewportMode('mobile')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] cursor-pointer transition-colors whitespace-nowrap ${
                viewportMode === 'mobile'
                  ? 'bg-white text-[#171614] shadow-xs font-medium'
                  : 'text-[#737373] hover:text-[#171614]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>{t.editor.mobileViewport}</span>
            </button>
          </div>

          {/* Mobile screen pane switch (< 768px) */}
          <div className="flex md:hidden items-center gap-1 p-0.5 rounded bg-[#F4F4F2] border border-black/10 shrink-0">
            <button
              type="button"
              data-testid="mobile-tab-edit"
              onClick={() => setMobilePane('edit')}
              className={`px-2 py-1 rounded text-[11px] cursor-pointer whitespace-nowrap ${
                mobilePane === 'edit'
                  ? 'bg-white text-[#171614] font-medium'
                  : 'text-[#737373]'
              }`}
            >
              {t.editor.mobileTabEdit}
            </button>
            <button
              type="button"
              data-testid="mobile-tab-preview"
              onClick={() => setMobilePane('preview')}
              className={`px-2 py-1 rounded text-[11px] cursor-pointer whitespace-nowrap ${
                mobilePane === 'preview'
                  ? 'bg-white text-[#171614] font-medium'
                  : 'text-[#737373]'
              }`}
            >
              {t.editor.mobileTabPreview}
            </button>
          </div>

          {/* Export Offline Standalone HTML Button */}
          <button
            type="button"
            data-testid="editor-export-html-button"
            disabled={exporting}
            onClick={handleExportHtml}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium border border-black/15 bg-white text-[#171614] hover:bg-[#F7F7F5] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {exporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <Download className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{exporting ? t.exporter.exporting : t.exporter.exportBtn}</span>
          </button>

          {/* Real Publish / Token-authenticated Update Button */}
          <button
            type="button"
            data-testid="editor-publish-button"
            disabled={publishing}
            onClick={handlePublishOrUpdate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium bg-[#171614] text-[#FBF9F5] hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {publishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <Send className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {publishing
                ? t.publish.publishing
                : canUpdateExisting
                  ? t.publish.updateBtn
                  : t.publish.publishBtn}
            </span>
          </button>
        </div>
      </header>

      {/* Compact mobile locale bar for screens < 1024px */}
      <div className="flex lg:hidden items-center justify-between gap-2 px-3 py-1.5 border-b border-black/10 bg-[#FAF9F7] shrink-0 overflow-x-auto no-scrollbar">
        <LocaleSwitcher
          isDark={false}
          compact={true}
          testIdPrefix="editor-locale-compact"
        />
        <span className="byline-mono text-[10px] text-[#8A847C] whitespace-nowrap">
          {savedLabel}
        </span>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Pane: Mode Switcher (Beats / Source DSL) + Outline + Active Editor */}
        <section
          className={`${
            mobilePane === 'edit' ? 'flex' : 'hidden'
          } md:flex flex-col w-full md:w-[44%] lg:w-[42%] max-w-full border-r border-black/10 min-h-0 bg-white`}
        >
          {/* Segmented Beats / Source DSL Mode Bar + Shared Quick Image Upload */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-black/10 bg-[#FAF9F7] shrink-0">
            <div
              role="group"
              aria-label={t.editor.modes.switcherAria}
              className="inline-flex items-center p-0.5 rounded bg-[#EFEFEC] border border-black/10"
            >
              <button
                type="button"
                data-testid="editor-mode-beats"
                aria-pressed={editorMode === 'beats'}
                onClick={() => setEditorMode('beats')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  editorMode === 'beats'
                    ? 'bg-white text-[#171614] shadow-xs'
                    : 'text-[#57534E] hover:text-[#171614]'
                }`}
              >
                {t.editor.modes.beats}
              </button>
              <button
                type="button"
                data-testid="editor-mode-dsl"
                aria-pressed={editorMode === 'dsl'}
                onClick={() => setEditorMode('dsl')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  editorMode === 'dsl'
                    ? 'bg-white text-[#171614] shadow-xs'
                    : 'text-[#57534E] hover:text-[#171614]'
                }`}
              >
                {t.editor.modes.dsl}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={uploadingQuick}
                onClick={() => quickFileInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium bg-white hover:bg-[#F7F7F5] text-[#171614] border border-black/10 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {uploadingQuick ? (
                  <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                ) : (
                  <ImagePlus className="w-3 h-3 shrink-0" />
                )}
                <span>
                  {uploadingQuick
                    ? t.editor.uploadingBtn
                    : t.editor.uploadImageBtn}
                </span>
              </button>

              <input
                ref={quickFileInputRef}
                data-testid="editor-image-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleQuickImageUpload}
                className="sr-only"
                aria-label={t.editor.uploadInputAria}
              />
            </div>
          </div>

          <ChapterOutlineBar
            items={outlineItems}
            activeBlockId={activeBlockId}
            onJump={handleJumpOutline}
          />

          {editorMode === 'beats' ? (
            <BeatsVisualEditor
              document={currentDoc}
              theme={activeTheme}
              activeBlockId={activeBlockId}
              aiBusy={aiSession?.status === 'streaming'}
              scrollRef={beatsScrollRef}
              onChangeDsl={handleUserEditDsl}
              onSelectBlock={handleSelectBlockFromBeats}
              onRunBlockAi={handleRunBlockAiTransform}
            />
          ) : (
            <DslBeatEditor
              value={effectiveDsl}
              onChange={handleUserEditDsl}
              onCursorOffsetChange={handleCursorOffsetChange}
              onOpenAiComposer={() => {
                setAiError(null);
                setAiModalOpen(true);
              }}
              textareaRef={textareaRef}
            />
          )}
        </section>

        {/* Right Pane: 60fps Live Preview Viewport + Streaming Bar + Review Dock */}
        <section
          aria-label={t.editor.previewAria}
          className={`${
            mobilePane === 'preview' ? 'flex' : 'hidden'
          } md:flex flex-1 min-w-0 min-h-0 relative items-center justify-center bg-[#ECECE8] ${
            viewportMode === 'mobile' ? 'p-4 sm:p-6' : 'p-0'
          }`}
        >
          {/* Visible restrained mid-stream AI error banner when palette is closed */}
          {!aiSession && !aiModalOpen && aiError && (
            <div
              data-testid="ai-stream-error-banner"
              style={previewThemeStyle}
              className="absolute top-3 left-4 right-28 z-40 max-w-[520px] pointer-events-auto"
            >
              <div
                className="border shadow-md backdrop-blur-md px-3.5 py-2 flex items-center justify-between gap-3 text-xs"
                style={{
                  backgroundColor: 'var(--byline-bg-surface)',
                  color: 'var(--byline-fg-primary)',
                  borderColor: 'var(--byline-accent)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
              >
                <span className="leading-snug">{aiError}</span>
                <button
                  type="button"
                  onClick={() => setAiError(null)}
                  className="byline-mono text-[10px] px-1.5 py-0.5 border cursor-pointer shrink-0"
                  style={{
                    borderColor: 'var(--byline-border-strong)',
                    color: 'var(--byline-fg-secondary)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Subtle Top AI Streaming & Collapsible Thinking Status Strip */}
          {aiSession && (
            <div
              style={previewThemeStyle}
              className="absolute top-3 left-4 right-28 z-40 max-w-[520px] pointer-events-auto"
            >
              {aiSession.status === 'streaming' && (
                <div
                  data-testid="ai-streaming-bar"
                  className="border shadow-md backdrop-blur-md px-3 py-2"
                  style={{
                    backgroundColor: 'var(--byline-bg-surface)',
                    color: 'var(--byline-fg-primary)',
                    borderColor: 'var(--byline-border-strong)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="inline-block w-3 h-[1.5px] animate-pulse shrink-0"
                        style={{ backgroundColor: 'var(--byline-accent)' }}
                      />
                      <span className="byline-mono text-[11px] truncate">
                        {t.ai.streamingStatus}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-testid="ai-stream-stop"
                      onClick={handleStopStream}
                      className="px-2 py-0.5 text-[10px] byline-mono border cursor-pointer shrink-0"
                      style={{
                        borderColor: 'var(--byline-border-strong)',
                        backgroundColor: 'var(--byline-bg-canvas)',
                        color: 'var(--byline-fg-primary)',
                        borderRadius: 'var(--byline-radius-card)',
                      }}
                    >
                      {t.ai.stopBtn} · Esc
                    </button>
                  </div>
                </div>
              )}

              {aiSession.thinkingText && (
                <div
                  data-testid="ai-thinking-bar"
                  data-collapsed={aiSession.thinkingCollapsed ? 'true' : 'false'}
                  className="mt-1.5 border backdrop-blur-md overflow-hidden"
                  style={{
                    backgroundColor: 'var(--byline-bg-canvas)',
                    color: 'var(--byline-fg-secondary)',
                    borderColor: 'var(--byline-border)',
                    borderRadius: 'var(--byline-radius-card)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setAiSession((prev) =>
                        prev
                          ? {
                              ...prev,
                              thinkingCollapsed: !prev.thinkingCollapsed,
                            }
                          : prev
                      )
                    }
                    className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-left byline-mono text-[10.5px] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <span>—</span>
                      <span>
                        {aiSession.status === 'streaming' &&
                        !aiSession.thinkingCollapsed
                          ? t.ai.thinkingStatus
                          : t.ai.thinkingDoneLabel}
                      </span>
                      <span style={{ color: 'var(--byline-fg-muted)' }}>
                        · {(aiSession.thinkingElapsedMs / 1000).toFixed(1)}s
                      </span>
                    </span>
                    {aiSession.thinkingCollapsed ? (
                      <ChevronRight className="w-3 h-3 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3 h-3 shrink-0" />
                    )}
                  </button>
                  {!aiSession.thinkingCollapsed && (
                    <div
                      data-testid="ai-thinking-content"
                      className="px-3 pb-2 pt-1 border-t text-[11px] leading-relaxed max-h-24 overflow-y-auto whitespace-pre-wrap"
                      style={{
                        borderColor: 'var(--byline-border)',
                        color: 'var(--byline-fg-muted)',
                      }}
                    >
                      {aiSession.thinkingText}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="absolute top-3 right-4 z-30">
            <AutoGlideBar
              scrollContainerRef={previewScrollRef}
              isDark={activeTheme === 'keynote'}
              compact={true}
            />
          </div>

          <div
            ref={previewScrollRef}
            data-testid="editor-preview-viewport"
            data-viewport-mode={viewportMode}
            className={
              viewportMode === 'mobile'
                ? 'w-[375px] max-w-full h-full overflow-y-auto overflow-x-clip rounded-2xl border border-black/20 shadow-2xl bg-white'
                : 'w-full h-full overflow-y-auto'
            }
          >
            <StoryRenderer
              document={previewDoc}
              localeOverride={locale}
              scrollContainerRef={previewScrollRef}
              activeBlockId={activeBlockId}
              onSelectBlock={handleSelectBlockFromPreview}
              showColophon={true}
              remixHref="/editor"
              colophonBottomPaddingClass="pb-24"
              isEmbeddedPreview={true}
            />
          </div>

          {/* Non-Destructive Review Dock (appears after streaming finishes) */}
          {aiSession?.status === 'review' && (
            <AiReviewDock
              theme={activeTheme}
              onAccept={handleAcceptAiDraft}
              onRevert={handleRevertAiDraft}
              onRefine={handleRefineAiDraft}
            />
          )}
        </section>
      </div>

      {publishedInfo && (
        <PublishPopover
          published={publishedInfo}
          onClose={() => setPublishedInfo(null)}
        />
      )}

      {aiModalOpen && (
        <AiCommandPalette
          theme={activeTheme}
          aiStatus={aiStatus}
          externalError={aiError}
          onSubmitCompose={handleSubmitFullCompose}
          onClose={() => setAiModalOpen(false)}
        />
      )}

      {agentConnectOpen && (
        <AgentConnectModal
          theme={activeTheme}
          configuredBaseUrl={configuredBaseUrl}
          agentAuthRequired={agentAuthRequired}
          onClose={() => setAgentConnectOpen(false)}
        />
      )}
    </div>
  );
}
