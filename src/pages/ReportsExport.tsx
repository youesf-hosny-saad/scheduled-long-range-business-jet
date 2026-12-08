import React, { useRef, useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Download,
  Upload,
  Save,
  Trash2,
  Camera,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAircraftStore } from '../state/aircraftStore';
import { buildEngineeringCsv, triggerTextDownload } from '../reports/csvExport';
import { exportEngineeringPdfReport } from '../reports/pdfExport';
import { StatusBadge } from '../components/TechnicalTables/StatusBadge';

export const ReportsExport: React.FC = () => {
  const {
    params,
    analysis,
    savedConfigs,
    last3DScreenshotDataUrl,
    saveCurrentConfig,
    loadConfig,
    deleteSavedConfig,
    importParamsJson,
    setActiveModule,
  } = useAircraftStore();

  const [configName, setConfigName] = useState('Refined Three-Surface Baseline');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportPdf = () => {
    try {
      exportEngineeringPdfReport(params, analysis, last3DScreenshotDataUrl);
      setFeedback({ ok: true, msg: 'Exported PDF Engineering Report.' });
    } catch (err) {
      setFeedback({
        ok: false,
        msg: err instanceof Error ? err.message : 'PDF generation failed.',
      });
    }
  };

  const handleExportCsv = () => {
    const csv = buildEngineeringCsv(params, analysis);
    triggerTextDownload(
      `aeroconcept-calculations-${Math.round(analysis.mass.mtomKg)}kg.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
    setFeedback({ ok: true, msg: 'Exported engineering calculations CSV.' });
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(params, null, 2);
    triggerTextDownload(
      `aeroconcept-config-${params.configuration}.json`,
      payload,
      'application/json;charset=utf-8;'
    );
    setFeedback({ ok: true, msg: 'Exported JSON design configuration.' });
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importParamsJson(text);
      if (res.ok) {
        setFeedback({ ok: true, msg: `Imported configuration from ${file.name}.` });
      } else {
        setFeedback({ ok: false, msg: res.error || 'Invalid JSON configuration.' });
      }
    } catch {
      setFeedback({ ok: false, msg: 'Failed to read uploaded file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveLocal = (e: React.FormEvent) => {
    e.preventDefault();
    saveCurrentConfig(configName);
    setFeedback({ ok: true, msg: `Saved configuration "${configName}" to browser storage.` });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="text-xs font-medium text-blue-400">
          Module K · Engineering Deliverables & Configuration Management
        </div>
        <h1 className="mt-1 text-xl font-bold text-slate-100">
          Reports, Data Export & Saved Aircraft Configurations
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Export complete conceptual sizing reports (PDF with 3D render, CSV tables, JSON parameter sets) or manage named design configurations in LocalStorage.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs ${
            feedback.ok
              ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-300'
              : 'border-red-500/40 bg-red-950/25 text-red-300'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Primary Export Actions */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <FileText className="h-4 w-4 text-blue-400" />
              Preliminary Design Report (PDF)
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Multi-section PDF summary covering mission specs, geometry, mass breakdown, aerodynamics, propulsion, performance, fuel tankage, compliance, and 3D preview image.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export PDF Report
          </button>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
              Calculations Table (CSV)
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Full structured table of all computed geometric, aerodynamic, mass, stability, performance, and economic metrics ready for spreadsheet verification.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV Calculations
          </button>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Upload className="h-4 w-4 text-amber-400" />
              Design Parameters (JSON)
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Save or share exact parametric aircraft inputs as JSON, or import an existing JSON design file into the live workspace.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON
            </button>
            <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-[#070c16] px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Import JSON
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* 3D Screenshot Preview + Save Configuration */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              3D Render Attached to PDF Report
            </h2>
            <button
              type="button"
              onClick={() => setActiveModule('viewer3d')}
              className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" /> Adjust in 3D Viewer
            </button>
          </div>
          {last3DScreenshotDataUrl ? (
            <div className="overflow-hidden rounded border border-slate-800 bg-[#070c16]">
              <img
                src={last3DScreenshotDataUrl}
                alt="Captured 3D aircraft view for PDF report"
                className="w-full h-52 object-contain"
              />
            </div>
          ) : (
            <div className="flex h-52 flex-col items-center justify-center rounded border border-dashed border-slate-700 bg-[#070c16] p-4 text-center text-xs text-slate-400">
              <Camera className="h-6 w-6 text-slate-500 mb-2" />
              <span>No 3D snapshot captured yet. Visit Overview or 3D Aircraft Model and click &ldquo;Snap&rdquo; (or navigate back) to embed an image in the PDF.</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-lg border border-slate-800 bg-[#0d1524] p-4 space-y-4">
          <h2 className="text-sm font-semibold text-slate-100">
            Save & Recall Configurations (Browser Storage)
          </h2>

          <form onSubmit={handleSaveLocal} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={configName}
              onChange={(e) => setConfigName(e.target.value)}
              placeholder="Configuration label..."
              className="flex-1 min-w-[200px] rounded-md border border-slate-700 bg-[#070c16] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save Snapshot
            </button>
          </form>

          {savedConfigs.length === 0 ? (
            <div className="rounded border border-slate-800 bg-[#070c16] p-4 text-xs text-slate-400">
              No saved custom snapshots yet. Save the current parameter state above to compare design iterations.
            </div>
          ) : (
            <div className="divide-y divide-slate-800 rounded border border-slate-800 bg-[#070c16]">
              {savedConfigs.map((cfg) => (
                <div
                  key={cfg.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-100">{cfg.name}</div>
                    <div className="font-mono-tabular text-[11px] text-slate-400">
                      {cfg.params.configuration} · {cfg.params.passengerCapacity} PAX · S = {cfg.params.wingAreaM2} m² · b = {cfg.params.wingspanM} m
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        loadConfig(cfg.id);
                        setFeedback({ ok: true, msg: `Loaded "${cfg.name}".` });
                      }}
                      className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-blue-600 hover:text-white cursor-pointer"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedConfig(cfg.id)}
                      aria-label={`Delete ${cfg.name}`}
                      className="rounded p-1 text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Executive Summary Preview Table */}
      <div className="rounded-lg border border-slate-800 bg-[#0d1524] p-4">
        <h2 className="text-sm font-semibold text-slate-100 mb-3">
          Report Verification Preview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {analysis.compliance.map((c) => (
            <div
              key={c.id}
              className="rounded border border-slate-800 bg-[#070c16] p-3 flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium text-slate-200">{c.label}</span>
                <StatusBadge status={c.status} />
              </div>
              <div className="font-mono-tabular text-slate-300">{c.calculated}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
