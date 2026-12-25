import React, { useMemo, useState } from 'react';
import katex from 'katex';

interface MathTexProps {
  tex: string;
  display?: boolean;
  masked?: boolean;
  className?: string;
}

export const MathTex: React.FC<MathTexProps> = ({
  tex,
  display = false,
  masked = false,
  className = '',
}) => {
  const [revealed, setRevealed] = useState(false);

  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  const maskClass = masked
    ? `mask-blur-box ${revealed ? 'is-revealed' : ''}`
    : '';

  return (
    <span
      className={`${display ? 'block text-center overflow-x-auto py-0.5' : 'inline-block'} ${maskClass} ${className}`}
      title={masked ? (revealed ? '点击重新遮罩' : '悬停或点击揭晓公式') : undefined}
      onClick={(e) => {
        if (!masked) return;
        e.stopPropagation();
        setRevealed((v) => !v);
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MaskChipProps {
  text: string;
  masked: boolean;
}

/**
 * Renders inline statistical prose notation with publication-grade typography:
 * - Centered vector overbar for X̄ / d̄ (fixes shifted combining macron on Windows YaHei/sans-serif)
 * - True typographic <sub> for ASCII subscripts like t_(0.05/2, 24), S_X̄, χ²_c, T_min, S_c², μ_d, α_总
 * - True typographic <sup> for ASCII exponents like 0.95^m
 */
const PROSE_MATH_RE =
  /([Xd]\u0304)|((?:χ²|t'|[tSZσμπαTPXCAn])_\([^)]+\))|((?:χ²|t'|[tSZσμπαTPXCAnd])_(?:[Xd]\u0304[₁₂]?|α\/2,ν|α\/2|0\.05\/2|0\.01\/2|0\.05|0\.01|2\.5|97\.5|min|crit|单侧|双侧|有效|无效|总|大|小|RC|ij|L|U|R|C|c|d|p|o|e|F|A|B|i|α|β)(?![A-Za-z0-9_]))|(\^m\b)/g;

export function formatRichMathNodes(text: string, keyPrefix = ''): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(PROSE_MATH_RE.source, 'g');
  let k = 0;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const full = match[0];
    if (match[1]) {
      // X̄ or d̄ -> dead-center CSS overbar
      nodes.push(
        <span key={`${keyPrefix}b${k++}`} className="math-bar">
          {full[0]}
        </span>
      );
    } else if (match[2]) {
      // Parenthesized subscript, e.g. t_(0.05/2, 24), S_(X̄₁−X̄₂), χ²_(0.05,1)
      const uIdx = full.indexOf('_');
      const base = full.slice(0, uIdx);
      const inner = full.slice(uIdx + 2, -1);
      nodes.push(
        <React.Fragment key={`${keyPrefix}p${k++}`}>
          {base}
          <sub className="math-sub">{formatRichMathNodes(inner, `${keyPrefix}pi${k}_`)}</sub>
        </React.Fragment>
      );
    } else if (match[3]) {
      // Direct subscript, e.g. S_X̄, χ²_c, T_min, S_c, Z_0.05, α_总
      const uIdx = full.indexOf('_');
      const base = full.slice(0, uIdx);
      const sub = full.slice(uIdx + 1);
      nodes.push(
        <React.Fragment key={`${keyPrefix}s${k++}`}>
          {base}
          <sub className="math-sub">{formatRichMathNodes(sub, `${keyPrefix}si${k}_`)}</sub>
        </React.Fragment>
      );
    } else if (match[4]) {
      // ^m exponent
      nodes.push(
        <sup key={`${keyPrefix}e${k++}`} className="math-sup">
          {full.slice(1)}
        </sup>
      );
    }
    lastIndex = re.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export const RichMathText: React.FC<{ text: string; className?: string }> = ({
  text,
  className,
}) => {
  const rendered = useMemo(() => formatRichMathNodes(text), [text]);
  if (className) return <span className={className}>{rendered}</span>;
  return <>{rendered}</>;
};

export const MaskChip: React.FC<MaskChipProps> = ({ text, masked }) => {
  const [revealed, setRevealed] = useState(false);
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 text-[10.5px] font-semibold border border-slate-200 bg-slate-50 text-slate-700 ${
        masked ? `mask-blur-box ${revealed ? 'is-revealed' : ''}` : ''
      }`}
      title={masked ? '悬停或点击揭晓条件' : undefined}
      onClick={(e) => {
        if (!masked) return;
        e.stopPropagation();
        setRevealed((v) => !v);
      }}
    >
      <RichMathText text={text} />
    </span>
  );
};
