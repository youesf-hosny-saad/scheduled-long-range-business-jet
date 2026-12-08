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
  ReferenceLine,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { useAircraftStore } from '../state/aircraftStore';
import { ParamSlider } from '../components/ParameterControls/ParamSlider';
import { MetricCell, StatusBadge } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const StabilityControl: React.FC = () => {
  const { params, analysis } = useAircraftStore();
  const { stability: stab, geometry: g } = analysis;

  const smPercent = stab.staticMarginFrac * 100;
  const smStatus =
    stab.staticMarginFrac >= 0.02 && stab.staticMarginFrac <= 0.28
      ? 'PASS'
      : stab.staticMarginFrac >= -0.02
        ? 'WARNING'
        : 'FAIL';

  const liftShareData = [
    {
      surface: 'Forward Canard',
      liftKN: Number(stab.canardLiftKN.toFixed(1)),
      sharePct: Number((stab.canardLiftShareFrac * 100).toFixed(1)),
      color: '#34d399',
    },
    {
      surface: 'Main Wing',
      liftKN: Number(stab.wingLiftKN.toFixed(1)),
      sharePct: Number((stab.wingLiftShareFrac * 100).toFixed(1)),
      color: '#3b82f6',
    },
    {
      surface: 'Horizontal Tail',
      liftKN: Number(stab.hTailLiftKN.toFixed(1)),
      sharePct: Number((stab.hTailLiftShareFrac * 100).toFixed(1)),
      color: '#f59e0b',
    },
  ];

  // SVG Longitudinal Balance Diagram coordinates
  const svgW = 760;
  const svgH = 220;
  const padL = 48;
  const scaleX = (svgW - padL * 2) / Math.max(25, g.fuselageLengthM);
  const toX = (posM: number) => padL + posM * scaleX;

  const cgX = toX(stab.cgPosM);
  const npX = toX(stab.neutralPointPosM);
  const wingAcX = toX(stab.wingAcPosM);
  const canardAcX = toX(stab.canardAcPosM);
  const hTailAcX = toX(stab.hTailAcPosM);
  const fuseY = 108;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-400">
            Module G · Three-Surface Longitudinal Trim & Stability
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-100">
            Static Margin, Neutral Point & Three-Surface Pitching Balance
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Evaluates the coupled lift distribution across the forward canard, main wing, and aft T-tail to balance pitching moments around the aircraft center of gravity.
          </p>
        </div>
        <StatusBadge
          status={smStatus}
          label={`Static Margin: ${smPercent.toFixed(1)}% MAC`}
        />
      </div>

      {/* Preliminary Assumptions Disclaimer */}
      <div className="rounded-lg border border-slate-700 bg-[#0d1524] px-4 py-3 flex items-start gap-2.5 text-xs text-slate-300">
        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-100">Conceptual Linear Aerodynamic Model:</span>{' '}
          Neutral point and trim loads use assumed Prandtl lift-curve slopes, empirical downwash/upwash factors, and a fixed wing pitching moment coefficient (Cm,ac = -0.05). Results are for preliminary sizing only and do not establish airworthiness or certification compliance.
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <MetricCell
          label="Static Margin"
          value={smPercent.toFixed(1)}
          unit="% MAC"
          subtext={`NP at ${(stab.neutralPointMacFrac * 100).toFixed(1)}% MAC`}
          accent={smStatus === 'PASS' ? 'emerald' : 'amber'}
        />
        <MetricCell
          label="CG Station"
          value={stab.cgPosM.toFixed(2)}
          unit="m"
          subtext={`${(params.cgLocationMacFrac * 100).toFixed(0)}% MAC from datum`}
          accent="blue"
        />
        <MetricCell
          label="Canard Moment Arm"
          value={stab.canardArmM.toFixed(2)}
          unit="m"
          subtext={`Vc = ${stab.canardVolumeCoeff.toFixed(3)}`}
        />
        <MetricCell
          label="H-Tail Moment Arm"
          value={stab.hTailArmM.toFixed(2)}
          unit="m"
          subtext={`VH = ${stab.hTailVolumeCoeff.toFixed(3)}`}
        />
        <MetricCell
          label="V-Fin Volume Coeff."
          value={stab.vFinVolumeCoeff.toFixed(4)}
          subtext={`Canard Lift ${(stab.canardLiftShareFrac * 100).toFixed(1)}%`}
        />
      </div>

      {/* Interactive Longitudinal Force & Moment Balance Diagram + Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-slate-100 border-b border-slate-800 pb-2">
            Three-Surface Trim & Control Geometry
          </h2>
          <ParamSlider
            label="CG Position (% MAC)"
            paramKey="cgLocationMacFrac"
            min={0.10}
            max={0.45}
            step={0.01}
            isAssumption
            decimals={2}
            note="Forward CG increases static margin; aft CG reduces trim drag"
          />
          <ParamSlider
            label="Canard Reference Area"
            paramKey="canardAreaM2"
            min={0}
            max={16}
            step={0.5}
            unit="m²"
            decimals={1}
          />
          <ParamSlider
            label="Canard Incidence Angle"
            paramKey="canardIncidenceDeg"
            min={-2}
            max={8}
            step={0.2}
            unit="°"
            isAssumption
            decimals={1}
          />
          <ParamSlider
            label="Canard Longitudinal Pos."
            paramKey="canardLongitudinalPosFrac"
            min={0.08}
            max={0.28}
            step={0.01}
            isAssumption
            decimals={2}
            note="Fraction of fuselage length aft of nose"
          />
          <ParamSlider
            label="Horizontal Tail Area"
            paramKey="horizontalTailAreaM2"
            min={10}
            max={34}
            step={0.5}
            unit="m²"
            decimals={1}
          />
          <ParamSlider
            label="Horizontal Tail Incidence"
            paramKey="horizontalTailIncidenceDeg"
            min={-5}
            max={3}
            step={0.2}
            unit="°"
            isAssumption
            decimals={1}
          />
          <ParamSlider
            label="Vertical Fin Area"
            paramKey="verticalFinAreaM2"
            min={10}
            max={26}
            step={0.5}
            unit="m²"
            decimals={1}
          />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-100">
                Longitudinal Moment Arms & Lifting Surface Diagram
              </h2>
              <span className="font-mono-tabular text-xs text-slate-400">
                Residual ΣM = {stab.pitchingMomentResidualKNm.toFixed(2)} kN·m
              </span>
            </div>

            <div className="rounded border border-slate-800 bg-[#070c16] p-3 overflow-x-auto">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto">
                {/* Nose-to-tail fuselage datum */}
                <line
                  x1={toX(0)}
                  y1={fuseY}
                  x2={toX(g.fuselageLengthM)}
                  y2={fuseY}
                  stroke="#334155"
                  strokeDasharray="4 4"
                />
                {/* Fuselage silhouette bar */}
                <rect
                  x={toX(0)}
                  y={fuseY - 14}
                  width={g.fuselageLengthM * scaleX}
                  height={28}
                  rx={14}
                  fill="#0f172a"
                  stroke="#475569"
                  strokeWidth={1.5}
                />

                {/* Canard AC */}
                {params.canardAreaM2 > 0 && params.configuration !== 'conventional-rear' && params.configuration !== 'conventional-wing' && (
                  <g>
                    <line x1={canardAcX} y1={fuseY} x2={canardAcX} y2={38} stroke="#34d399" strokeWidth={2.5} />
                    <polygon points={`${canardAcX},32 ${canardAcX - 5},42 ${canardAcX + 5},42`} fill="#34d399" />
                    <text x={canardAcX} y={24} textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
                      Lc = {stab.canardLiftKN.toFixed(0)} kN
                    </text>
                    <text x={canardAcX} y={fuseY + 34} textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="monospace">
                      lc = {stab.canardArmM.toFixed(1)} m
                    </text>
                  </g>
                )}

                {/* Main Wing AC */}
                <g>
                  <line x1={wingAcX} y1={fuseY} x2={wingAcX} y2={26} stroke="#3b82f6" strokeWidth={3} />
                  <polygon points={`${wingAcX},20 ${wingAcX - 6},32 ${wingAcX + 6},32`} fill="#3b82f6" />
                  <text x={wingAcX} y={14} textAnchor="middle" fill="#60a5fa" fontSize="10" fontFamily="monospace">
                    Lw = {stab.wingLiftKN.toFixed(0)} kN
                  </text>
                </g>

                {/* Horizontal Tail AC */}
                {params.horizontalTailAreaM2 > 0 && params.configuration !== 'braced-canard' && (
                  <g>
                    {stab.hTailLiftKN >= 0 ? (
                      <>
                        <line x1={hTailAcX} y1={fuseY} x2={hTailAcX} y2={48} stroke="#f59e0b" strokeWidth={2.5} />
                        <polygon points={`${hTailAcX},42 ${hTailAcX - 5},52 ${hTailAcX + 5},52`} fill="#f59e0b" />
                        <text x={hTailAcX - 10} y={36} textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">
                          Lt = {stab.hTailLiftKN.toFixed(0)} kN
                        </text>
                      </>
                    ) : (
                      <>
                        <line x1={hTailAcX} y1={fuseY} x2={hTailAcX} y2={172} stroke="#f59e0b" strokeWidth={2.5} />
                        <polygon points={`${hTailAcX},178 ${hTailAcX - 5},168 ${hTailAcX + 5},168`} fill="#f59e0b" />
                        <text x={hTailAcX - 10} y={194} textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">
                          Lt = {stab.hTailLiftKN.toFixed(0)} kN
                        </text>
                      </>
                    )}
                    <text x={hTailAcX - 12} y={fuseY + 34} textAnchor="middle" fill="#fcd34d" fontSize="9" fontFamily="monospace">
                      lt = {stab.hTailArmM.toFixed(1)} m
                    </text>
                  </g>
                )}

                {/* CG Marker */}
                <circle cx={cgX} cy={fuseY} r={7} fill="#f59e0b" stroke="#070c16" strokeWidth={2} />
                <text x={cgX} y={fuseY + 50} textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">
                  CG ({stab.cgPosM.toFixed(1)} m)
                </text>

                {/* Neutral Point Marker */}
                <polygon
                  points={`${npX},${fuseY - 7} ${npX + 7},${fuseY} ${npX},${fuseY + 7} ${npX - 7},${fuseY}`}
                  fill="#10b981"
                  stroke="#070c16"
                  strokeWidth={1.5}
                />
                <text x={npX} y={fuseY + 66} textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
                  NP ({stab.neutralPointPosM.toFixed(1)} m)
                </text>
              </svg>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">
              Trimmed Cruise Lift Distribution Across Lifting Surfaces
            </h3>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={liftShareData} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 11 }} unit=" kN" />
                  <YAxis type="category" dataKey="surface" stroke="#94a3b8" tick={{ fontSize: 11 }} width={110} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1220',
                      borderColor: '#334155',
                      fontSize: '12px',
                    }}
                    formatter={(val, _name, props) => [
                      `${val ?? 0} kN (${(props?.payload as { sharePct?: number } | undefined)?.sharePct ?? 0}%)`,
                      'Trimmed Lift',
                    ]}
                  />
                  <ReferenceLine x={0} stroke="#475569" />
                  <Bar dataKey="liftKN" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                    {liftShareData.map((entry) => (
                      <Cell key={entry.surface} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* KaTeX Equations */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <EquationCard
          equationNumber="4.17"
          title="Three-Surface Pitching Moment Equilibrium"
          symbolicLatex={`\\sum M_{CG} = L_c l_c + L_w l_w - L_t l_t + M_{ac,w} = 0`}
          substitutedLatex={`(${stab.canardLiftKN.toFixed(1)})(${stab.canardArmM.toFixed(2)}) + (${stab.wingLiftKN.toFixed(1)})(${(stab.cgPosM - stab.wingAcPosM).toFixed(2)}) - (${stab.hTailLiftKN.toFixed(1)})(${stab.hTailArmM.toFixed(2)}) + M_{ac,w} \\approx 0`}
          resultText={`Residual = ${stab.pitchingMomentResidualKNm.toFixed(2)} kN·m`}
          explanation="A forward canard produces positive nose-up trim lift, reducing or eliminating the downward trim drag penalty carried by a conventional rear tail alone."
        />
        <EquationCard
          equationNumber="4.18"
          title="Neutral Point & Static Margin"
          symbolicLatex={`SM = \\frac{x_{np} - x_{cg}}{MAC}`}
          substitutedLatex={`SM = \\frac{${stab.neutralPointPosM.toFixed(2)} - ${stab.cgPosM.toFixed(2)}}{${g.macM.toFixed(2)}} = ${stab.staticMarginFrac.toFixed(3)}\\;(${smPercent.toFixed(1)}\\%\\text{ MAC})`}
          resultText={`${smPercent.toFixed(1)}% MAC`}
          explanation="Positive static margin places the center of gravity ahead of the stick-fixed neutral point, ensuring natural pitch-down restoring stability."
        />
      </div>
    </div>
  );
};
