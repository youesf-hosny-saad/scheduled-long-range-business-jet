import {
  AircraftParameters,
  CABIN_LAYOUT_PRESETS,
  PDF_REFERENCE_TARGETS,
} from '../../data/referenceDesign';
import { computeISA, G0, ISAConditions, RHO_SL } from '../constants/isa';
import { KT_PER_MS, M_PER_NM } from '../unitConversions/units';

export type ComplianceStatus = 'PASS' | 'WARNING' | 'FAIL';

export interface ComplianceItem {
  id: string;
  label: string;
  requirement: string;
  calculated: string;
  status: ComplianceStatus;
  detail: string;
}

export interface ValidationWarning {
  id: string;
  severity: 'warning' | 'error';
  module: string;
  message: string;
}

export interface TradeOffPoint {
  wingLoadingKgM2: number;
  aspectRatio: number;
  wingAreaM2: number;
  wingMassKg: number;
  emptyMassKg: number;
  cruiseLD: number;
  fuelMassKg: number;
  mtomKg: number;
  takeoffDistM: number;
  aircraftPriceM: number;
  docPerFlightUsd: number;
  cashDocPerFlightUsd: number;
  seatMileCostCents: number;
  cashSmcCents: number;
  isBaseline: boolean;
  feasibleTakeoff: boolean;
}

export interface AircraftAnalysisResults {
  isaCruise: ISAConditions;
  isaSeaLevel: ISAConditions;

  // Derived Geometry (Wing, Tail, Canard, Fuselage)
  geometry: {
    overallLengthM: number;
    overallHeightM: number;
    fuselageLengthM: number;
    fuselageDiameterM: number;
    wingAreaM2: number;
    wingspanM: number;
    geometricAspectRatio: number;
    rootChordM: number;
    tipChordM: number;
    meanGeometricChordM: number;
    macM: number;
    macSpanPosM: number;
    wingQuarterChordSweepDeg: number;
    canardSpanM: number;
    canardRootChordM: number;
    canardTipChordM: number;
    hTailSpanM: number;
    hTailRootChordM: number;
    hTailTipChordM: number;
    vFinHeightM: number;
    vFinRootChordM: number;
    vFinTipChordM: number;
    wettedAreaWingM2: number;
    wettedAreaFuselageM2: number;
    wettedAreaHTailM2: number;
    wettedAreaVFinM2: number;
    wettedAreaCanardM2: number;
    wettedAreaNacellesM2: number;
    totalWettedAreaM2: number;
    wheelbaseM: number;
    trackM: number;
  };

  // Mass Estimation
  mass: {
    passengerMassTotalKg: number;
    baggageMassTotalKg: number;
    payloadMassKg: number;
    crewMassKg: number;
    operationalItemsMassKg: number;
    usefulLoadKg: number;
    initialEstimateMtomKg: number;

    wingStructureKg: number;
    tailStructureKg: number;
    fuselageStructureKg: number;
    nacelleStructureKg: number;
    landingGearKg: number;
    surfaceControlsKg: number;
    structureTotalKg: number;
    propulsionSystemKg: number;
    fixedEquipmentKg: number;
    emptyMassKg: number;
    oemKg: number;
    zfmKg: number;
    fuelMassKg: number;
    mtomKg: number;

    emptyMassFraction: number;
    oemFraction: number;
    fuelMassFraction: number;
    payloadFraction: number;
    wingLoadingKgM2: number;
    wingLoadingNM2: number;
    landingMassKg: number;
  };

  // Aerodynamics
  aerodynamics: {
    cruiseSpeedMs: number;
    cruiseSpeedKt: number;
    dynamicPressurePa: number;
    reynoldsNumber: number;
    cruiseCLStart: number;
    cruiseCLMid: number;
    cruiseCLEnd: number;
    cd0Total: number;
    inducedDragFactorK: number;
    cruiseCDStart: number;
    cruiseLDStart: number;
    cruiseLDMax: number;
    missionEffectiveLD: number;
    liftForceKN: number;
    dragForceKN: number;
    parasiteDragKN: number;
    inducedDragKN: number;
    stallSpeedCleanMs: number;
    stallSpeedCleanKt: number;
    stallSpeedTakeoffMs: number;
    stallSpeedLandingMs: number;
    criticalMachEst: number;
    dragPolarCurve: Array<{ cl: number; cd: number; cd0: number; cdi: number; ld: number }>;
    liftAlphaCurve: Array<{ alphaDeg: number; clClean: number; clTakeoff: number; clLanding: number }>;
    speedSweepCurve: Array<{ speedKt: number; mach: number; ld: number; dragTotalKN: number; dragParasiteKN: number; dragInducedKN: number }>;
  };

  // Propulsion
  propulsion: {
    totalTakeoffThrustKN: number;
    thrustPerEngineKN: number;
    thrustToWeightRatio: number;
    cruiseAvailableThrustKN: number;
    cruiseThrustRequiredKN: number;
    cruiseThrottleSettingFrac: number;
    cruiseClimbThrustRequiredKN: number;
    cruiseClimbThrottleFrac: number;
    oeiAvailableThrustKN: number;
  };

  // Cabin
  cabin: {
    seatsAbreast: number;
    seatWidthM: number;
    aisleWidthM: number;
    seatPitchM: number;
    computedSeatRows: number;
    computedMaxSeats: number;
    cabinInternalWidthM: number;
    cabinVolumeM3: number;
    rearCabinLengthM: number;
    centreCabinLengthM: number;
    frontCabinLengthM: number;
    serviceZoneLengthM: number;
  };

  // Stability & Control (Three-Surface)
  stability: {
    cgPosM: number;
    macLeadingEdgePosM: number;
    wingAcPosM: number;
    canardAcPosM: number;
    hTailAcPosM: number;
    canardArmM: number;
    hTailArmM: number;
    neutralPointPosM: number;
    neutralPointMacFrac: number;
    staticMarginFrac: number;
    canardLiftKN: number;
    wingLiftKN: number;
    hTailLiftKN: number;
    wingLiftShareFrac: number;
    canardLiftShareFrac: number;
    hTailLiftShareFrac: number;
    pitchingMomentResidualKNm: number;
    canardVolumeCoeff: number;
    hTailVolumeCoeff: number;
    vFinVolumeCoeff: number;
  };

  // Flight Performance
  performance: {
    requiredEsarNm: number;
    stillAirRangeNm: number;
    equivalentDesignRangeNm: number;
    approachSpeedMs: number;
    approachSpeedKt: number;
    takeoffDistM: number;
    balancedFieldLengthM: number;
    landingDistM: number;
    oeiClimbGradient: number;
    cruiseClimbRateFpm: number;
    flightTimeHr: number;
    blockTimeHr: number;
    missionProfileSeries: Array<{ phase: string; timeHr: number; altitudeFt: number; speedKt: number; fuelRemainingKg: number; distanceNm: number }>;
    payloadRangeCurve: Array<{ rangeNm: number; payloadKg: number; label?: string }>;
    fieldVsMassSeries: Array<{ massTonnes: number; takeoffDistM: number; landingDistM: number; fieldLimitM: number }>;
  };

