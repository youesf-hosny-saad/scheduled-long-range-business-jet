export type AircraftConfigurationType =
  | 'three-surface'
  | 'conventional-rear'
  | 'conventional-wing'
  | 'braced-canard';

export type CabinLayoutPreset = 'executive' | 'mixed' | 'economy' | 'charter';

export type UnitSystem = 'SI' | 'IMPERIAL';

export interface AircraftParameters {
  // Mission & Requirements
  passengerCapacity: number;
  designRangeNm: number;
  cruiseMach: number;
  cruiseAltitudeFt: number;
  maxRunwayLengthM: number;
  numEngines: number;
  configuration: AircraftConfigurationType;

  // Mass & Payload Assumptions
  passengerMassKg: number;
  baggagePerPaxKg: number;
  flightCrewCount: number;
  cabinCrewCount: number;
  operationalServicesPerPaxKg: number;
  compositeWeightReductionFactor: number; // 0.75 in PDF (25% reduction)
  initialEmptyFractionAssumption: number; // 0.52 in PDF Sec 4.6.1
  initialFuelFractionAssumption: number; // 0.35 in PDF Sec 4.6.1
  targetWingLoadingKgM2: number; // 500 kg/m^2 refined
  targetThrustWeightRatio: number; // 0.30 refined

  // Main Wing Geometry
  wingAreaM2: number; // 216 m^2 refined
  wingspanM: number; // 48.0 m refined
  wingSweepDeg: number; // 22 deg refined
  wingTaperRatio: number; // 0.30 refined
  wingThicknessRatio: number; // 0.11 (11%) refined
  wingIncidenceDeg: number; // 2.0 deg assumed
  wingDihedralDeg: number; // 3.5 deg assumed
  wingLongitudinalPosFrac: number; // 0.46 of fuselage length

  // Empennage & Canard Geometry (Three-Surface)
  horizontalTailAreaM2: number; // 20.0 m^2
  horizontalTailAspectRatio: number; // 4.5 assumed
  horizontalTailIncidenceDeg: number; // -1.2 deg trim
  verticalFinAreaM2: number; // 15.5 m^2
  verticalFinAspectRatio: number; // 1.6 assumed
  canardAreaM2: number; // 7.0 m^2
  canardAspectRatio: number; // 5.5 assumed
  canardIncidenceDeg: number; // 2.5 deg
  canardLongitudinalPosFrac: number; // 0.14 of fuselage length

  // Fuselage & Cabin
  fuselageLengthM: number; // 40.0 m fuselage, 43.0 m overall
  fuselageDiameterM: number; // 3.6 m
  cabinLengthM: number; // 22.0 m
  cabinPreset: CabinLayoutPreset;
  seatPitchM: number; // 1.10 m executive

  // Aerodynamics & Propulsion Assumptions
  cd0Baseline: number; // 0.0148 refined
  oswaldEfficiency: number; // 0.85
  clMaxClean: number; // 1.46
  clMaxTakeoff: number; // 2.11
  clMaxLanding: number; // 2.41
  sfcCruisePerHr: number; // 0.55 N/N/hr (lb/lbf/hr)
  thrustPerEngineKN: number; // 158.9 kN (total 317.8 kN)
  cruiseThrustLapse: number; // 0.197
  engineBypassRatio: number; // 6.0
  engineDiameterM: number; // 1.75 m
  engineLengthM: number; // 2.60 m
  engineLongitudinalPosFrac: number; // 0.77 of fuselage length

  // Fuel System & Stability Assumptions
  fuelDensityKgM3: number; // 770 kg/m^3 (0.77 SG -> 1.3 m^3 / 1000 kg)
  integralTankEfficiency: number; // 0.85
  cgLocationMacFrac: number; // 0.25 (25% MAC)
  landingMassFraction: number; // 0.80 MTOM
}

