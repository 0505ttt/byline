'use client';

import type { OutlineItem } from '@/core/dsl';
import { useLocale } from '@/core/i18n';

interface ChapterOutlineBarProps {
  items: OutlineItem[];
  activeBlockId: string | null;
  onJump: (item: OutlineItem) => void;
}

export function ChapterOutlineBar({
  items,
  activeBlockId,
  onJump,
}: ChapterOutlineBarProps) {
  const { t } = useLocale();
  if (items.length === 0) return null;

  return (
    <div
      aria-label={t.editor.outlineAria}
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-3 py-2 border-b border-black/10 bg-[#FAF9F7] shrink-0"
    >
      <span className="byline-mono text-[10px] uppercase tracking-[0.12em] text-[#8A847C] shrink-0 pr-1">
        {t.editor.outlineLabel}
      </span>
      {items.map((item) => {
        const isActive = item.blockId === activeBlockId;
        return (
          <button
            key={item.blockId}
            type="button"
            onClick={() => onJump(item)}
            className={`px-2 py-1 rounded text-[11px] whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              isActive
                ? 'bg-[#171614] text-[#FBF9F5] font-medium'
                : 'text-[#57534E] hover:bg-black/5'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
