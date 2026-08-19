import { SimulationResult, SimulationDiff } from "../types";

/**
 * Computes deterministic diff and natural explanations comparing two simulation states.
 *
 * NO LLM IS USED. Pure deterministic causal analysis of resource changes & constraint triggers.
 */
export function generateSimulationDiff(
  prevResult: SimulationResult | null,
  currentResult: SimulationResult
): SimulationDiff {
  const currentRec = currentResult.recommended_option;
  const prevRec = prevResult?.recommended_option ?? null;

  const currentRecId = currentRec?.option.id ?? null;
  const prevRecId = prevRec?.option.id ?? null;
  const currentRecName = currentRec?.option.name ?? null;
  const prevRecName = prevRec?.option.name ?? null;

  const recChanged = prevResult !== null && currentRecId !== prevRecId;

  // Identify changed resources
  const triggerResourceChanges: SimulationDiff["trigger_resource_changes"] = [];
  if (prevResult) {
    for (const res of currentResult.model.resources) {
      const oldVal = prevResult.resource_values[res.id] ?? res.value;
      const newVal = currentResult.resource_values[res.id] ?? res.value;
      if (oldVal !== newVal) {
        triggerResourceChanges.push({
          resource_id: res.id,
          resource_name: res.name,
          old_value: oldVal,
          new_value: newVal,
          unit: res.unit,
          direction: newVal > oldVal ? "increased" : "decreased",
        });
      }
    }
  }

  // Newly infeasible options
  const newlyInfeasible: SimulationDiff["newly_infeasible"] = [];
  const newlyFeasible: SimulationDiff["newly_feasible"] = [];
  const scoreShifts: SimulationDiff["score_shifts"] = [];

  if (prevResult) {
    const prevMap = new Map(prevResult.evaluated_options.map((o) => [o.option.id, o]));

    for (const currOpt of currentResult.evaluated_options) {
      const prevOpt = prevMap.get(currOpt.option.id);
      if (!prevOpt) continue;

      if (prevOpt.is_feasible && !currOpt.is_feasible) {
        const topViolation = currOpt.hard_violations[0] || "Exceeded constraint limit";
        newlyInfeasible.push({
          option_id: currOpt.option.id,
          option_name: currOpt.option.name,
          reason: topViolation,
        });
      } else if (!prevOpt.is_feasible && currOpt.is_feasible) {
        newlyFeasible.push({
          option_id: currOpt.option.id,
          option_name: currOpt.option.name,
          utility: currOpt.utility,
        });
      }

      if (currOpt.utility !== prevOpt.utility) {
        scoreShifts.push({
          option_id: currOpt.option.id,
          option_name: currOpt.option.name,
          old_utility: prevOpt.utility,
          new_utility: currOpt.utility,
          delta: Number((currOpt.utility - prevOpt.utility).toFixed(4)),
        });
      }
    }
  }

  // Generate primary explanation sentence
  let primaryExplanation = "";

  if (!prevResult) {
    if (currentRec) {
      primaryExplanation = `Initial optimal recommendation is ${currentRecName} with utility score ${(currentRec.utility * 100).toFixed(0)}% meeting all constraints.`;
    } else {
      primaryExplanation = "All options are currently infeasible with the initial resource constraints.";
    }
  } else if (currentResult.all_infeasible) {
    if (prevRecName) {
      const violatedByPrev = currentResult.evaluated_options.find((o) => o.option.id === prevRecId);
      const reason = violatedByPrev?.hard_violations[0] || "available limits were reduced";
      primaryExplanation = `No feasible options remaining. ${prevRecName} became infeasible because ${reason.toLowerCase()}.`;
    } else {
      primaryExplanation = "All options remain infeasible under the current constraints. Try increasing resource sliders.";
    }
  } else if (recChanged) {
    // Check why previous recommendation was replaced
    const prevOptInCurrent = prevRecId
      ? currentResult.evaluated_options.find((o) => o.option.id === prevRecId)
      : null;

    if (prevOptInCurrent && !prevOptInCurrent.is_feasible) {
      // Previous became infeasible!
      const violation = prevOptInCurrent.hard_violations[0] || "it exceeded available resources";
      primaryExplanation = `Recommendation changed from ${prevRecName} to ${currentRecName} because ${prevRecName} became infeasible (${violation.toLowerCase()}).`;
    } else if (prevRecName === null && currentRecName !== null) {
      primaryExplanation = `${currentRecName} became feasible and is now the recommended option with ${(currentRec!.utility * 100).toFixed(0)}% utility.`;
    } else if (prevOptInCurrent && prevOptInCurrent.is_feasible) {
      // Both are feasible, but current overtook previous!
      const topTrigger = triggerResourceChanges[0];
      const triggerText = topTrigger
        ? `as ${topTrigger.resource_name} was adjusted to ${topTrigger.unit}${topTrigger.new_value.toLocaleString()}`
        : "due to updated resource conditions";
      primaryExplanation = `Recommendation changed from ${prevRecName} to ${currentRecName} ${triggerText}, giving ${currentRecName} higher weighted satisfaction (${(currentRec!.utility * 100).toFixed(0)}% vs ${(prevOptInCurrent.utility * 100).toFixed(0)}%).`;
    } else {
      primaryExplanation = `Recommendation shifted to ${currentRecName} under current constraint levels.`;
    }
  } else {
    // Recommendation did NOT change
    if (triggerResourceChanges.length > 0) {
      const topTrigger = triggerResourceChanges[0];
      primaryExplanation = `${currentRecName} remains the optimal choice after adjusting ${topTrigger.resource_name} to ${topTrigger.unit}${topTrigger.new_value.toLocaleString()} (utility: ${(currentRec!.utility * 100).toFixed(0)}%).`;
    } else {
      primaryExplanation = `${currentRecName} is the optimal choice based on current parameters.`;
    }
  }

  return {
    previous_recommendation_id: prevRecId,
    current_recommendation_id: currentRecId,
    previous_recommendation_name: prevRecName,
    current_recommendation_name: currentRecName,
    recommendation_changed: recChanged,
    primary_explanation: primaryExplanation,
    trigger_resource_changes: triggerResourceChanges,
    newly_infeasible: newlyInfeasible,
    newly_feasible: newlyFeasible,
    score_shifts: scoreShifts,
  };
}
