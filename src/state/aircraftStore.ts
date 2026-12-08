import { create } from 'zustand';
import {
  AircraftParameters,
  CABIN_LAYOUT_PRESETS,
  CabinLayoutPreset,
  REFINED_BASELINE_PARAMS,
  UnitSystem,
} from '../data/referenceDesign';
import {
  AircraftAnalysisResults,
  analyzeAircraftDesign,
} from '../calculations/formulas/aircraftEngine';

export type ModuleId =
  | 'overview'
  | 'viewer3d'
  | 'mission'
  | 'mass'
  | 'wing'
  | 'aerodynamics'
  | 'propulsion'
  | 'cabin'
  | 'stability'
  | 'performance'
  | 'fuel'
  | 'tradeoffs'
  | 'reports';

export type CameraPreset =
  | 'isometric'
  | 'front'
  | 'side'
  | 'top'
  | 'bottom'
  | 'rear';

export type RenderMode = 'solid' | 'wireframe' | 'technical';

export type AircraftComponentId =
  | 'fuselage'
  | 'mainWing'
  | 'winglets'
  | 'canard'
  | 'horizontalTail'
  | 'verticalFin'
  | 'engines'
  | 'landingGear'
  | 'controlSurfaces'
  | 'fuelTanks'
  | 'cabinInterior';

export interface ComponentVisibility {
  fuselage: boolean;
  mainWing: boolean;
  winglets: boolean;
  canard: boolean;
  horizontalTail: boolean;
  verticalFin: boolean;
  engines: boolean;
  landingGear: boolean;
  controlSurfaces: boolean;
  fuelTanks: boolean;
  cabinInterior: boolean;
}

export interface SavedDesignConfig {
  id: string;
  name: string;
  savedAt: string;
  params: AircraftParameters;
}

const STORAGE_KEY_PARAMS = 'aeroconcept_active_params_v1';
const STORAGE_KEY_SAVED = 'aeroconcept_saved_configs_v1';

function loadInitialParams(): AircraftParameters {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PARAMS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...REFINED_BASELINE_PARAMS, ...parsed };
    }
  } catch {
    // Ignore invalid storage
  }
  return { ...REFINED_BASELINE_PARAMS };
}

function loadSavedConfigs(): SavedDesignConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVED);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return [];
}

interface AircraftStoreState {
  activeModule: ModuleId;
  unitSystem: UnitSystem;
  params: AircraftParameters;
  analysis: AircraftAnalysisResults;
  savedConfigs: SavedDesignConfig[];

  // 3D Viewer state
  cameraPreset: CameraPreset;
  cameraResetCounter: number;
  renderMode: RenderMode;
  selectedComponent: AircraftComponentId | null;
  isolatedComponent: AircraftComponentId | null;
  visibility: ComponentVisibility;
  showGridAndAxes: boolean;
  showMeasurements: boolean;
  showCgAndMac: boolean;
  showFuelTanks: boolean;
  showCabinCutaway: boolean;
  controlPanelOpen: boolean;
  last3DScreenshotDataUrl: string | null;

  // Actions
  setActiveModule: (module: ModuleId) => void;
  setUnitSystem: (unitSystem: UnitSystem) => void;
  updateParam: <K extends keyof AircraftParameters>(
    key: K,
    value: AircraftParameters[K]
  ) => void;
  updateParams: (partial: Partial<AircraftParameters>) => void;
  applyCabinPreset: (preset: CabinLayoutPreset) => void;
  restoreReferenceDesign: () => void;

  // 3D Viewer actions
  setCameraPreset: (preset: CameraPreset) => void;
  triggerCameraReset: () => void;
  setRenderMode: (mode: RenderMode) => void;
  setSelectedComponent: (id: AircraftComponentId | null) => void;
  setIsolatedComponent: (id: AircraftComponentId | null) => void;
  toggleComponentVisibility: (id: AircraftComponentId) => void;
  setViewerToggle: (
    key:
      | 'showGridAndAxes'
      | 'showMeasurements'
      | 'showCgAndMac'
      | 'showFuelTanks'
      | 'showCabinCutaway'
      | 'controlPanelOpen',
    val: boolean
  ) => void;
  setLast3DScreenshotDataUrl: (url: string | null) => void;

  // Save/load configs
  saveCurrentConfig: (name: string) => void;
  loadConfig: (id: string) => void;
  deleteSavedConfig: (id: string) => void;
  importParamsJson: (jsonStr: string) => { ok: boolean; error?: string };
}

const initialParams = loadInitialParams();

