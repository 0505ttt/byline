'use client';

import { useState } from 'react';
import { LOCALE_META, LOCALES, useLocale, type Locale } from '@/core/i18n';

export type BlockAiAction =
  | 'polish'
  | 'condense'
  | 'upgrade'
  | 'translate'
  | 'custom';

export type UpgradeBlockTarget =
  | 'sticky-split'
  | 'metric-strip'
  | 'spotlight'
  | 'timeline'
  | 'switch-deck'
  | 'pull-quote';

export interface BlockAiTransformRequest {
  action: BlockAiAction;
  targetBlockType?: UpgradeBlockTarget;
  targetLocale?: Locale;
  customInstruction?: string;
}

const UPGRADE_TARGETS: UpgradeBlockTarget[] = [
  'sticky-split',
  'metric-strip',
  'spotlight',
  'timeline',
  'switch-deck',
  'pull-quote',
];

interface BlockAiActionBarProps {
  blockId: string;
  disabled?: boolean;
  onRunTransform: (req: BlockAiTransformRequest) => void;
}

export function BlockAiActionBar({
  blockId,
  disabled = false,
  onRunTransform,
}: BlockAiActionBarProps) {
  const { t } = useLocale();
  const [openMenu, setOpenMenu] = useState<'upgrade' | 'translate' | 'custom' | null>(null);
  const [customText, setCustomText] = useState('');

  const handleRunCustom = () => {
    const trimmed = customText.trim();
    if (!trimmed) return;
    setOpenMenu(null);
    setCustomText('');
    onRunTransform({ action: 'custom', customInstruction: trimmed });
  };

  return (
    <div
      data-testid={`block-ai-bar-${blockId}`}
      onClick={(e) => e.stopPropagation()}
      className="mt-3 pt-2.5 border-t"
      style={{ borderColor: 'var(--byline-border)' }}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className="byline-mono text-[10px] uppercase tracking-[0.1em] mr-1 inline-flex items-center gap-1.5"
          style={{ color: 'var(--byline-fg-muted)' }}
        >
          <span
            aria-hidden="true"
            className="inline-block w-2.5 h-px"
            style={{ backgroundColor: 'var(--byline-accent)' }}
          />
          {t.ai.blockBar.label}
        </span>

        <button
          type="button"
          disabled={disabled}
          data-testid={`block-ai-polish-${blockId}`}
          onClick={() => onRunTransform({ action: 'polish' })}
          className="px-2 py-0.5 text-[11px] border transition-colors cursor-pointer disabled:opacity-40"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-primary)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {t.ai.blockBar.polish}
        </button>

        <button
          type="button"
          disabled={disabled}
          data-testid={`block-ai-condense-${blockId}`}
          onClick={() => onRunTransform({ action: 'condense' })}
          className="px-2 py-0.5 text-[11px] border transition-colors cursor-pointer disabled:opacity-40"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-primary)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {t.ai.blockBar.condense}
        </button>

        <button
          type="button"
          disabled={disabled}
          data-testid={`block-ai-upgrade-toggle-${blockId}`}
          onClick={() => setOpenMenu((m) => (m === 'upgrade' ? null : 'upgrade'))}
          className="px-2 py-0.5 text-[11px] border transition-colors cursor-pointer disabled:opacity-40"
          style={{
            borderColor:
              openMenu === 'upgrade'
                ? 'var(--byline-accent)'
                : 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-primary)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {t.ai.blockBar.upgrade}
        </button>

        <button
          type="button"
          disabled={disabled}
          data-testid={`block-ai-translate-toggle-${blockId}`}
          onClick={() => setOpenMenu((m) => (m === 'translate' ? null : 'translate'))}
          className="px-2 py-0.5 text-[11px] border transition-colors cursor-pointer disabled:opacity-40"
          style={{
            borderColor:
              openMenu === 'translate'
                ? 'var(--byline-accent)'
                : 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-primary)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {t.ai.blockBar.translate}
        </button>

        <button
          type="button"
          disabled={disabled}
          data-testid={`block-ai-custom-toggle-${blockId}`}
          onClick={() => setOpenMenu((m) => (m === 'custom' ? null : 'custom'))}
          className="px-2 py-0.5 text-[11px] border transition-colors cursor-pointer disabled:opacity-40"
          style={{
            borderColor:
              openMenu === 'custom'
                ? 'var(--byline-accent)'
                : 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-secondary)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          ±
        </button>
      </div>

      {openMenu === 'upgrade' && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {UPGRADE_TARGETS.map((target) => (
            <button
              key={target}
              type="button"
              disabled={disabled}
              data-testid={`block-ai-upgrade-${target}`}
              onClick={() => {
                setOpenMenu(null);
                onRunTransform({ action: 'upgrade', targetBlockType: target });
              }}
              className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
              style={{
                borderColor: 'var(--byline-border-strong)',
                backgroundColor: 'var(--byline-bg-surface)',
                color: 'var(--byline-fg-primary)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              → {t.ai.blockBar.upgradeTargets[target]}
            </button>
          ))}
        </div>
      )}

      {openMenu === 'translate' && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {LOCALES.map((loc) => (
            <button
              key={loc}
              type="button"
              disabled={disabled}
              data-testid={`block-ai-translate-${loc}`}
              onClick={() => {
                setOpenMenu(null);
                onRunTransform({ action: 'translate', targetLocale: loc });
              }}
              className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
              style={{
                borderColor: 'var(--byline-border-strong)',
                backgroundColor: 'var(--byline-bg-surface)',
                color: 'var(--byline-fg-primary)',
                borderRadius: 'var(--byline-radius-card)',
              }}
            >
              {LOCALE_META[loc].label}
            </button>
          ))}
        </div>
      )}

      {openMenu === 'custom' && (
        <div className="mt-2 flex items-center gap-1.5">
          <input
            type="text"
            value={customText}
            data-testid={`block-ai-custom-input-${blockId}`}
            onChange={(e) => setCustomText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleRunCustom();
              }
            }}
            placeholder={t.ai.blockBar.customPlaceholder}
            className="flex-1 min-w-0 h-7 px-2 text-xs border focus:outline-none"
            style={{
              borderColor: 'var(--byline-border-strong)',
              backgroundColor: 'var(--byline-bg-canvas)',
              color: 'var(--byline-fg-primary)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          />
          <button
            type="button"
            disabled={disabled || !customText.trim()}
            data-testid={`block-ai-custom-submit-${blockId}`}
            onClick={handleRunCustom}
            className="h-7 px-2.5 text-[11px] font-medium cursor-pointer disabled:opacity-40"
            style={{
              backgroundColor: 'var(--byline-accent)',
              color: 'var(--byline-accent-on)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          >
            {t.ai.blockBar.customRun}
          </button>
        </div>
      )}
    </div>
  );
}
