import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { useAircraftStore } from '../state/aircraftStore';
import { formatValue } from '../calculations/unitConversions/units';
import { ParamSlider } from '../components/ParameterControls/ParamSlider';
import { MetricCell } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const MassEstimation: React.FC = () => {
  const { params, analysis, unitSystem } = useAircraftStore();
  const { mass } = analysis;

  const fmtMtom = formatValue(mass.mtomKg, 'mass_kg', unitSystem);
  const fmtOem = formatValue(mass.oemKg, 'mass_kg', unitSystem);
  const fmtZfm = formatValue(mass.zfmKg, 'mass_kg', unitSystem);
  const fmtFuel = formatValue(mass.fuelMassKg, 'mass_kg', unitSystem);

  const chartData = [
    { name: 'Wing', massKg: Math.round(mass.wingStructureKg), color: '#3b82f6' },
    { name: 'Fuselage', massKg: Math.round(mass.fuselageStructureKg), color: '#60a5fa' },
    { name: 'Tail/Canard', massKg: Math.round(mass.tailStructureKg), color: '#93c5fd' },
    { name: 'Gear & Nac.', massKg: Math.round(mass.landingGearKg + mass.nacelleStructureKg + mass.surfaceControlsKg), color: '#64748b' },
    { name: 'Propulsion', massKg: Math.round(mass.propulsionSystemKg), color: '#8b5cf6' },
    { name: 'Fixed Equip', massKg: Math.round(mass.fixedEquipmentKg), color: '#a855f7' },
    { name: 'Payload/Ops', massKg: Math.round(mass.payloadMassKg + mass.crewMassKg + mass.operationalItemsMassKg), color: '#10b981' },
    { name: 'Fuel', massKg: Math.round(mass.fuelMassKg), color: '#f59e0b' },
  ];

  const statementRows = [
    { label: 'Wing Structure', kg: mass.wingStructureKg, refKg: 11387, group: 'Structure' },
    { label: 'Tail & Canard Surfaces', kg: mass.tailStructureKg, refKg: 2025, group: 'Structure' },
    { label: 'Fuselage Body Structure', kg: mass.fuselageStructureKg, refKg: 10050, group: 'Structure' },
    { label: 'Engine Nacelles', kg: mass.nacelleStructureKg, refKg: 2161, group: 'Structure' },
    { label: 'Landing Gear', kg: mass.landingGearKg, refKg: 5088, group: 'Structure' },
    { label: 'Surface Controls', kg: mass.surfaceControlsKg, refKg: 1109, group: 'Structure' },
    { label: 'Total Structure Mass', kg: mass.structureTotalKg, refKg: 31538, bold: true },
    { label: 'Propulsion System', kg: mass.propulsionSystemKg, refKg: 8520 },
    { label: 'Fixed Equipment & Cabin Services', kg: mass.fixedEquipmentKg, refKg: 10800 },
    { label: 'Aircraft Empty (Basic) Mass', kg: mass.emptyMassKg, refKg: 50858, bold: true },
    { label: 'Crew & Operational Items', kg: mass.crewMassKg + mass.operationalItemsMassKg, refKg: 2004 },
    { label: 'Operational Empty Mass (OEM)', kg: mass.oemKg, refKg: 52862, bold: true },
    { label: 'Passengers & Baggage (Payload)', kg: mass.payloadMassKg, refKg: 9600 },
    { label: 'Zero-Fuel Mass (ZFM)', kg: mass.zfmKg, refKg: 62462, bold: true },
    { label: 'Mission Fuel Mass', kg: mass.fuelMassKg, refKg: 45538 },
    { label: 'Maximum Take-Off Mass (MTOM)', kg: mass.mtomKg, refKg: 108000, bold: true, highlight: true },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="text-xs font-medium text-blue-400">Module B · Mass & Balance</div>
        <h1 className="mt-1 text-xl font-bold text-slate-100">
          Component Mass Estimation & Iterative Closure
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Compares the initial mass fraction estimate (Sec 4.6.1) against the coupled component-buildup and Breguet fuel closure model (Sec 4.7.4).
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCell label="Maximum Take-Off Mass (MTOM)" value={fmtMtom.value} unit={fmtMtom.unit} subtext={`Initial Sec 4.6 Est: ${Math.round(mass.initialEstimateMtomKg).toLocaleString()} kg`} accent="blue" />
        <MetricCell label="Operational Empty Mass (OEM)" value={fmtOem.value} unit={fmtOem.unit} subtext={`f_OEM = ${(mass.oemFraction * 100).toFixed(1)}% MTOM`} />
        <MetricCell label="Zero-Fuel Mass (ZFM)" value={fmtZfm.value} unit={fmtZfm.unit} subtext={`Payload ${Math.round(mass.payloadMassKg).toLocaleString()} kg`} />
        <MetricCell label="Mission Fuel Mass" value={fmtFuel.value} unit={fmtFuel.unit} subtext={`f_F = ${(mass.fuelMassFraction * 100).toFixed(1)}% MTOM`} accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-slate-100 border-b border-slate-800 pb-2">
            Mass & Fraction Assumptions
          </h2>
          <ParamSlider label="Composite Structure Factor" paramKey="compositeWeightReductionFactor" min={0.60} max={1.0} step={0.01} isAssumption note="PDF applies 0.75 (25% reduction vs legacy metallic wing/tail)" />
          <ParamSlider label="Initial Empty Fraction (f_E,0)" paramKey="initialEmptyFractionAssumption" min={0.40} max={0.62} step={0.01} isAssumption note="Literature guesstimate for initial MTOM Eq. (4.4)" />
          <ParamSlider label="Initial Fuel Fraction (f_F,0)" paramKey="initialFuelFractionAssumption" min={0.25} max={0.46} step={0.01} isAssumption note="Used only in initial mass estimate comparison" />
          <ParamSlider label="Operational Services / PAX" paramKey="operationalServicesPerPaxKg" min={10} max={35} step={0.5} unit="kg" isAssumption />
          <ParamSlider label="Flight Crew Count" paramKey="flightCrewCount" min={2} max={4} step={1} decimals={0} />
          <ParamSlider label="Cabin Crew Count" paramKey="cabinCrewCount" min={2} max={8} step={1} decimals={0} />
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h2 className="text-sm font-semibold text-slate-100 mb-3">
              Mass Breakdown Distribution (kg)
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0a1120', borderColor: '#334155', fontSize: '12px' }}
                    formatter={(val) => [`${Number(val ?? 0).toLocaleString()} kg`, 'Mass']}
                  />
                  <Bar dataKey="massKg" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4 overflow-x-auto">
            <h2 className="text-sm font-semibold text-slate-100 mb-3">
              Detailed Mass Statement (Live vs. Refined Baseline)
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-1.5 pr-4 font-medium">Component / Group</th>
                  <th className="py-1.5 pr-4 font-medium text-right">Refined Study (kg)</th>
                  <th className="py-1.5 pr-4 font-medium text-right">Live Mass (kg)</th>
                  <th className="py-1.5 font-medium text-right">% MTOM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 font-mono-tabular">
                {statementRows.map((row) => (
                  <tr
                    key={row.label}
                    className={row.highlight ? 'bg-blue-950/30 text-blue-200' : row.bold ? 'bg-slate-900/40 text-slate-100' : 'text-slate-300'}
                  >
                    <td className={`py-1.5 pr-4 font-sans ${row.bold ? 'font-semibold' : ''}`}>{row.label}</td>
                    <td className="py-1.5 pr-4 text-right text-slate-400">{row.refKg.toLocaleString()}</td>
                    <td className={`py-1.5 pr-4 text-right ${row.bold ? 'font-semibold' : ''}`}>
                      {Math.round(row.kg).toLocaleString()}
                    </td>
                    <td className="py-1.5 text-right">{((row.kg / mass.mtomKg) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* KaTeX Equations */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <EquationCard
          equationNumber="4.3"
          title="Payload & Useful Load Mass"
          symbolicLatex={`M_{useful} = N_p(M_p + M_{bag}) + M_{crew} + M_{services}`}
          substitutedLatex={`M_{useful} = ${params.passengerCapacity}(${params.passengerMassKg}+${params.baggagePerPaxKg}) + ${Math.round(mass.crewMassKg)} + ${Math.round(mass.operationalItemsMassKg)} = ${Math.round(mass.usefulLoadKg)}\\text{ kg}`}
          resultText={`${Math.round(mass.usefulLoadKg).toLocaleString()} kg`}
          explanation="Total useful mass combines passengers, baggage, flight/cabin crew, and cabin service provisions."
        />
        <EquationCard
          equationNumber="4.4"
          title="Initial Mass Fraction Estimate (Sec 4.6.1)"
          symbolicLatex={`M_{TOM,init} = \\frac{M_{useful}}{1 - f_E - f_F}, \\quad f_E = \\frac{M_E}{M_{TOM}}, \\quad f_F = \\frac{M_F}{M_{TOM}}`}
          substitutedLatex={`M_{TOM,init} = \\frac{${Math.round(mass.usefulLoadKg)}}{1 - ${params.initialEmptyFractionAssumption.toFixed(2)} - ${params.initialFuelFractionAssumption.toFixed(2)}} = ${Math.round(mass.initialEstimateMtomKg)}\\text{ kg}`}
          resultText={`Live Closure: ${Math.round(mass.mtomKg).toLocaleString()} kg`}
          explanation="Notice how sensitive the initial denominator (1 - f_E - f_F) is when fuel fractions exceed 0.40, motivating the iterative component buildup closure."
          variables={[
            { symbolLatex: 'f_E', meaning: 'Live component-buildup empty mass fraction', valueStr: mass.emptyMassFraction.toFixed(3), unit: '-' },
            { symbolLatex: 'f_F', meaning: 'Live Breguet fuel mass fraction', valueStr: mass.fuelMassFraction.toFixed(3), unit: '-' },
          ]}
        />
      </div>
    </div>
  );
};
