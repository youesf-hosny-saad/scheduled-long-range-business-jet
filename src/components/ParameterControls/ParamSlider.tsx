import React from 'react';
import { AircraftParameters, REFINED_BASELINE_PARAMS } from '../../data/referenceDesign';
import { useAircraftStore } from '../../state/aircraftStore';

interface ParamSliderProps {
  label: string;
  paramKey: keyof AircraftParameters;
  min: number;
  max: number;
  step: number;
  unit?: string;
  isAssumption?: boolean;
  decimals?: number;
  note?: string;
}

export const ParamSlider: React.FC<ParamSliderProps> = ({
  label,
  paramKey,
  min,
  max,
  step,
  unit = '',
  isAssumption = false,
  decimals = 2,
  note,
}) => {
  const value = useAircraftStore((s) => s.params[paramKey]) as number;
  const updateParam = useAircraftStore((s) => s.updateParam);
  const baseline = REFINED_BASELINE_PARAMS[paramKey] as number;
  const modified = Math.abs(value - baseline) > step * 0.1;

  const inputId = `param-${String(paramKey)}`;

  return (
    <div className="space-y-1.5 py-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={inputId} className="font-medium text-slate-200 flex items-center gap-1.5">
          <span>{label}</span>
          {isAssumption && (
            <span className="text-[10px] font-normal text-amber-400/90">
              (Assumed)
            </span>
          )}
        </label>
        <div className="flex items-center gap-1.5 shrink-0">
          {modified && (
            <span className="font-mono-tabular text-[10px] text-slate-500">
              Ref {Number.isInteger(baseline) ? baseline : baseline.toFixed(decimals)}
            </span>
          )}
          <input
            type="number"
            aria-label={`${label} numeric input`}
            value={Number.isInteger(step) ? value : Number(value.toFixed(decimals))}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (Number.isFinite(v)) {
                updateParam(paramKey, Math.min(max * 1.5, Math.max(min * 0.5, v)) as AircraftParameters[typeof paramKey]);
              }
            }}
            className="w-20 rounded border border-slate-700 bg-[#070c16] px-2 py-0.5 text-right font-mono-tabular text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          />
          {unit && <span className="font-mono-tabular text-[11px] text-slate-400 w-9">{unit}</span>}
        </div>
      </div>

      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v)) {
            updateParam(paramKey, v as AircraftParameters[typeof paramKey]);
          }
        }}
        className="w-full h-1.5 rounded-lg bg-slate-800 cursor-pointer"
      />
      {note && <div className="text-[11px] text-slate-400">{note}</div>}
    </div>
  );
};
