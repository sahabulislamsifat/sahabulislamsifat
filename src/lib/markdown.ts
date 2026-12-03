export type InlineToken =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "em"; text: string }
  | { type: "code"; text: string }
  | { type: "link"; label: string; href: string }
  | { type: "image"; alt: string; src: string };

export type MarkdownBlock =
  | { type: "heading"; level: 2 | 3 | 4; tokens: InlineToken[] }
  | { type: "paragraph"; tokens: InlineToken[] }
  | { type: "unordered-list"; items: InlineToken[][] }
  | { type: "ordered-list"; items: InlineToken[][] }
  | { type: "blockquote"; tokens: InlineToken[] }
  | { type: "code-block"; language: string | null; code: string }
  | { type: "thematic-break" };

/**
 * Permit only explicit http://, https://, or single-leading-slash relative paths.
 * Blocks protocol-relative //, javascript:, data:, and custom schemes.
 */
export function sanitizeMarkdownHref(rawHref: string): string | null {
  const href = rawHref.trim();
  if (!href) {
    return null;
  }

  if (href.startsWith("/") && !href.startsWith("//")) {
    return href;
  }

  try {
    const parsed = new URL(href);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/** Markdown images allow HTTPS or safe root-relative paths, never other schemes. */
export function sanitizeMarkdownImageSrc(rawSrc: string): string | null {
  const src = rawSrc.trim();
  if (!src || /[\u0000-\u001f\\]/.test(src)) return null;

  if (src.startsWith("/")) {
    if (src.startsWith("//")) return null;
    const pathname = src.split(/[?#]/, 1)[0];
    try {
      const segments = decodeURIComponent(pathname).split("/");
      return segments.every((segment) => segment !== "." && segment !== "..")
        ? src
        : null;
    } catch {
      return null;
    }
  }

  try {
    const url = new URL(src);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password
      ? src
      : null;
  } catch {
    return null;
  }
}

export function parseInlineTokens(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let index = 0;

  function pushText(chunk: string): void {
    if (!chunk) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === "text") {
      prev.text += chunk;
    } else {
      tokens.push({ type: "text", text: chunk });
    }
  }

  while (index < input.length) {
    // Inline code: `code`
    if (input[index] === "`") {
      const closing = input.indexOf("`", index + 1);
      if (closing > index + 1) {
        tokens.push({
          type: "code",
          text: input.slice(index + 1, closing),
        });
        index = closing + 1;
        continue;
      }
    }

    // Strong: **text**
    if (input.startsWith("**", index)) {
      const closing = input.indexOf("**", index + 2);
      if (closing > index + 2) {
        tokens.push({
          type: "strong",
          text: input.slice(index + 2, closing),
        });
        index = closing + 2;
        continue;
      }
    }

    // Emphasis: *text* (non-whitespace guarded)
    if (
      input[index] === "*" &&
      input[index + 1] !== "*" &&
      input[index + 1] !== " "
    ) {
      const closing = input.indexOf("*", index + 1);
      if (closing > index + 1 && input[closing - 1] !== " ") {
        tokens.push({
          type: "em",
          text: input.slice(index + 1, closing),
        });
        index = closing + 1;
        continue;
      }
    }

    // Link: [label](href)
    if (input.startsWith("![", index)) {
      const closeBracket = input.indexOf("]", index + 2);
      if (closeBracket > index + 2 && input[closeBracket + 1] === "(") {
        const closeParen = input.indexOf(")", closeBracket + 2);
        if (closeParen > closeBracket + 2) {
          const alt = input.slice(index + 2, closeBracket);
          const rawSrc = input.slice(closeBracket + 2, closeParen);
          const safeSrc = sanitizeMarkdownImageSrc(rawSrc);
          if (safeSrc) {
            tokens.push({ type: "image", alt, src: safeSrc });
          } else {
            pushText(input.slice(index, closeParen + 1));
          }
          index = closeParen + 1;
          continue;
        }
      }
    }

    if (input[index] === "[") {
      const closeBracket = input.indexOf("]", index + 1);
      if (closeBracket > index + 1 && input[closeBracket + 1] === "(") {
        const closeParen = input.indexOf(")", closeBracket + 2);
        if (closeParen > closeBracket + 2) {
          const label = input.slice(index + 1, closeBracket);
          const rawHref = input.slice(closeBracket + 2, closeParen);
          const safeHref = sanitizeMarkdownHref(rawHref);
          if (safeHref) {
            tokens.push({ type: "link", label, href: safeHref });
          } else {
            pushText(label);
          }
          index = closeParen + 1;
          continue;
        }
      }
    }

    pushText(input[index]);
    index += 1;
  }

  return tokens;
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block ```lang
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim() || null;
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        i += 1;
      }
      blocks.push({
        type: "code-block",
        language,
        code: codeLines.join("\n"),
      });
      continue;
    }

    // Thematic break --- or ***
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ type: "thematic-break" });
      i += 1;
      continue;
    }

    // Headings (# / ## -> h2, ### -> h3, #### -> h4)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const rawLevel = headingMatch[1].length;
      const level = rawLevel <= 2 ? 2 : rawLevel === 3 ? 3 : 4;
      blocks.push({
        type: "heading",
        level,
        tokens: parseInlineTokens(headingMatch[2].trim()),
      });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({
        type: "blockquote",
        tokens: parseInlineTokens(quoteLines.join(" ").trim()),
      });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(parseInlineTokens(lines[i].trim().replace(/^[-*]\s+/, "")));
        i += 1;
      }
      blocks.push({ type: "unordered-list", items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseInlineTokens(lines[i].trim().replace(/^\d+\.\s+/, "")));
        i += 1;
      }
      blocks.push({ type: "ordered-list", items });
      continue;
    }

    // Paragraph: collect contiguous regular text lines
    const paragraphLines: string[] = [];
    while (i < lines.length) {
      const candidate = lines[i].trim();
      if (
        !candidate ||
        candidate.startsWith("```") ||
        candidate.startsWith(">") ||
        /^#{1,4}\s+/.test(candidate) ||
        /^[-*]\s+/.test(candidate) ||
        /^\d+\.\s+/.test(candidate) ||
        /^(-{3,}|\*{3,})$/.test(candidate)
      ) {
        break;
      }
      paragraphLines.push(candidate);
      i += 1;
    }
    if (paragraphLines.length > 0) {
      blocks.push({
        type: "paragraph",
        tokens: parseInlineTokens(paragraphLines.join(" ")),
      });
    }
  }

  return blocks;
}
