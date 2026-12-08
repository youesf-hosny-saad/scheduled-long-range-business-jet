import React, { useState } from 'react';
import {
  LayoutDashboard,
  Box,
  Target,
  Scale,
  Compass,
  Wind,
  Gauge,
  Armchair,
  Crosshair,
  TrendingUp,
  Droplets,
  GitCompare,
  FileDown,
  RotateCcw,
  Menu,
  X,
  Plane,
} from 'lucide-react';
import { ModuleId, useAircraftStore } from './state/aircraftStore';
import { Overview } from './pages/Overview';
import { Aircraft3D } from './pages/Aircraft3D';
import { MissionRequirements } from './pages/MissionRequirements';
import { MassEstimation } from './pages/MassEstimation';
import { WingDesign } from './pages/WingDesign';
import { Aerodynamics } from './pages/Aerodynamics';
import { Propulsion } from './pages/Propulsion';
import { CabinLayout } from './pages/CabinLayout';
import { StabilityControl } from './pages/StabilityControl';
import { FlightPerformance } from './pages/FlightPerformance';
import { FuelSystem } from './pages/FuelSystem';
import { TradeStudies } from './pages/TradeStudies';
import { ReportsExport } from './pages/ReportsExport';

interface NavItem {
  id: ModuleId;
  label: string;
  code?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'viewer3d', label: '3D Aircraft Model', icon: Box },
  { id: 'mission', label: 'Mission Requirements', code: 'A', icon: Target },
  { id: 'mass', label: 'Mass Estimation', code: 'B', icon: Scale },
  { id: 'wing', label: 'Wing Design', code: 'C', icon: Compass },
  { id: 'aerodynamics', label: 'Aerodynamics', code: 'D', icon: Wind },
  { id: 'propulsion', label: 'Propulsion', code: 'E', icon: Gauge },
  { id: 'cabin', label: 'Cabin Layout', code: 'F', icon: Armchair },
  { id: 'stability', label: 'Stability and Control', code: 'G', icon: Crosshair },
  { id: 'performance', label: 'Flight Performance', code: 'H', icon: TrendingUp },
  { id: 'fuel', label: 'Fuel System', code: 'I', icon: Droplets },
  { id: 'tradeoffs', label: 'Trade Studies', code: 'J', icon: GitCompare },
  { id: 'reports', label: 'Reports and Export', code: 'K', icon: FileDown },
];

export default function App() {
  const {
    activeModule,
    unitSystem,
    analysis,
    setActiveModule,
    setUnitSystem,
    restoreReferenceDesign,
  } = useAircraftStore();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileNavOpen(false);
  };

  const renderModule = () => {
    switch (activeModule) {
      case 'overview':
        return <Overview />;
      case 'viewer3d':
        return <Aircraft3D />;
      case 'mission':
        return <MissionRequirements />;
      case 'mass':
        return <MassEstimation />;
      case 'wing':
        return <WingDesign />;
      case 'aerodynamics':
        return <Aerodynamics />;
      case 'propulsion':
        return <Propulsion />;
      case 'cabin':
        return <CabinLayout />;
      case 'stability':
        return <StabilityControl />;
      case 'performance':
        return <FlightPerformance />;
      case 'fuel':
        return <FuelSystem />;
      case 'tradeoffs':
        return <TradeStudies />;
      case 'reports':
        return <ReportsExport />;
      default:
        return <Overview />;
    }
  };

  const passCount = analysis.compliance.filter((c) => c.status === 'PASS').length;

  return (
    <div className="min-h-screen bg-[#070c16] text-slate-100 flex flex-col">
      {/* Top Workstation Header */}
      <header className="sticky top-0 z-40 h-14 border-b border-slate-800 bg-[#090f1d]/95 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen((p) => !p)}
            aria-label="Toggle navigation menu"
            className="lg:hidden rounded border border-slate-700 bg-slate-800/80 p-1.5 text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-400">
              <Plane className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-slate-100">
                AeroConcept Studio
              </div>
              <div className="hidden sm:block truncate text-[11px] text-slate-400">
                Scheduled Long-Range Business Jet · Conceptual Sizing
              </div>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-2 font-mono-tabular text-xs text-slate-300 border-r border-slate-800 pr-3">
            <span>MTOM {Math.round(analysis.mass.mtomKg).toLocaleString()} kg</span>
            <span className="text-slate-600">·</span>
            <span className={passCount >= 7 ? 'text-emerald-400' : 'text-amber-400'}>
              {passCount}/{analysis.compliance.length} Reqs
            </span>
          </div>

          {/* SI / Imperial Switch */}
          <div
            className="inline-flex rounded-md border border-slate-700 bg-[#070c16] p-0.5 text-xs"
            role="group"
            aria-label="Unit system"
          >
            <button
              type="button"
              onClick={() => setUnitSystem('SI')}
              className={`rounded px-2 py-1 font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                unitSystem === 'SI'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              SI
            </button>
            <button
              type="button"
              onClick={() => setUnitSystem('IMPERIAL')}
              className={`rounded px-2 py-1 font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                unitSystem === 'IMPERIAL'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Imperial
            </button>
          </div>

          <button
            type="button"
            onClick={restoreReferenceDesign}
            title="Restore Refined Baseline Design"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Restore Reference</span>
          </button>
        </div>
      </header>

      {/* Main Body: Sidebar + Content */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Mobile Backdrop */}
        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        {/* Navigation Rail */}
        <aside
          className={`fixed lg:sticky top-14 left-0 z-30 h-[calc(100vh-3.5rem)] w-60 shrink-0 border-r border-slate-800 bg-[#090f1d] overflow-y-auto transition-transform duration-200 ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <nav className="p-3 space-y-1" aria-label="Engineering Modules">
            <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Workspaces
            </div>
            {NAV_ITEMS.slice(0, 2).map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectModule(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}

            <div className="px-2.5 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Engineering Modules
            </div>
            {NAV_ITEMS.slice(2).map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectModule(item.id)}
                  className={`w-full flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.code && (
                    <span
                      className={`font-mono-tabular text-[10px] shrink-0 ${
                        active ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {item.code}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Module Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-x-hidden">
          <div className="mx-auto max-w-[1520px]">{renderModule()}</div>
        </main>
      </div>
    </div>
  );
}
