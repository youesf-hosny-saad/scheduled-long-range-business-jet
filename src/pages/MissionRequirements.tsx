import React from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { useAircraftStore } from '../state/aircraftStore';
import {
  AircraftConfigurationType,
  COMPETITOR_SURVEY_DATA,
} from '../data/referenceDesign';
import { ParamSlider } from '../components/ParameterControls/ParamSlider';
import { MetricCell, StatusBadge } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const MissionRequirements: React.FC = () => {
  const { params, analysis, updateParam } = useAircraftStore();
  const { performance: perf, mass, propulsion: prop } = analysis;

  const bizJets = COMPETITOR_SURVEY_DATA.filter((d) => d.category === 'Business Jet').map((d) => ({
    name: d.name,
    rangeNm: d.rangeNm,
    pax: d.pax,
    ws: d.wingLoadingKgM2,
    tw: d.thrustToWeight,
  }));

  const commJets = COMPETITOR_SURVEY_DATA.filter((d) => d.category === 'Commercial Jet').map((d) => ({
    name: d.name,
    rangeNm: d.rangeNm,
    pax: d.pax,
    ws: d.wingLoadingKgM2,
    tw: d.thrustToWeight,
  }));

  const currentPoint = [
    {
      name: 'AeroConcept (Live)',
      rangeNm: Math.round(perf.equivalentDesignRangeNm),
      pax: params.passengerCapacity,
      ws: Math.round(mass.wingLoadingKgM2),
      tw: Number(prop.thrustToWeightRatio.toFixed(3)),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="text-xs font-medium text-blue-400">Module A · Mission Specification</div>
        <h1 className="mt-1 text-xl font-bold text-slate-100">
          Mission Requirements & Market Positioning
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Scheduled long-range executive transport bridging the gap between ultra-long-range corporate jets (14–19 PAX, 6,500 nm) and regional airliners (70–112 PAX, 1,800 nm).
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCell label="Design Payload Mass" value={Math.round(mass.payloadMassKg).toLocaleString()} unit="kg" subtext={`${params.passengerCapacity} PAX × (${params.passengerMassKg}+${params.baggagePerPaxKg}) kg`} />
        <MetricCell label="Required ESAR (with reserves)" value={Math.round(perf.requiredEsarNm).toLocaleString()} unit="nm" subtext={`568 + 1.06 × ${params.designRangeNm} nm`} accent="blue" />
        <MetricCell label="Cruise True Airspeed" value={Math.round(analysis.aerodynamics.cruiseSpeedKt).toString()} unit="kt" subtext={`Mach ${params.cruiseMach.toFixed(2)} @ ${params.cruiseAltitudeFt.toLocaleString()} ft`} />
        <MetricCell label="Regional Runway Limit" value={params.maxRunwayLengthM.toLocaleString()} unit="m" subtext="Covers ~70% of surveyed regional airports (Fig 4.1)" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Editable Mission Inputs */}
        <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-100 border-b border-slate-800 pb-2">
            Editable Mission Parameters
          </h2>
          <ParamSlider label="Passenger Capacity" paramKey="passengerCapacity" min={40} max={180} step={1} unit="PAX" decimals={0} />
          <ParamSlider label="Passenger Mass Allowance" paramKey="passengerMassKg" min={70} max={100} step={1} unit="kg" isAssumption decimals={0} />
          <ParamSlider label="Baggage Allowance / PAX" paramKey="baggagePerPaxKg" min={15} max={50} step={1} unit="kg" isAssumption decimals={0} />
          <ParamSlider label="Design Range" paramKey="designRangeNm" min={2500} max={9000} step={100} unit="nm" decimals={0} />
          <ParamSlider label="Cruise Mach Number" paramKey="cruiseMach" min={0.72} max={0.90} step={0.01} decimals={2} />
          <ParamSlider label="Cruise Altitude" paramKey="cruiseAltitudeFt" min={28000} max={43000} step={1000} unit="ft" decimals={0} />
          <ParamSlider label="Minimum Runway Field Length" paramKey="maxRunwayLengthM" min={1300} max={2600} step={50} unit="m" decimals={0} />

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label htmlFor="mission-engines" className="block text-xs text-slate-300 mb-1">
                Number of Engines
              </label>
              <select
                id="mission-engines"
                value={params.numEngines}
                onChange={(e) => updateParam('numEngines', Number(e.target.value))}
                className="w-full rounded border border-slate-700 bg-[#070c16] px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value={2}>2 (Twin Turbofan)</option>
                <option value={3}>3 (Trijet)</option>
                <option value={4}>4 (Quad)</option>
              </select>
            </div>
            <div>
              <label htmlFor="mission-config" className="block text-xs text-slate-300 mb-1">
                Configuration
              </label>
              <select
                id="mission-config"
                value={params.configuration}
                onChange={(e) =>
                  updateParam('configuration', e.target.value as AircraftConfigurationType)
                }
                className="w-full rounded border border-slate-700 bg-[#070c16] px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value="three-surface">Three-Surface</option>
                <option value="conventional-rear">Conventional Rear</option>
                <option value="conventional-wing">Conventional Wing</option>
                <option value="braced-canard">Braced Canard</option>
              </select>
            </div>
          </div>
        </div>

        {/* Competitor Positioning Plot + Compliance */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h2 className="text-sm font-semibold text-slate-100 mb-1">
              Payload vs. Design Range Market Positioning (PDF Table 4.1 / 4.2)
            </h2>
            <p className="text-xs text-slate-400 mb-3">
              Comparison of passenger capacity (PAX) and design range against surveyed business jets and regional commercial airliners.
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    type="number"
                    dataKey="rangeNm"
                    name="Range"
                    unit=" nm"
                    domain={[0, 9500]}
                    stroke="#94a3b8"
                    fontSize={11}
                  />
                  <YAxis
                    type="number"
                    dataKey="pax"
                    name="Passengers"
                    domain={[0, 180]}
                    stroke="#94a3b8"
                    fontSize={11}
                  />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    contentStyle={{ backgroundColor: '#0a1120', borderColor: '#334155', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <ReferenceLine x={params.designRangeNm} stroke="#3b82f6" strokeDasharray="4 4" />
                  <Scatter name="Business Jets" data={bizJets} fill="#f59e0b" />
                  <Scatter name="Regional / Commercial" data={commJets} fill="#94a3b8" />
                  <Scatter name="Current Design" data={currentPoint} fill="#10b981" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h2 className="text-sm font-semibold text-slate-100 mb-2">
              Live Requirements Verification
            </h2>
            <div className="divide-y divide-slate-800/70">
              {analysis.compliance.map((c) => (
                <div key={c.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-medium text-slate-200">{c.label}</span>
                    <span className="text-slate-500 ml-2">({c.requirement})</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono-tabular text-slate-300">{c.calculated}</span>
                    <StatusBadge status={c.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <EquationCard
        equationNumber="4.2"
        title="Equivalent Still-Air Range (ESAR) Reserve Allowance"
        symbolicLatex={`\\text{ESAR}_{req} = 568 + 1.06\\,R_{design}`}
        substitutedLatex={`\\text{ESAR}_{req} = 568 + 1.06(${params.designRangeNm}) = ${Math.round(perf.requiredEsarNm)}\\text{ nm}`}
        resultText={`${Math.round(perf.requiredEsarNm).toLocaleString()} nm`}
        explanation="Accounts for diversion, 45-minute hold, climb/descent penalties, and en-route contingency reserves per Jenkinson et al. (Section 4.7.1)."
      />
    </div>
  );
};
