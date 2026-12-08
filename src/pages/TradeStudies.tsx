import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useAircraftStore } from '../state/aircraftStore';
import { TradeOffPoint } from '../calculations/formulas/aircraftEngine';
import { MetricCell, StatusBadge } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

type TradeMetricKey = 'mtomKg' | 'fuelMassKg' | 'cruiseLD' | 'docPerFlightUsd' | 'takeoffDistM';

export const TradeStudies: React.FC = () => {
  const { params, analysis, updateParams } = useAircraftStore();
  const { tradeOffGrid, economics } = analysis;
  const [selectedMetric, setSelectedMetric] = useState<TradeMetricKey>('mtomKg');
  const [selectedCandidate, setSelectedCandidate] = useState<TradeOffPoint | null>(null);

  const wsValues = [400, 450, 500, 550];
  const arValues = [8, 10, 12, 14];

  // Build Recharts series keyed by Aspect Ratio with one line per Wing Loading
  const arChartData = arValues.map((ar) => {
    const row: Record<string, number> = { aspectRatio: ar };
    for (const ws of wsValues) {
      const pt = tradeOffGrid.find((p) => p.wingLoadingKgM2 === ws && p.aspectRatio === ar);
      if (pt) {
        row[`ws_${ws}`] = pt[selectedMetric];
      }
    }
    return row;
  });

  const metricMeta: Record<TradeMetricKey, { label: string; unit: string }> = {
    mtomKg: { label: 'Maximum Take-Off Mass (MTOM)', unit: 'kg' },
    fuelMassKg: { label: 'Mission Fuel Mass', unit: 'kg' },
    cruiseLD: { label: 'Cruise Lift-to-Drag (L/D)', unit: '' },
    docPerFlightUsd: { label: 'Stage Direct Operating Cost', unit: 'USD' },
    takeoffDistM: { label: 'Take-Off Field Length', unit: 'm' },
  };

  const applyCandidateToModel = (pt: TradeOffPoint) => {
    const newSpan = Math.sqrt(pt.aspectRatio * pt.wingAreaM2);
    updateParams({
      wingAreaM2: Number(pt.wingAreaM2.toFixed(1)),
      wingspanM: Number(newSpan.toFixed(2)),
      targetWingLoadingKgM2: pt.wingLoadingKgM2,
    });
    setSelectedCandidate(pt);
  };

  const lineColors: Record<number, string> = {
    400: '#34d399',
    450: '#60a5fa',
    500: '#f59e0b',
    550: '#f87171',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-400">
            Module J · Parametric Trade Studies & Operating Economics
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-100">
            Wing Loading (W/S) × Aspect Ratio (AR) Sensitivity & DOC Matrix
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Explores the 4 × 4 design matrix from PDF Sec 4.8.4 across Wing Loading (400–550 kg/m²) and Aspect Ratio (8–14). Click any configuration row to inspect or apply it explicitly.
          </p>
        </div>
      </div>

      {/* Current Design Economics KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <MetricCell
          label="Est. Aircraft Price"
          value={`$${economics.aircraftPriceM.toFixed(1)}M`}
          subtext={`Total inv. $${economics.totalInvestmentM.toFixed(1)}M (2005 USD ref $62M)`}
          accent="blue"
        />
        <MetricCell
          label="DOC / Flight Hour"
          value={`$${Math.round(economics.docPerFlightHrUsd).toLocaleString()}`}
          subtext={`Cash DOC: $${Math.round(economics.cashDocPerFlightHrUsd).toLocaleString()}/hr`}
        />
        <MetricCell
          label="Stage Cost (Design)"
          value={`$${Math.round(economics.stageCostUsd).toLocaleString()}`}
          subtext={`Cash stage: $${Math.round(economics.cashStageCostUsd).toLocaleString()}`}
        />
        <MetricCell
          label="Seat-Mile Cost"
          value={economics.seatMileCostCents.toFixed(2)}
          unit="¢/nm"
          subtext={`Cash SMC: ${economics.cashSeatMileCostCents.toFixed(2)} ¢/pax·nm`}
          accent="emerald"
        />
        <MetricCell
          label="Standing Charges / Yr"
          value={`$${economics.standingChargesPerYrM.toFixed(2)}M`}
          subtext="Depreciation + Interest + Insurance"
        />
      </div>

      {/* Carpet / Sensitivity Plot + Candidate Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-lg border border-slate-800 bg-[#0d1524] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Sensitivity Sweep: {metricMeta[selectedMetric].label}
            </h2>
            <div className="flex flex-wrap items-center gap-1">
              {(Object.keys(metricMeta) as TradeMetricKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedMetric(key)}
                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    selectedMetric === key
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#070c16] text-slate-400 hover:text-slate-100 border border-slate-800'
                  }`}
                >
                  {key === 'mtomKg'
                    ? 'MTOM'
                    : key === 'fuelMassKg'
                      ? 'Fuel'
                      : key === 'cruiseLD'
                        ? 'L/D'
                        : key === 'docPerFlightUsd'
                          ? 'DOC'
                          : 'Take-Off'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={arChartData}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="aspectRatio" stroke="#94a3b8" tick={{ fontSize: 11 }} label={{ value: 'Aspect Ratio (AR)', position: 'insideBottom', offset: -2, fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0b1220', borderColor: '#334155', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {wsValues.map((ws) => (
                  <Line
                    key={ws}
                    type="monotone"
                    dataKey={`ws_${ws}`}
                    name={`W/S = ${ws} kg/m²`}
                    stroke={lineColors[ws]}
                    strokeWidth={ws === 500 ? 3 : 2}
                    dot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-slate-800 bg-[#0d1524] p-4 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100 border-b border-slate-800 pb-2">
              Design Trade-Off Inspector
            </h2>
            {selectedCandidate ? (
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Selected Matrix Point</span>
                  <span className="font-mono-tabular font-semibold text-blue-300">
                    W/S {selectedCandidate.wingLoadingKgM2} · AR {selectedCandidate.aspectRatio}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Wing Area / Span</span>
                  <span className="font-mono-tabular text-slate-200">
                    {selectedCandidate.wingAreaM2} m² / {Math.sqrt(selectedCandidate.aspectRatio * selectedCandidate.wingAreaM2).toFixed(1)} m
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">MTOM / Fuel Mass</span>
                  <span className="font-mono-tabular text-slate-200">
                    {selectedCandidate.mtomKg.toLocaleString()} / {selectedCandidate.fuelMassKg.toLocaleString()} kg
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Take-Off Field Length</span>
                  <StatusBadge
                    status={selectedCandidate.feasibleTakeoff ? 'PASS' : 'FAIL'}
                    label={`${selectedCandidate.takeoffDistM.toLocaleString()} m`}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Stage DOC / SMC</span>
                  <span className="font-mono-tabular text-slate-200">
                    ${selectedCandidate.docPerFlightUsd.toLocaleString()} ({selectedCandidate.seatMileCostCents}¢)
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                Select any point in the 4 × 4 trade-off matrix below to preview or apply its wing loading and aspect ratio to the active 3D aircraft model.
              </p>
            )}
          </div>

          <div className="mt-4 rounded bg-[#070c16] border border-slate-800 p-3 text-[11px] text-slate-400">
            Note: In the PDF study, W/S = 550 kg/m² reduces MTOM slightly at high AR, but exceeds the 1,800 m runway field length requirement unless T/W increases. Thus W/S = 500 kg/m², AR = 10 is selected as the refined baseline.
          </div>
        </div>
      </div>

      {/* Interactive 4 x 4 Matrix Table */}
      <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-100">
            Complete 4 × 4 Design Trade-Off Matrix (Click to Apply Wing Geometry)
          </h2>
          <span className="font-mono-tabular text-xs text-slate-400">
            Current: S = {params.wingAreaM2.toFixed(0)} m², b = {params.wingspanM.toFixed(1)} m
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3 font-medium">W/S (kg/m²)</th>
                <th className="py-2 pr-3 font-medium">AR</th>
                <th className="py-2 pr-3 font-medium text-right">Wing S (m²)</th>
                <th className="py-2 pr-3 font-medium text-right">Wing Mass</th>
                <th className="py-2 pr-3 font-medium text-right">Cruise L/D</th>
                <th className="py-2 pr-3 font-medium text-right">Fuel Mass</th>
                <th className="py-2 pr-3 font-medium text-right">MTOM</th>
                <th className="py-2 pr-3 font-medium text-right">Take-Off</th>
                <th className="py-2 pr-3 font-medium text-right">Stage DOC</th>
                <th className="py-2 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono-tabular">
              {tradeOffGrid.map((pt) => {
                const isSelected =
                  selectedCandidate?.wingLoadingKgM2 === pt.wingLoadingKgM2 &&
                  selectedCandidate?.aspectRatio === pt.aspectRatio;
                return (
                  <tr
                    key={`${pt.wingLoadingKgM2}-${pt.aspectRatio}`}
                    className={`transition-colors ${
                      pt.isBaseline
                        ? 'bg-blue-950/25'
                        : isSelected
                          ? 'bg-slate-800/50'
                          : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <td className="py-2 pr-3 text-slate-200 font-semibold">
                      {pt.wingLoadingKgM2}
                      {pt.isBaseline && (
                        <span className="ml-1.5 font-sans text-[10px] text-blue-400">(Ref)</span>
                      )}
                    </td>
                    <td className="py-2 pr-3 text-slate-200">{pt.aspectRatio}</td>
                    <td className="py-2 pr-3 text-right text-slate-300">{pt.wingAreaM2}</td>
                    <td className="py-2 pr-3 text-right text-slate-300">{pt.wingMassKg.toLocaleString()} kg</td>
                    <td className="py-2 pr-3 text-right text-emerald-300">{pt.cruiseLD.toFixed(2)}</td>
                    <td className="py-2 pr-3 text-right text-slate-300">{pt.fuelMassKg.toLocaleString()} kg</td>
                    <td className="py-2 pr-3 text-right font-semibold text-slate-100">{pt.mtomKg.toLocaleString()} kg</td>
                    <td className={`py-2 pr-3 text-right ${pt.feasibleTakeoff ? 'text-emerald-400' : 'text-red-400'}`}>
                      {pt.takeoffDistM.toLocaleString()} m
                    </td>
                    <td className="py-2 pr-3 text-right text-slate-300">${pt.docPerFlightUsd.toLocaleString()}</td>
                    <td className="py-2 text-right font-sans">
                      <button
                        type="button"
                        onClick={() => applyCandidateToModel(pt)}
                        className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-blue-600 hover:border-blue-500 hover:text-white cursor-pointer"
                      >
                        Apply
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <EquationCard
        equationNumber="4.23"
        title="Direct Operating Cost (DOC) & Seat-Mile Cost"
        symbolicLatex={`\\text{DOC}_{hr} = \\frac{C_{stand} + C_{crew} + C_{airport} + C_{fuel}}{0.85}, \\quad \\text{SMC} = \\frac{\\text{DOC}_{stage} \\times 100}{N_{pax}\\,R_{design}}`}
        substitutedLatex={`\\text{DOC}_{hr} = \\$${Math.round(economics.docPerFlightHrUsd).toLocaleString()}/\\text{hr}, \\quad \\text{SMC} = \\frac{\\$${Math.round(economics.stageCostUsd).toLocaleString()}\\times 100}{${params.passengerCapacity}\\times ${params.designRangeNm}} = ${economics.seatMileCostCents.toFixed(2)}\\text{ ¢/pax\\cdot nm}`}
        resultText={`${economics.seatMileCostCents.toFixed(2)} ¢/pax·nm`}
        explanation="Follows the Jenkinson et al. Sec 4.7.6 DOC breakdown: annual standing charges (4,200 hr/yr), flight/cabin crew, landing/navigation fees, Jet-A fuel, and 15% maintenance allocation."
      />
    </div>
  );
};
