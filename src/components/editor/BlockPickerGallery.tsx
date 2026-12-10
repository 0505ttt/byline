'use client';

import type { DirectiveBlockType } from '@/core/dsl';
import { getDictionary, useLocale, type Locale } from '@/core/i18n';

export interface BlockGalleryItem {
  type: DirectiveBlockType;
  label: string;
  description: string;
  hint: string;
  snippet: string;
}

export const ORDERED_BLOCK_TYPES: DirectiveBlockType[] = [
  'hero',
  'sticky-split',
  'spotlight',
  'timeline',
  'switch-deck',
  'metric-strip',
  'compare-slider',
  'bento-showcase',
  'pull-quote',
  'chapter-break',
];

export function getLocalizedBlockGallery(locale: Locale): BlockGalleryItem[] {
  const dict = getDictionary(locale);
  return ORDERED_BLOCK_TYPES.map((type) => {
    const item = dict.editor.slashBlocks[type];
    return {
      type,
      label: item.label,
      description: item.description,
      hint: item.hint,
      snippet: item.snippet,
    };
  });
}

function BlockWireframeThumb({ type }: { type: DirectiveBlockType }) {
  switch (type) {
    case 'hero':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="4" y1="5" x2="18" y2="5" stroke="currentColor" strokeWidth="1" opacity="0.55" />
          <line x1="4" y1="10" x2="36" y2="10" stroke="currentColor" strokeWidth="2" />
          <line x1="4" y1="14.5" x2="28" y2="14.5" stroke="currentColor" strokeWidth="1" opacity="0.6" />
          <rect x="4" y="18.5" width="40" height="10" rx="1" stroke="currentColor" strokeWidth="1" opacity="0.8" />
        </svg>
      );
    case 'sticky-split':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="22" height="24" rx="1" stroke="currentColor" strokeWidth="1.2" />
          <line x1="30" y1="7" x2="44" y2="7" stroke="currentColor" strokeWidth="1.5" />
          <line x1="30" y1="11" x2="42" y2="11" stroke="currentColor" strokeWidth="1" opacity="0.55" />
          <line x1="30" y1="18" x2="44" y2="18" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
          <line x1="30" y1="22" x2="40" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.45" />
        </svg>
      );
    case 'spotlight':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="40" height="24" rx="1" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="16" cy="14" r="3" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="16" cy="14" r="1" fill="currentColor" />
          <circle cx="32" cy="19" r="3" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
          <line x1="22" y1="10" x2="39" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        </svg>
      );
    case 'timeline':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="11" y1="5" x2="11" y2="27" stroke="currentColor" strokeWidth="1" opacity="0.45" />
          <line x1="11" y1="5" x2="11" y2="16" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="11" cy="7" r="2" fill="currentColor" />
          <circle cx="11" cy="16" r="2" fill="currentColor" />
          <circle cx="11" cy="25" r="2" stroke="currentColor" strokeWidth="1" />
          <rect x="19" y="5" width="25" height="22" rx="1" stroke="currentColor" strokeWidth="1" opacity="0.8" />
          <line x1="23" y1="11" x2="38" y2="11" stroke="currentColor" strokeWidth="1.4" />
          <line x1="23" y1="16" x2="35" y2="16" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        </svg>
      );
    case 'switch-deck':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="12" height="5" rx="1" fill="currentColor" opacity="0.85" />
          <rect x="18" y="4" width="12" height="5" rx="1" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <rect x="32" y="4" width="12" height="5" rx="1" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <rect x="4" y="12" width="40" height="16" rx="1" stroke="currentColor" strokeWidth="1.1" />
          <line x1="8" y1="17" x2="21" y2="17" stroke="currentColor" strokeWidth="1.4" />
          <rect x="26" y="15" width="14" height="10" rx="0.5" stroke="currentColor" strokeWidth="1" opacity="0.65" />
        </svg>
      );
    case 'metric-strip':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="4" y1="7" x2="44" y2="7" stroke="currentColor" strokeWidth="1" opacity="0.6" />
          <line x1="4" y1="25" x2="44" y2="25" stroke="currentColor" strokeWidth="1" opacity="0.6" />
          <line x1="17.5" y1="7" x2="17.5" y2="25" stroke="currentColor" strokeWidth="0.9" opacity="0.4" />
          <line x1="30.5" y1="7" x2="30.5" y2="25" stroke="currentColor" strokeWidth="0.9" opacity="0.4" />
          <line x1="7" y1="14" x2="14" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="20.5" y1="14" x2="27.5" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="33.5" y1="14" x2="41" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="7" y1="19" x2="13" y2="19" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <line x1="20.5" y1="19" x2="26.5" y2="19" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <line x1="33.5" y1="19" x2="39.5" y2="19" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        </svg>
      );
    case 'compare-slider':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="40" height="24" rx="1" stroke="currentColor" strokeWidth="1.1" />
          <rect x="4" y="4" width="20" height="24" fill="currentColor" opacity="0.12" />
          <line x1="24" y1="4" x2="24" y2="28" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="24" cy="16" r="3.5" fill="currentColor" />
        </svg>
      );
    case 'bento-showcase':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="24" height="14" rx="1" stroke="currentColor" strokeWidth="1.1" />
          <rect x="31" y="4" width="13" height="14" rx="1" stroke="currentColor" strokeWidth="1.1" opacity="0.7" />
          <rect x="4" y="21" width="40" height="7" rx="1" stroke="currentColor" strokeWidth="1.1" opacity="0.6" />
        </svg>
      );
    case 'pull-quote':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="8" y1="6" x2="8" y2="26" stroke="currentColor" strokeWidth="2" />
          <line x1="14" y1="11" x2="40" y2="11" stroke="currentColor" strokeWidth="1.6" />
          <line x1="14" y1="16" x2="36" y2="16" stroke="currentColor" strokeWidth="1.6" />
          <line x1="14" y1="22" x2="24" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        </svg>
      );
    case 'chapter-break':
      return (
        <svg viewBox="0 0 48 32" className="w-11 h-7 shrink-0" fill="none" aria-hidden="true">
          <line x1="4" y1="10" x2="12" y2="10" stroke="currentColor" strokeWidth="1.4" />
          <line x1="15" y1="10" x2="44" y2="10" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
          <line x1="4" y1="17" x2="32" y2="17" stroke="currentColor" strokeWidth="2" />
          <line x1="4" y1="22" x2="24" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        </svg>
      );
  }
}

