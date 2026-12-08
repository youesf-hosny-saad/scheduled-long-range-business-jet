import React, { useMemo, useState } from 'react';
import katex from 'katex';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface InlineMathProps {
  latex: string;
  className?: string;
}

export const InlineMath: React.FC<InlineMathProps> = ({ latex, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface BlockMathProps {
  latex: string;
  className?: string;
}

export const BlockMath: React.FC<BlockMathProps> = ({ latex, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <div
      className={`overflow-x-auto ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export interface VariableDefinition {
  symbolLatex: string;
  meaning: string;
  valueStr: string;
  unit: string;
}

export interface EquationCardProps {
  equationNumber: string;
  title: string;
  symbolicLatex: string;
  substitutedLatex: string;
  resultText: string;
  explanation: string;
  variables?: VariableDefinition[];
  derivationSteps?: string[];
  badge?: string;
}

export const EquationCard: React.FC<EquationCardProps> = ({
  equationNumber,
  title,
  symbolicLatex,
  substitutedLatex,
  resultText,
  explanation,
  variables = [],
  derivationSteps = [],
  badge,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-slate-800/90 bg-[#0d1524] p-4 transition-colors hover:border-slate-700">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-800/70">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono-tabular text-xs font-medium text-blue-400">
            Eq. {equationNumber}
          </span>
          <h4 className="text-sm font-semibold text-slate-100">{title}</h4>
        </div>
        <div className="flex items-center gap-3">
          {badge && (
            <span className="text-xs text-slate-400">{badge}</span>
          )}
          <span className="font-mono-tabular text-xs font-semibold text-emerald-400">
            {resultText}
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 lg:grid-cols-2">
        <div className="rounded bg-[#080e1a] px-3 py-2 border border-slate-800/60">
          <div className="text-[11px] text-slate-400 mb-1">Governing Equation</div>
          <BlockMath latex={symbolicLatex} />
        </div>
        <div className="rounded bg-[#080e1a] px-3 py-2 border border-slate-800/60">
          <div className="text-[11px] text-slate-400 mb-1">Numerical Substitution</div>
          <BlockMath latex={substitutedLatex} />
        </div>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
        {explanation}
      </p>

      {(variables.length > 0 || derivationSteps.length > 0) && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
          >
            {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            {expanded ? 'Hide variable definitions & derivation' : 'Show variable definitions & derivation'}
          </button>

          {expanded && (
            <div className="mt-2.5 space-y-3 border-t border-slate-800/70 pt-3">
              {variables.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1.5 pr-3 font-medium">Symbol</th>
                        <th className="py-1.5 pr-3 font-medium">Definition</th>
                        <th className="py-1.5 pr-3 font-medium text-right">Value</th>
                        <th className="py-1.5 font-medium">Unit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {variables.map((v, i) => (
                        <tr key={i}>
                          <td className="py-1.5 pr-3">
                            <InlineMath latex={v.symbolLatex} />
                          </td>
                          <td className="py-1.5 pr-3 text-slate-300">{v.meaning}</td>
                          <td className="py-1.5 pr-3 text-right font-mono-tabular text-slate-100">
                            {v.valueStr}
                          </td>
                          <td className="py-1.5 font-mono-tabular text-slate-400">{v.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {derivationSteps.length > 0 && (
                <div className="space-y-1.5 rounded bg-[#080e1a] p-3 border border-slate-800/60">
                  <div className="text-[11px] font-medium text-slate-400">
                    Derivation & Assumptions
                  </div>
                  {derivationSteps.map((stepLatex, idx) => (
                    <div key={idx} className="text-xs text-slate-200">
                      <BlockMath latex={stepLatex} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