export const useAircraftStore = create<AircraftStoreState>((set, get) => ({
  activeModule: 'overview',
  unitSystem: 'SI',
  params: initialParams,
  analysis: analyzeAircraftDesign(initialParams),
  savedConfigs: loadSavedConfigs(),

  cameraPreset: 'isometric',
  cameraResetCounter: 0,
  renderMode: 'solid',
  selectedComponent: null,
  isolatedComponent: null,
  visibility: {
    fuselage: true,
    mainWing: true,
    winglets: true,
    canard: true,
    horizontalTail: true,
    verticalFin: true,
    engines: true,
    landingGear: true,
    controlSurfaces: true,
    fuelTanks: false,
    cabinInterior: false,
  },
  showGridAndAxes: true,
  showMeasurements: true,
  showCgAndMac: true,
  showFuelTanks: false,
  showCabinCutaway: false,
  controlPanelOpen: true,
  last3DScreenshotDataUrl: null,

  setActiveModule: (activeModule) => set({ activeModule }),

  setUnitSystem: (unitSystem) => set({ unitSystem }),

  updateParam: (key, value) => {
    const nextParams = { ...get().params, [key]: value };
    try {
      localStorage.setItem(STORAGE_KEY_PARAMS, JSON.stringify(nextParams));
    } catch {
      // ignore quota errors
    }
    set({
      params: nextParams,
      analysis: analyzeAircraftDesign(nextParams),
    });
  },

  updateParams: (partial) => {
    const nextParams = { ...get().params, ...partial };
    try {
      localStorage.setItem(STORAGE_KEY_PARAMS, JSON.stringify(nextParams));
    } catch {
      // ignore
    }
    set({
      params: nextParams,
      analysis: analyzeAircraftDesign(nextParams),
    });
  },

  applyCabinPreset: (presetKey) => {
    const preset = CABIN_LAYOUT_PRESETS[presetKey];
    const nextParams: AircraftParameters = {
      ...get().params,
      cabinPreset: presetKey,
      seatPitchM: preset.seatPitchM,
      passengerCapacity: preset.totalSeats,
    };
    try {
      localStorage.setItem(STORAGE_KEY_PARAMS, JSON.stringify(nextParams));
    } catch {
      // ignore
    }
    set({
      params: nextParams,
      analysis: analyzeAircraftDesign(nextParams),
    });
  },

  restoreReferenceDesign: () => {
    const nextParams = { ...REFINED_BASELINE_PARAMS };
    try {
      localStorage.setItem(STORAGE_KEY_PARAMS, JSON.stringify(nextParams));
    } catch {
      // ignore
    }
    set({
      params: nextParams,
      analysis: analyzeAircraftDesign(nextParams),
      isolatedComponent: null,
    });
  },

  setCameraPreset: (cameraPreset) =>
    set((s) => ({ cameraPreset, cameraResetCounter: s.cameraResetCounter + 1 })),

  triggerCameraReset: () =>
    set((s) => ({
      cameraPreset: 'isometric',
      cameraResetCounter: s.cameraResetCounter + 1,
    })),

  setRenderMode: (renderMode) => set({ renderMode }),

  setSelectedComponent: (selectedComponent) => set({ selectedComponent }),

  setIsolatedComponent: (isolatedComponent) => set({ isolatedComponent }),

  toggleComponentVisibility: (id) =>
    set((s) => ({
      visibility: {
        ...s.visibility,
        [id]: !s.visibility[id],
      },
    })),

  setViewerToggle: (key, val) =>
    set((s) => {
      const next: Partial<AircraftStoreState> = { [key]: val };
      if (key === 'showFuelTanks') {
        next.visibility = { ...s.visibility, fuelTanks: val };
      }
      if (key === 'showCabinCutaway') {
        next.visibility = { ...s.visibility, cabinInterior: val };
      }
      return next;
    }),

  setLast3DScreenshotDataUrl: (last3DScreenshotDataUrl) =>
    set({ last3DScreenshotDataUrl }),

  saveCurrentConfig: (name) => {
    const trimmed = name.trim() || `Design ${new Date().toLocaleTimeString()}`;
    const entry: SavedDesignConfig = {
      id: `cfg-${Date.now()}`,
      name: trimmed,
      savedAt: new Date().toISOString(),
      params: { ...get().params },
    };
    const nextSaved = [entry, ...get().savedConfigs].slice(0, 20);
    try {
      localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(nextSaved));
    } catch {
      // ignore
    }
    set({ savedConfigs: nextSaved });
  },

  loadConfig: (id) => {
    const found = get().savedConfigs.find((c) => c.id === id);
    if (!found) return;
    const nextParams = { ...REFINED_BASELINE_PARAMS, ...found.params };
    try {
      localStorage.setItem(STORAGE_KEY_PARAMS, JSON.stringify(nextParams));
    } catch {
      // ignore
    }
    set({
      params: nextParams,
      analysis: analyzeAircraftDesign(nextParams),
    });
  },

  deleteSavedConfig: (id) => {
    const nextSaved = get().savedConfigs.filter((c) => c.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(nextSaved));
    } catch {
      // ignore
    }
    set({ savedConfigs: nextSaved });
  },

  importParamsJson: (jsonStr) => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid JSON object' };
      }
      const nextParams = { ...REFINED_BASELINE_PARAMS, ...parsed };
      if (
        typeof nextParams.wingAreaM2 !== 'number' ||
        typeof nextParams.wingspanM !== 'number' ||
        typeof nextParams.passengerCapacity !== 'number'
      ) {
        return { ok: false, error: 'Missing required aircraft numeric parameters' };
      }
      try {
        localStorage.setItem(STORAGE_KEY_PARAMS, JSON.stringify(nextParams));
      } catch {
        // ignore
      }
      set({
        params: nextParams,
        analysis: analyzeAircraftDesign(nextParams),
      });
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: e instanceof Error ? e.message : 'Failed to parse JSON',
      };
    }
  },
}));
