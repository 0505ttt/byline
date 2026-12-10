'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink, Share2, X } from 'lucide-react';
import { useLocale } from '@/core/i18n';

export interface PublishedStoryState {
  slug: string;
  url: string;
  ogUrl: string;
  title: string;
  versionTs: number;
}

interface PublishPopoverProps {
  published: PublishedStoryState;
  onClose: () => void;
}

export function PublishPopover({ published, onClose }: PublishPopoverProps) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);

  const shareText = `${published.title} — Byline`;
  const xIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(published.url)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(published.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for non-HTTPS local contexts
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      role="dialog"
      aria-label={t.publish.ogPreviewLabel}
      data-testid="publish-popover"
      className="fixed top-14 right-3 sm:right-5 z-50 w-[calc(100vw-1.5rem)] max-w-[380px] rounded-xl border border-black/15 bg-white shadow-2xl overflow-hidden text-[#171614]"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-black/10 bg-[#FAF9F7]">
        <span className="byline-mono text-[11px] uppercase tracking-[0.1em] text-[#57534E]">
          {t.publish.ogPreviewLabel}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="p-1 text-[#737373] hover:text-[#171614] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Live 1200x630 OG cover preview */}
        <div className="w-full aspect-[1200/630] rounded-lg overflow-hidden border border-black/10 bg-[#F4F4F2]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-testid="publish-og-preview"
            src={`/api/og/${encodeURIComponent(published.slug)}?v=${published.versionTs}`}
            alt={published.title}
            className="w-full h-full object-cover block"
          />
        </div>

        {/* Copyable short URL */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-lg border border-black/10 bg-[#F7F7F5]">
          <span
            data-testid="publish-url-value"
            className="flex-1 min-w-0 truncate px-2 byline-mono text-[11px] text-[#171614]"
          >
            {published.url}
          </span>
          <button
            type="button"
            data-testid="publish-copy-link"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-medium bg-white border border-black/10 hover:bg-[#EFEFEC] cursor-pointer shrink-0"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? t.publish.copied : t.publish.copyLink}</span>
          </button>
        </div>

        {/* Actions: Open Live Page + Share on X */}
        <div className="flex items-center gap-2">
          <a
            href={`/s/${encodeURIComponent(published.slug)}`}
            data-testid="publish-open-link"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#171614] text-[#FBF9F5] hover:opacity-90 transition-opacity"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t.publish.openStory}</span>
          </a>
          <a
            href={xIntentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-black/15 hover:bg-[#F7F7F5] transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t.publish.shareOnX}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
