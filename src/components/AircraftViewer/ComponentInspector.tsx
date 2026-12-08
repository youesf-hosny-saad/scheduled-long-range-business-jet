import React from 'react';
import { X, Eye, EyeOff, Focus } from 'lucide-react';
import { AircraftComponentId, useAircraftStore } from '../../state/aircraftStore';
import { formatValue } from '../../calculations/unitConversions/units';
import { InlineMath } from '../EquationRenderer/EquationCard';

export const COMPONENT_METADATA: Record<
  AircraftComponentId,
  {
    name: string;
    material: string;
    role: string;
  }
> = {
  fuselage: {
    name: 'Pressurized Fuselage & Flight Deck',
    material: 'Conventional Aluminium-Alloy Pressure Shell',
    role: 'Houses 80 executive seats (4-abreast), 22 m cabin, flight deck, and underfloor cargo bays',
  },
  mainWing: {
    name: 'Swept-Back Main Wing',
    material: 'Carbon Composite Skins + Micro-Perforated Titanium NLF Leading Edge',
    role: 'Primary lift generation and integral fuel tank structure with natural laminar flow profiling',
  },
  winglets: {
    name: 'Blended Tip Winglets',
    material: 'Carbon Fiber Composite',
    role: 'Reduces tip vortex strength and induced drag during Mach 0.85 long-range cruise',
  },
  canard: {
    name: 'Forward Canard Surface',
    material: 'Composite Primary Structure',
    role: 'Three-surface forward trim lift surface unloading main wing and reducing cruise trim drag',
  },
  horizontalTail: {
    name: 'Rear Horizontal Stabilizer (T-Tail)',
    material: 'Composite Tailplane + Metallic Attachment Fittings',
    role: 'Longitudinal static stability and pitch trim balancing with forward canard',
  },
  verticalFin: {
    name: 'Vertical Tail Fin',
    material: 'Composite Fin Box',
    role: 'Directional stability and OEI yaw authority; supports elevated T-tailplane',
  },
  engines: {
    name: 'Twin Rear-Mounted Turbofans',
    material: 'Titanium Fan / Nickel-Alloy Hot Section / Composite Acoustic Nacelle',
    role: 'High-bypass (BPR ~6.0) rear fuselage propulsion minimizing cabin acoustic intrusion',
  },
  landingGear: {
    name: 'Retractable Tricycle Landing Gear',
    material: 'High-Strength Forged Steel / Titanium Alloy',
    role: 'Twin nose wheel + dual main bogies stowed in inboard wing root trailing-edge bay',
  },
  controlSurfaces: {
    name: 'High-Lift & Primary Control Surfaces',
    material: 'Carbon Composite Honeycomb Panels',
    role: 'Inboard/outboard trailing flaps, slats, ailerons, elevators, and rudder for 1,800 m field ops',
  },
  fuelTanks: {
    name: 'Integral Wing Fuel Tanks',
    material: 'Sealed Structural Wing Box (85% volumetric efficiency)',
    role: 'Holds aviation kerosene (SG 0.77) between front and rear spars',
  },
  cabinInterior: {
    name: 'Executive Cabin Interior',
    material: 'Lightweight Composite Monuments & Acoustic Trim',
    role: 'Modular 3-zone cabin with galleys, lavatories, and 4/5/6-abreast seating rails',
  },
};

