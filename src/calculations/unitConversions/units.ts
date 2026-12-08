import { UnitSystem } from '../../data/referenceDesign';

export const FT_PER_M = 3.28084;
export const SQFT_PER_SQM = 10.7639;
export const LB_PER_KG = 2.20462;
export const LBF_PER_N = 0.224809;
export const KT_PER_MS = 1.94384;
export const M_PER_NM = 1852;
export const US_GAL_PER_M3 = 264.172;
export const IMP_GAL_PER_M3 = 219.969;

export function formatValue(
  siValue: number,
  unitType:
    | 'length_m'
    | 'area_m2'
    | 'mass_kg'
    | 'force_kN'
    | 'speed_ms'
    | 'volume_m3'
    | 'wingLoading_kgm2'
    | 'pressure_Pa'
    | 'range_nm'
    | 'altitude_ft'
    | 'angle_deg'
    | 'dimensionless'
    | 'percent'
    | 'currency_M',
  unitSystem: UnitSystem,
  decimals = 1
): { value: string; unit: string; numeric: number } {
  if (!Number.isFinite(siValue)) {
    return { value: '—', unit: '', numeric: 0 };
  }

  switch (unitType) {
    case 'length_m': {
      const numeric = unitSystem === 'SI' ? siValue : siValue * FT_PER_M;
      return {
        value: numeric.toFixed(decimals),
        unit: unitSystem === 'SI' ? 'm' : 'ft',
        numeric,
      };
    }
    case 'area_m2': {
      const numeric = unitSystem === 'SI' ? siValue : siValue * SQFT_PER_SQM;
      return {
        value: numeric.toFixed(decimals),
        unit: unitSystem === 'SI' ? 'm²' : 'ft²',
        numeric,
      };
    }
    case 'mass_kg': {
      const numeric = unitSystem === 'SI' ? siValue : siValue * LB_PER_KG;
      return {
        value: Math.round(numeric).toLocaleString('en-US'),
        unit: unitSystem === 'SI' ? 'kg' : 'lb',
        numeric,
      };
    }
    case 'force_kN': {
      const numeric = unitSystem === 'SI' ? siValue : siValue * 1000 * LBF_PER_N;
      return {
        value:
          unitSystem === 'SI'
            ? numeric.toFixed(decimals)
            : Math.round(numeric).toLocaleString('en-US'),
        unit: unitSystem === 'SI' ? 'kN' : 'lbf',
        numeric,
      };
    }
    case 'speed_ms': {
      const numeric = unitSystem === 'SI' ? siValue : siValue * KT_PER_MS;
      return {
        value: numeric.toFixed(decimals),
        unit: unitSystem === 'SI' ? 'm/s' : 'kt',
        numeric,
      };
    }
    case 'volume_m3': {
      const numeric = unitSystem === 'SI' ? siValue : siValue * US_GAL_PER_M3;
      return {
        value:
          unitSystem === 'SI'
            ? numeric.toFixed(decimals)
            : Math.round(numeric).toLocaleString('en-US'),
        unit: unitSystem === 'SI' ? 'm³' : 'US gal',
        numeric,
      };
    }
    case 'wingLoading_kgm2': {
      const numeric =
        unitSystem === 'SI' ? siValue : (siValue * LB_PER_KG) / SQFT_PER_SQM;
      return {
        value: numeric.toFixed(decimals),
        unit: unitSystem === 'SI' ? 'kg/m²' : 'lb/ft²',
        numeric,
      };
    }
    case 'pressure_Pa': {
      const numeric = unitSystem === 'SI' ? siValue / 1000 : siValue * 0.0208854;
      return {
        value: numeric.toFixed(decimals),
        unit: unitSystem === 'SI' ? 'kPa' : 'psf',
        numeric,
      };
    }
    case 'range_nm': {
      const numeric = unitSystem === 'SI' ? siValue : siValue * 1.15078;
      return {
        value: Math.round(numeric).toLocaleString('en-US'),
        unit: unitSystem === 'SI' ? 'nm' : 'mi',
        numeric,
      };
    }
    case 'altitude_ft': {
      const numeric = unitSystem === 'SI' ? siValue * 0.3048 : siValue;
      return {
        value: Math.round(numeric).toLocaleString('en-US'),
        unit: unitSystem === 'SI' ? 'm' : 'ft',
        numeric,
      };
    }
    case 'angle_deg':
      return { value: siValue.toFixed(decimals), unit: '°', numeric: siValue };
    case 'percent':
      return { value: (siValue * 100).toFixed(decimals), unit: '%', numeric: siValue * 100 };
    case 'currency_M':
      return { value: `$${siValue.toFixed(decimals)}M`, unit: '', numeric: siValue };
    case 'dimensionless':
    default:
      return { value: siValue.toFixed(decimals), unit: '', numeric: siValue };
  }
}
