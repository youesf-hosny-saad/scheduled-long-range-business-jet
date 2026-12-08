import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { ComplianceStatus } from '../../calculations/formulas/aircraftEngine';

export const StatusBadge: React.FC<{ status: ComplianceStatus; label?: string }> = ({
  status,
  label,
}) => {
  if (status === 'PASS') {
    return (
      <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        {label ?? 'PASS'}
      </span>
    );
  }
  if (status === 'WARNING') {
    return (
      <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-amber-400">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        {label ?? 'WARN'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-red-400">
      <XCircle className="h-3.5 w-3.5 shrink-0" />
      {label ?? 'FAIL'}
    </span>
  );
};

export const MetricCell: React.FC<{
  label: string;
  value: string;
  unit?: string;
  subtext?: string;
  accent?: 'default' | 'blue' | 'emerald' | 'amber' | 'red';
}> = ({ label, value, unit, subtext, accent = 'default' }) => {
  const valColor =
    accent === 'blue'
      ? 'text-blue-400'
      : accent === 'emerald'
        ? 'text-emerald-400'
        : accent === 'amber'
          ? 'text-amber-400'
          : accent === 'red'
            ? 'text-red-400'
            : 'text-slate-100';

  return (
    <div className="rounded-lg border border-slate-800/90 bg-[#0d1524] px-3.5 py-3">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className={`font-mono-tabular text-lg font-semibold ${valColor}`}>
          {value}
        </span>
        {unit && <span className="font-mono-tabular text-xs text-slate-400">{unit}</span>}
      </div>
      {subtext && <div className="mt-1 text-[11px] text-slate-400">{subtext}</div>}
    </div>
  );
};
