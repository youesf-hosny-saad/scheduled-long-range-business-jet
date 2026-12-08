import { jsPDF } from 'jspdf';
import { AircraftParameters } from '../data/referenceDesign';
import { AircraftAnalysisResults } from '../calculations/formulas/aircraftEngine';

export function exportEngineeringPdfReport(
  params: AircraftParameters,
  analysis: AircraftAnalysisResults,
  screenshotDataUrl: string | null
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const marginL = 16;
  const pageW = 210;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > 278) {
      doc.addPage();
      y = 18;
    }
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 64, 175);
    doc.text(title, marginL, y);
    y += 2;
    doc.setDrawColor(203, 213, 225);
    doc.line(marginL, y, pageW - marginL, y);
    y += 5.5;
  };

  const addKvRow = (left: string, right: string) => {
    ensureSpace(6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(left, marginL + 2, y);
    doc.setFont('courier', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(right, pageW - marginL - 2, y, { align: 'right' });
    y += 5;
  };

  // Title Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(248, 250, 252);
  doc.text('Preliminary Aircraft Conceptual Design Report', marginL, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Project Study: Scheduled Long-Range Business Jet · Generated ${new Date().toLocaleDateString()}`,
    marginL,
    20
  );
  y = 36;

  // Embedded 3D Screenshot if available
  if (screenshotDataUrl && screenshotDataUrl.startsWith('data:image/')) {
    try {
      addSectionHeader('1. 3D Aircraft Geometry Configuration');
      const imgW = pageW - marginL * 2;
      const imgH = 74;
      doc.addImage(screenshotDataUrl, 'PNG', marginL, y, imgW, imgH);
      y += imgH + 6;
    } catch {
      // Skip image gracefully if canvas encoding is unsupported
    }
  }

  addSectionHeader('2. Mission Specification & Geometry Summary');
  addKvRow('Airframe Configuration', params.configuration);
  addKvRow('Passenger Capacity / Cabin Preset', `${params.passengerCapacity} PAX (${params.cabinPreset})`);
  addKvRow('Design Range / Required ESAR', `${params.designRangeNm.toLocaleString()} nm / ${Math.round(analysis.performance.requiredEsarNm).toLocaleString()} nm`);
  addKvRow('Cruise Mach / Altitude', `M ${params.cruiseMach.toFixed(2)} @ ${params.cruiseAltitudeFt.toLocaleString()} ft`);
  addKvRow('Overall Length / Fuselage Dia.', `${analysis.geometry.overallLengthM.toFixed(1)} m / ${analysis.geometry.fuselageDiameterM.toFixed(2)} m`);
  addKvRow('Wingspan (b) / Wing Area (S)', `${analysis.geometry.wingspanM.toFixed(1)} m / ${analysis.geometry.wingAreaM2.toFixed(1)} m²`);
  addKvRow('Geometric Aspect Ratio / Taper', `${analysis.geometry.geometricAspectRatio.toFixed(2)} / ${params.wingTaperRatio.toFixed(2)}`);
  addKvRow('Wing Sweep / Thickness Ratio', `${params.wingSweepDeg}° / ${(params.wingThicknessRatio * 100).toFixed(1)}%`);
  addKvRow('MAC / Canard / H-Tail / V-Fin', `${analysis.geometry.macM.toFixed(2)} m / ${params.canardAreaM2} m² / ${params.horizontalTailAreaM2} m² / ${params.verticalFinAreaM2} m²`);
  y += 2;

  addSectionHeader('3. Component Mass & Balance Statement');
  addKvRow('Design Payload (PAX + Baggage)', `${Math.round(analysis.mass.payloadMassKg).toLocaleString()} kg`);
  addKvRow('Empty Mass / Operational Empty Mass', `${Math.round(analysis.mass.emptyMassKg).toLocaleString()} kg / ${Math.round(analysis.mass.oemKg).toLocaleString()} kg`);
  addKvRow('Zero-Fuel Mass (ZFM)', `${Math.round(analysis.mass.zfmKg).toLocaleString()} kg`);
  addKvRow('Mission Fuel Mass', `${Math.round(analysis.mass.fuelMassKg).toLocaleString()} kg (${(analysis.mass.fuelMassFraction * 100).toFixed(1)}% MTOM)`);
  addKvRow('Maximum Take-Off Mass (MTOM)', `${Math.round(analysis.mass.mtomKg).toLocaleString()} kg`);
  addKvRow('Wing Loading (W/S)', `${analysis.mass.wingLoadingKgM2.toFixed(1)} kg/m² (${Math.round(analysis.mass.wingLoadingNM2)} N/m²)`);
  y += 2;

  addSectionHeader('4. Aerodynamics, Propulsion & Stability');
  addKvRow('Zero-Lift Drag (CD0) / Induced Factor (k)', `${analysis.aerodynamics.cd0Total.toFixed(4)} / ${analysis.aerodynamics.inducedDragFactorK.toFixed(4)}`);
  addKvRow('Cruise L/D (Start / Effective Mission)', `${analysis.aerodynamics.cruiseLDStart.toFixed(2)} / ${analysis.aerodynamics.missionEffectiveLD.toFixed(2)}`);
  addKvRow('Total Static Thrust / T/W Ratio', `${analysis.propulsion.totalTakeoffThrustKN.toFixed(1)} kN / ${analysis.propulsion.thrustToWeightRatio.toFixed(3)}`);
  addKvRow('Cruise Available vs. Required Thrust', `${analysis.propulsion.cruiseAvailableThrustKN.toFixed(1)} kN vs. ${analysis.propulsion.cruiseThrustRequiredKN.toFixed(1)} kN`);
  addKvRow('CG / Neutral Point / Static Margin', `${(params.cgLocationMacFrac * 100).toFixed(0)}% / ${(analysis.stability.neutralPointMacFrac * 100).toFixed(1)}% / ${(analysis.stability.staticMarginFrac * 100).toFixed(1)}% MAC`);
  y += 2;

  addSectionHeader('5. Performance, Fuel Tankage & Operating Economics');
  addKvRow('Still-Air Range (Breguet)', `${Math.round(analysis.performance.stillAirRangeNm).toLocaleString()} nm`);
  addKvRow('Take-Off / Balanced Field / Landing', `${Math.round(analysis.performance.takeoffDistM)} m / ${Math.round(analysis.performance.balancedFieldLengthM)} m / ${Math.round(analysis.performance.landingDistM)} m`);
  addKvRow('Approach Speed (Vapp) / OEI Gradient', `${Math.round(analysis.performance.approachSpeedKt)} kt / ${analysis.performance.oeiClimbGradient.toFixed(3)}`);
  addKvRow('Required vs. Wing Integral Fuel Vol.', `${analysis.fuel.requiredFuelVolumeM3.toFixed(1)} m³ vs. ${analysis.fuel.availableWingFuelVolumeM3.toFixed(1)} m³`);
  addKvRow('Est. Price (2005 USD) / DOC/hr / SMC', `$${analysis.economics.aircraftPriceM.toFixed(1)}M / $${Math.round(analysis.economics.docPerFlightHrUsd).toLocaleString()} / ${analysis.economics.seatMileCostCents.toFixed(2)} ¢/pax·nm`);
  y += 2;

  addSectionHeader('6. Mission Compliance Summary');
  for (const item of analysis.compliance) {
    addKvRow(`${item.label} (${item.requirement})`, `${item.status} — ${item.calculated}`);
  }

  ensureSpace(14);
  y += 4;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Disclaimer: Preliminary conceptual sizing equations based on Jenkinson et al. Chapter 4 project study. Not intended for airworthiness certification.',
    marginL,
    y,
    { maxWidth: pageW - marginL * 2 }
  );

  doc.save(`aeroconcept-report-${params.configuration}-${Math.round(analysis.mass.mtomKg)}kg.pdf`);
}
