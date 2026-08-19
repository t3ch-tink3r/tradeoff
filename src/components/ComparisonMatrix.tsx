import { FC } from "react";
import { Table, CheckCircle2, XCircle, Award } from "lucide-react";
import { SimulationResult } from "../types";

interface ComparisonMatrixProps {
  simulationResult: SimulationResult;
}

export const ComparisonMatrix: FC<ComparisonMatrixProps> = ({ simulationResult }) => {
  const { model, evaluated_options, recommended_option } = simulationResult;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-100 text-slate-800">
            <Table className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Deterministic Comparison Matrix
            </h3>
            <p className="text-xs text-slate-700">
              Side-by-side evaluation of all candidates under current resource constraints
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-700 font-medium">
          {simulationResult.feasible_count} of {evaluated_options.length} feasible
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              <th className="py-2.5 px-3 font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                Candidate Option
              </th>
              <th className="py-2.5 px-3 font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                Status
              </th>
              <th className="py-2.5 px-3 font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                Utility Score
              </th>
              {model.criteria.map((c) => (
                <th
                  key={c.id}
                  className="py-2.5 px-3 font-bold text-slate-700 uppercase tracking-wider text-[11px]"
                >
                  <div className="flex items-center gap-1">
                    <span>{c.name}</span>
                    {c.hard_constraint && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-rose-100 text-rose-700 font-bold">
                        Hard
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {evaluated_options.map((opt) => {
              const isRec = recommended_option?.option.id === opt.option.id;

              return (
                <tr
                  key={opt.option.id}
                  className={`transition-colors ${
                    isRec
                      ? "bg-amber-50/60 font-semibold"
                      : opt.is_feasible
                      ? "hover:bg-slate-50"
                      : "bg-slate-50/40 text-slate-400"
                  }`}
                >
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {opt.option.name}
                      </span>
                      {isRec && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                          <Award className="w-2.5 h-2.5" />
                          #1
                        </span>
                      )}
                    </div>
                    {opt.option.tag && (
                      <span className="text-[10px] text-slate-500 font-normal">
                        {opt.option.tag}
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    {opt.is_feasible ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Feasible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-600 font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        Infeasible
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono font-bold ${
                          opt.is_feasible ? "text-slate-900" : "text-slate-400 line-through"
                        }`}
                      >
                        {(opt.utility * 100).toFixed(0)}%
                      </span>
                      <div className="w-16 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${
                            isRec ? "bg-amber-500" : opt.is_feasible ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                          style={{ width: `${Math.max(5, opt.utility * 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Criteria Columns */}
                  {model.criteria.map((c) => {
                    const check = opt.constraint_checks.find((chk) => chk.criterion_id === c.id);
                    if (!check) {
                      return <td key={c.id} className="py-3 px-3 text-slate-400">-</td>;
                    }

                    const isHard = check.is_hard;
                    const satisfied = check.satisfied;

                    return (
                      <td key={c.id} className="py-3 px-3">
                        <div className="flex flex-col">
                          <span
                            className={`font-medium ${
                              !satisfied && isHard
                                ? "text-rose-600 font-bold"
                                : satisfied
                                ? "text-slate-900"
                                : "text-slate-600"
                            }`}
                          >
                            {check.unit === "₦" || check.unit === "$"
                              ? `${check.unit}${check.required_value.toLocaleString()}`
                              : `${check.required_value.toLocaleString()} ${check.unit}`}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {satisfied
                              ? check.slack > 0
                                ? `+${check.unit === "₦" || check.unit === "$" ? check.unit : ""}${check.slack.toLocaleString()} margin`
                                : "at limit"
                              : `short by ${check.unit === "₦" || check.unit === "$" ? check.unit : ""}${Math.abs(check.slack).toLocaleString()}`}
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
