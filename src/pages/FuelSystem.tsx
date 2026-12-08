import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useAircraftStore } from '../state/aircraftStore';
import { ParamSlider } from '../components/ParameterControls/ParamSlider';
import { MetricCell, StatusBadge } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const FuelSystem: React.FC = () => {
  const { params, analysis, setViewerToggle, showFuelTanks } = useAircraftStore();
  const { fuel, geometry: g } = analysis;

  const capacityCompare = [
    { name: 'Required Mission Fuel', volumeM3: Number(fuel.requiredFuelVolumeM3.toFixed(2)), color: '#3b82f6' },
    { name: 'Available Integral Wing Tanks', volumeM3: Number(fuel.availableWingFuelVolumeM3.toFixed(2)), color: fuel.requiresAuxTank ? '#f59e0b' : '#10b981' },
  ];

  const requiredImpGal = fuel.requiredFuelLitres / 4.54609;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-400">
            Module I · Fuel System & Wing Tank Integration
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-100">
            Simpson’s Rule Wing Box Volume & Fuel Tankage Balance
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Computes required fuel volume across mass/density and integrates the wing torsion-box cross sections using Simpson’s rule (PDF Sec 4.6.3 / 4.7.5).
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge
            status={fuel.requiresAuxTank ? 'WARNING' : 'PASS'}
            label={fuel.requiresAuxTank ? 'Aux / Center Tank Required' : 'Integral Wing Capacity Sufficient'}
          />
          <button
            type="button"
            onClick={() => setViewerToggle('showFuelTanks', !showFuelTanks)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
              showFuelTanks
                ? 'bg-amber-600 border-amber-500 text-white'
                : 'bg-[#0d1524] border-slate-700 text-slate-200 hover:bg-slate-800'
            }`}
          >
            {showFuelTanks ? '3D Fuel Tanks Highlighted' : 'Highlight 3D Fuel Tanks'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <MetricCell
          label="Required Fuel Mass"
          value={Math.round(fuel.requiredFuelMassKg).toLocaleString()}
          unit="kg"
          subtext={`Ref baseline: 45,538 kg`}
          accent="blue"
        />
        <MetricCell
          label="Required Volume"
          value={fuel.requiredFuelVolumeM3.toFixed(1)}
          unit="m³"
          subtext={`${Math.round(fuel.requiredFuelLitres).toLocaleString()} L`}
        />
        <MetricCell
          label="Integral Wing Tank Cap."
          value={fuel.availableWingFuelVolumeM3.toFixed(1)}
          unit="m³"
          subtext={`${Math.round(fuel.availableWingFuelMassKg).toLocaleString()} kg`}
          accent={fuel.requiresAuxTank ? 'amber' : 'emerald'}
        />
        <MetricCell
          label="Tank Volume Margin"
          value={`${fuel.fuelVolumeMarginM3 >= 0 ? '+' : ''}${fuel.fuelVolumeMarginM3.toFixed(1)}`}
          unit="m³"
          subtext={fuel.requiresAuxTank ? 'Center box / auxiliary tank needed' : 'Within wing torsion box'}
          accent={fuel.fuelVolumeMarginM3 >= 0 ? 'emerald' : 'amber'}
        />
        <MetricCell
          label="US / Imperial Gallons"
          value={Math.round(fuel.requiredFuelUsGal).toLocaleString()}
          unit="US gal"
          subtext={`${Math.round(requiredImpGal).toLocaleString()} Imp gal`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-100 border-b border-slate-800 pb-2">
            Fuel Properties & Tank Efficiency
          </h2>
          <ParamSlider
            label="Jet-A Fuel Density (ρ_f)"
            paramKey="fuelDensityKgM3"
            min={740}
            max={820}
            step={5}
            unit="kg/m³"
            decimals={0}
            note="Study uses SG 0.77 → 770 kg/m³ (1.3 m³/1,000 kg)"
          />
          <ParamSlider
            label="Integral Wing Tank Efficiency (η)"
            paramKey="integralTankEfficiency"
            min={0.70}
            max={0.95}
            step={0.01}
            isAssumption
            decimals={2}
            note="Accounts for ribs, spars, pumps, and unusable fuel"
          />

          <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
            <div className="font-semibold text-slate-200">
              Simpson’s Rule Wing Box Station Areas (Per Wing)
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono-tabular">
              <div className="rounded bg-[#070c16] p-2 border border-slate-800">
                <div className="text-[11px] text-slate-400 font-sans">Tank Semi-Span (L)</div>
                <div className="text-slate-100 font-semibold">{fuel.tankLengthM.toFixed(2)} m</div>
              </div>
              <div className="rounded bg-[#070c16] p-2 border border-slate-800">
                <div className="text-[11px] text-slate-400 font-sans">Root Section (A₁)</div>
                <div className="text-slate-100 font-semibold">{fuel.rootSectionAreaM2.toFixed(2)} m²</div>
              </div>
              <div className="rounded bg-[#070c16] p-2 border border-slate-800">
                <div className="text-[11px] text-slate-400 font-sans">Mid-Span (A_mid)</div>
                <div className="text-slate-100 font-semibold">{fuel.midSectionAreaM2.toFixed(2)} m²</div>
              </div>
              <div className="rounded bg-[#070c16] p-2 border border-slate-800">
                <div className="text-[11px] text-slate-400 font-sans">Outer Station (A₂)</div>
                <div className="text-slate-100 font-semibold">{fuel.outerSectionAreaM2.toFixed(2)} m²</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {/* SVG Integral Tank Diagram */}
          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-100">
                Wing Fuel Tank Layout & Cross-Sectional Stations
              </h2>
              <span className="font-mono-tabular text-xs text-slate-400">
                t/c = {(params.wingThicknessRatio * 100).toFixed(1)}% · Span {g.wingspanM.toFixed(1)} m
              </span>
            </div>
            <div className="rounded border border-slate-800 bg-[#070c16] p-3">
              <svg viewBox="0 0 640 165" className="w-full h-auto">
                {/* Fuselage Centerline & Side of body */}
                <rect x="20" y="25" width="44" height="115" fill="#1e293b" stroke="#475569" />
                <text x="42" y="86" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">Body</text>
                {/* Wing Planform */}
                <polygon
                  points="64,30 580,82 580,115 64,135"
                  fill="#0f172a"
                  stroke="#3b82f6"
                  strokeWidth={1.8}
                />
                {/* Integral Tank Box */}
                <polygon
                  points="68,48 450,86 450,109 68,116"
                  fill="#f59e0b"
                  fillOpacity={0.28}
                  stroke="#f59e0b"
                  strokeWidth={1.5}
                />
                {/* Station lines A1, Amid, A2 */}
                <line x1="72" y1="45" x2="72" y2="120" stroke="#fbbf24" strokeDasharray="3 2" />
                <text x="76" y="132" fill="#fbbf24" fontSize="10" fontFamily="monospace">A₁ ({fuel.rootSectionAreaM2.toFixed(2)} m²)</text>
                <line x1="259" y1="64" x2="259" y2="115" stroke="#fbbf24" strokeDasharray="3 2" />
                <text x="240" y="132" fill="#fbbf24" fontSize="10" fontFamily="monospace">A_mid ({fuel.midSectionAreaM2.toFixed(2)} m²)</text>
                <line x1="448" y1="84" x2="448" y2="112" stroke="#fbbf24" strokeDasharray="3 2" />
                <text x="426" y="132" fill="#fbbf24" fontSize="10" fontFamily="monospace">A₂ ({fuel.outerSectionAreaM2.toFixed(2)} m²)</text>
                {/* Tank Span Dimension */}
                <line x1="68" y1="150" x2="450" y2="150" stroke="#94a3b8" />
                <text x="259" y="146" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                  Tank Semi-Span L = {fuel.tankLengthM.toFixed(2)} m
                </text>
              </svg>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">
              Required Mission Fuel vs. Available Wing Tank Volume (m³)
            </h3>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={capacityCompare} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 11 }} unit=" m³" />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} width={180} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0b1220', borderColor: '#334155', fontSize: '12px' }}
                  />
                  <Bar dataKey="volumeM3" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                    {capacityCompare.map((c) => (
                      <Cell key={c.name} fill={c.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory KaTeX Equations */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <EquationCard
          equationNumber="4.21"
          title="Required Mission Fuel Volume"
          symbolicLatex={`V_f = \\frac{M_f}{\\rho_f}`}
          substitutedLatex={`V_f = \\frac{${Math.round(fuel.requiredFuelMassKg)}}{${params.fuelDensityKgM3}} = ${fuel.requiredFuelVolumeM3.toFixed(2)}\\text{ m}^3\\;(${Math.round(fuel.requiredFuelLitres).toLocaleString()}\\text{ L})`}
          resultText={`${fuel.requiredFuelVolumeM3.toFixed(1)} m³`}
          explanation="Total mission fuel volume using Jet-A density (0.77 SG baseline). As noted in PDF Sec 4.7.5, thin 11% wings can exhibit a slight integral tank shortfall requiring center wing-box tankage."
        />
        <EquationCard
          equationNumber="4.22"
          title="Simpson’s Rule Wing Tank Volume"
          symbolicLatex={`V_{tank} = 2\\eta_{tank}\\cdot \\frac{L}{6}\\left(A_1 + 4A_{mid} + A_2\\right)`}
          substitutedLatex={`V_{tank} = 2(${params.integralTankEfficiency.toFixed(2)})\\frac{${fuel.tankLengthM.toFixed(2)}}{6}\\left(${fuel.rootSectionAreaM2.toFixed(2)} + 4(${fuel.midSectionAreaM2.toFixed(2)}) + ${fuel.outerSectionAreaM2.toFixed(2)}\\right) = ${fuel.availableWingFuelVolumeM3.toFixed(2)}\\text{ m}^3`}
          resultText={`${fuel.availableWingFuelVolumeM3.toFixed(1)} m³`}
          explanation="Integrates internal fuel box cross-sectional area from root to outer tank rib across both wings, scaled by structural allowance factor η."
        />
      </div>
    </div>
  );
};
