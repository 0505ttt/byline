'use client';

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  duplicateBlockAt,
  insertBlockAt,
  moveBlock,
  removeBlockAt,
  serializeStoryDsl,
  updateBlockAt,
  updateDocumentFrontmatter,
  type AnnotatedSpotlightBlockNode,
  type BentoShowcaseBlockNode,
  type ChapterBreakBlockNode,
  type CompareSliderBlockNode,
  type EditorialSwitchBlockNode,
  type HeroBlockNode,
  type InteractiveTimelineBlockNode,
  type MetricStripBlockNode,
  type ProseBlockNode,
  type PullQuoteBlockNode,
  type StickySplitBlockNode,
  type StoryBlock,
  type StoryDocument,
  type ThemeId,
} from '@/core/dsl';
import { useLocale } from '@/core/i18n';
import { getThemeInlineStyle } from '@/core/themes';
import {
  BlockAiActionBar,
  type BlockAiTransformRequest,
} from './BlockAiActionBar';
import {
  BlockPickerGallery,
  type BlockGalleryItem,
} from './BlockPickerGallery';

interface BufferedInputProps {
  value: string;
  onChangeValue: (next: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
  ariaLabel?: string;
}

function BufferedInput({
  value,
  onChangeValue,
  placeholder,
  className,
  style,
  testId,
  ariaLabel,
}: BufferedInputProps) {
  const [focused, setFocused] = useState(false);
  const [local, setLocal] = useState(value);

  useEffect(() => {
    if (!focused) {
      setLocal(value);
    }
  }, [value, focused]);

  return (
    <input
      type="text"
      data-testid={testId}
      aria-label={ariaLabel}
      value={focused ? local : value}
      placeholder={placeholder}
      onFocus={() => {
        setFocused(true);
        setLocal(value);
      }}
      onBlur={() => setFocused(false)}
      onChange={(e) => {
        const next = e.target.value;
        setLocal(next);
        onChangeValue(next);
      }}
      className={className}
      style={style}
    />
  );
}

interface BufferedTextareaProps {
  value: string;
  onChangeValue: (next: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
  ariaLabel?: string;
}

function BufferedTextarea({
  value,
  onChangeValue,
  placeholder,
  rows = 3,
  className,
  style,
  testId,
  ariaLabel,
}: BufferedTextareaProps) {
  const [focused, setFocused] = useState(false);
  const [local, setLocal] = useState(value);

  useEffect(() => {
    if (!focused) {
      setLocal(value);
    }
  }, [value, focused]);

  return (
    <textarea
      rows={rows}
      data-testid={testId}
      aria-label={ariaLabel}
      value={focused ? local : value}
      placeholder={placeholder}
      onFocus={() => {
        setFocused(true);
        setLocal(value);
      }}
      onBlur={() => setFocused(false)}
      onChange={(e) => {
        const next = e.target.value;
        setLocal(next);
        onChangeValue(next);
      }}
      className={className}
      style={style}
    />
  );
}

async function uploadMediaFile(file: File): Promise<string | null> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { url?: string };
  return data.url ?? null;
}

function CompactMediaSlot({
  media,
  label,
  onChangeMedia,
}: {
  media?: string;
  label: string;
  onChangeMedia: (url: string) => void;
}) {
  const { t } = useLocale();
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file);
      if (url) onChangeMedia(url);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void handleFile(e.dataTransfer.files?.[0]);
      }}
      className="flex items-center gap-2.5 p-2 border"
      style={{
        borderColor: 'var(--byline-border)',
        backgroundColor: 'var(--byline-bg-canvas)',
        borderRadius: 'var(--byline-radius-card)',
      }}
    >
      <div
        className="w-16 h-10 shrink-0 overflow-hidden border flex items-center justify-center"
        style={{
          borderColor: 'var(--byline-border)',
          backgroundColor: 'var(--byline-bg-surface)',
          borderRadius: 'var(--byline-radius-card)',
        }}
      >
        {media ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media} alt={label} className="w-full h-full object-cover" />
        ) : (
          <ImagePlus
            className="w-3.5 h-3.5"
            style={{ color: 'var(--byline-fg-muted)' }}
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div
          className="byline-mono text-[10px] truncate"
          style={{ color: 'var(--byline-fg-muted)' }}
        >
          {label}
        </div>
        <button
          type="button"
          disabled={uploading}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] border cursor-pointer disabled:opacity-50"
          style={{
            borderColor: 'var(--byline-border-strong)',
            color: 'var(--byline-fg-primary)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {uploading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <ImagePlus className="w-3 h-3" />
          )}
          <span>{media ? t.editor.beats.replaceImage : t.editor.beats.uploadImage}</span>
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}

