import { FC } from "react";
import { X, Calculator, CheckCircle2, XCircle } from "lucide-react";
import { SimulationResult } from "../types";

interface MathBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  simulationResult: SimulationResult;
}

export const MathBreakdownModal: FC<MathBreakdownModalProps> = ({
  isOpen,
  onClose,
  simulationResult,
}) => {
  if (!isOpen) return null;

  const { evaluated_options, recommended_option } = simulationResult;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500 text-slate-950">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Mathematical Scoring & Ranking Audit
              </h3>
              <p className="text-xs text-slate-500">
                Deterministic mathematical calculation step-by-step
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5 text-xs">
          {/* Formula summary */}
          <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Scoring Equation:
            </div>
            <div className="font-mono text-sm bg-slate-800 p-2.5 rounded-lg border border-slate-700 text-amber-300">
              Utility = ∑ (Criterion_Satisfaction_i × Normalized_Weight_i)
            </div>
            <p className="text-[11px] text-slate-300">
              Feasibility is binary: if any hard constraint fails, status is marked <strong>infeasible</strong> and the option cannot be recommended regardless of soft utility.
            </p>
          </div>

          {/* Breakdown for each candidate */}
          <div className="space-y-4">
            <div className="font-bold uppercase tracking-wider text-slate-500 text-[11px]">
              Option-by-Option Mathematical Breakdown:
            </div>

            {evaluated_options.map((opt) => {
              const isRec = recommended_option?.option.id === opt.option.id;

              return (
                <div
                  key={opt.option.id}
                  className={`p-4 rounded-xl border space-y-3 ${
                    isRec
                      ? "bg-amber-50/60 border-amber-300"
                      : opt.is_feasible
                      ? "bg-white border-slate-200"
                      : "bg-slate-50 border-slate-200 opacity-80"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {opt.option.name}
                      </span>
                      {isRec && (
                        <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-[10px]">
                          Rank #1 (Recommended)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {opt.is_feasible ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Feasible
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-600 font-bold">
                          <XCircle className="w-3.5 h-3.5" />
                          Infeasible (0 hard score)
                        </span>
                      )}
                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        Utility: {opt.utility.toFixed(4)} ({(opt.utility * 100).toFixed(0)}%)
                      </span>
                    </div>
                  </div>

                  {/* Soft calculation table */}
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-[11px] text-left">
                      <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                        <tr>
                          <th className="p-2 font-semibold">Criterion</th>
                          <th className="p-2 font-semibold">Requirement vs Available</th>
                          <th className="p-2 font-semibold">Satisfaction</th>
                          <th className="p-2 font-semibold">Weight</th>
                          <th className="p-2 font-semibold text-right">Contribution</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {opt.soft_satisfactions.map((s) => (
                          <tr key={s.criterion_id}>
                            <td className="p-2 font-medium text-slate-800">
                              {s.criterion_name}
                            </td>
                            <td className="p-2 text-slate-600">
                              Req: {s.raw_value.toLocaleString()} | Limit: {s.reference_value.toLocaleString()}
                            </td>
                            <td className="p-2 font-mono">
                              {(s.satisfaction * 100).toFixed(0)}% ({s.satisfaction.toFixed(3)})
                            </td>
                            <td className="p-2 font-mono">
                              {(s.normalized_weight * 100).toFixed(1)}%
                            </td>
                            <td className="p-2 font-mono font-bold text-right text-slate-900">
                              +{s.weighted_contribution.toFixed(4)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                        <tr>
                          <td colSpan={4} className="p-2 text-right text-slate-700">
                            Total Utility Score (∑ Contributions):
                          </td>
                          <td className="p-2 font-mono text-right text-amber-700 text-xs">
                            {opt.utility.toFixed(4)} ({(opt.utility * 100).toFixed(0)}%)
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
};
