import type { ReactNode } from 'react';
import type { ProseBlockNode } from '@/core/dsl';

interface ProseBlockProps {
  block: ProseBlockNode;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const regex =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^\s)]+)\)|\*[^*]+\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(text.slice(lastIdx, match.index));
    }
    const raw = match[0];
    keyCounter += 1;

    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong
          key={`b-${keyCounter}`}
          className="font-semibold"
          style={{ color: 'var(--byline-fg-primary)' }}
        >
          {raw.slice(2, -2)}
        </strong>
      );
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code
          key={`c-${keyCounter}`}
          className="byline-mono text-[0.88em] px-1.5 py-0.5 rounded-[2px] border"
          style={{
            backgroundColor: 'var(--byline-bg-surface)',
            borderColor: 'var(--byline-border)',
            color: 'var(--byline-fg-primary)',
          }}
        >
          {raw.slice(1, -1)}
        </code>
      );
    } else if (raw.startsWith('[')) {
      const linkMatch = raw.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        tokens.push(
          <a
            key={`a-${keyCounter}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 decoration-1"
            style={{ color: 'var(--byline-accent)' }}
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        tokens.push(raw);
      }
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(
        <em key={`i-${keyCounter}`} className="italic">
          {raw.slice(1, -1)}
        </em>
      );
    } else {
      tokens.push(raw);
    }

    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    tokens.push(text.slice(lastIdx));
  }
  return tokens;
}

export function ProseBlock({ block }: ProseBlockProps) {
  const chunks = block.markdown.split(/\n{2,}/).filter((c) => c.trim().length > 0);

  return (
    <div className="w-full max-w-[740px] mx-auto px-5 sm:px-8 py-4 sm:py-6 space-y-5">
      {chunks.map((chunk, idx) => {
        const trimmed = chunk.trim();
        if (/^---+$/.test(trimmed)) {
          return (
            <hr
              key={`hr-${idx}`}
              className="my-8 border-0 border-t"
              style={{ borderColor: 'var(--byline-border)' }}
            />
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={`h3-${idx}`}
              className="byline-display text-xl sm:text-2xl pt-3"
              style={{ color: 'var(--byline-fg-primary)' }}
            >
              {renderInlineMarkdown(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3
              key={`h2-${idx}`}
              className="byline-display text-2xl sm:text-3xl pt-4"
              style={{ color: 'var(--byline-fg-primary)' }}
            >
              {renderInlineMarkdown(trimmed.slice(3))}
            </h3>
          );
        }
        const lines = trimmed.split('\n');
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return (
            <ul
              key={`ul-${idx}`}
              className="list-disc pl-5 space-y-2 text-[16px] sm:text-[17px]"
              style={{ color: 'var(--byline-fg-secondary)' }}
            >
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {renderInlineMarkdown(line.replace(/^\s*[-*]\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p
            key={`p-${idx}`}
            className="text-[16px] sm:text-[17.5px] leading-[1.82] break-words"
            style={{ color: 'var(--byline-fg-secondary)' }}
          >
            {renderInlineMarkdown(trimmed)}
          </p>
        );
      })}
    </div>
  );
}
