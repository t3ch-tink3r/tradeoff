import { FC, useState } from "react";
import { X, Code, Check, Copy, Sliders, Shield, FileText } from "lucide-react";
import { DecisionModel } from "../types";
import { IMPORTANCE_WEIGHTS, calculateNormalizedWeights } from "../engine/scoring";

interface ModelInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  model: DecisionModel;
}

export const ModelInspectorModal: FC<ModelInspectorModalProps> = ({
  isOpen,
  onClose,
  model,
}) => {
  const [activeTab, setActiveTab] = useState<"structure" | "weights" | "json">("structure");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const normalizedWeights = calculateNormalizedWeights(model.criteria);
  const jsonString = JSON.stringify(model, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-slate-900 text-amber-400">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Decision Model Inspector
              </h3>
              <p className="text-xs text-slate-500">
                Extracted schema & deterministic importance weight mappings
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

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-100 bg-white px-4 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("structure")}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "structure"
                ? "border-amber-500 text-slate-950"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Parameters & Constraints
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("weights")}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "weights"
                ? "border-amber-500 text-slate-950"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Deterministic Weights
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("json")}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "json"
                ? "border-amber-500 text-slate-950"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Raw JSON Schema
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {activeTab === "structure" && (
            <div className="space-y-4 text-xs">
              <div>
                <div className="font-bold text-slate-900 uppercase text-[11px] mb-1">
                  Decision Goal
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-medium text-slate-800">
                  {model.decision.goal}
                </div>
              </div>

              <div>
                <div className="font-bold text-slate-900 uppercase text-[11px] mb-1">
                  Candidate Options ({model.decision.options.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {model.decision.options.map((opt) => (
                    <div key={opt.id} className="p-3 rounded-xl border border-slate-200 bg-white">
                      <div className="font-bold text-slate-900">{opt.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{opt.description || "Candidate"}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-bold text-slate-900 uppercase text-[11px] mb-1">
                  Resource Boundaries & Sliders ({model.resources.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {model.resources.map((res) => (
                    <div key={res.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>{res.name}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200">
                          {res.unit}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1">
                        Default: {res.value} | Range: [{res.min} .. {res.max}]
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "weights" && (
            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                <div className="font-bold">Deterministic Importance Weight Mapping:</div>
                <div className="mt-1 text-[11px] leading-relaxed">
                  Per the core architecture rule, the LLM NEVER generates arbitrary floating weights. Categorical levels are mapped deterministically:
                  <span className="font-mono font-bold ml-1">high = 0.5, medium = 0.3, low = 0.2</span>, then normalized to sum to exactly 1.0.
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <tr>
                      <th className="p-2.5 font-bold">Criterion Name</th>
                      <th className="p-2.5 font-bold">Type</th>
                      <th className="p-2.5 font-bold">Categorical Level</th>
                      <th className="p-2.5 font-bold">Raw Weight</th>
                      <th className="p-2.5 font-bold">Normalized Weight</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {model.criteria.map((c) => {
                      const raw = IMPORTANCE_WEIGHTS[c.importance];
                      const norm = normalizedWeights.get(c.id) ?? 0;
                      return (
                        <tr key={c.id}>
                          <td className="p-2.5 font-bold text-slate-900">{c.name}</td>
                          <td className="p-2.5">
                            {c.hard_constraint ? (
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                                Hard Constraint
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px]">
                                Soft Criterion
                              </span>
                            )}
                          </td>
                          <td className="p-2.5 uppercase font-bold text-slate-800">{c.importance}</td>
                          <td className="p-2.5 font-mono">{raw}</td>
                          <td className="p-2.5 font-mono font-bold text-amber-700">
                            {(norm * 100).toFixed(1)}% ({norm.toFixed(3)})
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "json" && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied!" : "Copy JSON"}
                </button>
              </div>
              <pre className="p-3 bg-slate-900 text-amber-400 font-mono text-[11px] rounded-xl overflow-x-auto max-h-96">
                {jsonString}
              </pre>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