export const REFINED_BASELINE_PARAMS: AircraftParameters = {
  passengerCapacity: 80,
  designRangeNm: 7000,
  cruiseMach: 0.85,
  cruiseAltitudeFt: 36000,
  maxRunwayLengthM: 1800,
  numEngines: 2,
  configuration: 'three-surface',

  passengerMassKg: 80,
  baggagePerPaxKg: 40,
  flightCrewCount: 2,
  cabinCrewCount: 4,
  operationalServicesPerPaxKg: 18.55,
  compositeWeightReductionFactor: 0.75,
  initialEmptyFractionAssumption: 0.52,
  initialFuelFractionAssumption: 0.35,
  targetWingLoadingKgM2: 500,
  targetThrustWeightRatio: 0.30,

  wingAreaM2: 216,
  wingspanM: 48.0,
  wingSweepDeg: 22,
  wingTaperRatio: 0.30,
  wingThicknessRatio: 0.11,
  wingIncidenceDeg: 2.0,
  wingDihedralDeg: 3.5,
  wingLongitudinalPosFrac: 0.46,

  horizontalTailAreaM2: 20.0,
  horizontalTailAspectRatio: 4.5,
  horizontalTailIncidenceDeg: -1.0,
  verticalFinAreaM2: 15.5,
  verticalFinAspectRatio: 1.55,
  canardAreaM2: 7.0,
  canardAspectRatio: 5.5,
  canardIncidenceDeg: 2.5,
  canardLongitudinalPosFrac: 0.14,

  fuselageLengthM: 40.0,
  fuselageDiameterM: 3.6,
  cabinLengthM: 22.0,
  cabinPreset: 'executive',
  seatPitchM: 1.1,

  cd0Baseline: 0.0148,
  oswaldEfficiency: 0.85,
  clMaxClean: 1.46,
  clMaxTakeoff: 2.11,
  clMaxLanding: 2.41,
  sfcCruisePerHr: 0.55,
  thrustPerEngineKN: 158.9,
  cruiseThrustLapse: 0.197,
  engineBypassRatio: 6.0,
  engineDiameterM: 1.75,
  engineLengthM: 2.6,
  engineLongitudinalPosFrac: 0.77,

  fuelDensityKgM3: 770,
  integralTankEfficiency: 0.85,
  cgLocationMacFrac: 0.25,
  landingMassFraction: 0.80,
};

// Reference values explicitly documented in PDF Chapter 4 (Initial vs Refined)
export const PDF_REFERENCE_TARGETS = {
  initialSizing: {
    mtomPass1Kg: 80923,
    mtomPass2Kg: 114348,
    wingAreaM2: 180,
    wingspanM: 42.4,
    aspectRatio: 10,
    sweepDeg: 30,
    thicknessRatio: 0.15,
    totalThrustKN: 254,
    cd0: 0.01376,
    kInduced: 0.035,
    farTakeoffDistM: 1690,
    farLandingDistM: 1579,
    oeiClimbGradient: 0.0405,
  },
  refinedBaseline: {
    overallLengthM: 43.0,
    fuselageLengthM: 40.0,
    overallHeightM: 13.0,
    wingspanM: 48.0,
    wingAreaM2: 216,
    nominalAspectRatio: 10,
    geometricAspectRatio: (48 * 48) / 216, // 10.67
    sweepDeg: 22,
    meanChordM: 4.65,
    taperRatio: 0.30,
    thicknessRatio: 0.11,
    horizontalTailAreaM2: 20.0,
    verticalFinAreaM2: 15.5,
    canardAreaM2: 7.0,
    cabinDiameterM: 3.6,
    cabinLengthM: 22.0,
    wheelbaseM: 18.0,
    trackM: 8.25,
    emptyMassKg: 50858,
    oemKg: 52862,
    zfmKg: 62462,
    fuelMassKg: 45538,
    mtomKg: 108000,
    totalThrustKN: 317.8,
    cruiseLapse: 0.197,
    cruiseAvailableThrustKN: 62.6,
    cd0: 0.0148,
    kInduced: 0.0352,
    cruiseLD: 19.5,
    stillAirRangeNm: 8209,
    requiredEsarNm: 7988,
    takeoffDistM: 1790,
    balancedFieldLengthM: 1722,
    landingDistM: 1594,
    approachSpeedKt: 125,
    oeiClimbGradient: 0.033,
    aircraftPrice2005M: 62.0,
    docPerFlightHour: 4930,
    cashDocPerFlightHour: 3504,
  },
};

