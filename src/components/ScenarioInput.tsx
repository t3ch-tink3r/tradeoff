import { FC, useState, FormEvent } from "react";
import { Sparkles, ArrowRight, Layers, FileCode, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { PRESET_SCENARIOS } from "../data/demoScenario";
import { DecisionModel, PresetScenario } from "../types";

interface ScenarioInputProps {
  currentModel: DecisionModel;
  onSelectPreset: (preset: PresetScenario) => void;
  onParsePrompt: (promptText: string) => Promise<void>;
  isLoading: boolean;
  errorMessage?: string | null;
  onOpenModelInspector: () => void;
}

export const ScenarioInput: FC<ScenarioInputProps> = ({
  currentModel,
  onSelectPreset,
  onParsePrompt,
  isLoading,
  errorMessage,
  onOpenModelInspector,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [promptText, setPromptText] = useState(
    `Goal: Choose the project with the best chance of successful launch without exceeding available resources.
Available resources:
Budget: ₦500,000
Timeline: 30 days
Team size: 2 developers

Options:
Project A: Cost ₦250,000, Timeline 30 days, Minimum team 1, Risk: low
Project B: Cost ₦450,000, Timeline 25 days, Minimum team 2, Risk: medium
Project C: Cost ₦700,000, Timeline 15 days, Minimum team 2, Risk: high`
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!promptText.trim() || isLoading) return;
    await onParsePrompt(promptText);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Top Banner / Goal Display */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-slate-900 text-amber-400">
                Active Goal
              </span>
              <span className="text-xs font-semibold text-slate-700">
                {currentModel.decision.options.length} Options · {currentModel.resources.length} Constraints · {currentModel.criteria.length} Criteria
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
              {currentModel.decision.goal}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            <button
              type="button"
              onClick={onOpenModelInspector}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
            >
              <FileCode className="w-3.5 h-3.5 text-slate-500" />
              View Decision Matrix
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              {isExpanded ? "Hide Scenario Editor" : "Change Scenario / Custom Prompt"}
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Scenario & Presets Drawer */}
      {isExpanded && (
        <div className="p-4 sm:p-6 bg-slate-50/70 border-t border-slate-100 space-y-5">
          {/* Preset Buttons */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Select Preset Decision Model (Instant Offline Load)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {PRESET_SCENARIOS.map((preset) => {
                const isSelected = currentModel.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset);
                      setPromptText(preset.promptText);
                    }}
                    className={`cursor-pointer text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/30"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {preset.title}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {preset.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 line-clamp-2">
                      {preset.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Natural Language Prompt Box */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="scenario-prompt" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Or Extract Custom Decision Model with Gemini (1-Shot)
              </label>
              <span className="text-[11px] text-slate-700">
                Gemini extracts parameters once · simulation is 100% deterministic local JS
              </span>
            </div>

            <textarea
              id="scenario-prompt"
              rows={5}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Describe your decision goal, available budget, timeline, constraints, and options..."
              className="w-full text-xs font-mono p-3 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />

            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Model extraction notice</p>
                  <p>{errorMessage}</p>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              <div className="text-[11px] text-slate-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Structured JSON schema mapping & importance weights (high: 0.5, med: 0.3, low: 0.2)
              </div>

              <button
                type="submit"
                disabled={isLoading || !promptText.trim()}
                className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                {isLoading ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></span>
                    Structuring Model with Gemini...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Extract Decision Model
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
