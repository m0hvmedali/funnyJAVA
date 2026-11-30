import React from 'react';

/**
 * Renders mixed Arabic prose and inline Java code snippets safely.
 * Any Java expression, statement ending with `;`, method call, or backticked token
 * is isolated inside `<code dir="ltr" style={{ unicodeBidi: 'isolate' }}>` so
 * semicolons `;` and parentheses never jump to the wrong side in RTL paragraphs.
 */
const CODE_PATTERN =
  /(`[^`]+`|(?:[A-Za-z_][A-Za-z0-9_$.]*\s*\([^()\n]*\)\s*;?)|(?:[A-Za-z_][A-Za-z0-9_<>[\]]*\s+[A-Za-z_][A-Za-z0-9_]*\s*=\s*[^،\n]+?;)|(?:[A-Za-z_][A-Za-z0-9_]*(?:\+\+|--|\s*[+\-*/%]=\s*[^،\s]+)\s*;?)|(?:\([A-Za-z_]+\)\s*[A-Za-z0-9_(][^،\n]*?;?)|(?:\s;\s|\s;$|^;$))/g;

export default function CodeAwareText({ text, className = '', style }) {
  if (typeof text !== 'string' || !text) return null;

  const parts = text.split(CODE_PATTERN);

  return (
    <span className={className} style={style}>
      {parts.map((part, idx) => {
        if (!part) return null;

        const isBackticked = part.startsWith('`') && part.endsWith('`') && part.length > 2;
        const isMatchedCode = isBackticked || (idx % 2 === 1 && /[A-Za-z0-9_;()+=\-*/<>]/.test(part));

        if (!isMatchedCode) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }

        const cleanCode = isBackticked ? part.slice(1, -1) : part.trim();
        const leadingSpace = !isBackticked && /^\s/.test(part) ? ' ' : '';
        const trailingSpace = !isBackticked && /\s$/.test(part) ? ' ' : '';

        return (
          <React.Fragment key={idx}>
            {leadingSpace}
            <code
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="mx-0.5 inline-block rounded-md border border-[#F472B6]/25 bg-[#0B0810]/85 px-1.5 py-0.5 text-left font-mono text-[0.9em] font-semibold text-[#FBCFE8]"
            >
              {cleanCode}
            </code>
            {trailingSpace}
          </React.Fragment>
        );
      })}
    </span>
  );
}
