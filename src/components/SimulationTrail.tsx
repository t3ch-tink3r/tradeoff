import { FC } from "react";
import { History, ArrowRight, RotateCcw, Download } from "lucide-react";
import { SimulationResult, SimulationDiff } from "../types";

export interface TrailEntry {
  id: string;
  timestamp: number;
  result: SimulationResult;
  diff: SimulationDiff;
  label: string;
}

interface SimulationTrailProps {
  trail: TrailEntry[];
  onRestoreState: (entry: TrailEntry) => void;
  onExportReport: () => void;
}

export const SimulationTrail: FC<SimulationTrailProps> = ({
  trail,
  onRestoreState,
  onExportReport,
}) => {
  if (trail.length <= 1) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-100 text-slate-800">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Decision Simulation History ({trail.length} iterations)
            </h3>
            <p className="text-xs text-slate-500">
              Replay previous constraint states or export decision sensitivity audit
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExportReport}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Export Decision Summary
        </button>
      </div>

      <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
        {trail.slice().reverse().map((entry, idx) => {
          const isLatest = idx === 0;
          const recName = entry.result.recommended_option?.option.name || "None (Infeasible)";

          return (
            <div
              key={entry.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs transition-colors ${
                isLatest
                  ? "bg-amber-50/50 border-amber-200"
                  : "bg-slate-50 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
                <div className="truncate">
                  <span className="font-bold text-slate-900">{entry.label}</span>
                  <span className="text-slate-500 ml-2 font-normal truncate">
                    → Recommendation: <strong className="text-slate-800">{recName}</strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!isLatest && (
                  <button
                    type="button"
                    onClick={() => onRestoreState(entry)}
                    className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-200 border border-slate-300 px-2 py-0.5 rounded transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restore
                  </button>
                )}
                {isLatest && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                    Active State
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
