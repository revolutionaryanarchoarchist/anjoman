import { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface LatexFormulaProps {
  math: string;
  displayMode?: boolean;
  className?: string;
}

export function LatexFormula({
  math,
  displayMode = false,
  className,
}: LatexFormulaProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    katex.render(math, el, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  }, [math, displayMode]);

  return (
    <span
      ref={containerRef}
      dir="ltr"
      className={className ? `math-formula ${className}` : 'math-formula'}
      aria-label={math}
    />
  );
}

interface RichMathTextProps {
  text: string;
}

export function RichMathText({ text }: RichMathTextProps) {
  const parts = text.split(/(\$[^$]+\$)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return (
            <LatexFormula
              key={index}
              math={part.slice(1, -1)}
              className="math-inline"
            />
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}
