export type ImportanceLevel = "high" | "medium" | "low";

export type CriterionDirection = "max" | "min" | "target";

export interface DecisionOption {
  id: string;
  name: string;
  description?: string;
  tag?: string;
}

export interface Resource {
  id: string;
  name: string;
  value: number; // current value in simulation
  unit: string;
  min: number;
  max: number;
  step?: number;
  default_value?: number;
  is_hard_constraint?: boolean;
}

export interface Criterion {
  id: string;
  name: string;
  importance: ImportanceLevel;
  hard_constraint: boolean;
  resource_id?: string; // Links criterion to resource if it measures resource consumption/availability
  direction: CriterionDirection; // "max" = must not exceed limit, "min" = must meet minimum, "target" = target match
  unit?: string;
  target_value?: number;
}

export interface OptionRequirement {
  option_id: string;
  criterion_id: string;
  required_value: number;
  direction: CriterionDirection;
  hard_constraint: boolean;
  explanation?: string;
}

export interface DecisionModel {
  id?: string;
  name?: string;
  decision: {
    goal: string;
    options: DecisionOption[];
  };
  resources: Resource[];
  criteria: Criterion[];
  requirements: OptionRequirement[];
}

export interface ConstraintCheckResult {
  criterion_id: string;
  criterion_name: string;
  is_hard: boolean;
  direction: CriterionDirection;
  required_value: number;
  available_value: number;
  unit: string;
  satisfied: boolean;
  violation_reason?: string;
  slack: number; // positive = headroom, negative = deficit
}

export interface SoftSatisfactionResult {
  criterion_id: string;
  criterion_name: string;
  importance: ImportanceLevel;
  raw_value: number;
  reference_value: number;
  satisfaction: number; // bounded between 0.0 and 1.0
  raw_weight: number;
  normalized_weight: number;
  weighted_contribution: number;
  explanation: string;
}

export interface EvaluatedOption {
  option: DecisionOption;
  is_feasible: boolean;
  hard_violations: string[];
  constraint_checks: ConstraintCheckResult[];
  soft_satisfactions: SoftSatisfactionResult[];
  utility: number; // 0.0 to 1.0
  rank: number | null; // 1 for 1st, 2 for 2nd, null if infeasible
  infeasible_bottlenecks: string[];
}

export interface SimulationResult {
  model: DecisionModel;
  resource_values: Record<string, number>;
  evaluated_options: EvaluatedOption[];
  recommended_option: EvaluatedOption | null;
  runner_up_option: EvaluatedOption | null;
  feasible_count: number;
  infeasible_count: number;
  all_infeasible: boolean;
  timestamp: number;
}

export interface SimulationDiff {
  previous_recommendation_id: string | null;
  current_recommendation_id: string | null;
  previous_recommendation_name: string | null;
  current_recommendation_name: string | null;
  recommendation_changed: boolean;
  primary_explanation: string;
  trigger_resource_changes: Array<{
    resource_id: string;
    resource_name: string;
    old_value: number;
    new_value: number;
    unit: string;
    direction: "increased" | "decreased";
  }>;
  newly_infeasible: Array<{ option_id: string; option_name: string; reason: string }>;
  newly_feasible: Array<{ option_id: string; option_name: string; utility: number }>;
  score_shifts: Array<{
    option_id: string;
    option_name: string;
    old_utility: number;
    new_utility: number;
    delta: number;
  }>;
}

export interface PresetScenario {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  promptText: string;
  model: DecisionModel;
}
