import { useState, useMemo, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { ScenarioInput } from "./components/ScenarioInput";
import { ResourceControls } from "./components/ResourceControls";
import { RecommendationPanel } from "./components/RecommendationPanel";
import { WhyChangedPanel } from "./components/WhyChangedPanel";
import { OptionCard } from "./components/OptionCard";
import { ComparisonMatrix } from "./components/ComparisonMatrix";
import { ModelInspectorModal } from "./components/ModelInspectorModal";
import { MathBreakdownModal } from "./components/MathBreakdownModal";
import { SimulationTrail, TrailEntry } from "./components/SimulationTrail";
import { HACKATHON_DEMO_SCENARIO } from "./data/demoScenario";
import { DecisionModel, PresetScenario, SimulationResult, SimulationDiff } from "./types";
import { runSimulation } from "./engine/simulation";
import { generateSimulationDiff } from "./engine/explanation";
import { parseScenarioWithGemini } from "./services/gemini";
import { Cpu, ShieldCheck, Zap } from "lucide-react";

export default function App() {
  // 1. Core Model State
  const [model, setModel] = useState<DecisionModel>(HACKATHON_DEMO_SCENARIO);

  // 2. Resource Slider Values
  const [resourceValues, setResourceValues] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const r of HACKATHON_DEMO_SCENARIO.resources) {
      initial[r.id] = r.default_value ?? r.value;
    }
    return initial;
  });

  // 3. Previous simulation result reference for diff & causal explanation
  const prevResultRef = useRef<SimulationResult | null>(null);

  // 4. Modal states & Gemini status
  const [isModelInspectorOpen, setIsModelInspectorOpen] = useState(false);
  const [isMathModalOpen, setIsMathModalOpen] = useState(false);
  const [isParsingWithGemini, setIsParsingWithGemini] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  // 5. Simulation Trail / History
  const [trail, setTrail] = useState<TrailEntry[]>([]);

  // 6. Run Deterministic Simulation purely in JS
  const currentResult: SimulationResult = useMemo(() => {
    return runSimulation(model, resourceValues);
  }, [model, resourceValues]);

  // 7. Calculate Deterministic Causal Explanation Diff
  const diff: SimulationDiff = useMemo(() => {
    return generateSimulationDiff(prevResultRef.current, currentResult);
  }, [currentResult]);

  // Update trail and prev reference on simulation changes
  useEffect(() => {
    const isFirstRun = prevResultRef.current === null;
    const recChanged = diff.recommendation_changed;
    const hasTrigger = diff.trigger_resource_changes.length > 0;

    if (isFirstRun || recChanged || hasTrigger) {
      let label = "Initial Baseline";
      if (diff.trigger_resource_changes.length > 0) {
        const topTrigger = diff.trigger_resource_changes[0];
        label = `${topTrigger.resource_name}: ${topTrigger.unit}${topTrigger.old_value.toLocaleString()} → ${topTrigger.unit}${topTrigger.new_value.toLocaleString()}`;
      } else if (!isFirstRun) {
        label = "Model Updated";
      }

      setTrail((prev) => [
        ...prev.slice(-15), // keep last 16 entries
        {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          timestamp: Date.now(),
          result: currentResult,
          diff,
          label,
        },
      ]);
    }

    prevResultRef.current = currentResult;
  }, [currentResult, diff]);

  // Handler: Slider Adjustment
  const handleResourceChange = (resourceId: string, newValue: number) => {
    setResourceValues((prev) => ({
      ...prev,
      [resourceId]: newValue,
    }));
  };

  // Handler: Quick Scenario Presets
  const handleQuickSimulate = (values: Record<string, number>) => {
    setResourceValues((prev) => ({
      ...prev,
      ...values,
    }));
  };

  // Handler: Reset to Model Defaults
  const handleResetToDefaults = () => {
    const defaults: Record<string, number> = {};
    for (const r of model.resources) {
      defaults[r.id] = r.default_value ?? r.value;
    }
    setResourceValues(defaults);
  };

  // Handler: Load Primary Hackathon Demo
  const handleLoadDemo = () => {
    setModel(HACKATHON_DEMO_SCENARIO);
    const defaults: Record<string, number> = {};
    for (const r of HACKATHON_DEMO_SCENARIO.resources) {
      defaults[r.id] = r.default_value ?? r.value;
    }
    setResourceValues(defaults);
    setGeminiError(null);
    prevResultRef.current = null;
    setTrail([]);
  };

  // Handler: Select Preset
  const handleSelectPreset = (preset: PresetScenario) => {
    setModel(preset.model);
    const defaults: Record<string, number> = {};
    for (const r of preset.model.resources) {
      defaults[r.id] = r.default_value ?? r.value;
    }
    setResourceValues(defaults);
    setGeminiError(null);
    prevResultRef.current = null;
    setTrail([]);
  };

  // Handler: Parse Custom Prompt with Gemini (1-Shot)
  const handleParsePrompt = async (promptText: string) => {
    setIsParsingWithGemini(true);
    setGeminiError(null);

    const response = await parseScenarioWithGemini(promptText);
    setIsParsingWithGemini(false);

    if (response.success && response.model) {
      const parsedModel = response.model;
      setModel(parsedModel);
      const defaults: Record<string, number> = {};
      for (const r of parsedModel.resources) {
        defaults[r.id] = r.default_value ?? r.value;
      }
      setResourceValues(defaults);
      prevResultRef.current = null;
      setTrail([]);
    } else {
      setGeminiError(response.error || "Failed to structure scenario with Gemini.");
    }
  };

  // Handler: Restore Trail Entry
  const handleRestoreState = (entry: TrailEntry) => {
    setResourceValues({ ...entry.result.resource_values });
  };

  // Handler: Export Report
  const handleExportReport = () => {
    const recName = currentResult.recommended_option?.option.name || "None";
    const report = `# Tradeoff Decision Simulation Report
Generated: ${new Date().toLocaleString()}

## Goal
${model.decision.goal}

## Active Resource Constraints
${model.resources
  .map((r) => `- **${r.name}**: ${r.unit}${resourceValues[r.id]?.toLocaleString() ?? r.value} (Default: ${r.default_value ?? r.value})`)
  .join("\n")}

## Recommended Choice
**${recName}** (Utility Score: ${((currentResult.recommended_option?.utility ?? 0) * 100).toFixed(0)}%)

## Why this choice?
${diff.primary_explanation}

## Candidate Options Ranking
${currentResult.evaluated_options
  .map(
    (o) =>
      `- **${o.option.name}**: ${
        o.is_feasible ? `Feasible (Rank #${o.rank}, Utility: ${(o.utility * 100).toFixed(0)}%)` : `Infeasible (${o.hard_violations.join("; ")})`
      }`
  )
  .join("\n")}

---
*Generated deterministically by Tradeoff Simulation Engine.*
`;

    const blob = new Blob([report], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Tradeoff_Decision_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasCustomChanges = useMemo(() => {
    return model.resources.some((r) => (resourceValues[r.id] ?? r.value) !== (r.default_value ?? r.value));
  }, [model, resourceValues]);

  const isHackathonDemo = model.id === "hackathon-demo";

  return (
    <div className="min-h-screen bg-slate-100/60 text-slate-900 flex flex-col font-sans selection:bg-amber-200 selection:text-slate-900">
      {/* Top Navbar */}
      <Header
        onLoadDemo={handleLoadDemo}
        onResetResources={handleResetToDefaults}
        hasCustomChanges={hasCustomChanges}
        activeModelName={model.name}
        isSimulatingLocally={true}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Layer 1: Scenario Input & Goal Header */}
        <ScenarioInput
          currentModel={model}
          onSelectPreset={handleSelectPreset}
          onParsePrompt={handleParsePrompt}
          isLoading={isParsingWithGemini}
          errorMessage={geminiError}
          onOpenModelInspector={() => setIsModelInspectorOpen(true)}
        />

        {/* Layer 2: Interactive Resource Controls (Sliders) */}
        <ResourceControls
          resources={model.resources}
          resourceValues={resourceValues}
          onResourceChange={handleResourceChange}
          onQuickSimulate={handleQuickSimulate}
          onResetToDefaults={handleResetToDefaults}
          isHackathonDemo={isHackathonDemo}
        />

        {/* Layer 3: Main Decision Recommendation + Why Did It Change? */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            <RecommendationPanel
              simulationResult={currentResult}
              onOpenMathModal={() => setIsMathModalOpen(true)}
            />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <WhyChangedPanel diff={diff} />
          </div>
        </div>

        {/* Layer 4: Candidate Option Cards Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Candidate Options Evaluation ({model.decision.options.length})
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                {currentResult.feasible_count} Feasible · {currentResult.infeasible_count} Infeasible
              </span>
            </div>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              Hard constraints disqualify · Feasible options ranked by weighted utility
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {currentResult.evaluated_options.map((evaluatedOpt) => {
              const isRec = currentResult.recommended_option?.option.id === evaluatedOpt.option.id;
              const isRunner = currentResult.runner_up_option?.option.id === evaluatedOpt.option.id;

              return (
                <OptionCard
                  key={evaluatedOpt.option.id}
                  evaluatedOption={evaluatedOpt}
                  isRecommended={isRec}
                  isRunnerUp={isRunner}
                />
              );
            })}
          </div>
        </section>

        {/* Layer 5: Comparison Matrix & Headroom Table */}
        <ComparisonMatrix simulationResult={currentResult} />

        {/* Layer 6: Simulation History Trail */}
        <SimulationTrail
          trail={trail}
          onRestoreState={handleRestoreState}
          onExportReport={handleExportReport}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">Tradeoff</span>
            <span>—</span>
            <span>Deterministic Decision Simulation Tool</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-700 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              100% Deterministic Local Engine
            </span>
            <span className="flex items-center gap-1 text-slate-600">
              <Cpu className="w-3.5 h-3.5" />
              Zero LLM Latency During Simulation
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ModelInspectorModal
        isOpen={isModelInspectorOpen}
        onClose={() => setIsModelInspectorOpen(false)}
        model={model}
      />

      <MathBreakdownModal
        isOpen={isMathModalOpen}
        onClose={() => setIsMathModalOpen(false)}
        simulationResult={currentResult}
      />
    </div>
  );
}
