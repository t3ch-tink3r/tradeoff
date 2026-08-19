import { FC } from "react";
import { Sliders, Zap, RotateCcw, AlertTriangle, ShieldCheck } from "lucide-react";
import { Resource } from "../types";

interface ResourceControlsProps {
  resources: Resource[];
  resourceValues: Record<string, number>;
  onResourceChange: (resourceId: string, newValue: number) => void;
  onQuickSimulate: (values: Record<string, number>) => void;
  onResetToDefaults: () => void;
  isHackathonDemo: boolean;
}

export const ResourceControls: FC<ResourceControlsProps> = ({
  resources,
  resourceValues,
  onResourceChange,
  onQuickSimulate,
  onResetToDefaults,
  isHackathonDemo,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-100 text-amber-900">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Interactive Resource Controls
            </h3>
            <p className="text-xs text-slate-700">
              Drag sliders to test constraint thresholds in real-time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <Zap className="w-3 h-3 text-emerald-600" />
            Instant 0ms Recalculation
          </span>
          <button
            type="button"
            onClick={onResetToDefaults}
            className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded transition-colors"
            title="Reset sliders to default initial values"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {resources.map((res) => {
          const currentVal = resourceValues[res.id] ?? res.value;
          const defaultVal = res.default_value ?? res.value;
          const isModified = currentVal !== defaultVal;
          const delta = currentVal - defaultVal;

          return (
            <div
              key={res.id}
              className={`p-4 rounded-xl border transition-all ${
                isModified
                  ? "bg-amber-50/40 border-amber-200 shadow-xs"
                  : "bg-slate-50/70 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-900">
                    {res.name}
                  </span>
                  {res.is_hard_constraint && (
                    <span
                      title="Hard Constraint: Exceeding or failing this resource makes options infeasible"
                      className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 border border-rose-200"
                    >
                      Hard
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {isModified && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        delta > 0
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {delta > 0 ? `+${res.unit}${delta.toLocaleString()}` : `${res.unit}${delta.toLocaleString()}`}
                    </span>
                  )}
                </div>
              </div>

              {/* Numerical Display & Direct Input */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="text-lg font-black text-slate-900 tracking-tight">
                  {res.unit === "$" || res.unit === "₦" ? `${res.unit}${currentVal.toLocaleString()}` : `${currentVal.toLocaleString()} ${res.unit}`}
                </div>
                <div className="text-[11px] text-slate-700">
                  Default: {res.unit === "$" || res.unit === "₦" ? `${res.unit}${defaultVal.toLocaleString()}` : `${defaultVal.toLocaleString()} ${res.unit}`}
                </div>
              </div>

              {/* Slider */}
              <input
                id={`slider-${res.id}`}
                type="range"
                min={res.min}
                max={res.max}
                step={res.step || 1}
                value={currentVal}
                onChange={(e) => onResourceChange(res.id, Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500 hover:accent-amber-600 focus:outline-hidden"
              />

              <div className="flex justify-between text-[10px] text-slate-700 font-medium mt-1.5">
                <span>{res.unit === "$" || res.unit === "₦" ? `${res.unit}${res.min.toLocaleString()}` : `${res.min} ${res.unit}`}</span>
                <span>{res.unit === "$" || res.unit === "₦" ? `${res.unit}${res.max.toLocaleString()}` : `${res.max} ${res.unit}`}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Scenario Triggers */}
      {isHackathonDemo && (
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              One-Click Constraint Scenarios (Hackathon Test Cases):
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onQuickSimulate({ budget: 350000, timeline: 30, team_size: 2 })}
              className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 hover:border-amber-300 text-slate-800 border border-slate-200 text-xs font-semibold transition-all"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              Reduce Budget to ₦350k (Drops Project B → Recommends Project A)
            </button>

            <button
              type="button"
              onClick={() => onQuickSimulate({ budget: 750000, timeline: 30, team_size: 2 })}
              className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 hover:border-emerald-300 text-slate-800 border border-slate-200 text-xs font-semibold transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Expand Budget to ₦750k (Unlocks Project C)
            </button>

            <button
              type="button"
              onClick={() => onQuickSimulate({ budget: 500000, timeline: 30, team_size: 1 })}
              className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 hover:border-rose-300 text-slate-800 border border-slate-200 text-xs font-semibold transition-all"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              Reduce Team to 1 Dev (Disqualifies B & C)
            </button>

            <button
              type="button"
              onClick={() => onQuickSimulate({ budget: 500000, timeline: 20, team_size: 2 })}
              className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-semibold transition-all"
            >
              Compress Timeline to 20 Days (Disqualifies A & B)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