interface BlockPickerGalleryProps {
  selectedIndex: number;
  onSelect: (item: BlockGalleryItem) => void;
  onHover: (index: number) => void;
  onClose: () => void;
}

export function BlockPickerGallery({
  selectedIndex,
  onSelect,
  onHover,
  onClose,
}: BlockPickerGalleryProps) {
  const { locale, t } = useLocale();
  const commands = getLocalizedBlockGallery(locale);

  return (
    <div
      role="listbox"
      aria-label={t.editor.slashMenuAria}
      data-testid="slash-command-menu"
      className="z-40 w-full max-w-[540px] rounded-lg border border-black/15 bg-white shadow-xl overflow-hidden text-[#171614]"
    >
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-black/10 bg-[#FAF9F7]">
        <span className="byline-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">
          {t.editor.slashMenuHeader}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="byline-mono text-[10px] text-[#737373] hover:text-[#171614] cursor-pointer px-1"
        >
          ESC
        </button>
      </div>

      <div className="max-h-[380px] overflow-y-auto p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {commands.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={item.type}
              type="button"
              role="option"
              aria-selected={isSelected}
              data-testid={`slash-item-${item.type}`}
              onMouseEnter={() => onHover(idx)}
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(item);
              }}
              className={`w-full text-left p-2.5 rounded border transition-colors cursor-pointer flex items-start gap-2.5 ${
                isSelected
                  ? 'bg-[#171614] text-[#FBF9F5] border-[#171614]'
                  : 'bg-white border-black/8 hover:bg-[#F7F7F5] hover:border-black/20'
              }`}
            >
              <div
                className={`p-1 rounded border shrink-0 mt-0.5 ${
                  isSelected
                    ? 'border-white/20 bg-white/10 text-[#FBF9F5]'
                    : 'border-black/10 bg-[#FAF9F7] text-[#171614]'
                }`}
              >
                <BlockWireframeThumb type={item.type} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold truncate">
                    {item.label}
                  </span>
                </div>
                <p
                  className={`mt-0.5 text-[11px] leading-snug line-clamp-2 ${
                    isSelected ? 'text-white/75' : 'text-[#57534E]'
                  }`}
                >
                  {item.hint}
                </p>
                <span
                  className={`mt-1 inline-block byline-mono text-[9.5px] ${
                    isSelected ? 'text-white/55' : 'text-[#8A847C]'
                  }`}
                >
                  :::{item.type}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
