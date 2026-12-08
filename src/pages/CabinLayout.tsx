import React from 'react';
import { useAircraftStore } from '../state/aircraftStore';
import {
  CABIN_LAYOUT_PRESETS,
  CabinLayoutPreset,
} from '../data/referenceDesign';
import { ParamSlider } from '../components/ParameterControls/ParamSlider';
import { MetricCell } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';
import { AircraftViewport } from '../components/AircraftViewer/AircraftViewport';

export const CabinLayout: React.FC = () => {
  const { params, analysis, applyCabinPreset, setViewerToggle, showCabinCutaway } =
    useAircraftStore();
  const { cabin, geometry: g } = analysis;
  const presetKeys: CabinLayoutPreset[] = ['executive', 'mixed', 'economy', 'charter'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-400">Module F · Fuselage & Cabin Interior</div>
          <h1 className="mt-1 text-xl font-bold text-slate-100">
            Cabin Architecture, Cross-Section & Family Layout Options
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Sized around 4-abreast executive sleeperettes (3.60 m external diameter, 22.0 m cabin) while preserving 5-abreast economy (120 PAX) and 6-abreast charter (150 PAX) growth paths.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setViewerToggle('showCabinCutaway', !showCabinCutaway)}
          className={`rounded-md px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
            showCabinCutaway
              ? 'bg-emerald-600 border-emerald-500 text-white'
              : 'bg-[#0d1524] border-slate-700 text-slate-200 hover:bg-slate-800'
          }`}
        >
          {showCabinCutaway ? '3D Fuselage Cutaway Active' : 'Enable 3D Fuselage Cutaway'}
        </button>
      </div>

      {/* Preset Switcher */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {presetKeys.map((key) => {
          const p = CABIN_LAYOUT_PRESETS[key];
          const active = params.cabinPreset === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => applyCabinPreset(key)}
              className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-blue-500 bg-blue-950/30'
                  : 'border-slate-800 bg-[#0d1524] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-100">{p.label}</span>
                <span className="font-mono-tabular text-xs font-bold text-blue-400">
                  {p.totalSeats} PAX
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{p.description}</div>
              <div className="mt-2 font-mono-tabular text-[11px] text-slate-300">
                Pitch {p.seatPitchM.toFixed(2)} m · Width {p.seatWidthM.toFixed(2)} m
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCell label="Fuselage External Dia." value={g.fuselageDiameterM.toFixed(2)} unit="m" subtext={`Internal cabin width: ${cabin.cabinInternalWidthM.toFixed(2)} m`} />
        <MetricCell label="Cabin Length" value={params.cabinLengthM.toFixed(1)} unit="m" subtext={`Overall fuselage ${g.fuselageLengthM.toFixed(1)} m`} />
        <MetricCell label="Computed Seat Rows" value={cabin.computedSeatRows.toString()} subtext={`${cabin.seatsAbreast}-abreast → ${cabin.computedMaxSeats} max seats`} accent="blue" />
        <MetricCell label="Cabin Pressurized Volume" value={cabin.cabinVolumeM3.toFixed(0)} unit="m³" subtext="Includes 3 cabin zones + dual galleys/WCs" />
      </div>

      {/* SVG Floorplan + Cross-Section + Sliders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Internal Cabin Floorplan & Cross-Section Cutaway (PDF Fig. 4.8)
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              {cabin.seatsAbreast} Abreast · {params.seatPitchM.toFixed(2)} m Pitch
            </span>
          </div>

          {/* Longitudinal Floorplan SVG */}
          <div className="rounded border border-slate-800 bg-[#070c16] p-3 overflow-x-auto">
            <svg viewBox="0 0 760 175" className="w-full h-auto">
              {/* Outer Fuselage Profile */}
              <path
                d="M 40,25 L 660,25 Q 740,25 745,87 Q 740,150 660,150 L 40,150 Q 10,150 10,87 Q 10,25 40,25 Z"
                fill="#0f172a"
                stroke="#475569"
                strokeWidth={2}
              />
              {/* Aft Lavatory */}
              <rect x="24" y="34" width="38" height="107" fill="#1e293b" stroke="#64748b" />
              <text x="43" y="92" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">WC</text>

              {/* Rear Cabin (6.5m) */}
              <rect x="66" y="34" width="145" height="107" fill="#172554" fillOpacity={0.35} stroke="#3b82f6" strokeDasharray="3 2" />
              <text x="138" y="52" textAnchor="middle" fill="#93c5fd" fontSize="10" fontFamily="monospace">Rear Cabin (6.5 m)</text>

              {/* Mid Service Divider (Galley / WC / Exits) */}
              <rect x="215" y="34" width="44" height="38" fill="#334155" stroke="#64748b" />
              <text x="237" y="57" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">WC</text>
              <rect x="215" y="103" width="44" height="38" fill="#334155" stroke="#64748b" />
              <text x="237" y="126" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">G / C</text>

              {/* Centre Cabin (9.0m) */}
              <rect x="263" y="34" width="200" height="107" fill="#172554" fillOpacity={0.45} stroke="#3b82f6" />
              <text x="363" y="52" textAnchor="middle" fill="#93c5fd" fontSize="10" fontFamily="monospace">Centre Cabin (9.0 m)</text>

              {/* Fwd Service Divider & Main Doors */}
              <rect x="467" y="34" width="44" height="38" fill="#334155" stroke="#64748b" />
              <text x="489" y="57" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">EXIT</text>
              <rect x="467" y="103" width="44" height="38" fill="#334155" stroke="#64748b" />
              <text x="489" y="126" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">Galley</text>

              {/* Front Cabin (6.5m) */}
              <rect x="515" y="34" width="145" height="107" fill="#172554" fillOpacity={0.35} stroke="#3b82f6" strokeDasharray="3 2" />
              <text x="587" y="52" textAnchor="middle" fill="#93c5fd" fontSize="10" fontFamily="monospace">Front Cabin (6.5 m)</text>

              {/* Flight Deck */}
              <rect x="664" y="38" width="54" height="99" fill="#1e293b" stroke="#94a3b8" />
              <text x="691" y="90" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="monospace">Flight</text>
              <text x="691" y="102" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="monospace">Deck</text>

              {/* Central Aisle */}
              <line x1="66" y1="87" x2="660" y2="87" stroke="#64748b" strokeDasharray="8 6" />

              {/* Dynamic Seat Rows across Zones */}
              {Array.from({ length: Math.min(24, cabin.computedSeatRows) }).map((_, idx) => {
                const zoneOffset = idx < 7 ? 74 + idx * 18 : idx < 17 ? 270 + (idx - 7) * 18 : 522 + (idx - 17) * 18;
                if (zoneOffset > 650) return null;
                return (
                  <g key={idx}>
                    <rect x={zoneOffset} y="58" width="10" height="18" rx="2" fill="#3b82f6" />
                    <rect x={zoneOffset} y="99" width="10" height="18" rx="2" fill="#3b82f6" />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Circular Cross Section + Underfloor Cargo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="rounded border border-slate-800 bg-[#070c16] p-3 flex justify-center">
              <svg viewBox="0 0 220 220" className="w-44 h-44">
                <circle cx="110" cy="110" r="95" fill="#0f172a" stroke="#64748b" strokeWidth="3" />
                <circle cx="110" cy="110" r="87" fill="none" stroke="#334155" strokeDasharray="4 3" />
                {/* Cabin Floor */}
                <line x1="25" y1="132" x2="195" y2="132" stroke="#94a3b8" strokeWidth="2.5" />
                {/* Underfloor Cargo Bay */}
                <rect x="52" y="138" width="116" height="46" rx="4" fill="#1e293b" stroke="#f59e0b" strokeDasharray="3 2" />
                <text x="110" y="165" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">
                  Underfloor Cargo / Baggage
                </text>
                {/* Seats Abreast */}
                {Array.from({ length: cabin.seatsAbreast }).map((_, idx) => {
                  const leftCount = Math.floor(cabin.seatsAbreast / 2);
                  const isLeft = idx < leftCount;
                  const slot = isLeft ? idx : idx - leftCount;
                  const x = isLeft ? 40 + slot * 22 : 124 + slot * 22;
                  return (
                    <rect key={idx} x={x} y="92" width="16" height="36" rx="3" fill="#3b82f6" />
                  );
                })}
                <text x="110" y="34" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  OD {g.fuselageDiameterM.toFixed(2)} m
                </text>
              </svg>
            </div>

            <div className="space-y-2">
              <ParamSlider label="Fuselage External Dia." paramKey="fuselageDiameterM" min={2.8} max={4.8} step={0.05} unit="m" decimals={2} />
              <ParamSlider label="Fuselage Overall Length" paramKey="fuselageLengthM" min={32} max={52} step={0.5} unit="m" decimals={1} />
              <ParamSlider label="Cabin Length" paramKey="cabinLengthM" min={16} max={32} step={0.5} unit="m" decimals={1} />
              <ParamSlider label="Seat Pitch" paramKey="seatPitchM" min={0.70} max={1.30} step={0.05} unit="m" decimals={2} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-3">
            <h3 className="text-xs font-semibold text-slate-100 mb-2">
              3D Fuselage & Interior View
            </h3>
            <AircraftViewport compact />
          </div>
        </div>
      </div>

      <EquationCard
        equationNumber="4.16"
        title="Cabin Internal Width & Seating Capacity"
        symbolicLatex={`W_{int} = D_{ext} - 2t_{struct}, \\quad N_{seats} = N_{abreast} \\cdot \\left\\lfloor \\frac{L_{cabin}}{p_{seat}} \\right\\rfloor`}
        substitutedLatex={`W_{int} = ${g.fuselageDiameterM.toFixed(2)} - 0.20 = ${cabin.cabinInternalWidthM.toFixed(2)}\\text{ m}, \\quad N_{rows} = \\left\\lfloor \\frac{${params.cabinLengthM.toFixed(1)}}{${params.seatPitchM.toFixed(2)}} \\right\\rfloor = ${cabin.computedSeatRows}`}
        resultText={`${cabin.computedMaxSeats} seats max`}
        explanation="Circular pressure hull accommodates 4-abreast executive (0.70 m seat), 5-abreast economy (0.56 m), or 6-abreast charter (0.47 m) within a 3.40 m internal cabin width."
      />
    </div>
  );
};
