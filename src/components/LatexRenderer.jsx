"use client";

import { InlineMath, BlockMath } from "react-katex";

// ==================== PARSER ====================

// Splits mixed text into segments of:
// { type: "text",   value: "plain string"     }
// { type: "inline", value: "latex formula"    }
// { type: "block",  value: "latex formula"    }

function parseLatex(text) {
  if (!text || typeof text !== "string") return [];

  const segments = [];
  let remaining = text;

  // Regex: match $$...$$ first (block), then $...$ (inline)
  // Order matters: $$ must be checked before $
  const pattern = /(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g;

  let lastIndex = 0;
  let match;

  // Reset pattern
  pattern.lastIndex = 0;

  const matches = [...text.matchAll(pattern)];

  if (matches.length === 0) {
    // No LaTeX at all - return plain text
    return [{ type: "text", value: text }];
  }

  for (const m of matches) {
    const matchStart = m.index;
    const matchEnd = m.index + m[0].length;

    // Text before this match
    if (matchStart > lastIndex) {
      const before = text.slice(lastIndex, matchStart);
      if (before) {
        segments.push({ type: "text", value: before });
      }
    }

    const raw = m[0];

    if (raw.startsWith("$$") && raw.endsWith("$$")) {
      // Block math
      const formula = raw.slice(2, -2).trim();
      segments.push({ type: "block", value: formula });
    } else if (raw.startsWith("$") && raw.endsWith("$")) {
      // Inline math
      const formula = raw.slice(1, -1).trim();
      segments.push({ type: "inline", value: formula });
    }

    lastIndex = matchEnd;
  }

  // Remaining text after last match
  if (lastIndex < text.length) {
    const after = text.slice(lastIndex);
    if (after) {
      segments.push({ type: "text", value: after });
    }
  }

  return segments;
}

// ==================== ERROR BOUNDARY FALLBACK ====================

function SafeMath({ type, value }) {
  try {
    if (type === "block") {
      return (
        <span className="block my-2 overflow-x-auto text-center">
          <BlockMath math={value} />
        </span>
      );
    }
    return <InlineMath math={value} />;
  } catch {
    // If KaTeX fails to parse, show raw formula with highlighting
    return (
      <code className="text-red-500 bg-red-50 dark:bg-red-950/20 px-1 py-0.5 rounded text-sm font-mono">
        {type === "block" ? `$$${value}$$` : `$${value}$`}
      </code>
    );
  }
}

// ==================== MAIN COMPONENT ====================

// Props:
// text     → string with mixed plain text + $latex$ + $$latex$$
// block    → if true, wraps in <div>, else <span>
// className → additional classes for the wrapper

export default function LatexRenderer({ text, block = false, className = "" }) {
  if (!text && text !== 0) return null;

  const segments = parseLatex(String(text));

  // If only one plain text segment - render simply
  if (segments.length === 1 && segments[0].type === "text") {
    const Tag = block ? "div" : "span";
    return <Tag className={className}>{segments[0].value}</Tag>;
  }

  // Mixed content
  const Wrapper = block ? "div" : "span";

  return (
    <Wrapper className={`leading-relaxed ${className}`}>
      {segments.map((seg, i) => {
        if (seg.type === "text") {
          // Preserve whitespace and newlines within text segments
          return (
            <span key={i} style={{ whiteSpace: "pre-wrap" }}>
              {seg.value}
            </span>
          );
        }
        return <SafeMath key={i} type={seg.type} value={seg.value} />;
      })}
    </Wrapper>
  );
}
