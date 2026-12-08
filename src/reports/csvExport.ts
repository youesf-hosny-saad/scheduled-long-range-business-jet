import { AircraftParameters } from '../data/referenceDesign';
import { AircraftAnalysisResults } from '../calculations/formulas/aircraftEngine';

function escapeCsv(val: string | number | boolean): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildEngineeringCsv(
  params: AircraftParameters,
  analysis: AircraftAnalysisResults
): string {
  const rows: Array<[string, string, string | number, string]> = [];
  const push = (
    section: string,
    parameter: string,
    value: string | number,
    unit: string
  ) => {
    rows.push([section, parameter, value, unit]);
  };

  push('Mission', 'Configuration', params.configuration, '-');
  push('Mission', 'Passenger Capacity', params.passengerCapacity, 'PAX');
  push('Mission', 'Design Range', params.designRangeNm, 'nm');
  push('Mission', 'Required ESAR Range', Math.round(analysis.performance.requiredEsarNm), 'nm');
  push('Mission', 'Cruise Mach', params.cruiseMach.toFixed(2), 'M');
  push('Mission', 'Cruise Altitude', params.cruiseAltitudeFt, 'ft');
  push('Mission', 'Max Runway Field Length', params.maxRunwayLengthM, 'm');
  push('Mission', 'Engines', params.numEngines, 'count');

  push('Geometry', 'Overall Aircraft Length', analysis.geometry.overallLengthM.toFixed(2), 'm');
  push('Geometry', 'Fuselage Length', analysis.geometry.fuselageLengthM.toFixed(2), 'm');
  push('Geometry', 'Fuselage Diameter', analysis.geometry.fuselageDiameterM.toFixed(2), 'm');
  push('Geometry', 'Overall Height', analysis.geometry.overallHeightM.toFixed(2), 'm');
  push('Geometry', 'Wingspan (b)', analysis.geometry.wingspanM.toFixed(2), 'm');
  push('Geometry', 'Main Wing Reference Area (S)', analysis.geometry.wingAreaM2.toFixed(2), 'm^2');
  push('Geometry', 'Geometric Aspect Ratio (AR)', analysis.geometry.geometricAspectRatio.toFixed(2), '-');
  push('Geometry', 'Leading-Edge Sweep', params.wingSweepDeg, 'deg');
  push('Geometry', 'Taper Ratio', params.wingTaperRatio.toFixed(2), '-');
  push('Geometry', 'Thickness-to-Chord Ratio', (params.wingThicknessRatio * 100).toFixed(1), '%');
  push('Geometry', 'Mean Aerodynamic Chord (MAC)', analysis.geometry.macM.toFixed(3), 'm');
  push('Geometry', 'Horizontal Tail Area', params.horizontalTailAreaM2.toFixed(1), 'm^2');
  push('Geometry', 'Vertical Fin Area', params.verticalFinAreaM2.toFixed(1), 'm^2');
  push('Geometry', 'Canard Area', params.canardAreaM2.toFixed(1), 'm^2');
  push('Geometry', 'Total Wetted Area', analysis.geometry.totalWettedAreaM2.toFixed(1), 'm^2');

  push('Mass', 'Passenger Mass Total', Math.round(analysis.mass.passengerMassTotalKg), 'kg');
  push('Mass', 'Baggage Mass Total', Math.round(analysis.mass.baggageMassTotalKg), 'kg');
  push('Mass', 'Design Payload', Math.round(analysis.mass.payloadMassKg), 'kg');
  push('Mass', 'Wing Structure', Math.round(analysis.mass.wingStructureKg), 'kg');
  push('Mass', 'Tail & Canard Structure', Math.round(analysis.mass.tailStructureKg), 'kg');
  push('Mass', 'Fuselage Structure', Math.round(analysis.mass.fuselageStructureKg), 'kg');
  push('Mass', 'Propulsion System', Math.round(analysis.mass.propulsionSystemKg), 'kg');
  push('Mass', 'Fixed Equipment', Math.round(analysis.mass.fixedEquipmentKg), 'kg');
  push('Mass', 'Empty Mass', Math.round(analysis.mass.emptyMassKg), 'kg');
  push('Mass', 'Operational Empty Mass (OEM)', Math.round(analysis.mass.oemKg), 'kg');
  push('Mass', 'Zero-Fuel Mass (ZFM)', Math.round(analysis.mass.zfmKg), 'kg');
  push('Mass', 'Fuel Mass', Math.round(analysis.mass.fuelMassKg), 'kg');
  push('Mass', 'Maximum Take-Off Mass (MTOM)', Math.round(analysis.mass.mtomKg), 'kg');
  push('Mass', 'Wing Loading (W/S)', analysis.mass.wingLoadingKgM2.toFixed(1), 'kg/m^2');

  push('Aerodynamics', 'Cruise Speed (TAS)', analysis.aerodynamics.cruiseSpeedKt.toFixed(1), 'kt');
  push('Aerodynamics', 'Cruise CL (Start)', analysis.aerodynamics.cruiseCLStart.toFixed(3), '-');
  push('Aerodynamics', 'Zero-Lift Drag Coeff (CD0)', analysis.aerodynamics.cd0Total.toFixed(5), '-');
  push('Aerodynamics', 'Induced Drag Factor (k)', analysis.aerodynamics.inducedDragFactorK.toFixed(5), '-');
  push('Aerodynamics', 'Cruise L/D (Start)', analysis.aerodynamics.cruiseLDStart.toFixed(2), '-');
  push('Aerodynamics', 'Max L/D', analysis.aerodynamics.cruiseLDMax.toFixed(2), '-');
  push('Aerodynamics', 'Effective Mission L/D', analysis.aerodynamics.missionEffectiveLD.toFixed(2), '-');
  push('Aerodynamics', 'Estimated Critical Mach', analysis.aerodynamics.criticalMachEst.toFixed(3), 'M');

  push('Propulsion', 'Total Static Thrust', analysis.propulsion.totalTakeoffThrustKN.toFixed(1), 'kN');
  push('Propulsion', 'Thrust-to-Weight Ratio (T/W)', analysis.propulsion.thrustToWeightRatio.toFixed(3), '-');
  push('Propulsion', 'Cruise Available Thrust', analysis.propulsion.cruiseAvailableThrustKN.toFixed(1), 'kN');
  push('Propulsion', 'Cruise Drag / Thrust Required', analysis.propulsion.cruiseThrustRequiredKN.toFixed(1), 'kN');
  push('Propulsion', 'Cruise SFC (Assumed)', params.sfcCruisePerHr.toFixed(3), 'N/N/hr');

  push('Stability', 'CG Station (% MAC)', (params.cgLocationMacFrac * 100).toFixed(1), '% MAC');
  push('Stability', 'Neutral Point (% MAC)', (analysis.stability.neutralPointMacFrac * 100).toFixed(1), '% MAC');
  push('Stability', 'Static Margin', (analysis.stability.staticMarginFrac * 100).toFixed(1), '% MAC');
  push('Stability', 'Canard Lift', analysis.stability.canardLiftKN.toFixed(1), 'kN');
  push('Stability', 'Main Wing Lift', analysis.stability.wingLiftKN.toFixed(1), 'kN');
  push('Stability', 'Horizontal Tail Lift', analysis.stability.hTailLiftKN.toFixed(1), 'kN');

  push('Performance', 'Still-Air Range (Breguet)', Math.round(analysis.performance.stillAirRangeNm), 'nm');
  push('Performance', 'Equivalent Design Range', Math.round(analysis.performance.equivalentDesignRangeNm), 'nm');
  push('Performance', 'Take-Off Distance', Math.round(analysis.performance.takeoffDistM), 'm');
  push('Performance', 'Balanced Field Length', Math.round(analysis.performance.balancedFieldLengthM), 'm');
  push('Performance', 'Landing Distance', Math.round(analysis.performance.landingDistM), 'm');
  push('Performance', 'Approach Speed (Vapp)', Math.round(analysis.performance.approachSpeedKt), 'kt');
  push('Performance', '2nd-Segment OEI Climb Gradient', analysis.performance.oeiClimbGradient.toFixed(4), '-');

  push('Fuel', 'Required Fuel Volume', analysis.fuel.requiredFuelVolumeM3.toFixed(2), 'm^3');
  push('Fuel', 'Integral Wing Tank Capacity', analysis.fuel.availableWingFuelVolumeM3.toFixed(2), 'm^3');
  push('Fuel', 'Tank Volume Margin', analysis.fuel.fuelVolumeMarginM3.toFixed(2), 'm^3');

  push('Economics', 'Estimated Aircraft Price (2005 USD)', analysis.economics.aircraftPriceM.toFixed(2), 'M USD');
  push('Economics', 'DOC per Flight Hour', Math.round(analysis.economics.docPerFlightHrUsd), 'USD/hr');
  push('Economics', 'Seat-Mile Cost', analysis.economics.seatMileCostCents.toFixed(2), 'cents/pax-nm');

  const header = ['Section', 'Parameter', 'Value', 'Unit'];
  const lines = [
    header.map(escapeCsv).join(','),
    ...rows.map((r) => r.map(escapeCsv).join(',')),
  ];
  return lines.join('\n');
}

export function triggerTextDownload(
  filename: string,
  content: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
