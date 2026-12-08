import React from 'react';
import { SlidersHorizontal, RotateCcw, ChevronRight, ChevronLeft } from 'lucide-react';
import { useAircraftStore } from '../../state/aircraftStore';
import { ParamSlider } from './ParamSlider';
import { AircraftConfigurationType } from '../../data/referenceDesign';

export const QuickParamSidebar: React.FC = () => {
  const {
    params,
    updateParam,
    controlPanelOpen,
    setViewerToggle,
    restoreReferenceDesign,
  } = useAircraftStore();

  if (!controlPanelOpen) {
    return (
      <div className="shrink-0">
        <button
          type="button"
          onClick={() => setViewerToggle('controlPanelOpen', true)}
          aria-label="Open parametric design panel"
          className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0d1524] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-700 hover:text-white cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <SlidersHorizontal className="h-3.5 w-3.5 text-blue-400" />
          Parameters
        </button>
      </div>
    );
  }

  return (
    <aside className="w-full lg:w-80 shrink-0 rounded-lg border border-slate-800 bg-[#0c1423] p-4 flex flex-col gap-3 max-h-[calc(100vh-140px)] overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-blue-400" />
          <h3 className="text-sm font-semibold text-slate-100">Parametric Controls</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={restoreReferenceDesign}
            title="Restore Reference Design"
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
          <button
            type="button"
            onClick={() => setViewerToggle('controlPanelOpen', false)}
            aria-label="Collapse parametric panel"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="quick-config-select" className="block text-xs font-medium text-slate-300">
          Airframe Configuration
        </label>
        <select
          id="quick-config-select"
          value={params.configuration}
          onChange={(e) =>
            updateParam('configuration', e.target.value as AircraftConfigurationType)
          }
          className="w-full rounded border border-slate-700 bg-[#070c16] px-2.5 py-1.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
        >
          <option value="three-surface">Three-Surface (Baseline)</option>
          <option value="conventional-rear">Conventional Rear-Engine</option>
          <option value="conventional-wing">Conventional Wing-Engine</option>
          <option value="braced-canard">Braced-Wing Canard</option>
        </select>
      </div>

      <div className="divide-y divide-slate-800/70">
        <div className="pb-2">
          <div className="text-[11px] font-semibold text-blue-400 mb-1">Main Wing</div>
          <ParamSlider label="Wingspan (b)" paramKey="wingspanM" min={30} max={62} step={0.5} unit="m" decimals={1} />
          <ParamSlider label="Wing Area (S)" paramKey="wingAreaM2" min={140} max={320} step={2} unit="m²" decimals={0} />
          <ParamSlider label="LE Sweep (Λ)" paramKey="wingSweepDeg" min={10} max={38} step={1} unit="°" decimals={0} />
          <ParamSlider label="Taper Ratio (λ)" paramKey="wingTaperRatio" min={0.18} max={0.55} step={0.01} decimals={2} />
          <ParamSlider label="Thickness (t/c)" paramKey="wingThicknessRatio" min={0.08} max={0.16} step={0.005} decimals={3} />
        </div>

        <div className="py-2">
          <div className="text-[11px] font-semibold text-blue-400 mb-1">Three-Surface & Fuselage</div>
          <ParamSlider label="Canard Area" paramKey="canardAreaM2" min={3} max={14} step={0.5} unit="m²" decimals={1} />
          <ParamSlider label="H-Tail Area" paramKey="horizontalTailAreaM2" min={12} max={34} step={0.5} unit="m²" decimals={1} />
          <ParamSlider label="Vertical Fin Area" paramKey="verticalFinAreaM2" min={10} max={25} step={0.5} unit="m²" decimals={1} />
          <ParamSlider label="Fuselage Length" paramKey="fuselageLengthM" min={32} max={52} step={0.5} unit="m" decimals={1} />
        </div>

        <div className="pt-2">
          <div className="text-[11px] font-semibold text-blue-400 mb-1">Mission & Propulsion</div>
          <ParamSlider label="Passengers (PAX)" paramKey="passengerCapacity" min={40} max={160} step={1} unit="pax" decimals={0} />
          <ParamSlider label="Design Range" paramKey="designRangeNm" min={3000} max={9000} step={100} unit="nm" decimals={0} />
          <ParamSlider label="Cruise Mach" paramKey="cruiseMach" min={0.72} max={0.90} step={0.01} decimals={2} />
          <ParamSlider label="Thrust / Engine" paramKey="thrustPerEngineKN" min={110} max={220} step={1} unit="kN" decimals={1} />
        </div>
      </div>
    </aside>
  );
};
