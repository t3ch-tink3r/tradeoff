import {
  DecisionModel,
  EvaluatedOption,
  SimulationResult,
  ConstraintCheckResult,
  SoftSatisfactionResult,
} from "../types";
import { calculateNormalizedWeights, calculateSatisfaction, IMPORTANCE_WEIGHTS } from "./scoring";
import { evaluateConstraint } from "./constraints";

/**
 * Runs deterministic evaluation of a DecisionModel given the current resource values.
 *
 * NO LLM OR EXTERNAL API IS CALLED HERE.
 * 100% DETERMINISTIC JAVASCRIPT MATH.
 */
export function runSimulation(
  model: DecisionModel,
  resourceValues: Record<string, number>
): SimulationResult {
  const { decision, resources, criteria, requirements } = model;
  const normalizedWeights = calculateNormalizedWeights(criteria);

  // Map resources and criteria by ID for quick lookup
  const resourceMap = new Map(resources.map((r) => [r.id, r]));
  const criteriaMap = new Map(criteria.map((c) => [c.id, c]));

  // Group requirements by option_id
  const optionReqsMap = new Map<string, typeof requirements>();
  for (const req of requirements) {
    if (!optionReqsMap.has(req.option_id)) {
      optionReqsMap.set(req.option_id, []);
    }
    optionReqsMap.get(req.option_id)!.push(req);
  }

  const evaluatedOptions: EvaluatedOption[] = decision.options.map((option) => {
    const reqs = optionReqsMap.get(option.id) || [];
    const constraintChecks: ConstraintCheckResult[] = [];
    const softSatisfactions: SoftSatisfactionResult[] = [];
    const hardViolations: string[] = [];
    const infeasibleBottlenecks: string[] = [];

    // STEP 1: Check constraints & collect satisfaction
    for (const req of reqs) {
      const criterion = criteriaMap.get(req.criterion_id);
      if (!criterion) continue;

      const resource = criterion.resource_id ? resourceMap.get(criterion.resource_id) : undefined;
      const checkResult = evaluateConstraint(req, criterion, resource, resourceValues);
      constraintChecks.push(checkResult);

      if (checkResult.is_hard && !checkResult.satisfied) {
        hardViolations.push(checkResult.violation_reason || `${criterion.name} constraint violated`);
        infeasibleBottlenecks.push(criterion.name);
      }

      // Calculate soft satisfaction for this criterion
      const isResourceBound = Boolean(resource);
      const { satisfaction, explanation } = calculateSatisfaction(
        checkResult.required_value,
        checkResult.available_value,
        checkResult.direction,
        isResourceBound
      );

      const rawWeight = IMPORTANCE_WEIGHTS[criterion.importance] ?? 0.3;
      const normWeight = normalizedWeights.get(criterion.id) ?? (1 / (criteria.length || 1));
      const weightedContribution = Number((satisfaction * normWeight).toFixed(4));

      softSatisfactions.push({
        criterion_id: criterion.id,
        criterion_name: criterion.name,
        importance: criterion.importance,
        raw_value: checkResult.required_value,
        reference_value: checkResult.available_value,
        satisfaction,
        raw_weight: rawWeight,
        normalized_weight: Number(normWeight.toFixed(4)),
        weighted_contribution: weightedContribution,
        explanation,
      });
    }

    const isFeasible = hardViolations.length === 0;

    // STEP 2 & 3: Compute total utility
    // Utility = sum(criterion_satisfaction * normalized_criterion_weight)
    let totalUtility = 0;
    for (const item of softSatisfactions) {
      totalUtility += item.weighted_contribution;
    }
    totalUtility = Number(Math.min(1.0, Math.max(0.0, totalUtility)).toFixed(4));

    return {
      option,
      is_feasible: isFeasible,
      hard_violations: hardViolations,
      constraint_checks: constraintChecks,
      soft_satisfactions: softSatisfactions,
      utility: totalUtility,
      rank: null, // assigned after sorting
      infeasible_bottlenecks: infeasibleBottlenecks,
    };
  });

  // STEP 4: Rank only feasible options by utility descending
  const feasibleOptions = evaluatedOptions
    .filter((o) => o.is_feasible)
    .sort((a, b) => b.utility - a.utility);

  feasibleOptions.forEach((opt, idx) => {
    opt.rank = idx + 1;
  });

  // Recommended option is rank 1 feasible option
  const recommendedOption = feasibleOptions.length > 0 ? feasibleOptions[0] : null;
  const runnerUpOption = feasibleOptions.length > 1 ? feasibleOptions[1] : null;

  return {
    model,
    resource_values: { ...resourceValues },
    evaluated_options: evaluatedOptions,
    recommended_option: recommendedOption,
    runner_up_option: runnerUpOption,
    feasible_count: feasibleOptions.length,
    infeasible_count: evaluatedOptions.length - feasibleOptions.length,
    all_infeasible: feasibleOptions.length === 0,
    timestamp: Date.now(),
  };
}
