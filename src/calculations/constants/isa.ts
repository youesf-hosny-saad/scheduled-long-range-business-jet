// International Standard Atmosphere (ISA) model up to 20,000 m (troposphere + lower stratosphere)

export const G0 = 9.80665; // m/s^2
export const R_AIR = 287.05287; // J/(kg*K)
export const GAMMA_AIR = 1.4;
export const T_SL = 288.15; // K
export const P_SL = 101325; // Pa
export const RHO_SL = 1.225; // kg/m^3
export const TROPOPAUSE_ALT_M = 11000; // m
export const T_TROPOPAUSE = 216.65; // K
export const LAPSE_RATE = -0.0065; // K/m

export interface ISAConditions {
  altitudeM: number;
  altitudeFt: number;
  temperatureK: number;
  pressurePa: number;
  densityKgM3: number;
  densityRatioSigma: number;
  speedOfSoundMs: number;
  dynamicViscosityPaS: number;
}

export function computeISA(altitudeFt: number): ISAConditions {
  const altitudeM = Math.max(0, altitudeFt * 0.3048);

  let temperatureK: number;
  let pressurePa: number;

  if (altitudeM <= TROPOPAUSE_ALT_M) {
    temperatureK = T_SL + LAPSE_RATE * altitudeM;
    pressurePa =
      P_SL * Math.pow(temperatureK / T_SL, -G0 / (LAPSE_RATE * R_AIR));
  } else {
    temperatureK = T_TROPOPAUSE;
    const pTrop =
      P_SL * Math.pow(T_TROPOPAUSE / T_SL, -G0 / (LAPSE_RATE * R_AIR));
    pressurePa =
      pTrop * Math.exp((-G0 * (altitudeM - TROPOPAUSE_ALT_M)) / (R_AIR * T_TROPOPAUSE));
  }

  const densityKgM3 = pressurePa / (R_AIR * temperatureK);
  const densityRatioSigma = densityKgM3 / RHO_SL;
  const speedOfSoundMs = Math.sqrt(GAMMA_AIR * R_AIR * temperatureK);

  // Sutherland's law for dynamic viscosity of air
  const mu0 = 1.716e-5; // Pa*s at T0 = 273.15 K
  const t0 = 273.15;
  const suth = 110.4;
  const dynamicViscosityPaS =
    mu0 * Math.pow(temperatureK / t0, 1.5) * ((t0 + suth) / (temperatureK + suth));

  return {
    altitudeM,
    altitudeFt,
    temperatureK,
    pressurePa,
    densityKgM3,
    densityRatioSigma,
    speedOfSoundMs,
    dynamicViscosityPaS,
  };
}
