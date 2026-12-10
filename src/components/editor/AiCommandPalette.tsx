'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import type { ThemeId } from '@/core/dsl';
import { LOCALE_META, LOCALES, useLocale, type Locale } from '@/core/i18n';
import { getThemeInlineStyle } from '@/core/themes';

export type AiProviderId = 'deepseek' | 'openai' | 'openrouter';
export type AiGenreId = 'build-in-public' | 'feature' | 'keynote' | 'case-study';
export type AiToneId = 'calm' | 'sharp' | 'warm';

export interface AiStatusInfo {
  serverKeyConfigured: boolean;
  defaultProvider: AiProviderId;
  providers: AiProviderId[];
}

export interface AiComposeSubmitPayload {
  provider: AiProviderId;
  apiKey?: string;
  rawNotes: string;
  genre: AiGenreId;
  tone: AiToneId;
  targetLocale: Locale;
  thinkingMode: boolean;
}

export const BYOK_STORAGE_KEY = 'byline:byok:v1';

export function readStoredByok(): { provider: AiProviderId; apiKey: string } {
  if (typeof window === 'undefined') {
    return { provider: 'deepseek', apiKey: '' };
  }
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return { provider: 'deepseek', apiKey: '' };
    const parsed = JSON.parse(raw) as { provider?: string; apiKey?: string };
    const provider: AiProviderId =
      parsed.provider === 'openai' || parsed.provider === 'openrouter'
        ? parsed.provider
        : 'deepseek';
    return {
      provider,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
    };
  } catch {
    return { provider: 'deepseek', apiKey: '' };
  }
}

export function saveStoredByok(provider: AiProviderId, apiKey: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      BYOK_STORAGE_KEY,
      JSON.stringify({ provider, apiKey })
    );
  } catch {
    // Ignore storage errors
  }
}

const GENRE_IDS: AiGenreId[] = [
  'build-in-public',
  'feature',
  'keynote',
  'case-study',
];

const TONE_IDS: AiToneId[] = ['calm', 'sharp', 'warm'];

interface AiCommandPaletteProps {
  theme: ThemeId;
  aiStatus: AiStatusInfo;
  externalError?: string | null;
  onSubmitCompose: (payload: AiComposeSubmitPayload) => void;
  onClose: () => void;
}

