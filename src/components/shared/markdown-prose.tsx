import Link from "next/link";
import Image from "next/image";
import {
  parseMarkdownBlocks,
  type InlineToken,
  type MarkdownBlock,
} from "@/lib/markdown";
import { cn } from "@/lib/utils";

interface MarkdownProseProps {
  content: string;
  className?: string;
}

function renderInlineTokens(tokens: InlineToken[], keyPrefix: string) {
  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (token.type) {
      case "text":
        return <span key={key}>{token.text}</span>;
      case "strong":
        return (
          <strong key={key} className="font-semibold text-foreground">
            {token.text}
          </strong>
        );
      case "em":
        return (
          <em key={key} className="italic text-foreground">
            {token.text}
          </em>
        );
      case "code":
        return (
          <code
            key={key}
            className="rounded-xs border border-line bg-surface-raised px-1.5 py-0.5 font-mono text-[0.875em] text-primary-text"
          >
            {token.text}
          </code>
        );
      case "link":
        if (token.href.startsWith("/")) {
          return (
            <Link
              key={key}
              href={token.href}
              className="font-medium text-foreground underline decoration-primary-text/55 underline-offset-4 transition-colors hover:text-primary-text hover:decoration-primary-text"
            >
              {token.label}
            </Link>
          );
        }
        return (
          <a
            key={key}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline decoration-primary-text/55 underline-offset-4 transition-colors hover:text-primary-text hover:decoration-primary-text"
          >
            {token.label}
          </a>
        );
      case "image":
        return (
          <Image
            key={key}
            src={token.src}
            alt={token.alt}
            width={1600}
            height={1000}
            unoptimized
            sizes="(max-width: 768px) 100vw, 66ch"
            className="my-5 block h-auto w-full max-w-full rounded-sm border border-line object-contain"
          />
        );
    }
  });
}

function renderBlock(block: MarkdownBlock, index: number) {
  const key = `md-block-${index}`;

  switch (block.type) {
    case "heading": {
      if (block.level === 2) {
        return (
          <h2
            key={key}
            className="mt-10 border-t border-line pt-7 text-[clamp(1.35rem,2.4vw,1.7rem)] font-semibold tracking-[-0.025em] text-foreground first:mt-0 first:border-t-0 first:pt-0"
          >
            {renderInlineTokens(block.tokens, key)}
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3
            key={key}
            className="mt-7 text-[18px] font-semibold tracking-[-0.015em] text-foreground first:mt-0"
          >
            {renderInlineTokens(block.tokens, key)}
          </h3>
        );
      }
      return (
        <h4
          key={key}
          className="mt-5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-foreground first:mt-0"
        >
          {renderInlineTokens(block.tokens, key)}
        </h4>
      );
    }
    case "paragraph":
      return (
        <p key={key} className="text-ink-soft">
          {renderInlineTokens(block.tokens, key)}
        </p>
      );
    case "unordered-list":
      return (
        <ul
          key={key}
          className="list-disc space-y-2.5 pl-5 text-ink-soft marker:text-primary-text"
        >
          {block.items.map((itemTokens, itemIndex) => (
            <li key={`${key}-li-${itemIndex}`} className="pl-1">
              {renderInlineTokens(itemTokens, `${key}-li-${itemIndex}`)}
            </li>
          ))}
        </ul>
      );
    case "ordered-list":
      return (
        <ol
          key={key}
          className="list-decimal space-y-2.5 pl-5 text-ink-soft marker:font-mono marker:text-xs marker:text-primary-text"
        >
          {block.items.map((itemTokens, itemIndex) => (
            <li key={`${key}-oli-${itemIndex}`} className="pl-1">
              {renderInlineTokens(itemTokens, `${key}-oli-${itemIndex}`)}
            </li>
          ))}
        </ol>
      );
    case "blockquote":
      return (
        <blockquote
          key={key}
          className="rounded-xs border border-line border-l-2 border-l-primary-text bg-surface-raised px-5 py-4 text-foreground"
        >
          {renderInlineTokens(block.tokens, key)}
        </blockquote>
      );
    case "code-block":
      return (
        <div
          key={key}
          className="overflow-hidden rounded-xs border border-line bg-surface-solid shadow-raised"
        >
          {block.language ? (
            <div className="border-b border-line bg-surface-raised px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
              {block.language}
            </div>
          ) : null}
          <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-foreground">
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case "thematic-break":
      return <hr key={key} className="my-8 border-line" />;
  }
}

export function MarkdownProse({ content, className }: MarkdownProseProps) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div
      className={cn(
        "max-w-[66ch] space-y-4 text-[15.5px] leading-[1.72] sm:text-[16.5px]",
        className
      )}
    >
      {blocks.map((block, index) => renderBlock(block, index))}
    </div>
  );
}
