import Link from "next/link";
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
          <strong key={key} className="font-semibold text-text-primary">
            {token.text}
          </strong>
        );
      case "em":
        return (
          <em key={key} className="italic text-text-primary">
            {token.text}
          </em>
        );
      case "code":
        return (
          <code
            key={key}
            className="rounded-sm border border-border-subtle bg-subtle px-1.5 py-0.5 font-mono text-[0.875em] text-accent"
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
              className="font-medium text-text-primary underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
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
            className="font-medium text-text-primary underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            {token.label}
          </a>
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
            className="mt-8 border-t border-border-subtle pt-6 text-xl font-semibold tracking-[-0.025em] text-text-primary first:mt-0 first:border-t-0 first:pt-0 sm:text-2xl"
          >
            {renderInlineTokens(block.tokens, key)}
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3
            key={key}
            className="mt-6 text-lg font-semibold tracking-tight text-text-primary first:mt-0"
          >
            {renderInlineTokens(block.tokens, key)}
          </h3>
        );
      }
      return (
        <h4
          key={key}
          className="mt-5 font-mono text-xs font-medium tracking-[0.12em] text-text-primary uppercase first:mt-0"
        >
          {renderInlineTokens(block.tokens, key)}
        </h4>
      );
    }
    case "paragraph":
      return (
        <p key={key} className="text-text-secondary">
          {renderInlineTokens(block.tokens, key)}
        </p>
      );
    case "unordered-list":
      return (
        <ul
          key={key}
          className="list-disc space-y-2.5 pl-5 text-text-secondary marker:text-accent"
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
          className="list-decimal space-y-2.5 pl-5 text-text-secondary marker:font-mono marker:text-xs marker:text-accent"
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
          className="rounded-sm border border-border-subtle border-l-2 border-l-accent bg-subtle/80 px-4 py-3 text-text-primary"
        >
          {renderInlineTokens(block.tokens, key)}
        </blockquote>
      );
    case "code-block":
      return (
        <div
          key={key}
          className="overflow-hidden rounded-sm border border-border-subtle bg-subtle"
        >
          {block.language && (
            <div className="border-b border-border-subtle px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
              {block.language}
            </div>
          )}
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-text-primary">
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case "thematic-break":
      return <hr key={key} className="my-6 border-border-subtle" />;
  }
}

export function MarkdownProse({ content, className }: MarkdownProseProps) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div
      className={cn(
        "max-w-[62ch] space-y-4 text-[15.5px] leading-[1.65] sm:text-[16.5px]",
        className
      )}
    >
      {blocks.map((block, index) => renderBlock(block, index))}
    </div>
  );
}
