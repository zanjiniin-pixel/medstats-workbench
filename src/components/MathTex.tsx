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
      {text}
    </span>
  );
};
