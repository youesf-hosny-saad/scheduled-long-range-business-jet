import React from 'react';
import { useAircraftStore } from '../state/aircraftStore';
import { formatValue } from '../calculations/unitConversions/units';
import { ParamSlider } from '../components/ParameterControls/ParamSlider';
import { MetricCell } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const WingDesign: React.FC = () => {
  const { params, analysis, unitSystem, updateParams } = useAircraftStore();
  const { geometry: g, mass } = analysis;

  const fmtArea = formatValue(g.wingAreaM2, 'area_m2', unitSystem, 1);
  const fmtSpan = formatValue(g.wingspanM, 'length_m', unitSystem, 1);
  const fmtWs = formatValue(mass.wingLoadingKgM2, 'wingLoading_kgm2', unitSystem, 1);
  const fmtMac = formatValue(g.macM, 'length_m', unitSystem, 2);

  // SVG Wing Planform Coordinates (right half-wing)
  const svgW = 540;
  const svgH = 260;
  const scale = 8.2;
  const ox = 60;
  const oy = 32;
  const halfB = (g.wingspanM / 2) * scale;
  const crPx = g.rootChordM * scale;
  const ctPx = g.tipChordM * scale;
  const sweepDx = Math.tan((params.wingSweepDeg * Math.PI) / 180) * halfB;
  const macSpanPx = g.macSpanPosM * scale;
  const macLeY = oy + Math.tan((params.wingSweepDeg * Math.PI) / 180) * macSpanPx;
  const macLenPx = g.macM * scale;

  const handleAspectRatioChange = (newAr: number) => {
    const newSpan = Math.sqrt(newAr * params.wingAreaM2);
    updateParams({ wingspanM: Number(newSpan.toFixed(2)) });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="text-xs font-medium text-blue-400">Module C · Wing Geometry</div>
        <h1 className="mt-1 text-xl font-bold text-slate-100">
          Main Wing Planform & Aerodynamic Chord Design
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          All wing parameters immediately rebuild the lofted 3D wing, winglets, flaps, fuel tank box, and aerodynamic induced drag factor.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCell label="Wing Loading (W/S)" value={fmtWs.value} unit={fmtWs.unit} subtext={`${Math.round(mass.wingLoadingNM2).toLocaleString()} N/m²`} accent="blue" />
        <MetricCell label="Geometric Aspect Ratio" value={g.geometricAspectRatio.toFixed(2)} subtext={`Span ${fmtSpan.value} ${fmtSpan.unit} · Area ${fmtArea.value} ${fmtArea.unit}`} />
        <MetricCell label="Root / Tip Chord" value={`${g.rootChordM.toFixed(2)} / ${g.tipChordM.toFixed(2)}`} unit="m" subtext={`Taper ratio λ = ${params.wingTaperRatio.toFixed(2)}`} />
        <MetricCell label="Mean Aerodynamic Chord" value={fmtMac.value} unit={fmtMac.unit} subtext={`Span station y = ${g.macSpanPosM.toFixed(2)} m · Study ref 4.65 m`} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-slate-100 border-b border-slate-800 pb-2">
            Wing Geometry Controls
          </h2>
          <ParamSlider label="Reference Area (S)" paramKey="wingAreaM2" min={140} max={320} step={2} unit="m²" decimals={0} />
          <ParamSlider label="Wingspan (b)" paramKey="wingspanM" min={30} max={62} step={0.5} unit="m" decimals={1} />

          {/* Direct Aspect Ratio slider synced to Wingspan */}
          <div className="space-y-1.5 py-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="ar-direct" className="font-medium text-slate-200">
                Aspect Ratio (updates span b = √(AR·S))
              </label>
              <span className="font-mono-tabular text-blue-300 font-semibold">
                {g.geometricAspectRatio.toFixed(2)}
              </span>
            </div>
            <input
              id="ar-direct"
              type="range"
              min={6.5}
              max={15.0}
              step={0.1}
              value={Math.min(15, Math.max(6.5, Number(g.geometricAspectRatio.toFixed(2))))}
              onChange={(e) => handleAspectRatioChange(parseFloat(e.target.value))}
              className="w-full h-1.5 rounded-lg bg-slate-800 cursor-pointer"
            />
          </div>

          <ParamSlider label="Taper Ratio (λ = Ct/Cr)" paramKey="wingTaperRatio" min={0.18} max={0.55} step={0.01} decimals={2} />
          <ParamSlider label="Leading-Edge Sweep (Λ)" paramKey="wingSweepDeg" min={10} max={38} step={1} unit="°" decimals={0} />
          <ParamSlider label="Mean Thickness Ratio (t/c)" paramKey="wingThicknessRatio" min={0.07} max={0.16} step={0.005} decimals={3} />
          <ParamSlider label="Wing Incidence" paramKey="wingIncidenceDeg" min={-1} max={5} step={0.2} unit="°" isAssumption decimals={1} />
          <ParamSlider label="Dihedral Angle" paramKey="wingDihedralDeg" min={0} max={7} step={0.5} unit="°" isAssumption decimals={1} />
          <ParamSlider label="Longitudinal Wing Position" paramKey="wingLongitudinalPosFrac" min={0.35} max={0.60} step={0.01} isAssumption note="Fraction of fuselage length from nose" />
        </div>

        {/* Interactive SVG Wing Planform Blueprint */}
        <div className="lg:col-span-7 rounded-lg border border-slate-800 bg-[#0d1524] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-100">
                Starboard Wing Planform & MAC Diagram
              </h2>
              <span className="font-mono-tabular text-xs text-slate-400">
                Λ₂₅ = {g.wingQuarterChordSweepDeg.toFixed(1)}°
              </span>
            </div>

            <div className="rounded border border-slate-800 bg-[#070c16] p-3 overflow-x-auto">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto max-h-64">
                {/* Centerline */}
                <line x1={ox} y1={10} x2={ox} y2={svgH - 10} stroke="#334155" strokeDasharray="4 4" />
                <text x={ox + 6} y={20} fill="#64748b" fontSize="10" fontFamily="monospace">
                  A/C Centerline
                </text>

                {/* Fuselage Half-Width */}
                <rect
                  x={ox}
                  y={oy - 12}
                  width={(g.fuselageDiameterM / 2) * scale}
                  height={crPx + 30}
                  fill="#1e293b"
                  fillOpacity={0.5}
                  stroke="#475569"
                />

                {/* Trapezoidal Wing Planform */}
                <polygon
                  points={`${ox},${oy} ${ox + halfB},${oy + sweepDx} ${ox + halfB},${oy + sweepDx + ctPx} ${ox},${oy + crPx}`}
                  fill="#1d4ed8"
                  fillOpacity={0.28}
                  stroke="#60a5fa"
                  strokeWidth={2}
                />

                {/* Integral Wing Fuel Tank Zone */}
                <polygon
                  points={`${ox + (g.fuselageDiameterM / 2) * scale},${oy + crPx * 0.18} ${ox + halfB * 0.74},${oy + sweepDx * 0.74 + ctPx * 0.25} ${ox + halfB * 0.74},${oy + sweepDx * 0.74 + ctPx * 0.72} ${ox + (g.fuselageDiameterM / 2) * scale},${oy + crPx * 0.68}`}
                  fill="#f59e0b"
                  fillOpacity={0.22}
                  stroke="#f59e0b"
                  strokeDasharray="3 2"
                />

                {/* MAC Line */}
                <line
                  x1={ox + macSpanPx}
                  y1={macLeY}
                  x2={ox + macSpanPx}
                  y2={macLeY + macLenPx}
                  stroke="#10b981"
                  strokeWidth={3}
                />
                {/* 25% MAC Dot */}
                <circle
                  cx={ox + macSpanPx}
                  cy={macLeY + 0.25 * macLenPx}
                  r={4}
                  fill="#10b981"
                />
                <text
                  x={ox + macSpanPx + 8}
                  y={macLeY + 0.25 * macLenPx + 4}
                  fill="#34d399"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  MAC = {g.macM.toFixed(2)} m (25%)
                </text>

                {/* Root & Tip Labels */}
                <text x={ox + 6} y={oy + crPx + 14} fill="#93c5fd" fontSize="11" fontFamily="monospace">
                  Cr = {g.rootChordM.toFixed(2)} m
                </text>
                <text
                  x={Math.min(svgW - 90, ox + halfB - 35)}
                  y={oy + sweepDx + ctPx + 16}
                  fill="#93c5fd"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  Ct = {g.tipChordM.toFixed(2)} m
                </text>
                <text x={ox + halfB * 0.35} y={oy + sweepDx * 0.35 + 36} fill="#fbbf24" fontSize="10" fontFamily="monospace">
                  Integral Fuel Box
                </text>
              </svg>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <div className="rounded border border-slate-800 bg-[#080e1a] p-2.5">
              <div className="text-slate-400">Wing Wetted Area</div>
              <div className="font-mono-tabular text-sm font-semibold text-slate-100 mt-0.5">
                {g.wettedAreaWingM2.toFixed(1)} m²
              </div>
            </div>
            <div className="rounded border border-slate-800 bg-[#080e1a] p-2.5">
              <div className="text-slate-400">Mean Geom. Chord</div>
              <div className="font-mono-tabular text-sm font-semibold text-slate-100 mt-0.5">
                {g.meanGeometricChordM.toFixed(2)} m
              </div>
            </div>
            <div className="rounded border border-slate-800 bg-[#080e1a] p-2.5">
              <div className="text-slate-400">Wing Structure Mass</div>
              <div className="font-mono-tabular text-sm font-semibold text-blue-300 mt-0.5">
                {Math.round(mass.wingStructureKg).toLocaleString()} kg
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory KaTeX Equations */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <EquationCard
          equationNumber="4.5"
          title="Aspect Ratio & Wingspan Relation"
          symbolicLatex={`AR = \\frac{b^2}{S}, \\quad b = \\sqrt{AR \\cdot S}`}
          substitutedLatex={`AR = \\frac{${g.wingspanM.toFixed(1)}^2}{${g.wingAreaM2.toFixed(0)}} = ${g.geometricAspectRatio.toFixed(2)}`}
          resultText={`AR = ${g.geometricAspectRatio.toFixed(2)}`}
          explanation="Geometric aspect ratio from wingspan and reference area. The refined study quotes AR = 10 nominally with 48.0 m total span."
        />
        <EquationCard
          equationNumber="4.6"
          title="Wing Loading"
          symbolicLatex={`\\frac{W}{S} = \\frac{M_{TOM}\\,g}{S}`}
          substitutedLatex={`\\frac{W}{S} = \\frac{${Math.round(mass.mtomKg)}\\times 9.81}{${g.wingAreaM2.toFixed(0)}} = ${Math.round(mass.wingLoadingNM2)}\\text{ N/m}^2\\;(${mass.wingLoadingKgM2.toFixed(1)}\\text{ kg/m}^2)`}
          resultText={`${mass.wingLoadingKgM2.toFixed(1)} kg/m²`}
          explanation="Wing loading directly governs cruise lift coefficient, field length, and gust ride comfort."
        />
        <EquationCard
          equationNumber="4.7"
          title="Trapezoidal Root & Tip Chords"
          symbolicLatex={`S = \\frac{b}{2}(C_r + C_t), \\quad \\lambda = \\frac{C_t}{C_r}`}
          substitutedLatex={`C_r = \\frac{2(${g.wingAreaM2.toFixed(0)})}{${g.wingspanM.toFixed(1)}(1+${params.wingTaperRatio.toFixed(2)})} = ${g.rootChordM.toFixed(2)}\\text{ m}, \\quad C_t = ${g.tipChordM.toFixed(2)}\\text{ m}`}
          resultText={`Cr = ${g.rootChordM.toFixed(2)} m`}
          explanation="Root and tip chords for an equivalent trapezoidal planform area."
        />
        <EquationCard
          equationNumber="4.8"
          title="Mean Aerodynamic Chord (MAC)"
          symbolicLatex={`MAC = \\frac{2}{3}C_r\\frac{1+\\lambda+\\lambda^2}{1+\\lambda}`}
          substitutedLatex={`MAC = \\frac{2}{3}(${g.rootChordM.toFixed(2)})\\frac{1+${params.wingTaperRatio.toFixed(2)}+${(params.wingTaperRatio ** 2).toFixed(3)}}{1+${params.wingTaperRatio.toFixed(2)}} = ${g.macM.toFixed(2)}\\text{ m}`}
          resultText={`${g.macM.toFixed(2)} m`}
          explanation="Reference chord length used for Reynolds number, aerodynamic center, and longitudinal static margin."
        />
      </div>
    </div>
  );
};
