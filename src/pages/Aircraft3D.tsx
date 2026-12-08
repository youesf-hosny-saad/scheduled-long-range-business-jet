import React from 'react';
import { AircraftViewport } from '../components/AircraftViewer/AircraftViewport';
import { QuickParamSidebar } from '../components/ParameterControls/QuickParamSidebar';

export const Aircraft3D: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Interactive 3D Aircraft Geometry Workspace
          </h1>
          <p className="text-xs text-slate-400">
            Modify wingspan, sweep, taper, canard, tail, fuselage, or engine parameters on the right to update the 3D CAD model and engineering equations in real time.
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 w-full min-w-0">
          <AircraftViewport />
        </div>
        <QuickParamSidebar />
      </div>
    </div>
  );
};
