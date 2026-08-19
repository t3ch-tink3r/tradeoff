import { FC } from "react";
import { Award, AlertOctagon, CheckCircle2, TrendingUp, HelpCircle } from "lucide-react";
import { EvaluatedOption, SimulationResult } from "../types";

interface RecommendationPanelProps {
  simulationResult: SimulationResult;
  onOpenMathModal: () => void;
}

export const RecommendationPanel: FC<RecommendationPanelProps> = ({
  simulationResult,
  onOpenMathModal,
}) => {
  const { recommended_option, runner_up_option, all_infeasible, evaluated_options } =
    simulationResult;

  if (all_infeasible || !recommended_option) {
    // Find the closest option to feasibility (fewest violations or smallest deficit)
    const closestOption = [...evaluated_options].sort(
      (a, b) => a.hard_violations.length - b.hard_violations.length
    )[0];

    return (
      <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-rose-100 text-rose-700 rounded-xl shrink-0 mt-0.5">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-800">
                Feasibility Failure · 0 Feasible Options
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-rose-200 text-rose-900">
                All Options Disqualified
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-rose-950">
              No options currently satisfy all hard constraints
            </h3>
            <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
              The available resource boundaries have made all {evaluated_options.length} candidates infeasible.
            </p>

            {closestOption && (
              <div className="mt-3 p-3 bg-white rounded-xl border border-rose-200 space-y-1">
                <div className="text-xs font-bold text-slate-900">
                  Closest Candidate to Feasibility: <span className="text-rose-700">{closestOption.option.name}</span>
                </div>
                <div className="text-xs text-slate-700">
                  Bottlenecks to resolve:
                </div>
                <ul className="text-xs text-rose-700 list-disc list-inside space-y-0.5">
                  {closestOption.hard_violations.map((violation, idx) => (
                    <li key={idx} className="font-medium">
                      {violation}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const rec = recommended_option;
  const scorePercent = (rec.utility * 100).toFixed(0);
  const runnerUpPercent = runner_up_option ? (runner_up_option.utility * 100).toFixed(0) : null;
  const scoreMargin = runner_up_option ? (rec.utility - runner_up_option.utility) * 100 : null;

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-700">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left column: Title & Option */}
        <div className="space-y-3 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950 shadow-xs">
              <Award className="w-3.5 h-3.5" />
              Optimal Recommendation
            </span>
            <span className="text-xs font-medium text-slate-300">
              Rank #1 of {simulationResult.feasible_count} Feasible Candidates
            </span>
          </div>

          <div>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              {rec.option.name}
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                100% Feasible
              </span>
            </h3>
            {rec.option.description && (
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
                {rec.option.description}
              </p>
            )}
          </div>

          {/* Quick constraints satisfied pill list */}
          <div className="flex flex-wrap gap-2 pt-1">
            {rec.constraint_checks.map((check) => (
              <span
                key={check.criterion_id}
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                {check.criterion_name}: {check.unit === "₦" || check.unit === "$" ? `${check.unit}${check.required_value.toLocaleString()}` : `${check.required_value} ${check.unit}`}
              </span>
            ))}
          </div>
        </div>

        {/* Right column: Deterministic Score Card */}
        <div className="flex sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between sm:justify-end gap-4 p-4 rounded-xl bg-slate-800/80 border border-slate-700 shrink-0">
          <div className="text-left lg:text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold flex items-center lg:justify-end gap-1">
              Deterministic Utility
              <button
                type="button"
                onClick={onOpenMathModal}
                title="View mathematical score breakdown"
                className="cursor-pointer text-slate-400 hover:text-amber-400"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-amber-400 tracking-tight">
              {scorePercent}%
              <span className="text-xs font-normal text-slate-400 ml-1.5">
                ({rec.utility.toFixed(3)})
              </span>
            </div>
            {scoreMargin !== null && scoreMargin > 0 && (
              <div className="text-[11px] font-semibold text-emerald-400 flex items-center lg:justify-end gap-1 mt-0.5">
                <TrendingUp className="w-3 h-3" />
                +{scoreMargin.toFixed(0)}% ahead of {runner_up_option?.option.name} ({runnerUpPercent}%)
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenMathModal}
            className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-xs transition-colors"
          >
            Inspect Math Breakdown
          </button>
        </div>
      </div>
    </div>
  );
};
