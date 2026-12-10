'use client';

import {
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { ImagePlus, Plus, Loader2 } from 'lucide-react';
import { useLocale } from '@/core/i18n';
import {
  getLocalizedSlashCommands,
  SlashCommandMenu,
  type SlashCommandItem,
} from './SlashCommandMenu';

interface DslBeatEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  onCursorOffsetChange: (offset: number) => void;
  onOpenAiComposer?: () => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

export function DslBeatEditor({
  value,
  onChange,
  onCursorOffsetChange,
  onOpenAiComposer,
  textareaRef,
}: DslBeatEditorProps) {
  const { locale, t } = useLocale();
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashIndex, setSlashIndex] = useState(0);
  const [slashTriggerStart, setSlashTriggerStart] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const slashCommands = getLocalizedSlashCommands(locale);

  const insertTextAtCursor = (
    snippet: string,
    replaceFrom?: number,
    replaceTo?: number
  ) => {
    const el = textareaRef.current;
    const start = replaceFrom ?? el?.selectionStart ?? value.length;
    const end = replaceTo ?? el?.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const prefix = before.length > 0 && !before.endsWith('\n') ? '\n\n' : '';
    const suffix = after.length > 0 && !after.startsWith('\n') ? '\n\n' : '\n';
    const nextValue = `${before}${prefix}${snippet}${suffix}${after}`;
    const nextCaret = before.length + prefix.length + snippet.length;

    onChange(nextValue);
    setSlashOpen(false);
    setSlashTriggerStart(null);

    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(nextCaret, nextCaret);
      }
      onCursorOffsetChange(nextCaret);
    });
  };

  const handleSelectSlashItem = (item: SlashCommandItem) => {
    const el = textareaRef.current;
    const caret = el?.selectionStart ?? value.length;
    if (slashTriggerStart !== null && slashTriggerStart <= caret) {
      insertTextAtCursor(item.snippet, slashTriggerStart, caret);
    } else {
      insertTextAtCursor(item.snippet);
    }
  };

  const handleTextareaChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    const caret = e.target.selectionStart;
    onChange(nextVal);
    onCursorOffsetChange(caret);

    const lineStart = nextVal.lastIndexOf('\n', Math.max(0, caret - 1)) + 1;
    const currentLineUpToCaret = nextVal.slice(lineStart, caret);
    if (/^\s*\/$/.test(currentLineUpToCaret)) {
      setSlashOpen(true);
      setSlashIndex(0);
      setSlashTriggerStart(lineStart);
    } else if (slashOpen) {
      setSlashOpen(false);
      setSlashTriggerStart(null);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!slashOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSlashIndex((prev) => (prev + 1) % slashCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSlashIndex(
        (prev) => (prev - 1 + slashCommands.length) % slashCommands.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectSlashItem(slashCommands[slashIndex]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setSlashOpen(false);
      setSlashTriggerStart(null);
    }
  };

  const uploadImageFile = async (file: File) => {
    setUploading(true);
    setUploadNotice(null);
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
        error?: string;
      };
      if (!res.ok || !data.url) {
        setUploadNotice(data.error || t.editor.uploadFailed);
        return;
      }

      const cleanTitle =
        file.name.replace(/\.[^.]+$/, '').slice(0, 28) ||
        t.editor.uploadDefaultTitle;
      const w = data.width ?? 0;
      const h = data.height ?? 0;
      const snippet = `:::bento-showcase
caption: ${t.editor.uploadBlockCaption(w, h)}
- media: ${data.url} | title: ${cleanTitle} | span: wide | caption: ${t.editor.uploadItemCaption}
:::`;
      insertTextAtCursor(snippet);
      setUploadNotice(t.editor.uploadSuccess(w, h));
    } catch {
      setUploadNotice(t.editor.uploadNetworkError);
    } finally {
      setUploading(false);
    }
  };

  const handleFileInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadImageFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      await uploadImageFile(file);
    }
  };

  const handlePaste = async (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(e.clipboardData.items);
    const imgItem = items.find((item) => item.type.startsWith('image/'));
    if (imgItem) {
      const file = imgItem.getAsFile();
      if (file) {
        e.preventDefault();
        await uploadImageFile(file);
      }
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={`relative flex-1 flex flex-col min-h-0 bg-white ${
        isDragOver ? 'ring-2 ring-inset ring-[#FF3B00]' : ''
      }`}
    >
      {/* Compact beat editor toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-black/10 bg-white shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="open-slash-button"
            onClick={() => {
              setSlashTriggerStart(null);
              setSlashIndex(0);
              setSlashOpen((prev) => !prev);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-[#F7F7F5] hover:bg-[#EFEFEC] text-[#171614] border border-black/10 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>{t.editor.insertBlockBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-[#F7F7F5] hover:bg-[#EFEFEC] text-[#171614] border border-black/10 cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <ImagePlus className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{uploading ? t.editor.uploadingBtn : t.editor.uploadImageBtn}</span>
          </button>

          {onOpenAiComposer && (
            <button
              type="button"
              data-testid="dsl-open-ai-button"
              onClick={onOpenAiComposer}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-[#F7F7F5] hover:bg-[#EFEFEC] text-[#171614] border border-black/10 cursor-pointer whitespace-nowrap"
            >
              <span aria-hidden="true" className="inline-block w-2.5 h-px bg-[#B83A2D]" />
              <span>{t.ai.openBtn}</span>
              <span className="byline-mono text-[10px] text-[#8A847C]">⌘K</span>
            </button>
          )}

          <input
            ref={fileInputRef}
            data-testid="dsl-image-input"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileInputChange}
            className="sr-only"
            aria-label={t.editor.uploadInputAria}
          />
        </div>

        <span className="byline-mono text-[10px] text-[#8A847C] truncate max-w-full">
          {uploadNotice ?? t.editor.editorHint}
        </span>
      </div>

      {/* Floating Slash Command Menu */}
      {slashOpen && (
        <div className="absolute top-12 left-3 right-3 z-30">
          <SlashCommandMenu
            selectedIndex={slashIndex}
            onSelect={handleSelectSlashItem}
            onHover={setSlashIndex}
            onClose={() => {
              setSlashOpen(false);
              setSlashTriggerStart(null);
            }}
          />
        </div>
      )}

      {/* DSL Textarea */}
      <textarea
        ref={textareaRef}
        data-testid="dsl-editor-textarea"
        aria-label={t.editor.editorAria}
        value={value}
        onChange={handleTextareaChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onClick={(e) => onCursorOffsetChange(e.currentTarget.selectionStart)}
        onKeyUp={(e) => onCursorOffsetChange(e.currentTarget.selectionStart)}
        spellCheck={false}
        className="flex-1 w-full min-h-0 resize-none p-4 sm:p-5 byline-mono text-[13px] leading-[1.75] text-[#171614] bg-white focus:outline-none"
        placeholder={t.editor.editorPlaceholder}
      />
    </div>
  );
}