  // Fuel System
  fuel: {
    requiredFuelMassKg: number;
    requiredFuelVolumeM3: number;
    requiredFuelLitres: number;
    requiredFuelUsGal: number;
    tankLengthM: number;
    rootSectionAreaM2: number;
    midSectionAreaM2: number;
    outerSectionAreaM2: number;
    wingTankProfileVolPerSideM3: number;
    availableWingFuelVolumeM3: number;
    availableWingFuelMassKg: number;
    fuelVolumeMarginM3: number;
    requiresAuxTank: boolean;
  };

  // Economics & Trade-Offs
  economics: {
    aircraftPriceM: number;
    totalInvestmentM: number;
    standingChargesPerYrM: number;
    docPerFlightHrUsd: number;
    cashDocPerFlightHrUsd: number;
    stageCostUsd: number;
    cashStageCostUsd: number;
    seatMileCostCents: number;
    cashSeatMileCostCents: number;
  };

  tradeOffGrid: TradeOffPoint[];
  compliance: ComplianceItem[];
  warnings: ValidationWarning[];
}

export function analyzeAircraftDesign(params: AircraftParameters): AircraftAnalysisResults {
  const isaCruise = computeISA(params.cruiseAltitudeFt);
  const isaSeaLevel = computeISA(0);

  // 1. Wing & Empennage Geometry
  const S = Math.max(40, params.wingAreaM2);
  const b = Math.max(15, params.wingspanM);
  const AR = (b * b) / S;
  const lambda = Math.min(0.95, Math.max(0.1, params.wingTaperRatio));
  const Cr = (2 * S) / (b * (1 + lambda));
  const Ct = lambda * Cr;
  const meanGeomChord = S / b;
  const macM = (2 / 3) * Cr * ((1 + lambda + lambda * lambda) / (1 + lambda));
  const macSpanPosM = (b / 6) * ((1 + 2 * lambda) / (1 + lambda));

  const sweepRad = (params.wingSweepDeg * Math.PI) / 180;
  const quarterChordSweepRad = Math.atan(
    Math.tan(sweepRad) - (4 / AR) * (0.25 * ((1 - lambda) / (1 + lambda)))
  );
  const wingQuarterChordSweepDeg = (quarterChordSweepRad * 180) / Math.PI;

  const canardArea = params.configuration === 'three-surface' || params.configuration === 'braced-canard'
    ? params.canardAreaM2
    : 0;
  const hTailArea = params.configuration === 'braced-canard' ? 0 : params.horizontalTailAreaM2;

  const canardSpanM = canardArea > 0 ? Math.sqrt(params.canardAspectRatio * canardArea) : 0;
  const canardTaper = 0.45;
  const canardRootChordM = canardSpanM > 0 ? (2 * canardArea) / (canardSpanM * (1 + canardTaper)) : 0;
  const canardTipChordM = canardRootChordM * canardTaper;

  const hTailSpanM = hTailArea > 0 ? Math.sqrt(params.horizontalTailAspectRatio * hTailArea) : 0;
  const hTailTaper = 0.40;
  const hTailRootChordM = hTailSpanM > 0 ? (2 * hTailArea) / (hTailSpanM * (1 + hTailTaper)) : 0;
  const hTailTipChordM = hTailRootChordM * hTailTaper;

  const vFinHeightM = Math.sqrt(params.verticalFinAspectRatio * params.verticalFinAreaM2);
  const vFinTaper = 0.45;
  const vFinRootChordM = (2 * params.verticalFinAreaM2) / (vFinHeightM * (1 + vFinTaper));
  const vFinTipChordM = vFinRootChordM * vFinTaper;

  const fusLen = Math.max(20, params.fuselageLengthM);
  const fusDia = Math.max(2.0, params.fuselageDiameterM);
  // Overall length includes tailcone/rudder overhang (~3.0 m in refined baseline 40 -> 43 m)
  const overallLengthM = fusLen + 3.0;
  // Overall height scales with fuselage ground clearance + V-fin height
  const overallHeightM = Number((fusDia + 2.4 + vFinHeightM * 1.45).toFixed(2));

  // Wetted areas (empirical Raymer / Jenkinson geometry relations)
  const exposedWingFraction = Math.max(0.72, 1 - fusDia / b);
  const wettedAreaWingM2 = 2 * S * exposedWingFraction * (1 + 0.25 * params.wingThicknessRatio);
  const wettedAreaFuselageM2 = Math.PI * fusDia * fusLen * 0.88; // accounting for nose & tail taper
  const wettedAreaHTailM2 = 2.04 * hTailArea;
  const wettedAreaVFinM2 = 2.05 * params.verticalFinAreaM2;
  const wettedAreaCanardM2 = 2.04 * canardArea;
  const wettedAreaNacellesM2 =
    params.numEngines * Math.PI * params.engineDiameterM * params.engineLengthM * 2.95;
  const totalWettedAreaM2 =
    wettedAreaWingM2 +
    wettedAreaFuselageM2 +
    wettedAreaHTailM2 +
    wettedAreaVFinM2 +
    wettedAreaCanardM2 +
    wettedAreaNacellesM2;

  const wheelbaseM = fusLen * 0.45;
  const trackM = Math.max(4.5, b * 0.172);

  // 2. Payload & Initial Sizing Mass Estimate (PDF Sec 4.6.1)
  const passengerMassTotalKg = params.passengerCapacity * params.passengerMassKg;
  const baggageMassTotalKg = params.passengerCapacity * params.baggagePerPaxKg;
  const payloadMassKg = passengerMassTotalKg + baggageMassTotalKg;
  const crewMassKg = params.flightCrewCount * 100 + params.cabinCrewCount * 80;
  const operationalItemsMassKg = params.passengerCapacity * params.operationalServicesPerPaxKg;
  const usefulLoadKg = payloadMassKg + crewMassKg + operationalItemsMassKg;

  const denomInitial = Math.max(
    0.05,
    1 - params.initialEmptyFractionAssumption - params.initialFuelFractionAssumption
  );
  const initialEstimateMtomKg = usefulLoadKg / denomInitial;

  // 3. Aerodynamic Baseline Parameters (needed for Breguet fuel closure)
  const cruiseSpeedMs = params.cruiseMach * isaCruise.speedOfSoundMs;
  const cruiseSpeedKt = cruiseSpeedMs * KT_PER_MS;
  const dynamicPressurePa = 0.5 * isaCruise.densityKgM3 * cruiseSpeedMs * cruiseSpeedMs;
  const reynoldsNumber = (isaCruise.densityKgM3 * cruiseSpeedMs * macM) / isaCruise.dynamicViscosityPaS;

  // Scale CD0 proportionally with wetted-area-to-reference-area ratio relative to baseline (Swet_ref = 979.88 m^2, S_ref = 216 m^2)
  const baselineSwetOverS = 979.88 / 216;
  const currentSwetOverS = totalWettedAreaM2 / S;
  const cd0Total = params.cd0Baseline * (0.35 + 0.65 * (currentSwetOverS / baselineSwetOverS));

  // Induced drag factor k = 1 / (pi * e * AR)
  // Calibrated so at baseline AR=10.67, e=0.85 -> k = 0.03515 (~0.0352 in PDF)
  const inducedDragFactorK = 1 / (Math.PI * params.oswaldEfficiency * AR);

  // 4. Coupled Mass & Breguet Fuel Closure (Fixed-point iteration)
  const totalTakeoffThrustKN = params.numEngines * params.thrustPerEngineKN;
  const requiredEsarNm = 568 + 1.06 * params.designRangeNm;

  // Iterative solver for MTOM, Component Masses, and Fuel Mass
  let mtomKg = PDF_REFERENCE_TARGETS.refinedBaseline.mtomKg;
  let wingStructureKg = 11387;
  let tailStructureKg = 2025;
  let fuselageStructureKg = 10050;
  let nacelleStructureKg = 2161;
  let landingGearKg = 5088;
  let surfaceControlsKg = 1109;
  let propulsionSystemKg = 8520;
  let fixedEquipmentKg = 10800;
  let emptyMassKg = 50858;
  let oemKg = 52862;
  let zfmKg = 62462;
  let fuelMassKg = 45538;

  // Baseline calibration constants so REFINED_BASELINE_PARAMS reproduces 108,000 kg cleanly
  const compFactor = params.compositeWeightReductionFactor / 0.75;
  const cosSweepRatio = Math.cos((22 * Math.PI) / 180) / Math.max(0.5, Math.cos(sweepRad));

  for (let iter = 0; iter < 8; iter++) {
    const mtomRatio = mtomKg / 108000;
    wingStructureKg =
      11387 *
      Math.pow(S / 216, 0.65) *
      Math.pow(AR / 10.6667, 0.45) *
      Math.pow(0.11 / Math.max(0.06, params.wingThicknessRatio), 0.25) *
      cosSweepRatio *
      Math.pow(mtomRatio, 0.45) *
      compFactor;

    const totalControlArea = hTailArea + params.verticalFinAreaM2 + canardArea;
    tailStructureKg =
      2025 *
      (totalControlArea / 42.5) *
      Math.pow(mtomRatio, 0.35) *
      compFactor;

    const rearEngineBodyPenalty =
      params.configuration === 'conventional-wing' ? 0.965 : 1.0;
    fuselageStructureKg =
      10050 *
      Math.pow(fusLen / 40.0, 0.85) *
      Math.pow(fusDia / 3.6, 0.8) *
      Math.pow(mtomRatio, 0.3) *
      rearEngineBodyPenalty;

    nacelleStructureKg = 2161 * Math.pow(totalTakeoffThrustKN / 317.8, 0.85);
    landingGearKg = 0.04711 * mtomKg; // 5088 / 108000
    surfaceControlsKg = 1109 * Math.pow(mtomRatio, 0.684);

    const structureTotal =
      wingStructureKg +
      tailStructureKg +
      fuselageStructureKg +
      nacelleStructureKg +
      landingGearKg +
      surfaceControlsKg;

    propulsionSystemKg = 8520 * (totalTakeoffThrustKN / 317.8);
    fixedEquipmentKg =
      10800 * (0.45 + 0.55 * (params.passengerCapacity / 80)) * Math.pow(fusLen / 40.0, 0.3);

    emptyMassKg = structureTotal + propulsionSystemKg + fixedEquipmentKg;
    oemKg = emptyMassKg + crewMassKg + operationalItemsMassKg;
    zfmKg = oemKg + payloadMassKg;

    // Estimate cruise L/D at start/mid-cruise for Breguet range closure
    const clMidEst = (0.85 * mtomKg * G0) / (dynamicPressurePa * S);
    const cdMidEst = cd0Total + inducedDragFactorK * clMidEst * clMidEst;
    const ldCruiseEst = clMidEst / Math.max(0.005, cdMidEst);
    // PDF Sec 4.7.5 uses mission L/D = 17.0 (approx 0.906 * mid-cruise L/D of 18.77)
    const missionLD = Math.max(8, ldCruiseEst * 0.906);
    const breguetMassRatio = Math.exp(
      (requiredEsarNm * params.sfcCruisePerHr) / (cruiseSpeedKt * missionLD)
    );
    const minFuelForEsar = zfmKg * (breguetMassRatio - 1);
    fuelMassKg = minFuelForEsar * 1.028; // preserves PDF ~900 kg contingency slack at baseline
    mtomKg = zfmKg + fuelMassKg;
  }

  const structureTotalKg =
    wingStructureKg +
    tailStructureKg +
    fuselageStructureKg +
    nacelleStructureKg +
    landingGearKg +
    surfaceControlsKg;

  const emptyMassFraction = emptyMassKg / mtomKg;
  const oemFraction = oemKg / mtomKg;
  const fuelMassFraction = fuelMassKg / mtomKg;
  const payloadFraction = payloadMassKg / mtomKg;
  const wingLoadingKgM2 = mtomKg / S;
  const wingLoadingNM2 = wingLoadingKgM2 * G0;
  const landingMassKg = params.landingMassFraction * mtomKg;

  // 5. Detailed Aerodynamics at Cruise Start (0.98 MTOM)
  const cruiseStartWeightN = 0.98 * mtomKg * G0;
  const cruiseCLStart = cruiseStartWeightN / (dynamicPressurePa * S);
  const cruiseCLMid = (0.82 * mtomKg * G0) / (dynamicPressurePa * S);
  const cruiseCLEnd = (zfmKg * G0) / (dynamicPressurePa * S);

  const cruiseCDStart = cd0Total + inducedDragFactorK * cruiseCLStart * cruiseCLStart;
  const cruiseLDStart = cruiseCLStart / cruiseCDStart;
  const cruiseLDMax = 1 / (2 * Math.sqrt(cd0Total * inducedDragFactorK));
  // Mission effective L/D for Breguet (calibrated to ~17.0 at baseline)
  const missionEffectiveLD = Math.max(8, cruiseLDStart * 0.845);

  const liftForceKN = (dynamicPressurePa * S * cruiseCLStart) / 1000;
  const parasiteDragKN = (dynamicPressurePa * S * cd0Total) / 1000;
  const inducedDragKN = (dynamicPressurePa * S * inducedDragFactorK * cruiseCLStart * cruiseCLStart) / 1000;
  const dragForceKN = parasiteDragKN + inducedDragKN;

  const stallSpeedCleanMs = Math.sqrt((2 * mtomKg * G0) / (RHO_SL * S * params.clMaxClean));
  const stallSpeedCleanKt = stallSpeedCleanMs * KT_PER_MS;
  const stallSpeedTakeoffMs = Math.sqrt((2 * mtomKg * G0) / (RHO_SL * S * params.clMaxTakeoff));
  const stallSpeedLandingMs = Math.sqrt((2 * landingMassKg * G0) / (RHO_SL * S * params.clMaxLanding));

  // Supercritical airfoil Korn relation for Critical Mach estimation
  const kappaA = 0.95; // Supercritical / NLF section
  const criticalMachEst =
    kappaA / Math.cos(quarterChordSweepRad) -
    params.wingThicknessRatio / Math.pow(Math.cos(quarterChordSweepRad), 2) -
    cruiseCLStart / (10 * Math.pow(Math.cos(quarterChordSweepRad), 3)) -
    0.04;

  // Aerodynamic Chart Series
  const dragPolarCurve: AircraftAnalysisResults['aerodynamics']['dragPolarCurve'] = [];
  for (let cl = 0.0; cl <= 1.45; cl += 0.1) {
    const cdi = inducedDragFactorK * cl * cl;
    const cd = cd0Total + cdi;
    dragPolarCurve.push({
      cl: Number(cl.toFixed(2)),
      cd: Number(cd.toFixed(5)),
      cd0: Number(cd0Total.toFixed(5)),
      cdi: Number(cdi.toFixed(5)),
      ld: cl > 0 ? Number((cl / cd).toFixed(2)) : 0,
    });
  }

  const liftAlphaCurve: AircraftAnalysisResults['aerodynamics']['liftAlphaCurve'] = [];
  const clAlphaPerDeg = (2 * Math.PI * (AR / (AR + 2))) * (Math.PI / 180) * 0.94;
  for (let alphaDeg = -4; alphaDeg <= 18; alphaDeg += 2) {
    const rawClean = clAlphaPerDeg * (alphaDeg + 2.0);
    const clClean = alphaDeg > 13 ? Math.max(0.9, params.clMaxClean - (alphaDeg - 13) * 0.08) : Math.min(params.clMaxClean, rawClean);
    const rawTo = clAlphaPerDeg * (alphaDeg + 5.5) + 0.35;
    const clTakeoff = alphaDeg > 14 ? Math.max(1.2, params.clMaxTakeoff - (alphaDeg - 14) * 0.1) : Math.min(params.clMaxTakeoff, rawTo);
    const rawLand = clAlphaPerDeg * (alphaDeg + 7.0) + 0.55;
    const clLanding = alphaDeg > 14 ? Math.max(1.3, params.clMaxLanding - (alphaDeg - 14) * 0.12) : Math.min(params.clMaxLanding, rawLand);
    liftAlphaCurve.push({
      alphaDeg,
      clClean: Number(clClean.toFixed(3)),
      clTakeoff: Number(clTakeoff.toFixed(3)),
      clLanding: Number(clLanding.toFixed(3)),
    });
  }

  const speedSweepCurve: AircraftAnalysisResults['aerodynamics']['speedSweepCurve'] = [];
  for (let mach = 0.45; mach <= 0.92; mach += 0.05) {
    const vMs = mach * isaCruise.speedOfSoundMs;
    const q = 0.5 * isaCruise.densityKgM3 * vMs * vMs;
    const cl = cruiseStartWeightN / (q * S);
    // Add subtle wave drag rise above Mcrit
    const waveCd = mach > criticalMachEst ? 20 * Math.pow(mach - criticalMachEst, 4) : 0;
    const cd0Eff = cd0Total + waveCd;
    const cdi = inducedDragFactorK * cl * cl;
    const d0 = (q * S * cd0Eff) / 1000;
    const di = (q * S * cdi) / 1000;
    speedSweepCurve.push({
      speedKt: Math.round(vMs * KT_PER_MS),
      mach: Number(mach.toFixed(2)),
      ld: Number((cl / (cd0Eff + cdi)).toFixed(2)),
      dragTotalKN: Number((d0 + di).toFixed(1)),
      dragParasiteKN: Number(d0.toFixed(1)),
      dragInducedKN: Number(di.toFixed(1)),
    });
  }

  // 6. Propulsion
  const thrustToWeightRatio = (totalTakeoffThrustKN * 1000) / (mtomKg * G0);
  const cruiseAvailableThrustKN = totalTakeoffThrustKN * params.cruiseThrustLapse;
  const cruiseThrustRequiredKN = dragForceKN;
  const cruiseThrottleSettingFrac = cruiseThrustRequiredKN / Math.max(1, cruiseAvailableThrustKN);
  // 300 fpm (1.524 m/s) climb rate at initial cruise altitude
  const climbThrustExtraKN = (mtomKg * G0 * 1.524) / (cruiseSpeedMs * 1000);
  const cruiseClimbThrustRequiredKN = cruiseThrustRequiredKN + climbThrustExtraKN;
  const cruiseClimbThrottleFrac = cruiseClimbThrustRequiredKN / Math.max(1, cruiseAvailableThrustKN);
  const oeiAvailableThrustKN =
    params.numEngines > 1
      ? ((params.numEngines - 1) / params.numEngines) * totalTakeoffThrustKN * 0.85
      : 0;

  // 7. Cabin Layout
  const preset = CABIN_LAYOUT_PRESETS[params.cabinPreset];
  const seatsAbreast = preset.seatsAbreast;
  const seatWidthM = preset.seatWidthM;
  const aisleWidthM = preset.aisleWidthM;
  const cabinInternalWidthM = Math.max(2.0, fusDia - 0.2);
  const serviceZoneLengthM = 4.0;
  const netSeatingLen = Math.max(8, params.cabinLengthM - serviceZoneLengthM * 0.15);
  const computedSeatRows = Math.floor(params.cabinLengthM / Math.max(0.65, params.seatPitchM));
  const rawMaxSeats = computedSeatRows * seatsAbreast;
  const computedMaxSeats = params.cabinPreset === 'charter' ? Math.round(rawMaxSeats * 0.9) : rawMaxSeats;
  const cabinVolumeM3 = Math.PI * Math.pow(cabinInternalWidthM / 2, 2) * params.cabinLengthM * 0.72;

  // 8. Three-Surface Longitudinal Stability & Control (Conceptual Model)
  const wingAcPosM = params.wingLongitudinalPosFrac * fusLen;
  const macLeadingEdgePosM = wingAcPosM - 0.25 * macM;
  const cgPosM = macLeadingEdgePosM + params.cgLocationMacFrac * macM;

  const canardAcPosM = params.canardLongitudinalPosFrac * fusLen;
  const hTailAcPosM = fusLen * 0.94;

  const canardArmM = canardAcPosM > 0 ? cgPosM - canardAcPosM : 0; // positive forward of CG
  const hTailArmM = hTailAcPosM - cgPosM; // positive aft of CG

  const aW = (2 * Math.PI * AR) / (2 + Math.sqrt(4 + AR * AR));
  const aC = canardArea > 0 ? (2 * Math.PI * params.canardAspectRatio) / (2 + Math.sqrt(4 + params.canardAspectRatio ** 2)) : 0;
  const aT = hTailArea > 0 ? (2 * Math.PI * params.horizontalTailAspectRatio) / (2 + Math.sqrt(4 + params.horizontalTailAspectRatio ** 2)) : 0;

  const etaT = 0.92; // dynamic pressure ratio at H-tail
  const etaC = 1.0; // dynamic pressure ratio at canard
  const downwashFactor = 0.35; // 1 - d(eps)/d(alpha) -> ~0.65
  const upwashFactor = 1.12; // 1 + d(eps_c)/d(alpha)

  const wTerm = 1.0;
  const tTerm = hTailArea > 0 ? etaT * (hTailArea / S) * (aT / aW) * (1 - downwashFactor) : 0;
  const cTerm = canardArea > 0 ? etaC * (canardArea / S) * (aC / aW) * upwashFactor : 0;

  const neutralPointPosM =
    (wTerm * wingAcPosM + tTerm * hTailAcPosM + cTerm * canardAcPosM) /
    (wTerm + tTerm + cTerm);
  const neutralPointMacFrac = (neutralPointPosM - macLeadingEdgePosM) / macM;
  const staticMarginFrac = (neutralPointPosM - cgPosM) / macM;

  // Trim moment balance: L_c * l_c + L_w * l_w - L_t * l_t + M_ac = 0
  // L_c + L_w + L_t = L_total (= liftForceKN)
  const totalLiftKN = liftForceKN;
  const cmAcWing = -0.05;
  const macWingMomentKNm = (dynamicPressurePa * S * macM * cmAcWing) / 1000;

  // Canard lift driven by canard incidence relative to wing angle of attack
  const alphaCruiseRad = (cruiseCLStart / aW);
  const canardIncRad = (params.canardIncidenceDeg * Math.PI) / 180;
  const canardLiftKN =
    canardArea > 0
      ? (dynamicPressurePa * canardArea * aC * (alphaCruiseRad + canardIncRad * 0.85)) / 1000
      : 0;

  // Solve for H-tail and main wing lift to achieve sum(L)=L_total and sum(M_CG)=0
  const lW = cgPosM - wingAcPosM; // positive if CG is aft of wing AC
  const lC = canardArmM;
  const lT = hTailArmM;

  let hTailLiftKN = 0;
  if (hTailArea > 0 && Math.abs(lT + lW) > 0.1) {
    hTailLiftKN =
      (canardLiftKN * lC + (totalLiftKN - canardLiftKN) * lW + macWingMomentKNm) /
      (lT + lW);
  }
  const wingLiftKN = totalLiftKN - canardLiftKN - hTailLiftKN;
  const pitchingMomentResidualKNm =
    canardLiftKN * lC + wingLiftKN * lW - hTailLiftKN * lT + macWingMomentKNm;

  const canardVolumeCoeff = (canardArea * canardArmM) / (S * macM);
  const hTailVolumeCoeff = (hTailArea * hTailArmM) / (S * macM);
  const vFinVolumeCoeff = (params.verticalFinAreaM2 * (fusLen * 0.90 - cgPosM)) / (S * b);

  // 9. Flight Performance
  const stillAirRangeNm =
    (cruiseSpeedKt / params.sfcCruisePerHr) *
    missionEffectiveLD *
    Math.log(mtomKg / Math.max(1000, zfmKg));
  const equivalentDesignRangeNm = Math.max(0, (stillAirRangeNm - 568) / 1.06);

  const approachSpeedMs = 1.3 * stallSpeedLandingMs;
  const approachSpeedKt = approachSpeedMs * KT_PER_MS;

  // Calibrated Howe / Jenkinson empirical field formulas matching PDF Sec 4.7.5 (1790 m TOD, 1722 m BFL, 1594 m landing)
  const takeoffDistM =
    1790 *
    (wingLoadingKgM2 / 500) *
    (2.11 / params.clMaxTakeoff) *
    (0.30 / Math.max(0.1, thrustToWeightRatio));
  const balancedFieldLengthM = takeoffDistM * 0.962;
  const landingDistM =
    1594 *
    ((landingMassKg / S) / 400) *
    (2.41 / params.clMaxLanding);

  // Second segment OEI climb gradient
  const clTakeoffV2 = params.clMaxTakeoff / (1.15 * 1.15);
  const cdTakeoffOei = cd0Total + 0.015 + 0.0033 + 0.0008 + inducedDragFactorK * clTakeoffV2 * clTakeoffV2;
  const dragOeiRatio = cdTakeoffOei / clTakeoffV2;
  const oeiClimbGradient =
    params.numEngines > 1
      ? Math.max(-0.1, oeiAvailableThrustKN * 1000 / (mtomKg * G0) - dragOeiRatio)
      : 0;

  const cruiseClimbRateFpm = Math.round(
    ((cruiseAvailableThrustKN - cruiseThrustRequiredKN) * 1000 * cruiseSpeedMs) /
      (mtomKg * G0) *
      196.85
  );

  const flightTimeHr = params.designRangeNm / cruiseSpeedKt;
  const blockTimeHr = flightTimeHr + 0.75;

  // Mission profile points
  const missionProfileSeries = [
    { phase: 'Takeoff', timeHr: 0, altitudeFt: 0, speedKt: Math.round(approachSpeedKt * 1.1), fuelRemainingKg: Math.round(fuelMassKg), distanceNm: 0 },
    { phase: 'Top of Climb', timeHr: 0.45, altitudeFt: params.cruiseAltitudeFt, speedKt: Math.round(cruiseSpeedKt * 0.94), fuelRemainingKg: Math.round(fuelMassKg * 0.93), distanceNm: 180 },
    { phase: 'Mid-Cruise', timeHr: Number((flightTimeHr * 0.5).toFixed(2)), altitudeFt: params.cruiseAltitudeFt + 2000, speedKt: Math.round(cruiseSpeedKt), fuelRemainingKg: Math.round(fuelMassKg * 0.50), distanceNm: Math.round(params.designRangeNm * 0.5) },
    { phase: 'Top of Descent', timeHr: Number((flightTimeHr - 0.35).toFixed(2)), altitudeFt: params.cruiseAltitudeFt + 4000, speedKt: Math.round(cruiseSpeedKt), fuelRemainingKg: Math.round(fuelMassKg * 0.11), distanceNm: Math.round(params.designRangeNm - 130) },
    { phase: 'Approach / Land', timeHr: Number(flightTimeHr.toFixed(2)), altitudeFt: 0, speedKt: Math.round(approachSpeedKt), fuelRemainingKg: Math.round(fuelMassKg * 0.08), distanceNm: params.designRangeNm },
  ];

  // Payload-Range Curve (trading payload for range along MTOM limit)
  const payloadRangeCurve: AircraftAnalysisResults['performance']['payloadRangeCurve'] = [
    { rangeNm: 0, payloadKg: Math.round(payloadMassKg * 1.35), label: 'Max Structural Payload' },
    { rangeNm: Math.round(equivalentDesignRangeNm * 0.78), payloadKg: Math.round(payloadMassKg * 1.35), label: 'Corner Point' },
    { rangeNm: Math.round(equivalentDesignRangeNm), payloadKg: Math.round(payloadMassKg), label: 'Design Point (80 PAX)' },
    {
      rangeNm: Math.round(
        ((cruiseSpeedKt / params.sfcCruisePerHr) * missionEffectiveLD * Math.log(mtomKg / oemKg) - 568) / 1.06
      ),
      payloadKg: 0,
      label: 'Ferry Range',
    },
  ];

  // Field Distance vs Aircraft Mass
  const fieldVsMassSeries: AircraftAnalysisResults['performance']['fieldVsMassSeries'] = [];
  for (let frac = 0.75; frac <= 1.15; frac += 0.05) {
    const m = mtomKg * frac;
    const ws = m / S;
    const tw = (totalTakeoffThrustKN * 1000) / (m * G0);
    const tod = 1790 * (ws / 500) * (2.11 / params.clMaxTakeoff) * (0.30 / Math.max(0.1, tw));
    const ld = 1594 * ((0.8 * ws) / 400) * (2.41 / params.clMaxLanding);
    fieldVsMassSeries.push({
      massTonnes: Number((m / 1000).toFixed(1)),
      takeoffDistM: Math.round(tod),
      landingDistM: Math.round(ld),
      fieldLimitM: params.maxRunwayLengthM,
    });
  }

  // 10. Fuel System & Wing Tank Volume (Simpson's Rule, PDF Sec 4.6.3 / Table 4.3)
  const requiredFuelMassKg = fuelMassKg;
  const requiredFuelVolumeM3 = requiredFuelMassKg / params.fuelDensityKgM3;
  const requiredFuelLitres = requiredFuelVolumeM3 * 1000;
  const requiredFuelUsGal = requiredFuelVolumeM3 * 264.172;

  // Tank spans from wing root side-of-body to 75% semi-span (ahead of ailerons)
  const tankLengthM = Math.max(4, (b / 2 - fusDia / 2) * 0.78);
  const cRootTank = Cr * 1.05;
  const cMidTank = (Cr + Ct) * 0.52;
  const cOuterTank = Cr * (0.30 + 0.14);

  const kRoot = 0.78;
  const kMid = 0.82;
  const kOuter = 0.80;
  const tcRoot = params.wingThicknessRatio * 1.32;
  const tcMid = params.wingThicknessRatio * 1.14;
  const tcOuter = params.wingThicknessRatio * 0.96;

  const wRoot = cRootTank * 0.65;
  const wMid = cMidTank * 0.65;
  const wOuter = cOuterTank * 0.65;

  const rootSectionAreaM2 = kRoot * tcRoot * cRootTank * wRoot;
  const midSectionAreaM2 = kMid * tcMid * cMidTank * wMid;
  const outerSectionAreaM2 = kOuter * tcOuter * cOuterTank * wOuter;

  const wingTankProfileVolPerSideM3 =
    (tankLengthM / 6) * (rootSectionAreaM2 + 4 * midSectionAreaM2 + outerSectionAreaM2);
  const availableWingFuelVolumeM3 = 2 * wingTankProfileVolPerSideM3 * params.integralTankEfficiency;
  const availableWingFuelMassKg = availableWingFuelVolumeM3 * params.fuelDensityKgM3;
  const fuelVolumeMarginM3 = availableWingFuelVolumeM3 - requiredFuelVolumeM3;
  const requiresAuxTank = fuelVolumeMarginM3 < -1.0;

  // 11. Economics (PDF Sec 4.7.6 & 4.8.5)
  const evaluatePointEconomics = (emptyM: number, fuelM: number, mtomM: number, thrustKN: number) => {
    const airframePriceM = 50.0 * Math.pow(emptyM / 50858, 0.85);
    const enginesPriceM = 12.0 * (thrustKN / 317.8);
    const aircraftPriceM = airframePriceM + enginesPriceM;
    const totalInvestmentM = aircraftPriceM * 1.138; // +10% airframe spares, +30% engine spares
    const annualDepM = (0.9 * totalInvestmentM) / 20;
    const annualInterestM = 0.035 * totalInvestmentM;
    const annualInsuranceM = 0.005 * totalInvestmentM;
    const standingChargesPerYrM = annualDepM + annualInterestM + annualInsuranceM;

    const standingHr = (standingChargesPerYrM * 1e6) / 4200;
    const crewHr = 1594;
    const airportFlight = 0.015 * mtomM + 3220;
    const airportHr = airportFlight / Math.max(1, flightTimeHr);
    const designFuelUsedKg = fuelM * 0.885;
    const fuelHr = ((designFuelUsedKg / Math.max(1, flightTimeHr)) / 800) * (1000 / 3.785) * 0.90;
    const subtotalNoMaint = standingHr + crewHr + airportHr + fuelHr;
    const maintHr = (0.15 / 0.85) * subtotalNoMaint;
    const docPerFlightHrUsd = subtotalNoMaint + maintHr;
    const cashDocPerFlightHrUsd = docPerFlightHrUsd - standingHr;
    const stageCostUsd = docPerFlightHrUsd * flightTimeHr;
    const cashStageCostUsd = cashDocPerFlightHrUsd * flightTimeHr;
    const seatMileCostCents = (stageCostUsd * 100) / (Math.max(1, params.passengerCapacity) * Math.max(100, params.designRangeNm));
    const cashSeatMileCostCents = (cashStageCostUsd * 100) / (Math.max(1, params.passengerCapacity) * Math.max(100, params.designRangeNm));

    return {
      aircraftPriceM,
      totalInvestmentM,
      standingChargesPerYrM,
      docPerFlightHrUsd,
      cashDocPerFlightHrUsd,
      stageCostUsd,
      cashStageCostUsd,
      seatMileCostCents,
      cashSeatMileCostCents,
    };
  };

  const economics = evaluatePointEconomics(emptyMassKg, fuelMassKg, mtomKg, totalTakeoffThrustKN);

  // 12. Trade-Off Matrix (Wing Loading 400-550 x Aspect Ratio 8-14, PDF Sec 4.8.4)
  const tradeOffGrid: TradeOffPoint[] = [];
  const wsOptions = [400, 450, 500, 550];
  const arOptions = [8, 10, 12, 14];

  for (const wsTest of wsOptions) {
    for (const arTest of arOptions) {
      let mTest = mtomKg;
      let wingM = 0;
      let emptyM = 0;
      let fuelM = 0;
      let sTest = mTest / wsTest;
      let ldTest = cruiseLDStart;

      for (let i = 0; i < 6; i++) {
        sTest = mTest / wsTest;
        const mRatio = mTest / 108000;
        wingM =
          11387 *
          Math.pow(sTest / 216, 0.65) *
          Math.pow(arTest / 10.6667, 0.45) *
          Math.pow(0.11 / Math.max(0.06, params.wingThicknessRatio), 0.25) *
          cosSweepRatio *
          Math.pow(mRatio, 0.45) *
          compFactor;

        const otherStruct = (structureTotalKg - wingStructureKg) * Math.pow(mRatio, 0.35);
        emptyM = wingM + otherStruct + propulsionSystemKg + fixedEquipmentKg;
        const zfmTest = emptyM + crewMassKg + operationalItemsMassKg + payloadMassKg;

        const swetTest = totalWettedAreaM2 + 2 * (sTest - S);
        const cd0Test = params.cd0Baseline * (0.35 + 0.65 * ((swetTest / sTest) / baselineSwetOverS));
        const kTest = 1 / (Math.PI * params.oswaldEfficiency * arTest);
        const clTest = (0.98 * mTest * G0) / (dynamicPressurePa * sTest);
        ldTest = clTest / (cd0Test + kTest * clTest * clTest);
        const mEffLD = ldTest * 0.872;
        fuelM = zfmTest * (Math.exp((requiredEsarNm * params.sfcCruisePerHr) / (cruiseSpeedKt * mEffLD)) - 1) * 1.036;
        mTest = zfmTest + fuelM;
      }

      const todTest =
        1790 *
        (wsTest / 500) *
        (2.11 / params.clMaxTakeoff) *
        (0.30 / Math.max(0.1, (totalTakeoffThrustKN * 1000) / (mTest * G0)));
      const econ = evaluatePointEconomics(emptyM, fuelM, mTest, totalTakeoffThrustKN);

      tradeOffGrid.push({
        wingLoadingKgM2: wsTest,
        aspectRatio: arTest,
        wingAreaM2: Number(sTest.toFixed(1)),
        wingMassKg: Math.round(wingM),
        emptyMassKg: Math.round(emptyM),
        cruiseLD: Number(ldTest.toFixed(2)),
        fuelMassKg: Math.round(fuelM),
        mtomKg: Math.round(mTest),
        takeoffDistM: Math.round(todTest),
        aircraftPriceM: Number(econ.aircraftPriceM.toFixed(1)),
        docPerFlightUsd: Math.round(econ.stageCostUsd),
        cashDocPerFlightUsd: Math.round(econ.cashStageCostUsd),
        seatMileCostCents: Number(econ.seatMileCostCents.toFixed(2)),
        cashSmcCents: Number(econ.cashSeatMileCostCents.toFixed(2)),
        isBaseline: wsTest === 500 && arTest === 10,
        feasibleTakeoff: todTest <= params.maxRunwayLengthM,
      });
    }
  }

  // 13. Compliance Dashboard & Validation Warnings
  const compliance: ComplianceItem[] = [
    {
      id: 'pax',
      label: 'Passenger Capacity',
      requirement: '≥ 80 PAX',
      calculated: `${params.passengerCapacity} PAX`,
      status: params.passengerCapacity >= 80 ? 'PASS' : 'FAIL',
      detail: `Cabin supports up to ${computedMaxSeats} seats (${params.cabinPreset})`,
    },
    {
      id: 'range',
      label: 'Design Range (with ESAR reserves)',
      requirement: `≥ ${params.designRangeNm.toLocaleString()} nm (${Math.round(requiredEsarNm).toLocaleString()} nm ESAR)`,
      calculated: `${Math.round(stillAirRangeNm).toLocaleString()} nm ESAR`,
      status:
        stillAirRangeNm >= requiredEsarNm
          ? 'PASS'
          : stillAirRangeNm >= requiredEsarNm * 0.95
            ? 'WARNING'
            : 'FAIL',
      detail: `Equivalent design range: ${Math.round(equivalentDesignRangeNm).toLocaleString()} nm`,
    },
    {
      id: 'speed',
      label: 'Cruise Mach Number',
      requirement: 'Mach ≥ 0.85',
      calculated: `Mach ${params.cruiseMach.toFixed(2)} (${Math.round(cruiseSpeedKt)} kt)`,
      status:
        params.cruiseMach >= 0.85 && params.cruiseMach <= criticalMachEst + 0.03
          ? 'PASS'
          : params.cruiseMach < 0.85
            ? 'FAIL'
            : 'WARNING',
      detail: `Est. Mcrit ≈ ${criticalMachEst.toFixed(2)} at ${(params.wingSweepDeg).toFixed(0)}° sweep`,
    },
    {
      id: 'takeoff',
      label: 'Take-Off Field Length',
      requirement: `≤ ${params.maxRunwayLengthM.toLocaleString()} m`,
      calculated: `${Math.round(takeoffDistM).toLocaleString()} m (BFL ${Math.round(balancedFieldLengthM).toLocaleString()} m)`,
      status:
        takeoffDistM <= params.maxRunwayLengthM
          ? 'PASS'
          : takeoffDistM <= params.maxRunwayLengthM * 1.05
            ? 'WARNING'
            : 'FAIL',
      detail: `W/S = ${Math.round(wingLoadingKgM2)} kg/m², T/W = ${thrustToWeightRatio.toFixed(3)}`,
    },
    {
      id: 'landing',
      label: 'Landing Field Length',
      requirement: `≤ ${params.maxRunwayLengthM.toLocaleString()} m`,
      calculated: `${Math.round(landingDistM).toLocaleString()} m (Vapp ${Math.round(approachSpeedKt)} kt)`,
      status:
        landingDistM <= params.maxRunwayLengthM
          ? 'PASS'
          : landingDistM <= params.maxRunwayLengthM * 1.05
            ? 'WARNING'
            : 'FAIL',
      detail: `At ${(params.landingMassFraction * 100).toFixed(0)}% MTOM, CLmax,L = ${params.clMaxLanding.toFixed(2)}`,
    },
    {
      id: 'climb',
      label: '2nd-Segment OEI Climb Gradient',
      requirement: '≥ 0.024 (FAR/JAR twin)',
      calculated: oeiClimbGradient.toFixed(3),
      status:
        oeiClimbGradient >= 0.024
          ? 'PASS'
          : oeiClimbGradient >= 0.018
            ? 'WARNING'
            : 'FAIL',
      detail: `One engine inoperative at V2`,
    },
    {
      id: 'fuel-vol',
      label: 'Wing Fuel Tank Volume',
      requirement: `${requiredFuelVolumeM3.toFixed(1)} m³ required`,
      calculated: `${availableWingFuelVolumeM3.toFixed(1)} m³ integral wing`,
      status:
        fuelVolumeMarginM3 >= 0
          ? 'PASS'
          : fuelVolumeMarginM3 >= -5.5
            ? 'WARNING'
            : 'FAIL',
      detail: requiresAuxTank
        ? `Deficit of ${Math.abs(fuelVolumeMarginM3).toFixed(1)} m³ requires center/aux tank`
        : `Surplus ${fuelVolumeMarginM3.toFixed(1)} m³`,
    },
    {
      id: 'stability',
      label: 'Longitudinal Static Margin',
      requirement: '0% to +25% MAC (conceptual)',
      calculated: `${(staticMarginFrac * 100).toFixed(1)}% MAC`,
      status:
        staticMarginFrac >= 0.02 && staticMarginFrac <= 0.28
          ? 'PASS'
          : staticMarginFrac >= -0.02
            ? 'WARNING'
            : 'FAIL',
      detail: `Assumes conceptual linear lift slopes; requires wind-tunnel/CFD validation`,
    },
  ];

  const warnings: ValidationWarning[] = [];
  if (AR < 6 || AR > 15) {
    warnings.push({
      id: 'ar-bounds',
      severity: 'warning',
      module: 'Wing Design',
      message: `Aspect ratio (${AR.toFixed(2)}) is outside typical transonic transport conceptual range (6–15).`,
    });
  }
  if (params.wingThicknessRatio < 0.07 || params.wingThicknessRatio > 0.16) {
    warnings.push({
      id: 'tc-bounds',
      severity: 'warning',
      module: 'Wing Design',
      message: `Mean wing thickness ratio (${(params.wingThicknessRatio * 100).toFixed(1)}%) is outside typical 7%–16% bounds.`,
    });
  }
  if (params.cruiseMach > criticalMachEst + 0.03) {
    warnings.push({
      id: 'wave-drag',
      severity: 'warning',
      module: 'Aerodynamics',
      message: `Cruise Mach ${params.cruiseMach.toFixed(2)} exceeds estimated Mcrit (${criticalMachEst.toFixed(2)}); wave drag penalties expected unless sweep increases or t/c decreases.`,
    });
  }
  if (requiresAuxTank) {
    warnings.push({
      id: 'aux-fuel',
      severity: 'warning',
      module: 'Fuel System',
      message: `Integral wing tanks hold ${Math.round(availableWingFuelMassKg).toLocaleString()} kg vs ${Math.round(requiredFuelMassKg).toLocaleString()} kg required (PDF Sec 4.7.5 also notes a ~9% wing tank shortfall requiring center wing box or aux tankage).`,
    });
  }
  if (cruiseClimbThrottleFrac > 1.0) {
    warnings.push({
      id: 'cruise-thrust',
      severity: 'error',
      module: 'Propulsion',
      message: `Required cruise climb thrust (${cruiseClimbThrustRequiredKN.toFixed(1)} kN) exceeds available cruise thrust (${cruiseAvailableThrustKN.toFixed(1)} kN).`,
    });
  }
  if (staticMarginFrac < 0) {
    warnings.push({
      id: 'negative-sm',
      severity: 'error',
      module: 'Stability & Control',
      message: `Negative static margin (${(staticMarginFrac * 100).toFixed(1)}% MAC): CG is aft of neutral point.`,
    });
  }

  return {
    isaCruise,
    isaSeaLevel,
    geometry: {
      overallLengthM,
      overallHeightM,
      fuselageLengthM: fusLen,
      fuselageDiameterM: fusDia,
      wingAreaM2: S,
      wingspanM: b,
      geometricAspectRatio: AR,
      rootChordM: Cr,
      tipChordM: Ct,
      meanGeometricChordM: meanGeomChord,
      macM,
      macSpanPosM,
      wingQuarterChordSweepDeg,
      canardSpanM,
      canardRootChordM,
      canardTipChordM,
      hTailSpanM,
      hTailRootChordM,
      hTailTipChordM,
      vFinHeightM,
      vFinRootChordM,
      vFinTipChordM,
      wettedAreaWingM2,
      wettedAreaFuselageM2,
      wettedAreaHTailM2,
      wettedAreaVFinM2,
      wettedAreaCanardM2,
      wettedAreaNacellesM2,
      totalWettedAreaM2,
      wheelbaseM,
      trackM,
    },
    mass: {
      passengerMassTotalKg,
      baggageMassTotalKg,
      payloadMassKg,
      crewMassKg,
      operationalItemsMassKg,
      usefulLoadKg,
      initialEstimateMtomKg,
      wingStructureKg,
      tailStructureKg,
      fuselageStructureKg,
      nacelleStructureKg,
      landingGearKg,
      surfaceControlsKg,
      structureTotalKg,
      propulsionSystemKg,
      fixedEquipmentKg,
      emptyMassKg,
      oemKg,
      zfmKg,
      fuelMassKg,
      mtomKg,
      emptyMassFraction,
      oemFraction,
      fuelMassFraction,
      payloadFraction,
      wingLoadingKgM2,
      wingLoadingNM2,
      landingMassKg,
    },
    aerodynamics: {
      cruiseSpeedMs,
      cruiseSpeedKt,
      dynamicPressurePa,
      reynoldsNumber,
      cruiseCLStart,
      cruiseCLMid,
      cruiseCLEnd,
      cd0Total,
      inducedDragFactorK,
      cruiseCDStart,
      cruiseLDStart,
      cruiseLDMax,
      missionEffectiveLD,
      liftForceKN,
      dragForceKN,
      parasiteDragKN,
      inducedDragKN,
      stallSpeedCleanMs,
      stallSpeedCleanKt,
      stallSpeedTakeoffMs,
      stallSpeedLandingMs,
      criticalMachEst,
      dragPolarCurve,
      liftAlphaCurve,
      speedSweepCurve,
    },
    propulsion: {
      totalTakeoffThrustKN,
      thrustPerEngineKN: params.thrustPerEngineKN,
      thrustToWeightRatio,
      cruiseAvailableThrustKN,
      cruiseThrustRequiredKN,
      cruiseThrottleSettingFrac,
      cruiseClimbThrustRequiredKN,
      cruiseClimbThrottleFrac,
      oeiAvailableThrustKN,
    },
    cabin: {
      seatsAbreast,
      seatWidthM,
      aisleWidthM,
      seatPitchM: params.seatPitchM,
      computedSeatRows,
      computedMaxSeats,
      cabinInternalWidthM,
      cabinVolumeM3,
      rearCabinLengthM: 6.5,
      centreCabinLengthM: 9.0,
      frontCabinLengthM: 6.5,
      serviceZoneLengthM,
    },
    stability: {
      cgPosM,
      macLeadingEdgePosM,
      wingAcPosM,
      canardAcPosM,
      hTailAcPosM,
      canardArmM,
      hTailArmM,
      neutralPointPosM,
      neutralPointMacFrac,
      staticMarginFrac,
      canardLiftKN,
      wingLiftKN,
      hTailLiftKN,
      wingLiftShareFrac: wingLiftKN / Math.max(1, totalLiftKN),
      canardLiftShareFrac: canardLiftKN / Math.max(1, totalLiftKN),
      hTailLiftShareFrac: hTailLiftKN / Math.max(1, totalLiftKN),
      pitchingMomentResidualKNm,
      canardVolumeCoeff,
      hTailVolumeCoeff,
      vFinVolumeCoeff,
    },
    performance: {
      requiredEsarNm,
      stillAirRangeNm,
      equivalentDesignRangeNm,
      approachSpeedMs,
      approachSpeedKt,
      takeoffDistM,
      balancedFieldLengthM,
      landingDistM,
      oeiClimbGradient,
      cruiseClimbRateFpm,
      flightTimeHr,
      blockTimeHr,
      missionProfileSeries,
      payloadRangeCurve,
      fieldVsMassSeries,
    },
    fuel: {
      requiredFuelMassKg,
      requiredFuelVolumeM3,
      requiredFuelLitres,
      requiredFuelUsGal,
      tankLengthM,
      rootSectionAreaM2,
      midSectionAreaM2,
      outerSectionAreaM2,
      wingTankProfileVolPerSideM3,
      availableWingFuelVolumeM3,
      availableWingFuelMassKg,
      fuelVolumeMarginM3,
      requiresAuxTank,
    },
    economics,
    tradeOffGrid,
    compliance,
    warnings,
  };
}