export function AiCommandPalette({
  theme,
  aiStatus,
  externalError = null,
  onSubmitCompose,
  onClose,
}: AiCommandPaletteProps) {
  const { locale, t } = useLocale();
  const [mounted, setMounted] = useState(false);

  const initialByok = readStoredByok();
  const [provider, setProvider] = useState<AiProviderId>(
    aiStatus.serverKeyConfigured ? aiStatus.defaultProvider : initialByok.provider
  );
  const [apiKey, setApiKey] = useState(initialByok.apiKey);
  const [byokOpen, setByokOpen] = useState(false);

  const [genre, setGenre] = useState<AiGenreId>('build-in-public');
  const [tone, setTone] = useState<AiToneId>('calm');
  const [targetLocale, setTargetLocale] = useState<Locale>(locale);
  const [thinkingMode, setThinkingMode] = useState(true);
  const [rawNotes, setRawNotes] = useState('');
  const [notice, setNotice] = useState<{
    kind: 'friendly' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setTargetLocale(locale);
  }, [locale]);

  useEffect(() => {
    if (externalError) {
      setNotice({ kind: 'error', text: externalError });
    }
  }, [externalError]);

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

  const handleSubmit = () => {
    if (!rawNotes.trim()) {
      setNotice({ kind: 'error', text: t.ai.emptyNotesError });
      return;
    }

    const trimmedKey = apiKey.trim();
    if (!aiStatus.serverKeyConfigured && !trimmedKey) {
      setByokOpen(true);
      setNotice({ kind: 'friendly', text: t.ai.missingKeyFriendly });
      return;
    }

    if (trimmedKey) {
      saveStoredByok(provider, trimmedKey);
    }

    setNotice(null);
    onSubmitCompose({
      provider,
      apiKey: trimmedKey || undefined,
      rawNotes: rawNotes.trim(),
      genre,
      tone,
      targetLocale,
      thinkingMode,
    });
  };

  if (!mounted) return null;

  const themeStyle = getThemeInlineStyle(theme, locale);

  const paletteNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.ai.modalTitle}
      data-testid="ai-composer-modal"
      data-ai-palette="true"
      onClick={onClose}
      style={themeStyle}
      className="fixed inset-0 z-[950] flex items-start justify-center px-3 sm:px-4 pt-[6vh] sm:pt-[9vh] pb-6 bg-black/45 backdrop-blur-xs overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--byline-bg-surface)',
          color: 'var(--byline-fg-primary)',
          borderColor: 'var(--byline-border-strong)',
          borderRadius: 'var(--byline-radius-frame)',
          fontFamily: 'var(--byline-font-body)',
        }}
        className="w-full max-w-[600px] border shadow-2xl overflow-hidden"
      >
        {/* Minimalist Editorial Masthead */}
        <div
          className="flex items-start justify-between gap-3 px-4 sm:px-5 py-3.5 border-b"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
          }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block w-3.5 h-px shrink-0"
                style={{ backgroundColor: 'var(--byline-accent)' }}
              />
              <span
                className="byline-mono text-[10px] uppercase tracking-[0.14em]"
                style={{ color: 'var(--byline-accent)' }}
              >
                {t.ai.paletteKicker}
              </span>
            </div>
            <h2
              className="byline-display mt-1 text-base sm:text-lg"
              style={{ color: 'var(--byline-fg-primary)' }}
            >
              {t.ai.modalTitle}
            </h2>
            <p
              className="mt-0.5 text-xs leading-relaxed m-0"
              style={{ color: 'var(--byline-fg-secondary)' }}
            >
              {t.ai.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.ai.cancelBtn}
            className="p-1 opacity-65 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
            style={{ color: 'var(--byline-fg-primary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Genre Presets */}
          <div>
            <div
              className="byline-mono text-[10px] uppercase tracking-[0.12em] mb-1.5"
              style={{ color: 'var(--byline-fg-muted)' }}
            >
              {t.ai.genreLabel}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GENRE_IDS.map((id) => {
                const active = genre === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`ai-genre-${id}`}
                    aria-pressed={active}
                    onClick={() => setGenre(id)}
                    className="px-2.5 py-1 text-xs border transition-colors cursor-pointer"
                    style={{
                      borderColor: active
                        ? 'var(--byline-accent)'
                        : 'var(--byline-border)',
                      backgroundColor: active
                        ? 'var(--byline-accent)'
                        : 'var(--byline-bg-canvas)',
                      color: active
                        ? 'var(--byline-accent-on)'
                        : 'var(--byline-fg-secondary)',
                      borderRadius: 'var(--byline-radius-card)',
                    }}
                  >
                    {t.ai.genres[id]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tone + Target Language + Thinking Mode Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div
                className="byline-mono text-[10px] uppercase tracking-[0.12em] mb-1.5"
                style={{ color: 'var(--byline-fg-muted)' }}
              >
                {t.ai.toneLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TONE_IDS.map((id) => {
                  const active = tone === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-testid={`ai-tone-${id}`}
                      aria-pressed={active}
                      onClick={() => setTone(id)}
                      className="px-2.5 py-1 text-xs border transition-colors cursor-pointer"
                      style={{
                        borderColor: active
                          ? 'var(--byline-fg-primary)'
                          : 'var(--byline-border)',
                        backgroundColor: active
                          ? 'var(--byline-fg-primary)'
                          : 'var(--byline-bg-canvas)',
                        color: active
                          ? 'var(--byline-bg-canvas)'
                          : 'var(--byline-fg-secondary)',
                        borderRadius: 'var(--byline-radius-card)',
                      }}
                    >
                      {t.ai.tones[id]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div
                className="byline-mono text-[10px] uppercase tracking-[0.12em] mb-1.5"
                style={{ color: 'var(--byline-fg-muted)' }}
              >
                {t.ai.targetLocaleLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LOCALES.map((loc) => {
                  const active = targetLocale === loc;
                  return (
                    <button
                      key={loc}
                      type="button"
                      data-testid={`ai-target-locale-${loc}`}
                      aria-pressed={active}
                      onClick={() => setTargetLocale(loc)}
                      className="px-2.5 py-1 text-xs byline-mono border transition-colors cursor-pointer"
                      style={{
                        borderColor: active
                          ? 'var(--byline-fg-primary)'
                          : 'var(--byline-border)',
                        backgroundColor: active
                          ? 'var(--byline-fg-primary)'
                          : 'var(--byline-bg-canvas)',
                        color: active
                          ? 'var(--byline-bg-canvas)'
                          : 'var(--byline-fg-secondary)',
                        borderRadius: 'var(--byline-radius-card)',
                      }}
                    >
                      {LOCALE_META[loc].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Thinking Mode & Key Status Row */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border"
            style={{
              borderColor: 'var(--byline-border)',
              backgroundColor: 'var(--byline-bg-canvas)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          >
            <button
              type="button"
              data-testid="ai-thinking-toggle"
              aria-pressed={thinkingMode}
              onClick={() => setThinkingMode((prev) => !prev)}
              className="inline-flex items-center gap-2 text-xs cursor-pointer"
              style={{ color: 'var(--byline-fg-primary)' }}
            >
              <span
                className="inline-block w-2 h-2 rounded-full transition-colors"
                style={{
                  backgroundColor: thinkingMode
                    ? 'var(--byline-accent)'
                    : 'var(--byline-border-strong)',
                }}
              />
              <span className="font-medium">{t.ai.thinkingLabel}</span>
              <span
                className="hidden sm:inline text-[11px]"
                style={{ color: 'var(--byline-fg-muted)' }}
              >
                · {t.ai.thinkingHint}
              </span>
            </button>

            {aiStatus.serverKeyConfigured ? (
              <span
                data-testid="ai-server-ready-badge"
                className="byline-mono text-[10px]"
                style={{ color: 'var(--byline-accent)' }}
              >
                {t.ai.serverKeyReadyNote}
              </span>
            ) : (
              <button
                type="button"
                data-testid="ai-byok-toggle"
                onClick={() => setByokOpen((v) => !v)}
                className="inline-flex items-center gap-1 byline-mono text-[11px] cursor-pointer"
                style={{ color: 'var(--byline-fg-secondary)' }}
              >
                {byokOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
                <span>{t.ai.byokToggleLabel}</span>
              </button>
            )}
          </div>

          {/* Discreet Collapsible BYOK Drawer (hidden automatically when serverKeyConfigured === true) */}
          {!aiStatus.serverKeyConfigured && byokOpen && (
            <div
              data-testid="ai-byok-drawer"
              className="p-3 border space-y-2.5"
              style={{
                borderColor: 'var(--byline-border)',
                backgroundColor: 'var(--byline-bg-canvas)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span
                    className="block byline-mono text-[10px] mb-1"
                    style={{ color: 'var(--byline-fg-muted)' }}
                  >
                    {t.ai.providerLabel}
                  </span>
                  <select
                    data-testid="ai-provider-select"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as AiProviderId)}
                    className="w-full h-8 px-2 text-xs border focus:outline-none"
                    style={{
                      borderColor: 'var(--byline-border-strong)',
                      backgroundColor: 'var(--byline-bg-surface)',
                      color: 'var(--byline-fg-primary)',
                      borderRadius: 'var(--byline-radius-card)',
                    }}
                  >
                    <option value="deepseek">DeepSeek (api.deepseek.com)</option>
                    <option value="openai">OpenAI (api.openai.com)</option>
                    <option value="openrouter">OpenRouter (openrouter.ai)</option>
                  </select>
                </label>

                <label className="block">
                  <span
                    className="block byline-mono text-[10px] mb-1"
                    style={{ color: 'var(--byline-fg-muted)' }}
                  >
                    {t.ai.apiKeyLabel}
                  </span>
                  <input
                    data-testid="ai-api-key-input"
                    type="password"
                    autoComplete="off"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={t.ai.apiKeyPlaceholder}
                    className="w-full h-8 px-2.5 text-xs border focus:outline-none"
                    style={{
                      borderColor: 'var(--byline-border-strong)',
                      backgroundColor: 'var(--byline-bg-surface)',
                      color: 'var(--byline-fg-primary)',
                      borderRadius: 'var(--byline-radius-card)',
                    }}
                  />
                </label>
              </div>
              <p
                className="text-[11px] leading-relaxed m-0"
                style={{ color: 'var(--byline-fg-muted)' }}
              >
                {t.ai.byokLocalNotice}
              </p>
            </div>
          )}

          {/* Raw Notes Textarea */}
          <label className="block">
            <span
              className="block byline-mono text-[10px] uppercase tracking-[0.1em] mb-1.5"
              style={{ color: 'var(--byline-fg-muted)' }}
            >
              {t.ai.notesLabel}
            </span>
            <textarea
              data-testid="ai-raw-notes-input"
              rows={5}
              value={rawNotes}
              onChange={(e) => setRawNotes(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={t.ai.notesPlaceholder}
              className="w-full p-3 text-xs sm:text-[13px] leading-relaxed border focus:outline-none resize-y"
              style={{
                borderColor: 'var(--byline-border-strong)',
                backgroundColor: 'var(--byline-bg-canvas)',
                color: 'var(--byline-fg-primary)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            />
          </label>

          {notice && (
            <div
              data-testid={
                notice.kind === 'friendly'
                  ? 'ai-friendly-fallback'
                  : 'ai-error-notice'
              }
              className="text-xs leading-relaxed px-3 py-2.5 border"
              style={{
                borderColor:
                  notice.kind === 'friendly'
                    ? 'var(--byline-border-strong)'
                    : 'var(--byline-accent)',
                backgroundColor: 'var(--byline-bg-canvas)',
                color: 'var(--byline-fg-secondary)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              {notice.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span
              className="text-[11px] leading-snug max-w-[320px]"
              style={{ color: 'var(--byline-fg-muted)' }}
            >
              {t.ai.optionalNotice}
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xs border cursor-pointer"
                style={{
                  borderColor: 'var(--byline-border)',
                  backgroundColor: 'transparent',
                  color: 'var(--byline-fg-secondary)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
              >
                {t.ai.cancelBtn}
              </button>
              <button
                type="button"
                data-testid="ai-compose-submit"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--byline-accent)',
                  color: 'var(--byline-accent-on)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
              >
                <span>{t.ai.submitBtn}</span>
                <span className="byline-mono text-[10px] opacity-75">⌘↵</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(paletteNode, document.body);
}
