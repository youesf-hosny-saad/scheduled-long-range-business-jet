import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from 'recharts';
import { useAircraftStore } from '../state/aircraftStore';
import { PDF_REFERENCE_TARGETS } from '../data/referenceDesign';
import { formatValue } from '../calculations/unitConversions/units';
import { MetricCell, StatusBadge } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const FlightPerformance: React.FC = () => {
  const { params, analysis, unitSystem } = useAircraftStore();
  const { performance: perf, aerodynamics: aero, mass, propulsion: prop } = analysis;

  const fmtRange = formatValue(perf.stillAirRangeNm, 'range_nm', unitSystem, 0);
  const fmtTod = formatValue(perf.takeoffDistM, 'length_m', unitSystem, 0);
  const fmtLand = formatValue(perf.landingDistM, 'length_m', unitSystem, 0);
  const fmtVapp = formatValue(perf.approachSpeedMs, 'speed_ms', unitSystem, 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-400">
            Module H · Mission & Field Flight Performance
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-100">
            Range Capability, Mission Profile & Field Length Evaluation
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Evaluates ESAR range reserves, payload-range trading, takeoff/landing field lengths, approach speed, and one-engine-inoperative climb gradient.
          </p>
        </div>
        <StatusBadge
          status={perf.stillAirRangeNm >= perf.requiredEsarNm ? 'PASS' : 'WARNING'}
          label={`Range Margin: ${Math.round(perf.stillAirRangeNm - perf.requiredEsarNm)} nm`}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCell
          label="Still-Air Range (ESAR)"
          value={fmtRange.value}
          unit={fmtRange.unit}
          subtext={`Study ref: ${PDF_REFERENCE_TARGETS.refinedBaseline.stillAirRangeNm.toLocaleString()} nm`}
          accent="emerald"
        />
        <MetricCell
          label="Equiv. Design Range"
          value={Math.round(perf.equivalentDesignRangeNm).toLocaleString()}
          unit="nm"
          subtext={`Req ≥ ${params.designRangeNm.toLocaleString()} nm`}
          accent="blue"
        />
        <MetricCell
          label="Take-Off Distance"
          value={fmtTod.value}
          unit={fmtTod.unit}
          subtext={`BFL: ${Math.round(perf.balancedFieldLengthM).toLocaleString()} m · Limit ${params.maxRunwayLengthM} m`}
          accent={perf.takeoffDistM <= params.maxRunwayLengthM ? 'emerald' : 'red'}
        />
        <MetricCell
          label="Landing Distance"
          value={fmtLand.value}
          unit={fmtLand.unit}
          subtext={`At ${(params.landingMassFraction * 100).toFixed(0)}% MTOM · Ref 1,594 m`}
        />
        <MetricCell
          label="Approach Speed (Vapp)"
          value={fmtVapp.value}
          unit={fmtVapp.unit}
          subtext={`1.30 × Vs,land · Ref 125 kt`}
        />
        <MetricCell
          label="2nd-Seg OEI Climb"
          value={perf.oeiClimbGradient.toFixed(3)}
          subtext={`FAR twin min 0.024 · Ref 0.033`}
          accent={perf.oeiClimbGradient >= 0.024 ? 'emerald' : 'red'}
        />
      </div>

      {/* Mission Profile Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Mission Altitude & Speed Profile ({perf.flightTimeHr.toFixed(1)} hr flight)
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              Block time {perf.blockTimeHr.toFixed(1)} hr
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={perf.missionProfileSeries}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="timeHr" stroke="#94a3b8" tick={{ fontSize: 11 }} unit=" h" />
                <YAxis yAxisId="alt" stroke="#60a5fa" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="spd" orientation="right" stroke="#34d399" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0b1220', borderColor: '#334155', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  yAxisId="alt"
                  type="monotone"
                  dataKey="altitudeFt"
                  name="Altitude (ft)"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="spd"
                  type="monotone"
                  dataKey="speedKt"
                  name="TAS (kt)"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Fuel Burn vs. Mission Distance
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              Reserve ~8% remaining
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={perf.missionProfileSeries}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="distanceNm" stroke="#94a3b8" tick={{ fontSize: 11 }} unit=" nm" />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0b1220', borderColor: '#334155', fontSize: '12px' }}
                  formatter={(v) => [`${Number(v ?? 0).toLocaleString()} kg`, 'Fuel Remaining']}
                />
                <Area
                  type="monotone"
                  dataKey="fuelRemainingKg"
                  name="Fuel Remaining (kg)"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.2}
                  strokeWidth={2.5}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Payload-Range Envelope
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              Design {params.designRangeNm.toLocaleString()} nm @ {Math.round(mass.payloadMassKg).toLocaleString()} kg
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={perf.payloadRangeCurve}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="rangeNm" type="number" stroke="#94a3b8" tick={{ fontSize: 11 }} unit=" nm" />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0b1220', borderColor: '#334155', fontSize: '12px' }}
                />
                <ReferenceLine x={params.designRangeNm} stroke="#10b981" strokeDasharray="4 4" />
                <Area
                  type="linear"
                  dataKey="payloadKg"
                  name="Payload (kg)"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.22}
                  strokeWidth={2.5}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Take-Off & Landing Field Distance vs. Aircraft Mass
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              Runway limit {params.maxRunwayLengthM} m
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={perf.fieldVsMassSeries}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="massTonnes" stroke="#94a3b8" tick={{ fontSize: 11 }} unit=" t" />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} unit=" m" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0b1220', borderColor: '#334155', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <ReferenceLine y={params.maxRunwayLengthM} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Max Runway', fill: '#f87171', fontSize: 10 }} />
                <Line
                  type="monotone"
                  dataKey="takeoffDistM"
                  name="Take-off Dist (m)"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="landingDistM"
                  name="Landing Dist (m)"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Mandatory KaTeX Equations */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <EquationCard
          equationNumber="4.19"
          title="Stall & Approach Airspeed"
          symbolicLatex={`V_s = \\sqrt{\\frac{2W}{\\rho S C_{L,\\max}}}, \\quad V_{app} = 1.3\\,V_{s,\\text{land}}`}
          substitutedLatex={`V_{s,\\text{land}} = \\sqrt{\\frac{2(${Math.round(mass.landingMassKg)}\\times 9.81)}{1.225(${params.wingAreaM2.toFixed(0)})(${params.clMaxLanding.toFixed(2)})}} = ${aero.stallSpeedLandingMs.toFixed(1)}\\text{ m/s}, \\quad V_{app} = ${perf.approachSpeedKt.toFixed(0)}\\text{ kt}`}
          resultText={`${perf.approachSpeedKt.toFixed(0)} kt`}
          explanation="Approach speed at 80% MTOM determines landing kinetic energy and required runway stopping distance."
        />
        <EquationCard
          equationNumber="4.20"
          title="Second-Segment OEI Climb Gradient"
          symbolicLatex={`\\gamma_{OEI} = \\frac{T_{OEI}}{W} - \\frac{C_{D,TO}}{C_{L,TO}}`}
          substitutedLatex={`\\gamma_{OEI} = \\frac{${prop.oeiAvailableThrustKN.toFixed(1)}\\times 10^3}{${Math.round(mass.mtomKg)}\\times 9.81} - \\left(\\frac{C_D}{C_L}\\right)_{V_2} = ${perf.oeiClimbGradient.toFixed(3)}`}
          resultText={`γ = ${perf.oeiClimbGradient.toFixed(3)} (≥ 0.024)`}
          explanation="Twin-engine aircraft must maintain at least a 2.4% climb gradient with one engine failed at takeoff safety speed V2."
        />
      </div>
    </div>
  );
};