export const ComponentInspector: React.FC = () => {
  const {
    selectedComponent,
    setSelectedComponent,
    isolatedComponent,
    setIsolatedComponent,
    visibility,
    toggleComponentVisibility,
    params,
    analysis,
    unitSystem,
  } = useAircraftStore();

  if (!selectedComponent) return null;

  const meta = COMPONENT_METADATA[selectedComponent];
  const { geometry: g, propulsion, fuel, stability, cabin } = analysis;

  const getDynamicSpecs = (): {
    dimensions: { label: string; val: string }[];
    areaStr: string;
    positionStr: string;
    paramsStr: string;
    equationLatex: string;
  } => {
    switch (selectedComponent) {
      case 'mainWing':
        return {
          dimensions: [
            { label: 'Wingspan (b)', val: `${formatValue(g.wingspanM, 'length_m', unitSystem).value} ${formatValue(g.wingspanM, 'length_m', unitSystem).unit}` },
            { label: 'Root / Tip Chord', val: `${g.rootChordM.toFixed(2)} m / ${g.tipChordM.toFixed(2)} m` },
            { label: 'MAC / LE Sweep', val: `${g.macM.toFixed(2)} m / ${params.wingSweepDeg}°` },
          ],
          areaStr: `${formatValue(g.wingAreaM2, 'area_m2', unitSystem).value} ${formatValue(g.wingAreaM2, 'area_m2', unitSystem).unit} (Wet: ${g.wettedAreaWingM2.toFixed(0)} m²)`,
          positionStr: `${(params.wingLongitudinalPosFrac * 100).toFixed(0)}% fuselage station (${stability.wingAcPosM.toFixed(1)} m aft of nose)`,
          paramsStr: `AR = ${g.geometricAspectRatio.toFixed(2)} · λ = ${params.wingTaperRatio.toFixed(2)} · t/c = ${(params.wingThicknessRatio * 100).toFixed(1)}%`,
          equationLatex: `AR = \\frac{b^2}{S} = \\frac{${g.wingspanM.toFixed(1)}^2}{${g.wingAreaM2.toFixed(0)}} = ${g.geometricAspectRatio.toFixed(2)}`,
        };
      case 'canard':
        return {
          dimensions: [
            { label: 'Canard Span', val: `${g.canardSpanM.toFixed(2)} m` },
            { label: 'Root / Tip Chord', val: `${g.canardRootChordM.toFixed(2)} m / ${g.canardTipChordM.toFixed(2)} m` },
            { label: 'Incidence', val: `${params.canardIncidenceDeg.toFixed(1)}°` },
          ],
          areaStr: `${params.canardAreaM2.toFixed(1)} m² (Wet: ${g.wettedAreaCanardM2.toFixed(1)} m²)`,
          positionStr: `${stability.canardAcPosM.toFixed(1)} m aft of nose (arm ${stability.canardArmM.toFixed(1)} m fwd of CG)`,
          paramsStr: `AR = ${params.canardAspectRatio.toFixed(1)} · Vc = ${stability.canardVolumeCoeff.toFixed(3)}`,
          equationLatex: `V_c = \\frac{S_c l_c}{S \\cdot MAC} = ${stability.canardVolumeCoeff.toFixed(3)}`,
        };
      case 'horizontalTail':
        return {
          dimensions: [
            { label: 'H-Tail Span', val: `${g.hTailSpanM.toFixed(2)} m` },
            { label: 'Root / Tip Chord', val: `${g.hTailRootChordM.toFixed(2)} m / ${g.hTailTipChordM.toFixed(2)} m` },
            { label: 'Incidence', val: `${params.horizontalTailIncidenceDeg.toFixed(1)}°` },
          ],
          areaStr: `${params.horizontalTailAreaM2.toFixed(1)} m² (Wet: ${g.wettedAreaHTailM2.toFixed(1)} m²)`,
          positionStr: `${stability.hTailAcPosM.toFixed(1)} m aft of nose (arm ${stability.hTailArmM.toFixed(1)} m aft of CG)`,
          paramsStr: `AR = ${params.horizontalTailAspectRatio.toFixed(1)} · Vt = ${stability.hTailVolumeCoeff.toFixed(3)}`,
          equationLatex: `V_t = \\frac{S_t l_t}{S \\cdot MAC} = ${stability.hTailVolumeCoeff.toFixed(3)}`,
        };
      case 'verticalFin':
        return {
          dimensions: [
            { label: 'Fin Height', val: `${g.vFinHeightM.toFixed(2)} m` },
            { label: 'Root / Tip Chord', val: `${g.vFinRootChordM.toFixed(2)} m / ${g.vFinTipChordM.toFixed(2)} m` },
            { label: 'Aircraft Height', val: `${g.overallHeightM.toFixed(1)} m` },
          ],
          areaStr: `${params.verticalFinAreaM2.toFixed(1)} m² (Wet: ${g.wettedAreaVFinM2.toFixed(1)} m²)`,
          positionStr: `Aft empennage (${(g.fuselageLengthM * 0.88).toFixed(1)} m aft of nose)`,
          paramsStr: `AR = ${params.verticalFinAspectRatio.toFixed(2)} · Vv = ${stability.vFinVolumeCoeff.toFixed(3)}`,
          equationLatex: `V_v = \\frac{S_v l_v}{S \\cdot b} = ${stability.vFinVolumeCoeff.toFixed(3)}`,
        };
      case 'engines':
        return {
          dimensions: [
            { label: 'Nacelle Diameter', val: `${params.engineDiameterM.toFixed(2)} m` },
            { label: 'Nacelle Length', val: `${params.engineLengthM.toFixed(2)} m` },
            { label: 'Bypass Ratio', val: `${params.engineBypassRatio.toFixed(1)}:1` },
          ],
          areaStr: `Wet: ${g.wettedAreaNacellesM2.toFixed(1)} m² (${params.numEngines} units)`,
          positionStr: `${(params.engineLongitudinalPosFrac * 100).toFixed(0)}% fuselage station (rear pylon-mounted)`,
          paramsStr: `T_total = ${propulsion.totalTakeoffThrustKN.toFixed(1)} kN · T/W = ${propulsion.thrustToWeightRatio.toFixed(3)}`,
          equationLatex: `T_{cruise} = T_{TO} \\times ${params.cruiseThrustLapse.toFixed(3)} = ${propulsion.cruiseAvailableThrustKN.toFixed(1)}\\text{ kN}`,
        };
      case 'fuselage':
        return {
          dimensions: [
            { label: 'Fuselage / Overall Len', val: `${g.fuselageLengthM.toFixed(1)} m / ${g.overallLengthM.toFixed(1)} m` },
            { label: 'External Diameter', val: `${g.fuselageDiameterM.toFixed(2)} m` },
            { label: 'Cabin Length', val: `${params.cabinLengthM.toFixed(1)} m` },
          ],
          areaStr: `Wet: ${g.wettedAreaFuselageM2.toFixed(1)} m²`,
          positionStr: `Centerline Datum (0 m to ${g.fuselageLengthM.toFixed(1)} m)`,
          paramsStr: `${cabin.seatsAbreast}-abreast · ${params.passengerCapacity} PAX`,
          equationLatex: `C_{D0,fus} = C_f F Q \\frac{S_{wet}}{S_{ref}}`,
        };
      case 'fuelTanks':
        return {
          dimensions: [
            { label: 'Tank Span Length (L)', val: `${fuel.tankLengthM.toFixed(1)} m / side` },
            { label: 'Required Volume', val: `${fuel.requiredFuelVolumeM3.toFixed(1)} m³` },
            { label: 'Available Volume', val: `${fuel.availableWingFuelVolumeM3.toFixed(1)} m³` },
          ],
          areaStr: `A1=${fuel.rootSectionAreaM2.toFixed(2)} · Amid=${fuel.midSectionAreaM2.toFixed(2)} · A2=${fuel.outerSectionAreaM2.toFixed(2)} m²`,
          positionStr: `Wing box between front & rear spars (both wings)`,
          paramsStr: `Integral factor ${(params.integralTankEfficiency * 100).toFixed(0)}% · ρ = ${params.fuelDensityKgM3} kg/m³`,
          equationLatex: `V_{tank} = \\frac{L}{6}(A_1 + 4A_{mid} + A_2) = ${fuel.wingTankProfileVolPerSideM3.toFixed(1)}\\text{ m}^3/\\text{side}`,
        };
      case 'landingGear':
        return {
          dimensions: [
            { label: 'Wheelbase', val: `${g.wheelbaseM.toFixed(1)} m` },
            { label: 'Main Track', val: `${g.trackM.toFixed(2)} m` },
            { label: 'Gear Mass', val: `${Math.round(analysis.mass.landingGearKg).toLocaleString()} kg` },
          ],
          areaStr: `Retracts into inboard wing-root & nose bays`,
          positionStr: `Nose ${(g.fuselageLengthM * 0.14).toFixed(1)} m · Main ${(g.fuselageLengthM * 0.14 + g.wheelbaseM).toFixed(1)} m`,
          paramsStr: `4.45%–4.71% MTOM allowance`,
          equationLatex: `M_{gear} = 0.0471 \\cdot M_{TOM} = ${Math.round(analysis.mass.landingGearKg).toLocaleString()}\\text{ kg}`,
        };
      case 'cabinInterior':
        return {
          dimensions: [
            { label: 'Layout', val: `${cabin.seatsAbreast}-abreast (${params.cabinPreset})` },
            { label: 'Seat Pitch / Width', val: `${params.seatPitchM.toFixed(2)} m / ${cabin.seatWidthM.toFixed(2)} m` },
            { label: 'Max Capacity', val: `${cabin.computedMaxSeats} seats (${cabin.computedSeatRows} rows)` },
          ],
          areaStr: `Cabin Vol: ${cabin.cabinVolumeM3.toFixed(0)} m³`,
          positionStr: `Forward pressure bulkhead to aft galley`,
          paramsStr: `Aisle ${cabin.aisleWidthM.toFixed(2)} m · Internal Width ${cabin.cabinInternalWidthM.toFixed(2)} m`,
          equationLatex: `W_{cabin} = (${cabin.seatsAbreast} \\times ${cabin.seatWidthM.toFixed(2)}) + ${cabin.aisleWidthM.toFixed(2)} = ${cabin.cabinInternalWidthM.toFixed(2)}\\text{ m}`,
        };
      case 'winglets':
      case 'controlSurfaces':
      default:
        return {
          dimensions: [
            { label: 'Wing CLmax (TO / Land)', val: `${params.clMaxTakeoff.toFixed(2)} / ${params.clMaxLanding.toFixed(2)}` },
            { label: 'Takeoff / Landing Dist', val: `${Math.round(analysis.performance.takeoffDistM)} m / ${Math.round(analysis.performance.landingDistM)} m` },
            { label: 'Approach Speed', val: `${Math.round(analysis.performance.approachSpeedKt)} kt` },
          ],
          areaStr: `Integrated trailing-edge flaps, slats, ailerons, elevators & rudder`,
          positionStr: `Wing TE & Tailplane TE`,
          paramsStr: `V_app = 1.3 V_s = ${analysis.performance.approachSpeedMs.toFixed(1)} m/s`,
          equationLatex: `V_s = \\sqrt{\\frac{2W}{\\rho S C_{L,max}}}`,
        };
    }
  };

  const specs = getDynamicSpecs();
  const isIsolated = isolatedComponent === selectedComponent;

  return (
    <div className="w-80 max-w-[90vw] rounded-lg border border-slate-700/90 bg-[#0b1220]/95 p-3.5 shadow-xl text-xs">
      <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div>
          <div className="text-[11px] font-medium text-blue-400">Selected Component</div>
          <h3 className="text-sm font-semibold text-slate-100 leading-tight mt-0.5">
            {meta.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setSelectedComponent(null)}
          aria-label="Close component inspector"
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2.5 space-y-2">
        <div className="grid grid-cols-1 gap-1.5">
          {specs.dimensions.map((d) => (
            <div key={d.label} className="flex items-center justify-between gap-2">
              <span className="text-slate-400">{d.label}</span>
              <span className="font-mono-tabular font-medium text-slate-100">{d.val}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800/80 pt-2 space-y-1">
          <div>
            <span className="text-slate-400">Area / Volume: </span>
            <span className="font-mono-tabular text-slate-200">{specs.areaStr}</span>
          </div>
          <div>
            <span className="text-slate-400">Position: </span>
            <span className="text-slate-200">{specs.positionStr}</span>
          </div>
          <div>
            <span className="text-slate-400">Material: </span>
            <span className="text-slate-200">{meta.material}</span>
          </div>
          <div>
            <span className="text-slate-400">Parameters: </span>
            <span className="font-mono-tabular text-blue-300">{specs.paramsStr}</span>
          </div>
        </div>

        <div className="rounded border border-slate-800 bg-[#070c16] px-2.5 py-1.5 overflow-x-auto">
          <InlineMath latex={specs.equationLatex} />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() =>
              setIsolatedComponent(isIsolated ? null : selectedComponent)
            }
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              isIsolated
                ? 'bg-blue-600 text-white hover:bg-blue-500'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Focus className="h-3.5 w-3.5" />
            {isIsolated ? 'Unisolate' : 'Isolate'}
          </button>

          <button
            type="button"
            onClick={() => toggleComponentVisibility(selectedComponent)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {visibility[selectedComponent] ? (
              <>
                <EyeOff className="h-3.5 w-3.5" /> Hide
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" /> Show
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
