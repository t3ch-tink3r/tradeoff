import { FC } from "react";
import { GitCompare, ArrowRight, AlertTriangle, ShieldCheck, Zap, Info } from "lucide-react";
import { SimulationDiff } from "../types";

interface WhyChangedPanelProps {
  diff: SimulationDiff | null;
}

export const WhyChangedPanel: FC<WhyChangedPanelProps> = ({ diff }) => {
  if (!diff) return null;

  const {
    recommendation_changed,
    previous_recommendation_name,
    current_recommendation_name,
    primary_explanation,
    trigger_resource_changes,
    newly_infeasible,
    newly_feasible,
  } = diff;

  return (
    <div
      className={`rounded-2xl border p-5 shadow-xs transition-all ${
        recommendation_changed
          ? "bg-amber-500/10 border-amber-300 ring-2 ring-amber-400/30"
          : "bg-white border-slate-200"
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
        <div className="flex items-center gap-2">
          <div
            className={`p-1.5 rounded-lg ${
              recommendation_changed
                ? "bg-amber-500 text-slate-950 font-bold"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <GitCompare className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Why Did the Decision Change?
              </h3>
              {recommendation_changed ? (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 animate-bounce">
                  Recommendation Shifted
                </span>
              ) : (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  Recommendation Stable
                </span>
              )}
            </div>
            <p className="text-xs text-slate-700">
              Deterministic causal trace of slider movement to outcome shift
            </p>
          </div>
        </div>

        <div className="text-[11px] font-mono text-slate-700 bg-slate-100 px-2 py-1 rounded">
          Local Engine Trace · No LLM Latency
        </div>
      </div>

      {/* Main Narrative Explanation */}
      <div className="mt-4 space-y-3">
        <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed">
              {primary_explanation}
            </p>
          </div>
        </div>

        {/* Visual Causal Flow Diagram */}
        {recommendation_changed && previous_recommendation_name && current_recommendation_name && (
          <div className="p-3.5 rounded-xl bg-slate-900 text-white space-y-2.5">
            <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400">
              Causal Transition Chain:
            </div>
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 sm:gap-3 text-xs">
              {/* Previous State */}
              <div className="p-2.5 rounded-lg bg-slate-800 border border-slate-700 flex-1">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Previous #1</div>
                <div className="font-bold text-slate-200 text-sm">{previous_recommendation_name}</div>
              </div>

              {/* Arrow + Trigger */}
              <div className="flex md:flex-col items-center justify-center gap-1 text-amber-400 py-1">
                <ArrowRight className="w-4 h-4" />
                <span className="text-[10px] font-mono text-center">
                  {trigger_resource_changes[0]
                    ? `${trigger_resource_changes[0].resource_name} → ${trigger_resource_changes[0].unit}${trigger_resource_changes[0].new_value.toLocaleString()}`
                    : "Slider moved"}
                </span>
              </div>

              {/* New State */}
              <div className="p-2.5 rounded-lg bg-amber-400 text-slate-950 font-bold flex-1 border border-amber-300">
                <div className="text-[10px] text-slate-800 uppercase font-bold">New #1 Choice</div>
                <div className="text-sm tracking-tight">{current_recommendation_name}</div>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Feasibility shifts if any */}
        {(newly_infeasible.length > 0 || newly_feasible.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {newly_infeasible.map((item) => (
              <div
                key={item.option_id}
                className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-rose-900">{item.option_name} became Infeasible:</span>
                  <span className="text-rose-700 ml-1">{item.reason}</span>
                </div>
              </div>
            ))}

            {newly_feasible.map((item) => (
              <div
                key={item.option_id}
                className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs flex items-start gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-900">{item.option_name} became Feasible!</span>
                  <span className="text-emerald-700 ml-1">
                    Utility: {(item.utility * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
