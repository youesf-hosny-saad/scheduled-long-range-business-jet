import React from 'react';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { useAircraftStore } from '../state/aircraftStore';
import { PDF_REFERENCE_TARGETS } from '../data/referenceDesign';
import { formatValue } from '../calculations/unitConversions/units';
import { AircraftViewport } from '../components/AircraftViewer/AircraftViewport';
import { MetricCell, StatusBadge } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const Overview: React.FC = () => {
  const { params, analysis, unitSystem, setActiveModule } = useAircraftStore();
  const { geometry: g, mass, aerodynamics: aero, performance: perf, propulsion: prop } = analysis;

  const fmtMtom = formatValue(mass.mtomKg, 'mass_kg', unitSystem);
  const fmtWingS = formatValue(g.wingAreaM2, 'area_m2', unitSystem, 0);
  const fmtSpan = formatValue(g.wingspanM, 'length_m', unitSystem, 1);
  const fmtRange = formatValue(perf.stillAirRangeNm, 'range_nm', unitSystem, 0);
  const fmtThrust = formatValue(prop.totalTakeoffThrustKN, 'force_kN', unitSystem, 1);
  const fmtTod = formatValue(perf.takeoffDistM, 'length_m', unitSystem, 0);

  const passCount = analysis.compliance.filter((c) => c.status === 'PASS').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-400">
            Project Study · Scheduled Long-Range Business Jet
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-100">
            Three-Surface Executive Transport Workstation
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Unified parametric conceptual design environment linking 3D airframe geometry, component mass estimation,
            aerodynamics, propulsion, cabin arrangement, and flight performance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveModule('viewer3d')}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
          >
            Open Full 3D CAD Viewport <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Validation Warnings */}
      {analysis.warnings.length > 0 && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/20 p-3.5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Conceptual Design Validation Notices ({analysis.warnings.length})
          </div>
          <ul className="space-y-1 pl-6 text-xs text-amber-200/90 list-disc">
            {analysis.warnings.map((w) => (
              <li key={w.id}>
                <span className="font-semibold">{w.module}:</span> {w.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCell
          label="Maximum Take-Off Mass"
          value={fmtMtom.value}
          unit={fmtMtom.unit}
          subtext={`Ref: ${Math.round(PDF_REFERENCE_TARGETS.refinedBaseline.mtomKg).toLocaleString()} kg`}
          accent="blue"
        />
        <MetricCell
          label="Still-Air Range (Breguet)"
          value={fmtRange.value}
          unit={fmtRange.unit}
          subtext={`Req ESAR: ${Math.round(perf.requiredEsarNm).toLocaleString()} nm`}
          accent="emerald"
        />
        <MetricCell
          label="Wing Reference Area"
          value={fmtWingS.value}
          unit={fmtWingS.unit}
          subtext={`Span ${fmtSpan.value} ${fmtSpan.unit} · AR ${g.geometricAspectRatio.toFixed(2)}`}
        />
        <MetricCell
          label="Cruise L/D (Start)"
          value={aero.cruiseLDStart.toFixed(2)}
          subtext={`CD0 ${aero.cd0Total.toFixed(4)} · k ${aero.inducedDragFactorK.toFixed(4)}`}
        />
        <MetricCell
          label="Total Static Thrust"
          value={fmtThrust.value}
          unit={fmtThrust.unit}
          subtext={`T/W = ${prop.thrustToWeightRatio.toFixed(3)} (${params.numEngines}× engines)`}
        />
        <MetricCell
          label="Take-Off Distance"
          value={fmtTod.value}
          unit={fmtTod.unit}
          subtext={`Req ≤ ${params.maxRunwayLengthM} m · ${passCount}/${analysis.compliance.length} Checks`}
          accent={perf.takeoffDistM <= params.maxRunwayLengthM ? 'emerald' : 'amber'}
        />
      </div>

      {/* 3D Aircraft Preview + Requirements Compliance Matrix */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        <div className="xl:col-span-7 flex flex-col">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">
              Interactive 3D Aircraft Model Preview
            </h2>
            <span className="text-xs text-slate-400">
              Drag to orbit · Scroll to zoom · Click any component to inspect
            </span>
          </div>
          <AircraftViewport compact />
        </div>

        <div className="xl:col-span-5 rounded-lg border border-slate-800 bg-[#0d1524] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h2 className="text-sm font-semibold text-slate-100">
                Mission Requirements Compliance
              </h2>
              <span className="font-mono-tabular text-xs text-slate-300">
                {passCount} / {analysis.compliance.length} Satisfied
              </span>
            </div>

            <div className="mt-2 divide-y divide-slate-800/70">
              {analysis.compliance.map((item) => (
                <div key={item.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-100">{item.label}</div>
                    <div className="text-[11px] text-slate-400">
                      Target: {item.requirement} · {item.detail}
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <StatusBadge status={item.status} />
                    <div className="font-mono-tabular text-[11px] text-slate-300">
                      {item.calculated}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-800 text-[11px] text-slate-400">
            Academic conceptual synthesis based on Jenkinson et al. / Chapter 4 project study. Preliminary equations do not imply airworthiness certification.
          </div>
        </div>
      </div>

      {/* Reference Project Evolution: Initial Sizing vs Refined Baseline vs Live Model */}
      <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
        <h2 className="text-sm font-semibold text-slate-100 mb-3">
          Design Evolution Comparison: Initial Sizing vs. Refined Study vs. Live Model
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-4 font-medium">Parameter</th>
                <th className="py-2 pr-4 font-medium text-right">Initial Sizing (Sec 4.6)</th>
                <th className="py-2 pr-4 font-medium text-right">Refined Study (Sec 4.9)</th>
                <th className="py-2 font-medium text-right text-blue-300">Live Parametric Model</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono-tabular">
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-200">Maximum Take-Off Mass (MTOM)</td>
                <td className="py-2 pr-4 text-right text-slate-400">80,923 / 114,348 kg</td>
                <td className="py-2 pr-4 text-right text-slate-300">108,000 kg</td>
                <td className="py-2 text-right font-semibold text-blue-300">{Math.round(mass.mtomKg).toLocaleString()} kg</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-200">Operational Empty Mass (OEM)</td>
                <td className="py-2 pr-4 text-right text-slate-400">42,589 / 58,307 kg</td>
                <td className="py-2 pr-4 text-right text-slate-300">52,862 kg</td>
                <td className="py-2 text-right font-semibold text-blue-300">{Math.round(mass.oemKg).toLocaleString()} kg</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-200">Main Wing Area (S)</td>
                <td className="py-2 pr-4 text-right text-slate-400">180 / 254 m²</td>
                <td className="py-2 pr-4 text-right text-slate-300">216 m²</td>
                <td className="py-2 text-right font-semibold text-blue-300">{g.wingAreaM2.toFixed(1)} m²</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-200">Wingspan (b) & Geometric AR</td>
                <td className="py-2 pr-4 text-right text-slate-400">42.4 m (AR 10.0)</td>
                <td className="py-2 pr-4 text-right text-slate-300">48.0 m (AR 10 nominal)</td>
                <td className="py-2 text-right font-semibold text-blue-300">{g.wingspanM.toFixed(1)} m (AR {g.geometricAspectRatio.toFixed(2)})</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-200">Total Take-Off Thrust</td>
                <td className="py-2 pr-4 text-right text-slate-400">254 / 359 kN</td>
                <td className="py-2 pr-4 text-right text-slate-300">317.8 kN</td>
                <td className="py-2 text-right font-semibold text-blue-300">{prop.totalTakeoffThrustKN.toFixed(1)} kN</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-200">Still-Air Cruise Range (Breguet)</td>
                <td className="py-2 pr-4 text-right text-slate-400">6,589 / 7,812 nm</td>
                <td className="py-2 pr-4 text-right text-slate-300">8,209 nm</td>
                <td className="py-2 text-right font-semibold text-blue-300">{Math.round(perf.stillAirRangeNm).toLocaleString()} nm</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-200">Take-Off / Landing Distance</td>
                <td className="py-2 pr-4 text-right text-slate-400">1,690 / 1,579 m</td>
                <td className="py-2 pr-4 text-right text-slate-300">1,790 / 1,594 m</td>
                <td className="py-2 text-right font-semibold text-blue-300">{Math.round(perf.takeoffDistM)} / {Math.round(perf.landingDistM)} m</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Key Governing Formula Spotlight */}
      <EquationCard
        equationNumber="4.1"
        title="Jet Breguet Still-Air Range & Fuel Reserve Coupling"
        symbolicLatex={`R = \\frac{V}{c}\\left(\\frac{L}{D}\\right)\\ln\\left(\\frac{M_1}{M_2}\\right), \\quad \\text{ESAR}_{req} = 568 + 1.06\\,R_{design}`}
        substitutedLatex={`R = \\frac{${aero.cruiseSpeedKt.toFixed(0)}}{${params.sfcCruisePerHr.toFixed(2)}}(${aero.missionEffectiveLD.toFixed(1)})\\ln\\left(\\frac{${Math.round(mass.mtomKg)}}{${Math.round(mass.zfmKg)}}\\right) = ${Math.round(perf.stillAirRangeNm)}\\text{ nm}`}
        resultText={`${Math.round(perf.stillAirRangeNm).toLocaleString()} nm ESAR`}
        explanation="The Breguet range equation directly couples cruise Mach speed, engine specific fuel consumption, aerodynamic efficiency (L/D), and the fuel mass fraction between MTOM (M1) and Zero-Fuel Mass (M2)."
        variables={[
          { symbolLatex: 'V', meaning: 'True cruise airspeed', valueStr: aero.cruiseSpeedKt.toFixed(1), unit: 'kt' },
          { symbolLatex: 'c', meaning: 'Cruise specific fuel consumption (assumed)', valueStr: params.sfcCruisePerHr.toFixed(2), unit: 'N/N/hr' },
          { symbolLatex: 'L/D', meaning: 'Effective mission lift-to-drag ratio', valueStr: aero.missionEffectiveLD.toFixed(2), unit: '-' },
          { symbolLatex: 'M_1', meaning: 'Initial cruise / take-off mass (MTOM)', valueStr: Math.round(mass.mtomKg).toLocaleString(), unit: 'kg' },
          { symbolLatex: 'M_2', meaning: 'End-of-cruise zero-fuel mass (ZFM)', valueStr: Math.round(mass.zfmKg).toLocaleString(), unit: 'kg' },
        ]}
      />
    </div>
  );
};
