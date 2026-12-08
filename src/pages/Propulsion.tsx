import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAircraftStore } from '../state/aircraftStore';
import { formatValue } from '../calculations/unitConversions/units';
import { ParamSlider } from '../components/ParameterControls/ParamSlider';
import { MetricCell } from '../components/TechnicalTables/StatusBadge';
import { EquationCard } from '../components/EquationRenderer/EquationCard';

export const Propulsion: React.FC = () => {
  const { params, analysis, unitSystem } = useAircraftStore();
  const { propulsion: prop, mass } = analysis;

  const fmtTotalT = formatValue(prop.totalTakeoffThrustKN, 'force_kN', unitSystem, 1);
  const fmtEngT = formatValue(prop.thrustPerEngineKN, 'force_kN', unitSystem, 1);
  const fmtCruiseT = formatValue(prop.cruiseAvailableThrustKN, 'force_kN', unitSystem, 1);

  const thrustComparisonData = [
    { label: 'Cruise Drag (Req)', valueKN: Number(prop.cruiseThrustRequiredKN.toFixed(1)) },
    { label: 'Cruise + 300 fpm Climb', valueKN: Number(prop.cruiseClimbThrustRequiredKN.toFixed(1)) },
    { label: 'Cruise Available (Max)', valueKN: Number(prop.cruiseAvailableThrustKN.toFixed(1)) },
    { label: 'OEI Take-Off (V2)', valueKN: Number(prop.oeiAvailableThrustKN.toFixed(1)) },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="text-xs font-medium text-blue-400">Module E · Propulsion & Engine Sizing</div>
        <h1 className="mt-1 text-xl font-bold text-slate-100">
          Rear-Mounted High-Bypass Twin Turbofan Propulsion
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Conceptual rubberized engine sizing based on CFM56-5B / IAE-V2533 class turbofans (BPR ~5.5–6.0). Mounting engines aft of the pressure bulkhead reduces executive cabin acoustic intrusion. This is a preliminary sizing model, not a certified engine deck.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCell label="Total Take-Off Thrust" value={fmtTotalT.value} unit={fmtTotalT.unit} subtext={`Refined Study: 317.8 kN (${params.numEngines} engines)`} accent="blue" />
        <MetricCell label="Thrust-to-Weight (T/W)" value={prop.thrustToWeightRatio.toFixed(3)} subtext="Refined target: 0.300" />
        <MetricCell label="Thrust per Engine" value={fmtEngT.value} unit={fmtEngT.unit} subtext={`BPR ${params.engineBypassRatio.toFixed(1)} · SFC ${params.sfcCruisePerHr.toFixed(2)}`} />
        <MetricCell label="Cruise Available Thrust" value={fmtCruiseT.value} unit={fmtCruiseT.unit} subtext={`Cruise throttle: ${(prop.cruiseThrottleSettingFrac * 100).toFixed(0)}%`} accent={prop.cruiseClimbThrottleFrac <= 1 ? 'emerald' : 'amber'} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-2">
          <h2 className="text-sm font-semibold text-slate-100 border-b border-slate-800 pb-2">
            Propulsion & Nacelle Parameters
          </h2>
          <ParamSlider label="Static Thrust / Engine" paramKey="thrustPerEngineKN" min={110} max={220} step={0.5} unit="kN" decimals={1} />
          <ParamSlider label="Cruise Thrust Lapse Factor" paramKey="cruiseThrustLapse" min={0.14} max={0.28} step={0.005} isAssumption decimals={3} note="PDF Sec 4.7.5 uses 0.197 at 35–36k ft Mach 0.85" />
          <ParamSlider label="Cruise SFC" paramKey="sfcCruisePerHr" min={0.45} max={0.70} step={0.01} unit="1/hr" isAssumption decimals={2} />
          <ParamSlider label="Bypass Ratio" paramKey="engineBypassRatio" min={4.0} max={10.0} step={0.5} isAssumption decimals={1} />
          <ParamSlider label="Nacelle Diameter (3D)" paramKey="engineDiameterM" min={1.3} max={2.3} step={0.05} unit="m" decimals={2} />
          <ParamSlider label="Nacelle Length (3D)" paramKey="engineLengthM" min={2.0} max={3.6} step={0.1} unit="m" decimals={1} />
          <ParamSlider label="Longitudinal Station" paramKey="engineLongitudinalPosFrac" min={0.68} max={0.85} step={0.01} isAssumption note="Rear pylon station along fuselage" />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
            <h2 className="text-sm font-semibold text-slate-100 mb-3">
              Cruise & OEI Thrust Margin (kN)
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={thrustComparisonData} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} unit=" kN" />
                  <Tooltip contentStyle={{ backgroundColor: '#0a1120', borderColor: '#334155', fontSize: '12px' }} />
                  <Bar dataKey="valueKN" name="Thrust / Drag (kN)" fill="#3b82f6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4 text-xs space-y-2">
            <h3 className="font-semibold text-slate-100">Propulsion System Weight & Nacelle Summary</h3>
            <div className="grid grid-cols-2 gap-3 font-mono-tabular">
              <div className="flex justify-between border-b border-slate-800/70 py-1">
                <span className="font-sans text-slate-400">Propulsion System Mass</span>
                <span>{Math.round(mass.propulsionSystemKg).toLocaleString()} kg</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/70 py-1">
                <span className="font-sans text-slate-400">Nacelle Structure Mass</span>
                <span>{Math.round(mass.nacelleStructureKg).toLocaleString()} kg</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/70 py-1">
                <span className="font-sans text-slate-400">Cruise Climb Throttle</span>
                <span>{(prop.cruiseClimbThrottleFrac * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/70 py-1">
                <span className="font-sans text-slate-400">Nacelle Wetted Area</span>
                <span>{analysis.geometry.wettedAreaNacellesM2.toFixed(1)} m²</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EquationCard
          equationNumber="4.13"
          title="Thrust-to-Weight Ratio"
          symbolicLatex={`\\frac{T}{W} = \\frac{T_{total}}{M_{TOM}\\,g}`}
          substitutedLatex={`\\frac{T}{W} = \\frac{${(prop.totalTakeoffThrustKN * 1000).toFixed(0)}}{${Math.round(mass.mtomKg)} \\times 9.81} = ${prop.thrustToWeightRatio.toFixed(3)}`}
          resultText={prop.thrustToWeightRatio.toFixed(3)}
          explanation="Take-off static thrust-to-weight ratio governs runway acceleration and second-segment OEI climb."
        />
        <EquationCard
          equationNumber="4.14"
          title="Thrust per Engine"
          symbolicLatex={`T_e = \\frac{T_{total}}{N_e}`}
          substitutedLatex={`T_e = \\frac{${prop.totalTakeoffThrustKN.toFixed(1)}}{${params.numEngines}} = ${prop.thrustPerEngineKN.toFixed(1)}\\text{ kN}`}
          resultText={`${prop.thrustPerEngineKN.toFixed(1)} kN`}
          explanation="Static sea-level ISA rating per turbofan unit."
        />
        <EquationCard
          equationNumber="4.15"
          title="Available Cruise Thrust"
          symbolicLatex={`T_{cruise} = T_{TO} \\times \\text{Thrust Lapse}`}
          substitutedLatex={`T_{cruise} = ${prop.totalTakeoffThrustKN.toFixed(1)} \\times ${params.cruiseThrustLapse.toFixed(3)} = ${prop.cruiseAvailableThrustKN.toFixed(1)}\\text{ kN}`}
          resultText={`${prop.cruiseAvailableThrustKN.toFixed(1)} kN`}
          explanation="Maximum continuous cruise thrust available at altitude vs. cruise drag."
        />
      </div>
    </div>
  );
};
