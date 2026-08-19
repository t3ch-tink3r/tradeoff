import { FC, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Award,
  ChevronDown,
  ChevronUp,
  AlertOctagon,
  Percent,
} from "lucide-react";
import { EvaluatedOption } from "../types";

interface OptionCardProps {
  evaluatedOption: EvaluatedOption;
  isRecommended: boolean;
  isRunnerUp: boolean;
}

export const OptionCard: FC<OptionCardProps> = ({
  evaluatedOption,
  isRecommended,
  isRunnerUp,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const { option, is_feasible, hard_violations, constraint_checks, soft_satisfactions, utility, rank } =
    evaluatedOption;

  const scorePercent = (utility * 100).toFixed(0);

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col justify-between ${
        isRecommended
          ? "bg-amber-50/50 border-amber-400 ring-2 ring-amber-400/40 shadow-sm"
          : is_feasible
          ? "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
          : "bg-slate-50/80 border-slate-200 opacity-90"
      }`}
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-lg font-bold text-slate-900 tracking-tight">
                {option.name}
              </h4>
              {isRecommended && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                  <Award className="w-3 h-3" />
                  #1 Recommended
                </span>
              )}
              {isRunnerUp && is_feasible && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-800">
                  #2 Runner-Up
                </span>
              )}
            </div>
            {option.tag && (
              <span className="text-[11px] font-semibold text-slate-500">
                {option.tag}
              </span>
            )}
          </div>

          {/* Status Badge */}
          <div>
            {is_feasible ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Feasible (Rank #{rank})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                <XCircle className="w-3.5 h-3.5 text-rose-600" />
                Infeasible
              </span>
            )}
          </div>
        </div>

        {option.description && (
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {option.description}
          </p>
        )}

        {/* Deterministic Score Progress Bar */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Percent className="w-3.5 h-3.5 text-amber-500" />
              Weighted Utility Score
            </span>
            <span
              className={`font-black text-sm ${
                is_feasible ? "text-slate-900" : "text-slate-400 line-through"
              }`}
            >
              {is_feasible ? `${scorePercent}%` : `${scorePercent}% (Disqualified)`}
            </span>
          </div>

          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                !is_feasible
                  ? "bg-slate-300"
                  : isRecommended
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
              style={{ width: `${Math.max(4, Math.min(100, Number(scorePercent)))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Constraints & Requirements Checklist */}
      <div className="p-4 sm:p-5 space-y-3 flex-1">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Constraint & Requirement Status:
        </div>

        {/* Violations Box (if any) */}
        {!is_feasible && hard_violations.length > 0 && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
            <div className="text-xs font-bold text-rose-900 flex items-center gap-1">
              <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
              Disqualification Reasons:
            </div>
            <ul className="text-xs text-rose-700 list-disc list-inside space-y-0.5">
              {hard_violations.map((v, i) => (
                <li key={i} className="leading-snug">
                  {v}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Checklist */}
        <div className="space-y-2">
          {constraint_checks.map((check) => {
            const isHard = check.is_hard;
            const satisfied = check.satisfied;
            return (
              <div
                key={check.criterion_id}
                className={`p-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                  !satisfied && isHard
                    ? "bg-rose-50 border-rose-200 text-rose-900"
                    : satisfied
                    ? "bg-slate-50 border-slate-200 text-slate-800"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  {satisfied ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : isHard ? (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  ) : (
                    <AlertOctagon className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                  <div>
                    <span className="font-semibold">{check.criterion_name}:</span>{" "}
                    <span>
                      {check.unit === "₦" || check.unit === "$"
                        ? `${check.unit}${check.required_value.toLocaleString()}`
                        : `${check.required_value.toLocaleString()} ${check.unit}`}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] font-medium text-right shrink-0">
                  {satisfied ? (
                    <span className="text-emerald-700">
                      {check.slack > 0
                        ? `+${check.unit === "₦" || check.unit === "$" ? check.unit : ""}${check.slack.toLocaleString()} headroom`
                        : "Met limit"}
                    </span>
                  ) : (
                    <span className="text-rose-700 font-bold">
                      Deficit: {check.unit === "₦" || check.unit === "$" ? check.unit : ""}{Math.abs(check.slack).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expandable Mathematical Weight Breakdown */}
      <div className="p-3 bg-slate-50 border-t border-slate-100 text-xs">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="cursor-pointer w-full flex items-center justify-between text-slate-700 hover:text-slate-900 font-semibold py-1"
        >
          <span>Criterion Satisfaction Breakdown ({soft_satisfactions.length})</span>
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showDetails && (
          <div className="mt-2 space-y-1.5 pt-2 border-t border-slate-200">
            {soft_satisfactions.map((s) => (
              <div
                key={s.criterion_id}
                className="flex items-center justify-between text-[11px] p-1.5 rounded bg-white border border-slate-200"
              >
                <div>
                  <span className="font-bold text-slate-800">{s.criterion_name}</span>
                  <span className="text-slate-700 ml-1">({s.importance} w={s.normalized_weight})</span>
                </div>
                <div className="font-mono text-slate-800">
                  sat: {(s.satisfaction * 100).toFixed(0)}% → +{s.weighted_contribution.toFixed(3)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
