import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useAircraftStore } from '../state/aircraftStore';
import { ParamSlider } from '../components/ParameterControls/ParamSlider';
import { MetricCell } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const Aerodynamics: React.FC = () => {
  const { params, analysis } = useAircraftStore();
  const { aerodynamics: aero, geometry: g, isaCruise } = analysis;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="text-xs font-medium text-blue-400">Module D · Preliminary Aerodynamics</div>
        <h1 className="mt-1 text-xl font-bold text-slate-100">
          Drag Polar, Lift Curve & Cruise Aerodynamic Efficiency
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Conceptual parabolic drag polar initialized from the refined study cruise polar (C_D = 0.0148 + 0.0352 C_L²) and dynamically scaled with geometry and wetted area. Not a CFD validation.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <MetricCell label="Cruise Lift Coeff (CL)" value={aero.cruiseCLStart.toFixed(3)} subtext={`End of cruise CL: ${aero.cruiseCLEnd.toFixed(3)}`} accent="blue" />
        <MetricCell label="Cruise Drag Coeff (CD)" value={aero.cruiseCDStart.toFixed(4)} subtext={`CD0 ${aero.cd0Total.toFixed(4)} · k ${aero.inducedDragFactorK.toFixed(4)}`} />
        <MetricCell label="Cruise L/D (Start)" value={aero.cruiseLDStart.toFixed(2)} subtext={`(L/D)max = ${aero.cruiseLDMax.toFixed(2)}`} accent="emerald" />
        <MetricCell label="Dynamic Pressure (q)" value={(aero.dynamicPressurePa / 1000).toFixed(2)} unit="kPa" subtext={`V = ${aero.cruiseSpeedMs.toFixed(1)} m/s (${Math.round(aero.cruiseSpeedKt)} kt)`} />
        <MetricCell label="Reynolds No. (MAC)" value={(aero.reynoldsNumber / 1e7).toFixed(2)} unit="×10⁷" subtext={`Est. Mcrit ≈ ${aero.criticalMachEst.toFixed(2)}`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Editable Aerodynamic Coefficients */}
        <div className="lg:col-span-4 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-slate-100 border-b border-slate-800 pb-2">
            Aerodynamic Assumptions
          </h2>
          <ParamSlider label="Baseline Zero-Lift Drag (CD0)" paramKey="cd0Baseline" min={0.010} max={0.025} step={0.0002} isAssumption decimals={4} note="Refined study baseline: 0.0148" />
          <ParamSlider label="Oswald Efficiency (e)" paramKey="oswaldEfficiency" min={0.70} max={0.95} step={0.01} isAssumption decimals={2} note="Includes winglet & NLF benefit" />
          <ParamSlider label="Clean CL,max" paramKey="clMaxClean" min={1.1} max={1.8} step={0.02} isAssumption decimals={2} />
          <ParamSlider label="Take-Off CL,max" paramKey="clMaxTakeoff" min={1.6} max={2.6} step={0.02} isAssumption decimals={2} />
          <ParamSlider label="Landing CL,max" paramKey="clMaxLanding" min={1.8} max={2.9} step={0.02} isAssumption decimals={2} />

          <div className="mt-3 rounded border border-slate-800 bg-[#080e1a] p-3 text-xs space-y-1">
            <div className="font-semibold text-slate-200">ISA Cruise Atmosphere ({params.cruiseAltitudeFt.toLocaleString()} ft)</div>
            <div className="flex justify-between"><span className="text-slate-400">Temperature (T)</span><span className="font-mono-tabular">{isaCruise.temperatureK.toFixed(1)} K</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Density (ρ)</span><span className="font-mono-tabular">{isaCruise.densityKgM3.toFixed(4)} kg/m³</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Speed of Sound (a)</span><span className="font-mono-tabular">{isaCruise.speedOfSoundMs.toFixed(1)} m/s</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Stall Speed (Clean SL)</span><span className="font-mono-tabular">{aero.stallSpeedCleanMs.toFixed(1)} m/s ({Math.round(aero.stallSpeedCleanKt)} kt)</span></div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="lg:col-span-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h3 className="text-xs font-semibold text-slate-100 mb-2">Drag Polar (CL vs CD)</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={aero.dragPolarCurve} margin={{ top: 5, right: 15, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="cd" stroke="#94a3b8" fontSize={10} />
                  <YAxis dataKey="cl" stroke="#94a3b8" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#0a1120', borderColor: '#334155', fontSize: '11px' }} />
                  <Line type="monotone" dataKey="cl" name="CL" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h3 className="text-xs font-semibold text-slate-100 mb-2">Lift Coefficient vs. Angle of Attack</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={aero.liftAlphaCurve} margin={{ top: 5, right: 15, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="alphaDeg" unit="°" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#0a1120', borderColor: '#334155', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  <Line type="monotone" dataKey="clClean" name="Clean" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="clTakeoff" name="Take-off" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="clLanding" name="Landing" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h3 className="text-xs font-semibold text-slate-100 mb-2">Lift-to-Drag Ratio vs. True Airspeed</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={aero.speedSweepCurve} margin={{ top: 5, right: 15, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="speedKt" unit=" kt" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#0a1120', borderColor: '#334155', fontSize: '11px' }} />
                  <Line type="monotone" dataKey="ld" name="L/D" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h3 className="text-xs font-semibold text-slate-100 mb-2">Parasite vs. Induced Drag Force (kN)</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={aero.speedSweepCurve} margin={{ top: 5, right: 15, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="speedKt" unit=" kt" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#0a1120', borderColor: '#334155', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  <Line type="monotone" dataKey="dragTotalKN" name="Total Drag" stroke="#f8fafc" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="dragParasiteKN" name="Parasite" stroke="#3b82f6" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="dragInducedKN" name="Induced" stroke="#f59e0b" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* KaTeX Equations */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <EquationCard
          equationNumber="4.9"
          title="Dynamic Pressure & Cruise Lift Force"
          symbolicLatex={`q = \\frac{1}{2}\\rho V^2, \\quad L = q S C_L \\implies C_L = \\frac{L}{qS}`}
          substitutedLatex={`q = \\frac{1}{2}(${isaCruise.densityKgM3.toFixed(3)})(${aero.cruiseSpeedMs.toFixed(1)})^2 = ${Math.round(aero.dynamicPressurePa)}\\text{ Pa}, \\quad C_L = ${aero.cruiseCLStart.toFixed(3)}`}
          resultText={`L = ${aero.liftForceKN.toFixed(1)} kN`}
          explanation="Start-of-cruise lift equilibrium at 98% MTOM."
        />
        <EquationCard
          equationNumber="4.10"
          title="Parabolic Drag Polar & Induced Factor"
          symbolicLatex={`C_D = C_{D0} + kC_L^2, \\quad k = \\frac{1}{\\pi e AR}, \\quad \\frac{L}{D} = \\frac{C_L}{C_D}`}
          substitutedLatex={`C_D = ${aero.cd0Total.toFixed(4)} + ${aero.inducedDragFactorK.toFixed(4)}(${aero.cruiseCLStart.toFixed(3)})^2 = ${aero.cruiseCDStart.toFixed(4)}`}
          resultText={`L/D = ${aero.cruiseLDStart.toFixed(2)} (D = ${aero.dragForceKN.toFixed(1)} kN)`}
          explanation="Parasite drag scales with wetted-area ratio; induced drag responds directly to geometric aspect ratio and Oswald efficiency."
        />
        <EquationCard
          equationNumber="4.11"
          title="Reynolds Number (Based on MAC)"
          symbolicLatex={`Re = \\frac{\\rho V c}{\\mu}`}
          substitutedLatex={`Re = \\frac{(${isaCruise.densityKgM3.toFixed(3)})(${aero.cruiseSpeedMs.toFixed(1)})(${g.macM.toFixed(2)})}{${isaCruise.dynamicViscosityPaS.toExponential(2)}} = ${aero.reynoldsNumber.toExponential(2)}`}
          resultText={`${(aero.reynoldsNumber / 1e7).toFixed(2)} × 10⁷`}
          explanation="High subsonic Reynolds number at cruise altitude governs skin friction coefficient Cf and natural laminar flow transition."
        />
        <EquationCard
          equationNumber="4.12"
          title="Cruise Drag Breakdown"
          symbolicLatex={`D = q S C_D = q S C_{D0} + q S k C_L^2`}
          substitutedLatex={`D = ${aero.parasiteDragKN.toFixed(1)}\\text{ kN (parasite)} + ${aero.inducedDragKN.toFixed(1)}\\text{ kN (induced)} = ${aero.dragForceKN.toFixed(1)}\\text{ kN}`}
          resultText={`${aero.dragForceKN.toFixed(1)} kN`}
          explanation="Total aerodynamic drag balanced by cruise thrust."
        />
      </div>
    </div>
  );
};
