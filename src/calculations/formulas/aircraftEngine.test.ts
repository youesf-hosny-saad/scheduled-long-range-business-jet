import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeAircraftDesign } from './aircraftEngine';
import { REFINED_BASELINE_PARAMS } from '../../data/referenceDesign';
import { computeISA } from '../constants/isa';
import { formatValue } from '../unitConversions/units';

test('ISA atmosphere at sea level and 36,000 ft matches standard values', () => {
  const sl = computeISA(0);
  assert.ok(Math.abs(sl.temperatureK - 288.15) < 0.01);
  assert.ok(Math.abs(sl.densityKgM3 - 1.225) < 0.001);

  const fl360 = computeISA(36000);
  // 36,000 ft = 10,972.8 m (just below tropopause 11,000 m)
  assert.ok(Math.abs(fl360.temperatureK - 216.82) < 0.3);
  assert.ok(Math.abs(fl360.speedOfSoundMs - 295.1) < 0.5);
});

test('Refined baseline geometry matches AR = 48^2 / 216 = 10.67 and trapezoidal chords', () => {
  const res = analyzeAircraftDesign(REFINED_BASELINE_PARAMS);
  assert.ok(Math.abs(res.geometry.geometricAspectRatio - 10.6667) < 0.01);
  assert.ok(Math.abs(res.geometry.rootChordM - 6.923) < 0.02);
  assert.ok(Math.abs(res.geometry.tipChordM - 2.077) < 0.02);
  assert.ok(res.geometry.macM > 4.5 && res.geometry.macM < 5.1);
});

test('Refined baseline mass and performance converge closely to PDF Sec 4.7.4/4.9.3', () => {
  const res = analyzeAircraftDesign(REFINED_BASELINE_PARAMS);
  // MTOM near 108,000 kg (within 2.5%)
  assert.ok(Math.abs(res.mass.mtomKg - 108000) < 3000, `Expected MTOM ~108,000 kg, got ${res.mass.mtomKg}`);
  assert.ok(Math.abs(res.mass.emptyMassKg - 50858) < 1500, `Expected Empty ~50,858 kg, got ${res.mass.emptyMassKg}`);
  assert.ok(res.performance.stillAirRangeNm >= 7988, 'Still air range must satisfy 7988 nm ESAR');
  assert.ok(res.performance.takeoffDistM <= 1800, 'Takeoff distance should satisfy 1800 m requirement');
  assert.ok(res.performance.landingDistM <= 1800, 'Landing distance should satisfy 1800 m requirement');
  assert.ok(res.performance.oeiClimbGradient >= 0.024, 'OEI climb gradient must exceed 0.024');
});

test('Parametric sensitivity: increasing wingspan increases AR and lowers induced drag factor k', () => {
  const baseline = analyzeAircraftDesign(REFINED_BASELINE_PARAMS);
  const higherSpan = analyzeAircraftDesign({
    ...REFINED_BASELINE_PARAMS,
    wingspanM: 54.0,
  });

  assert.ok(higherSpan.geometry.geometricAspectRatio > baseline.geometry.geometricAspectRatio);
  assert.ok(higherSpan.aerodynamics.inducedDragFactorK < baseline.aerodynamics.inducedDragFactorK);
  assert.ok(higherSpan.aerodynamics.cruiseLDStart > baseline.aerodynamics.cruiseLDStart);
});

test('Three-surface pitching moment balance closes near zero residual', () => {
  const res = analyzeAircraftDesign(REFINED_BASELINE_PARAMS);
  assert.ok(Math.abs(res.stability.pitchingMomentResidualKNm) < 1e-6);
  const totalLift = res.stability.canardLiftKN + res.stability.wingLiftKN + res.stability.hTailLiftKN;
  assert.ok(Math.abs(totalLift - res.aerodynamics.liftForceKN) < 1e-4);
});

test('Fuel volume Simpson rule scales with wing thickness ratio', () => {
  const thinWing = analyzeAircraftDesign({ ...REFINED_BASELINE_PARAMS, wingThicknessRatio: 0.09 });
  const thickWing = analyzeAircraftDesign({ ...REFINED_BASELINE_PARAMS, wingThicknessRatio: 0.14 });
  assert.ok(thickWing.fuel.availableWingFuelVolumeM3 > thinWing.fuel.availableWingFuelVolumeM3);
});

test('Unit conversions format SI and Imperial consistently', () => {
  const siLen = formatValue(48.0, 'length_m', 'SI', 1);
  const impLen = formatValue(48.0, 'length_m', 'IMPERIAL', 1);
  assert.equal(siLen.value, '48.0');
  assert.equal(siLen.unit, 'm');
  assert.ok(Math.abs(impLen.numeric - 157.48) < 0.2);
  assert.equal(impLen.unit, 'ft');
});
