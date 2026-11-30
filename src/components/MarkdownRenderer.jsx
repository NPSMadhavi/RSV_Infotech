import React from "react";

/**
 * Parses inline markdown tokens (bold, italic, links, inline code, bold-italic)
 * into safe React elements without using dangerouslySetInnerHTML.
 */
function parseInline(text, keyPrefix = "inline") {
  if (!text || typeof text !== "string") return null;

  // 1. Fix malformed / unmatched double-asterisks
  let sanitized = text;
  const boldMatches = sanitized.match(/\*\*/g);
  if (boldMatches && boldMatches.length % 2 !== 0) {
    // If unmatched, close it at the end of the text so it formats gracefully
    sanitized += "**";
  }

  // 2. Tokenize: links, inline code, bold-italic, bold, italic
  // Regex pattern matches:
  // Group 1 & 2: [label](url)
  // Group 3: `code`
  // Group 4: ***bold-italic***
  // Group 5: **bold**
  // Group 6: *italic*
  const tokenRegex =
    /\[([^\]]+)\]\((https?:\/\/[^\s\)]+)\)|`([^`]+)`|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|\*([^*]+)\*/g;

  const elements = [];
  let lastIndex = 0;
  let matchIndex = 0;

  let match;
  while ((match = tokenRegex.exec(sanitized)) !== null) {
    // Plain text before the match
    if (match.index > lastIndex) {
      elements.push(sanitized.slice(lastIndex, match.index));
    }

    const [full, linkText, linkUrl, codeText, boldItalicText, boldText, italicText] = match;
    const key = `${keyPrefix}-${matchIndex++}`;

    if (linkText && linkUrl) {
      elements.push(
        <a
          key={key}
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#1b58a8] underline transition hover:text-[#0c2648]"
        >
          {linkText}
        </a>
      );
    } else if (codeText) {
      elements.push(
        <code
          key={key}
          className="rounded bg-[#f1f5f9] px-1 py-0.5 font-mono text-[12px] text-[#0c2648]"
        >
          {codeText}
        </code>
      );
    } else if (boldItalicText) {
      elements.push(
        <strong key={key} className="font-bold text-[#0c2648]">
          <em>{boldItalicText}</em>
        </strong>
      );
    } else if (boldText) {
      elements.push(
        <strong key={key} className="font-semibold text-[#0c2648]">
          {boldText}
        </strong>
      );
    } else if (italicText) {
      elements.push(
        <em key={key} className="italic text-[#1e293b]">
          {italicText}
        </em>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  // Trailing plain text
  if (lastIndex < sanitized.length) {
    elements.push(sanitized.slice(lastIndex));
  }

  return elements.length > 0 ? elements : text;
}

/**
 * Robust, lightweight React Markdown Renderer for RSV Assistant.
 * Supports headings, bullet lists, numbered lists, dividers, paragraphs,
 * and inline styles (bold, italic, links, code) with full XSS safety.
 */
export default function MarkdownRenderer({ content, className = "" }) {
  if (!content) return null;

  // Normalize line breaks
  const normalized = content.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");

  const blocks = [];
  let currentList = null;

  const flushList = () => {
    if (currentList) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 1. Divider lines (***, ---, ___)
    if (/^[ \t]*(\*{3,}|-{3,}|_{3,})[ \t]*$/.test(line)) {
      flushList();
      blocks.push({ type: "hr", key: `hr-${i}` });
      continue;
    }

    // 2. Headings (#, ##, ###, ####)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
        key: `h-${i}`,
      });
      continue;
    }

    // 3. Unordered list item (*, -, •)
    const ulMatch = line.match(/^[ \t]*[\*\-•]\s+(.+)$/);
    if (ulMatch) {
      if (!currentList || currentList.type !== "ul") {
        flushList();
        currentList = { type: "ul", items: [], key: `ul-${i}` };
      }
      currentList.items.push(ulMatch[1]);
      continue;
    }

    // 4. Ordered list item (1., 2., 1), etc.)
    const olMatch = line.match(/^[ \t]*(\d+)[\.\)]\s+(.+)$/);
    if (olMatch) {
      if (!currentList || currentList.type !== "ol") {
        flushList();
        currentList = { type: "ol", items: [], key: `ol-${i}` };
      }
      currentList.items.push(olMatch[2]);
      continue;
    }

    // 5. Empty line
    if (!line.trim()) {
      flushList();
      continue;
    }

    // 6. Regular paragraph text
    flushList();
    blocks.push({
      type: "p",
      text: line,
      key: `p-${i}`,
    });
  }

  flushList();

  return (
    <div className={`space-y-2 text-[14px] leading-[1.6] ${className}`}>
      {blocks.map((b) => {
        if (b.type === "hr") {
          return <hr key={b.key} className="my-2 border-t border-[#e2e8f0]" />;
        }

        if (b.type === "heading") {
          if (b.level === 1 || b.level === 2) {
            return (
              <h3
                key={b.key}
                className="mt-2.5 mb-1 text-[15px] font-bold tracking-tight text-[#0c2648]"
              >
                {parseInline(b.text, b.key)}
              </h3>
            );
          }
          return (
            <h4
              key={b.key}
              className="mt-2 mb-0.5 text-[14px] font-semibold tracking-tight text-[#0c2648]"
            >
              {parseInline(b.text, b.key)}
            </h4>
          );
        }

        if (b.type === "ul") {
          return (
            <ul key={b.key} className="my-1.5 ml-4 list-disc space-y-1 text-[#1e293b]">
              {b.items.map((item, idx) => (
                <li key={`${b.key}-${idx}`} className="pl-0.5">
                  {parseInline(item, `${b.key}-${idx}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (b.type === "ol") {
          return (
            <ol key={b.key} className="my-1.5 ml-4 list-decimal space-y-1 text-[#1e293b]">
              {b.items.map((item, idx) => (
                <li key={`${b.key}-${idx}`} className="pl-0.5">
                  {parseInline(item, `${b.key}-${idx}`)}
                </li>
              ))}
            </ol>
          );
        }

        // Paragraph
        return (
          <p key={b.key} className="text-[#1e293b]">
            {parseInline(b.text, b.key)}
          </p>
        );
      })}
    </div>
  );
}