function SpotlightCardEditor({
  block,
  onUpdate,
}: {
  block: AnnotatedSpotlightBlockNode;
  onUpdate: (next: AnnotatedSpotlightBlockNode) => void;
}) {
  const { t } = useLocale();
  const [selectedPin, setSelectedPin] = useState(0);
  const [draggingPin, setDraggingPin] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const safePin = Math.min(selectedPin, Math.max(0, block.spots.length - 1));
  const currentSpot = block.spots[safePin];

  const computeCoords = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.round(
      Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100))
    );
    const y = Math.round(
      Math.max(4, Math.min(96, ((clientY - rect.top) / rect.height) * 100))
    );
    return { x, y };
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (draggingPin !== null) return;
    if ((e.target as HTMLElement).closest('[data-spotlight-editor-pin]')) return;
    const coords = computeCoords(e.clientX, e.clientY);
    if (!coords) return;

    const nextIdx = block.spots.length;
    const label = String(nextIdx + 1).padStart(2, '0');
    const nextSpots = [
      ...block.spots,
      {
        x: coords.x,
        y: coords.y,
        label,
        title: `${t.editor.beats.spotlightPinTitle} ${label}`,
        body: t.editor.beats.spotlightPinBody,
      },
    ];
    onUpdate({ ...block, spots: nextSpots });
    setSelectedPin(nextIdx);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingPin === null) return;
    const coords = computeCoords(e.clientX, e.clientY);
    if (!coords) return;
    const nextSpots = block.spots.map((s, idx) =>
      idx === draggingPin ? { ...s, x: coords.x, y: coords.y } : s
    );
    onUpdate({ ...block, spots: nextSpots });
  };

  const handlePointerUp = () => {
    if (draggingPin !== null) {
      setDraggingPin(null);
    }
  };

  const inputStyle = {
    borderColor: 'var(--byline-border)',
    backgroundColor: 'var(--byline-bg-canvas)',
    color: 'var(--byline-fg-primary)',
    borderRadius: 'var(--byline-radius-card)',
  };

  return (
    <div className="space-y-2.5">
      <BufferedInput
        value={block.title ?? ''}
        onChangeValue={(v) => onUpdate({ ...block, title: v || undefined })}
        placeholder={t.editor.beats.titleLabel}
        className="w-full h-8 px-2.5 text-sm font-medium border focus:outline-none"
        style={inputStyle}
      />

      <CompactMediaSlot
        media={block.media}
        label="Spotlight Plate"
        onChangeMedia={(url) => onUpdate({ ...block, media: url })}
      />

      {/* Interactive visual hotspot mini-canvas (click to add pin, drag to move pin) */}
      <div>
        <div
          ref={stageRef}
          data-testid="beat-spotlight-canvas"
          onClick={handleStageClick}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative w-full aspect-[16/10] overflow-hidden border cursor-crosshair select-none touch-none"
          style={{
            borderColor: 'var(--byline-border-strong)',
            backgroundColor: 'var(--byline-bg-canvas)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {block.media ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={block.media}
              alt={block.title || 'Spotlight preview'}
              draggable={false}
              className="w-full h-full object-cover pointer-events-none"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center byline-mono text-[10px] opacity-50">
              CLICK TO PLACE PIN
            </div>
          )}

          {block.spots.map((spot, idx) => {
            const active = idx === safePin;
            const badge = spot.label || String(idx + 1).padStart(2, '0');
            return (
              <button
                key={idx}
                type="button"
                data-spotlight-editor-pin={idx}
                data-testid={`beat-spotlight-pin-${idx}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelectedPin(idx);
                  setDraggingPin(idx);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPin(idx);
                }}
                style={{
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: active
                    ? 'var(--byline-accent)'
                    : 'var(--byline-bg-canvas)',
                  color: active
                    ? 'var(--byline-accent-on)'
                    : 'var(--byline-fg-primary)',
                  borderColor: active
                    ? 'var(--byline-accent)'
                    : 'var(--byline-border-strong)',
                }}
                className="absolute w-6 h-6 rounded-full border byline-mono text-[10px] font-semibold flex items-center justify-center shadow-md cursor-grab active:cursor-grabbing"
              >
                {badge}
              </button>
            );
          })}
        </div>
        <p
          className="mt-1 byline-mono text-[10px]"
          style={{ color: 'var(--byline-fg-muted)' }}
        >
          {t.editor.beats.spotlightHint}
        </p>
      </div>

      {/* Pin selector strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {block.spots.map((spot, idx) => (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedPin(idx);
            }}
            className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
            style={{
              borderColor:
                idx === safePin ? 'var(--byline-accent)' : 'var(--byline-border)',
              backgroundColor:
                idx === safePin
                  ? 'var(--byline-accent)'
                  : 'var(--byline-bg-canvas)',
              color:
                idx === safePin
                  ? 'var(--byline-accent-on)'
                  : 'var(--byline-fg-secondary)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          >
            {spot.label || String(idx + 1).padStart(2, '0')} · {Math.round(spot.x)}%,
            {Math.round(spot.y)}%
          </button>
        ))}
      </div>

      {currentSpot && (
        <div
          className="p-2.5 border space-y-2"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <BufferedInput
              value={currentSpot.title}
              onChangeValue={(v) => {
                const nextSpots = block.spots.map((s, idx) =>
                  idx === safePin ? { ...s, title: v } : s
                );
                onUpdate({ ...block, spots: nextSpots });
              }}
              placeholder={t.editor.beats.spotlightPinTitle}
              className="flex-1 h-7 px-2 text-xs font-medium border focus:outline-none"
              style={inputStyle}
            />
            {block.spots.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const nextSpots = block.spots.filter((_, idx) => idx !== safePin);
                  onUpdate({ ...block, spots: nextSpots });
                  setSelectedPin(Math.max(0, safePin - 1));
                }}
                className="px-2 h-7 text-[10px] border cursor-pointer"
                style={{
                  borderColor: 'var(--byline-border)',
                  color: 'var(--byline-fg-muted)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
              >
                {t.editor.beats.removeItem}
              </button>
            )}
          </div>
          <BufferedTextarea
            rows={2}
            value={currentSpot.body}
            onChangeValue={(v) => {
              const nextSpots = block.spots.map((s, idx) =>
                idx === safePin ? { ...s, body: v } : s
              );
              onUpdate({ ...block, spots: nextSpots });
            }}
            placeholder={t.editor.beats.spotlightPinBody}
            className="w-full p-2 text-xs leading-relaxed border focus:outline-none resize-none"
            style={inputStyle}
          />
        </div>
      )}
    </div>
  );
}

function StickySplitCardEditor({
  block,
  onUpdate,
}: {
  block: StickySplitBlockNode;
  onUpdate: (next: StickySplitBlockNode) => void;
}) {
  const { t } = useLocale();
  const [stepIdx, setStepIdx] = useState(0);
  const safeIdx = Math.min(stepIdx, Math.max(0, block.steps.length - 1));
  const step = block.steps[safeIdx];

  const inputStyle = {
    borderColor: 'var(--byline-border)',
    backgroundColor: 'var(--byline-bg-canvas)',
    color: 'var(--byline-fg-primary)',
    borderRadius: 'var(--byline-radius-card)',
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex p-0.5 border"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {(['media-left', 'media-right'] as const).map((layout) => {
            const active = block.layout === layout;
            return (
              <button
                key={layout}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdate({ ...block, layout });
                }}
                className="px-2 py-0.5 text-[11px] cursor-pointer"
                style={{
                  backgroundColor: active
                    ? 'var(--byline-accent)'
                    : 'transparent',
                  color: active
                    ? 'var(--byline-accent-on)'
                    : 'var(--byline-fg-secondary)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
              >
                {layout === 'media-left'
                  ? t.editor.beats.mediaLeft
                  : t.editor.beats.mediaRight}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            const nextSteps = [
              ...block.steps,
              {
                tag: `STEP 0${block.steps.length + 1}`,
                title: `${t.editor.beats.titleLabel} ${block.steps.length + 1}`,
                body: '',
              },
            ];
            onUpdate({ ...block, steps: nextSteps });
            setStepIdx(nextSteps.length - 1);
          }}
          className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
          style={inputStyle}
        >
          {t.editor.beats.addStep}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {block.steps.map((s, idx) => (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStepIdx(idx);
            }}
            className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
            style={{
              borderColor:
                idx === safeIdx ? 'var(--byline-accent)' : 'var(--byline-border)',
              backgroundColor:
                idx === safeIdx
                  ? 'var(--byline-accent)'
                  : 'var(--byline-bg-canvas)',
              color:
                idx === safeIdx
                  ? 'var(--byline-accent-on)'
                  : 'var(--byline-fg-secondary)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          >
            0{idx + 1} · {s.title.slice(0, 10)}
          </button>
        ))}
      </div>

      {step && (
        <div className="space-y-2">
          <BufferedInput
            value={step.title}
            onChangeValue={(v) => {
              const nextSteps = block.steps.map((s, idx) =>
                idx === safeIdx ? { ...s, title: v } : s
              );
              onUpdate({ ...block, steps: nextSteps });
            }}
            placeholder={t.editor.beats.titleLabel}
            className="w-full h-8 px-2.5 text-xs font-medium border focus:outline-none"
            style={inputStyle}
          />
          <BufferedTextarea
            rows={2}
            value={step.body}
            onChangeValue={(v) => {
              const nextSteps = block.steps.map((s, idx) =>
                idx === safeIdx ? { ...s, body: v } : s
              );
              onUpdate({ ...block, steps: nextSteps });
            }}
            placeholder={t.editor.beats.bodyLabel}
            className="w-full p-2 text-xs leading-relaxed border focus:outline-none resize-none"
            style={inputStyle}
          />
          <CompactMediaSlot
            media={step.media}
            label={step.tag || `Step 0${safeIdx + 1}`}
            onChangeMedia={(url) => {
              const nextSteps = block.steps.map((s, idx) =>
                idx === safeIdx ? { ...s, media: url } : s
              );
              onUpdate({ ...block, steps: nextSteps });
            }}
          />
        </div>
      )}
    </div>
  );
}

function TimelineCardEditor({
  block,
  onUpdate,
}: {
  block: InteractiveTimelineBlockNode;
  onUpdate: (next: InteractiveTimelineBlockNode) => void;
}) {
  const { t } = useLocale();
  const [itemIdx, setItemIdx] = useState(0);
  const safeIdx = Math.min(itemIdx, Math.max(0, block.items.length - 1));
  const item = block.items[safeIdx];

  const inputStyle = {
    borderColor: 'var(--byline-border)',
    backgroundColor: 'var(--byline-bg-canvas)',
    color: 'var(--byline-fg-primary)',
    borderRadius: 'var(--byline-radius-card)',
  };

  return (
    <div className="space-y-2.5">
      <BufferedInput
        value={block.title ?? ''}
        onChangeValue={(v) => onUpdate({ ...block, title: v || undefined })}
        placeholder={t.editor.beats.titleLabel}
        className="w-full h-8 px-2.5 text-sm font-medium border focus:outline-none"
        style={inputStyle}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        {block.items.map((it, idx) => (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setItemIdx(idx);
            }}
            className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
            style={{
              borderColor:
                idx === safeIdx ? 'var(--byline-accent)' : 'var(--byline-border)',
              backgroundColor:
                idx === safeIdx
                  ? 'var(--byline-accent)'
                  : 'var(--byline-bg-canvas)',
              color:
                idx === safeIdx
                  ? 'var(--byline-accent-on)'
                  : 'var(--byline-fg-secondary)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          >
            {it.date}
          </button>
        ))}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            const nextItems = [
              ...block.items,
              {
                date: `DAY ${(block.items.length + 1) * 10}`,
                title: t.editor.beats.titleLabel,
                body: '',
              },
            ];
            onUpdate({ ...block, items: nextItems });
            setItemIdx(nextItems.length - 1);
          }}
          className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
          style={inputStyle}
        >
          {t.editor.beats.addMilestone}
        </button>
      </div>

      {item && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <BufferedInput
              value={item.date}
              onChangeValue={(v) => {
                const next = block.items.map((x, i) =>
                  i === safeIdx ? { ...x, date: v } : x
                );
                onUpdate({ ...block, items: next });
              }}
              placeholder={t.editor.beats.dateLabel}
              className="h-7 px-2 text-xs byline-mono border focus:outline-none"
              style={inputStyle}
            />
            <BufferedInput
              value={item.metric ?? ''}
              onChangeValue={(v) => {
                const next = block.items.map((x, i) =>
                  i === safeIdx ? { ...x, metric: v || undefined } : x
                );
                onUpdate({ ...block, items: next });
              }}
              placeholder={t.editor.beats.metricValueLabel}
              className="h-7 px-2 text-xs byline-mono border focus:outline-none"
              style={inputStyle}
            />
          </div>
          <BufferedInput
            value={item.title}
            onChangeValue={(v) => {
              const next = block.items.map((x, i) =>
                i === safeIdx ? { ...x, title: v } : x
              );
              onUpdate({ ...block, items: next });
            }}
            placeholder={t.editor.beats.titleLabel}
            className="w-full h-8 px-2.5 text-xs font-medium border focus:outline-none"
            style={inputStyle}
          />
          <BufferedTextarea
            rows={2}
            value={item.body}
            onChangeValue={(v) => {
              const next = block.items.map((x, i) =>
                i === safeIdx ? { ...x, body: v } : x
              );
              onUpdate({ ...block, items: next });
            }}
            placeholder={t.editor.beats.bodyLabel}
            className="w-full p-2 text-xs leading-relaxed border focus:outline-none resize-none"
            style={inputStyle}
          />
          <CompactMediaSlot
            media={item.media}
            label={item.date}
            onChangeMedia={(url) => {
              const next = block.items.map((x, i) =>
                i === safeIdx ? { ...x, media: url } : x
              );
              onUpdate({ ...block, items: next });
            }}
          />
        </div>
      )}
    </div>
  );
}

function SwitchDeckCardEditor({
  block,
  onUpdate,
}: {
  block: EditorialSwitchBlockNode;
  onUpdate: (next: EditorialSwitchBlockNode) => void;
}) {
  const { t } = useLocale();
  const [tabIdx, setTabIdx] = useState(0);
  const safeIdx = Math.min(tabIdx, Math.max(0, block.tabs.length - 1));
  const tab = block.tabs[safeIdx];

  const inputStyle = {
    borderColor: 'var(--byline-border)',
    backgroundColor: 'var(--byline-bg-canvas)',
    color: 'var(--byline-fg-primary)',
    borderRadius: 'var(--byline-radius-card)',
  };

  return (
    <div className="space-y-2.5">
      <BufferedInput
        value={block.title ?? ''}
        onChangeValue={(v) => onUpdate({ ...block, title: v || undefined })}
        placeholder={t.editor.beats.titleLabel}
        className="w-full h-8 px-2.5 text-sm font-medium border focus:outline-none"
        style={inputStyle}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        {block.tabs.map((tb, idx) => (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setTabIdx(idx);
            }}
            className="px-2 py-0.5 text-[11px] border cursor-pointer"
            style={{
              borderColor:
                idx === safeIdx ? 'var(--byline-accent)' : 'var(--byline-border)',
              backgroundColor:
                idx === safeIdx
                  ? 'var(--byline-accent)'
                  : 'var(--byline-bg-canvas)',
              color:
                idx === safeIdx
                  ? 'var(--byline-accent-on)'
                  : 'var(--byline-fg-secondary)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          >
            {tb.label}
          </button>
        ))}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            const nextTabs = [
              ...block.tabs,
              {
                label: `Tab ${block.tabs.length + 1}`,
                title: t.editor.beats.titleLabel,
                body: '',
              },
            ];
            onUpdate({ ...block, tabs: nextTabs });
            setTabIdx(nextTabs.length - 1);
          }}
          className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
          style={inputStyle}
        >
          {t.editor.beats.addTab}
        </button>
      </div>

      {tab && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <BufferedInput
              value={tab.label}
              onChangeValue={(v) => {
                const next = block.tabs.map((x, i) =>
                  i === safeIdx ? { ...x, label: v } : x
                );
                onUpdate({ ...block, tabs: next });
              }}
              placeholder={t.editor.beats.tabLabelField}
              className="h-7 px-2 text-xs border focus:outline-none"
              style={inputStyle}
            />
            <BufferedInput
              value={tab.metric ?? ''}
              onChangeValue={(v) => {
                const next = block.tabs.map((x, i) =>
                  i === safeIdx ? { ...x, metric: v || undefined } : x
                );
                onUpdate({ ...block, tabs: next });
              }}
              placeholder={t.editor.beats.metricValueLabel}
              className="h-7 px-2 text-xs byline-mono border focus:outline-none"
              style={inputStyle}
            />
          </div>
          <BufferedInput
            value={tab.title}
            onChangeValue={(v) => {
              const next = block.tabs.map((x, i) =>
                i === safeIdx ? { ...x, title: v } : x
              );
              onUpdate({ ...block, tabs: next });
            }}
            placeholder={t.editor.beats.titleLabel}
            className="w-full h-8 px-2.5 text-xs font-medium border focus:outline-none"
            style={inputStyle}
          />
          <BufferedTextarea
            rows={2}
            value={tab.body}
            onChangeValue={(v) => {
              const next = block.tabs.map((x, i) =>
                i === safeIdx ? { ...x, body: v } : x
              );
              onUpdate({ ...block, tabs: next });
            }}
            placeholder={t.editor.beats.bodyLabel}
            className="w-full p-2 text-xs leading-relaxed border focus:outline-none resize-none"
            style={inputStyle}
          />
          <CompactMediaSlot
            media={tab.media}
            label={tab.label}
            onChangeMedia={(url) => {
              const next = block.tabs.map((x, i) =>
                i === safeIdx ? { ...x, media: url } : x
              );
              onUpdate({ ...block, tabs: next });
            }}
          />
        </div>
      )}
    </div>
  );
}

interface BeatsVisualEditorProps {
  document: StoryDocument;
  theme: ThemeId;
  activeBlockId: string | null;
  aiBusy?: boolean;
  scrollRef: RefObject<HTMLDivElement | null>;
  onChangeDsl: (nextDsl: string) => void;
  onSelectBlock: (blockId: string) => void;
  onRunBlockAi: (blockIndex: number, block: StoryBlock, req: BlockAiTransformRequest) => void;
}

export function BeatsVisualEditor({
  document,
  theme,
  activeBlockId,
  aiBusy = false,
  scrollRef,
  onChangeDsl,
  onSelectBlock,
  onRunBlockAi,
}: BeatsVisualEditorProps) {
  const { locale, t } = useLocale();
  const [pickerInsertIdx, setPickerInsertIdx] = useState<number | null>(null);
  const [pickerSelectedIdx, setPickerSelectedIdx] = useState(0);
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const themeStyle = getThemeInlineStyle(theme, locale);

  const commitDoc = (nextDoc: StoryDocument) => {
    onChangeDsl(serializeStoryDsl(nextDoc));
  };

  const handleInsertGalleryItem = (item: BlockGalleryItem) => {
    if (pickerInsertIdx === null) return;
    const nextDoc = insertBlockAt(document, pickerInsertIdx, item.snippet);
    const insertedBlock = nextDoc.blocks[pickerInsertIdx];
    commitDoc(nextDoc);
    setPickerInsertIdx(null);
    if (insertedBlock) {
      onSelectBlock(insertedBlock.id);
    }
  };

  const renderBlockFields = (block: StoryBlock, idx: number) => {
    const updateSelf = (nextBlock: StoryBlock) => {
      commitDoc(updateBlockAt(document, idx, nextBlock));
    };

    const inputStyle = {
      borderColor: 'var(--byline-border)',
      backgroundColor: 'var(--byline-bg-canvas)',
      color: 'var(--byline-fg-primary)',
      borderRadius: 'var(--byline-radius-card)',
    };

    switch (block.type) {
      case 'hero': {
        const b = block as HeroBlockNode;
        return (
          <div className="space-y-2">
            <BufferedInput
              testId={`beat-input-title-${b.id}`}
              value={b.title}
              onChangeValue={(v) => updateSelf({ ...b, title: v })}
              placeholder={t.editor.beats.titleLabel}
              className="w-full h-9 px-2.5 text-sm font-semibold border focus:outline-none"
              style={inputStyle}
            />
            <BufferedTextarea
              testId={`beat-input-subtitle-${b.id}`}
              rows={2}
              value={b.subtitle}
              onChangeValue={(v) => updateSelf({ ...b, subtitle: v })}
              placeholder={t.editor.beats.subtitleLabel}
              className="w-full p-2 text-xs leading-relaxed border focus:outline-none resize-none"
              style={inputStyle}
            />
            <div className="grid grid-cols-2 gap-2">
              <BufferedInput
                value={b.eyebrow}
                onChangeValue={(v) => updateSelf({ ...b, eyebrow: v })}
                placeholder={t.editor.beats.eyebrowLabel}
                className="h-7 px-2 text-[11px] byline-mono border focus:outline-none"
                style={inputStyle}
              />
              <BufferedInput
                value={b.meta}
                onChangeValue={(v) => updateSelf({ ...b, meta: v })}
                placeholder={t.editor.beats.metaLabel}
                className="h-7 px-2 text-[11px] byline-mono border focus:outline-none"
                style={inputStyle}
              />
            </div>
            <CompactMediaSlot
              media={b.media}
              label="Hero Plate"
              onChangeMedia={(url) => updateSelf({ ...b, media: url })}
            />
          </div>
        );
      }

      case 'sticky-split':
        return (
          <StickySplitCardEditor
            block={block as StickySplitBlockNode}
            onUpdate={updateSelf}
          />
        );

      case 'spotlight':
        return (
          <SpotlightCardEditor
            block={block as AnnotatedSpotlightBlockNode}
            onUpdate={updateSelf}
          />
        );

      case 'timeline':
        return (
          <TimelineCardEditor
            block={block as InteractiveTimelineBlockNode}
            onUpdate={updateSelf}
          />
        );

      case 'switch-deck':
        return (
          <SwitchDeckCardEditor
            block={block as EditorialSwitchBlockNode}
            onUpdate={updateSelf}
          />
        );

      case 'metric-strip': {
        const b = block as MetricStripBlockNode;
        return (
          <div className="space-y-2">
            {b.items.map((item, i) => (
              <div key={i} className="grid grid-cols-12 gap-1.5 items-center">
                <BufferedInput
                  value={item.value}
                  onChangeValue={(v) => {
                    const next = b.items.map((x, xi) =>
                      xi === i ? { ...x, value: v } : x
                    );
                    updateSelf({ ...b, items: next });
                  }}
                  placeholder="10,420"
                  className="col-span-3 h-7 px-2 text-xs byline-mono font-semibold border focus:outline-none"
                  style={inputStyle}
                />
                <BufferedInput
                  value={item.label}
                  onChangeValue={(v) => {
                    const next = b.items.map((x, xi) =>
                      xi === i ? { ...x, label: v } : x
                    );
                    updateSelf({ ...b, items: next });
                  }}
                  placeholder={t.editor.beats.metricTagLabel}
                  className="col-span-5 h-7 px-2 text-xs border focus:outline-none"
                  style={inputStyle}
                />
                <BufferedInput
                  value={item.delta ?? ''}
                  onChangeValue={(v) => {
                    const next = b.items.map((x, xi) =>
                      xi === i ? { ...x, delta: v || undefined } : x
                    );
                    updateSelf({ ...b, items: next });
                  }}
                  placeholder="+120%"
                  className="col-span-4 h-7 px-2 text-[11px] byline-mono border focus:outline-none"
                  style={inputStyle}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                updateSelf({
                  ...b,
                  items: [
                    ...b.items,
                    { value: '99%', label: t.editor.beats.metricTagLabel },
                  ],
                });
              }}
              className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
              style={inputStyle}
            >
              {t.editor.beats.addMetric}
            </button>
          </div>
        );
      }

      case 'compare-slider': {
        const b = block as CompareSliderBlockNode;
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <CompactMediaSlot
                  media={b.beforeMedia}
                  label="Before"
                  onChangeMedia={(url) => updateSelf({ ...b, beforeMedia: url })}
                />
                <BufferedInput
                  value={b.beforeLabel}
                  onChangeValue={(v) => updateSelf({ ...b, beforeLabel: v })}
                  placeholder={t.editor.beats.beforeLabel}
                  className="w-full h-7 px-2 text-[11px] border focus:outline-none"
                  style={inputStyle}
                />
              </div>
              <div className="space-y-1.5">
                <CompactMediaSlot
                  media={b.afterMedia}
                  label="After"
                  onChangeMedia={(url) => updateSelf({ ...b, afterMedia: url })}
                />
                <BufferedInput
                  value={b.afterLabel}
                  onChangeValue={(v) => updateSelf({ ...b, afterLabel: v })}
                  placeholder={t.editor.beats.afterLabel}
                  className="w-full h-7 px-2 text-[11px] border focus:outline-none"
                  style={inputStyle}
                />
              </div>
            </div>
            <BufferedInput
              value={b.caption ?? ''}
              onChangeValue={(v) => updateSelf({ ...b, caption: v || undefined })}
              placeholder={t.editor.beats.captionLabel}
              className="w-full h-7 px-2 text-[11px] border focus:outline-none"
              style={inputStyle}
            />
          </div>
        );
      }

      case 'bento-showcase': {
        const b = block as BentoShowcaseBlockNode;
        return (
          <div className="space-y-2">
            {b.items.map((item, i) => (
              <div
                key={i}
                className="p-2 border space-y-1.5"
                style={{
                  borderColor: 'var(--byline-border)',
                  backgroundColor: 'var(--byline-bg-canvas)',
                  borderRadius: 'var(--byline-radius-card)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <BufferedInput
                    value={item.title}
                    onChangeValue={(v) => {
                      const next = b.items.map((x, xi) =>
                        xi === i ? { ...x, title: v } : x
                      );
                      updateSelf({ ...b, items: next });
                    }}
                    placeholder={t.editor.beats.titleLabel}
                    className="flex-1 h-7 px-2 text-xs font-medium border focus:outline-none"
                    style={inputStyle}
                  />
                  <div
                    className="inline-flex p-0.5 border shrink-0"
                    style={{
                      borderColor: 'var(--byline-border)',
                      borderRadius: 'var(--byline-radius-card)',
                    }}
                  >
                    {(['wide', 'normal'] as const).map((span) => (
                      <button
                        key={span}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const next = b.items.map((x, xi) =>
                            xi === i ? { ...x, span } : x
                          );
                          updateSelf({ ...b, items: next });
                        }}
                        className="px-1.5 py-0.5 text-[10px] cursor-pointer"
                        style={{
                          backgroundColor:
                            item.span === span
                              ? 'var(--byline-accent)'
                              : 'transparent',
                          color:
                            item.span === span
                              ? 'var(--byline-accent-on)'
                              : 'var(--byline-fg-secondary)',
                          borderRadius: 'var(--byline-radius-card)',
                        }}
                      >
                        {span === 'wide'
                          ? t.editor.beats.spanWide
                          : t.editor.beats.spanNormal}
                      </button>
                    ))}
                  </div>
                </div>
                <CompactMediaSlot
                  media={item.media}
                  label={`Plate 0${i + 1}`}
                  onChangeMedia={(url) => {
                    const next = b.items.map((x, xi) =>
                      xi === i ? { ...x, media: url } : x
                    );
                    updateSelf({ ...b, items: next });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                updateSelf({
                  ...b,
                  items: [
                    ...b.items,
                    {
                      media: '/demo/bento-type-scale.webp',
                      title: `Plate 0${b.items.length + 1}`,
                      span: 'normal',
                    },
                  ],
                });
              }}
              className="px-2 py-0.5 text-[11px] byline-mono border cursor-pointer"
              style={inputStyle}
            >
              {t.editor.beats.addCard}
            </button>
          </div>
        );
      }

      case 'pull-quote': {
        const b = block as PullQuoteBlockNode;
        return (
          <div className="space-y-2">
            <BufferedTextarea
              testId={`beat-input-quote-${b.id}`}
              rows={2}
              value={b.quote}
              onChangeValue={(v) => updateSelf({ ...b, quote: v })}
              placeholder={t.editor.beats.quoteLabel}
              className="w-full p-2.5 text-sm leading-relaxed border focus:outline-none resize-none"
              style={inputStyle}
            />
            <div className="grid grid-cols-2 gap-2">
              <BufferedInput
                value={b.author ?? ''}
                onChangeValue={(v) => updateSelf({ ...b, author: v || undefined })}
                placeholder={t.editor.beats.authorLabel}
                className="h-7 px-2 text-xs border focus:outline-none"
                style={inputStyle}
              />
              <BufferedInput
                value={b.role ?? ''}
                onChangeValue={(v) => updateSelf({ ...b, role: v || undefined })}
                placeholder={t.editor.beats.roleLabel}
                className="h-7 px-2 text-xs border focus:outline-none"
                style={inputStyle}
              />
            </div>
          </div>
        );
      }

      case 'chapter-break': {
        const b = block as ChapterBreakBlockNode;
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-12 gap-2">
              <BufferedInput
                value={b.number}
                onChangeValue={(v) => updateSelf({ ...b, number: v })}
                placeholder="01"
                className="col-span-3 h-8 px-2 text-xs byline-mono border focus:outline-none"
                style={inputStyle}
              />
              <BufferedInput
                testId={`beat-input-title-${b.id}`}
                value={b.title}
                onChangeValue={(v) => updateSelf({ ...b, title: v })}
                placeholder={t.editor.beats.titleLabel}
                className="col-span-9 h-8 px-2.5 text-sm font-medium border focus:outline-none"
                style={inputStyle}
              />
            </div>
            <BufferedInput
              value={b.subtitle ?? ''}
              onChangeValue={(v) => updateSelf({ ...b, subtitle: v || undefined })}
              placeholder={t.editor.beats.subtitleLabel}
              className="w-full h-7 px-2 text-xs border focus:outline-none"
              style={inputStyle}
            />
          </div>
        );
      }

      case 'prose': {
        const b = block as ProseBlockNode;
        return (
          <BufferedTextarea
            testId={`beat-input-prose-${b.id}`}
            rows={3}
            value={b.markdown}
            onChangeValue={(v) => updateSelf({ ...b, markdown: v })}
            placeholder={t.editor.beats.prosePlaceholder}
            className="w-full p-2.5 text-xs leading-[1.75] border focus:outline-none resize-y"
            style={inputStyle}
          />
        );
      }
    }
  };

  const getBlockLabel = (block: StoryBlock): string => {
    if (block.type === 'prose') return t.editor.beats.proseLabel;
    return t.editor.slashBlocks[block.type]?.label ?? block.type;
  };

  return (
    <div
      ref={scrollRef}
      data-testid="beats-visual-editor"
      style={themeStyle}
      className="flex-1 min-h-0 overflow-y-auto px-3.5 sm:px-4 py-4 space-y-2"
    >
      {/* Compact Story Frontmatter Card */}
      <div
        className="p-3.5 border space-y-2"
        style={{
          borderColor: 'var(--byline-border)',
          backgroundColor: 'var(--byline-bg-surface)',
          borderRadius: 'var(--byline-radius-card)',
        }}
      >
        <div
          className="byline-mono text-[10px] uppercase tracking-[0.12em]"
          style={{ color: 'var(--byline-fg-muted)' }}
        >
          {t.editor.beats.storyMetaHeading}
        </div>
        <BufferedInput
          testId="beats-frontmatter-title"
          value={document.frontmatter.title}
          onChangeValue={(v) =>
            commitDoc(updateDocumentFrontmatter(document, { title: v }))
          }
          placeholder={t.editor.beats.titleLabel}
          className="w-full h-8 px-2.5 text-sm font-semibold border focus:outline-none"
          style={{
            borderColor: 'var(--byline-border)',
            backgroundColor: 'var(--byline-bg-canvas)',
            color: 'var(--byline-fg-primary)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        />
        <div className="grid grid-cols-2 gap-2">
          <BufferedInput
            value={document.frontmatter.author}
            onChangeValue={(v) =>
              commitDoc(updateDocumentFrontmatter(document, { author: v }))
            }
            placeholder={t.editor.beats.authorLabel}
            className="h-7 px-2 text-[11px] border focus:outline-none"
            style={{
              borderColor: 'var(--byline-border)',
              backgroundColor: 'var(--byline-bg-canvas)',
              color: 'var(--byline-fg-primary)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          />
          <BufferedInput
            value={document.frontmatter.meta ?? ''}
            onChangeValue={(v) =>
              commitDoc(
                updateDocumentFrontmatter(document, { meta: v || undefined })
              )
            }
            placeholder={t.editor.beats.metaLabel}
            className="h-7 px-2 text-[11px] byline-mono border focus:outline-none"
            style={{
              borderColor: 'var(--byline-border)',
              backgroundColor: 'var(--byline-bg-canvas)',
              color: 'var(--byline-fg-primary)',
              borderRadius: 'var(--byline-radius-card)',
            }}
          />
        </div>
      </div>

      {/* Block Cards List with Hairline Hover Insertion Triggers */}
      {document.blocks.length === 0 && (
        <div
          className="p-6 text-center border text-xs"
          style={{
            borderColor: 'var(--byline-border)',
            color: 'var(--byline-fg-muted)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {t.editor.beats.emptyStoryHint}
        </div>
      )}

      {document.blocks.map((block, idx) => {
        const isSelected = activeBlockId === block.id;
        const isDragTarget = dragOverIdx === idx && dragFromIdx !== idx;
        return (
          <div key={block.id}>
            {/* Hover hairline + Insert Block trigger */}
            <div className="group relative py-1.5 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="w-full h-px transition-opacity opacity-25 group-hover:opacity-100"
                style={{
                  backgroundColor: isDragTarget
                    ? 'var(--byline-accent)'
                    : 'var(--byline-border-strong)',
                }}
              />
              <button
                type="button"
                data-testid={`insert-beat-at-${idx}`}
                onClick={() => {
                  setPickerSelectedIdx(0);
                  setPickerInsertIdx((prev) => (prev === idx ? null : idx));
                }}
                className="absolute px-2 py-0.5 text-[10px] byline-mono border transition-opacity opacity-55 group-hover:opacity-100 focus:opacity-100 cursor-pointer inline-flex items-center gap-1"
                style={{
                  borderColor: 'var(--byline-border-strong)',
                  backgroundColor: 'var(--byline-bg-canvas)',
                  color: 'var(--byline-fg-secondary)',
                  borderRadius: '999px',
                }}
              >
                <Plus className="w-2.5 h-2.5" />
                <span>{t.editor.beats.insertHere}</span>
              </button>
            </div>

            {pickerInsertIdx === idx && (
              <div className="mb-2">
                <BlockPickerGallery
                  selectedIndex={pickerSelectedIdx}
                  onHover={setPickerSelectedIdx}
                  onSelect={handleInsertGalleryItem}
                  onClose={() => setPickerInsertIdx(null)}
                />
              </div>
            )}

            {/* Minimalist Beat Card */}
            <div
              data-testid={`beat-card-${block.id}`}
              data-beat-index={idx}
              data-beat-type={block.type}
              data-beat-active={isSelected ? 'true' : 'false'}
              draggable
              onDragStart={() => setDragFromIdx(idx)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragFromIdx !== null) setDragOverIdx(idx);
              }}
              onDragEnd={() => {
                setDragFromIdx(null);
                setDragOverIdx(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragFromIdx !== null && dragFromIdx !== idx) {
                  commitDoc(moveBlock(document, dragFromIdx, idx));
                }
                setDragFromIdx(null);
                setDragOverIdx(null);
              }}
              onClick={() => onSelectBlock(block.id)}
              className="p-3.5 border transition-colors"
              style={{
                borderColor: isSelected
                  ? 'var(--byline-accent)'
                  : 'var(--byline-border)',
                backgroundColor: 'var(--byline-bg-surface)',
                borderRadius: 'var(--byline-radius-card)',
                boxShadow: isSelected
                  ? 'inset 3px 0 0 var(--byline-accent)'
                  : undefined,
              }}
            >
              {/* Card Header: Drag Handle + Type + Quiet Actions */}
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <GripVertical
                    className="w-3.5 h-3.5 shrink-0 opacity-45 cursor-grab"
                    style={{ color: 'var(--byline-fg-muted)' }}
                  />
                  <span
                    className="byline-mono text-[10px] uppercase tracking-[0.1em] truncate"
                    style={{
                      color: isSelected
                        ? 'var(--byline-accent)'
                        : 'var(--byline-fg-muted)',
                    }}
                  >
                    {String(idx + 1).padStart(2, '0')} · {getBlockLabel(block)}
                  </span>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    title={t.editor.beats.moveUp}
                    aria-label={t.editor.beats.moveUp}
                    data-testid={`beat-move-up-${idx}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      commitDoc(moveBlock(document, idx, idx - 1));
                    }}
                    className="p-1 opacity-65 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                    style={{ color: 'var(--byline-fg-secondary)' }}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === document.blocks.length - 1}
                    title={t.editor.beats.moveDown}
                    aria-label={t.editor.beats.moveDown}
                    data-testid={`beat-move-down-${idx}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      commitDoc(moveBlock(document, idx, idx + 1));
                    }}
                    className="p-1 opacity-65 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                    style={{ color: 'var(--byline-fg-secondary)' }}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title={t.editor.beats.duplicate}
                    aria-label={t.editor.beats.duplicate}
                    data-testid={`beat-duplicate-${idx}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      commitDoc(duplicateBlockAt(document, idx));
                    }}
                    className="p-1 opacity-65 hover:opacity-100 cursor-pointer"
                    style={{ color: 'var(--byline-fg-secondary)' }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title={t.editor.beats.delete}
                    aria-label={t.editor.beats.delete}
                    data-testid={`beat-delete-${idx}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      commitDoc(removeBlockAt(document, idx));
                    }}
                    className="p-1 opacity-65 hover:opacity-100 cursor-pointer"
                    style={{ color: 'var(--byline-fg-secondary)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {renderBlockFields(block, idx)}

              {/* Contextual Surgical Single-Block AI Action Bar on selected card */}
              {isSelected && (
                <BlockAiActionBar
                  blockId={block.id}
                  disabled={aiBusy}
                  onRunTransform={(req) => onRunBlockAi(idx, block, req)}
                />
              )}
            </div>
          </div>
        );
      })}

      {/* Bottom Insert Block Button */}
      <div className="pt-2 pb-6">
        <button
          type="button"
          data-testid="insert-beat-bottom"
          onClick={() => {
            setPickerSelectedIdx(0);
            setPickerInsertIdx((prev) =>
              prev === document.blocks.length ? null : document.blocks.length
            );
          }}
          className="w-full py-2.5 border border-dashed text-xs byline-mono transition-colors cursor-pointer"
          style={{
            borderColor: 'var(--byline-border-strong)',
            color: 'var(--byline-fg-secondary)',
            borderRadius: 'var(--byline-radius-card)',
          }}
        >
          {t.editor.beats.insertBlockBottom}
        </button>

        {pickerInsertIdx === document.blocks.length && (
          <div className="mt-2">
            <BlockPickerGallery
              selectedIndex={pickerSelectedIdx}
              onHover={setPickerSelectedIdx}
              onSelect={handleInsertGalleryItem}
              onClose={() => setPickerInsertIdx(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