export const CABIN_LAYOUT_PRESETS: Record<
  CabinLayoutPreset,
  {
    label: string;
    seatsAbreast: number;
    seatWidthM: number;
    aisleWidthM: number;
    seatPitchM: number;
    rearSeats: number;
    centreSeats: number;
    frontSeats: number;
    totalSeats: number;
    description: string;
  }
> = {
  executive: {
    label: 'Executive (4-Abreast)',
    seatsAbreast: 4,
    seatWidthM: 0.70,
    aisleWidthM: 0.60,
    seatPitchM: 1.10,
    rearSeats: 24,
    centreSeats: 32,
    frontSeats: 24,
    totalSeats: 80,
    description: 'Baseline long-range sleeperette layout (Table 4.4 / 4.6)',
  },
  mixed: {
    label: 'Mixed Class (4/5-Abreast)',
    seatsAbreast: 5,
    seatWidthM: 0.56,
    aisleWidthM: 0.60,
    seatPitchM: 0.85,
    rearSeats: 35,
    centreSeats: 50,
    frontSeats: 24,
    totalSeats: 109,
    description: '85 economy + 24 executive seats (~22% business occupancy)',
  },
  economy: {
    label: 'Economy (5-Abreast)',
    seatsAbreast: 5,
    seatWidthM: 0.56,
    aisleWidthM: 0.60,
    seatPitchM: 0.85,
    rearSeats: 35,
    centreSeats: 50,
    frontSeats: 35,
    totalSeats: 120,
    description: 'High-comfort 5-abreast single-class configuration',
  },
  charter: {
    label: 'Charter (6-Abreast)',
    seatsAbreast: 6,
    seatWidthM: 0.47,
    aisleWidthM: 0.58,
    seatPitchM: 0.75,
    rearSeats: 42,
    centreSeats: 66,
    frontSeats: 42,
    totalSeats: 150,
    description: 'High-density charter layout (10% reduced for emergency exits)',
  },
};

export interface CompetitorAircraft {
  name: string;
  category: 'Business Jet' | 'Commercial Jet';
  pax: number;
  rangeNm: number;
  mtomKg: number;
  thrustToWeight: number | null;
  wingLoadingKgM2: number | null;
  emptyMassFraction: number;
  fieldLengthM?: number;
}

export const COMPETITOR_SURVEY_DATA: CompetitorAircraft[] = [
  { name: 'Gulfstream V', category: 'Business Jet', pax: 14, rangeNm: 6500, mtomKg: 40370, thrustToWeight: 0.332, wingLoadingKgM2: 382, emptyMassFraction: 0.526 },
  { name: 'Falcon 2000', category: 'Business Jet', pax: 19, rangeNm: 3000, mtomKg: 15875, thrustToWeight: 0.327, wingLoadingKgM2: 323, emptyMassFraction: 0.563 },
  { name: 'Canadair RJER', category: 'Business Jet', pax: 50, rangeNm: 2270, mtomKg: 23133, thrustToWeight: null, wingLoadingKgM2: 478, emptyMassFraction: 0.591 },
  { name: 'Fokker 100', category: 'Commercial Jet', pax: 107, rangeNm: 1680, mtomKg: 44450, thrustToWeight: 0.308, wingLoadingKgM2: 475, emptyMassFraction: 0.556, fieldLengthM: 1680 },
  { name: 'RJ100', category: 'Commercial Jet', pax: 112, rangeNm: 2090, mtomKg: 44000, thrustToWeight: 0.290, wingLoadingKgM2: 572, emptyMassFraction: 0.573, fieldLengthM: 1275 },
  { name: 'B717-200', category: 'Commercial Jet', pax: 106, rangeNm: 1460, mtomKg: 49895, thrustToWeight: 0.291, wingLoadingKgM2: 536, emptyMassFraction: 0.614, fieldLengthM: 1480 },
  { name: 'A318-100', category: 'Commercial Jet', pax: 107, rangeNm: 2350, mtomKg: 64500, thrustToWeight: 0.330, wingLoadingKgM2: 526, emptyMassFraction: 0.627, fieldLengthM: 1400 },
  { name: 'B777-200ER', category: 'Commercial Jet', pax: 305, rangeNm: 7775, mtomKg: 297550, thrustToWeight: null, wingLoadingKgM2: null, emptyMassFraction: 0.465, fieldLengthM: 3020 },
];
