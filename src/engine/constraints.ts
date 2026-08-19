import {
  Criterion,
  CriterionDirection,
  OptionRequirement,
  Resource,
  ConstraintCheckResult,
} from "../types";

/**
 * Validates an option requirement against the available resource value.
 */
export function evaluateConstraint(
  requirement: OptionRequirement,
  criterion: Criterion,
  resource: Resource | undefined,
  currentResourceValues: Record<string, number>
): ConstraintCheckResult {
  const reqVal = requirement.required_value;
  const availVal = resource
    ? (currentResourceValues[resource.id] ?? resource.value)
    : (criterion.target_value ?? reqVal);
  const unit = resource?.unit || criterion.unit || "";
  const isHard = requirement.hard_constraint || criterion.hard_constraint;
  const direction: CriterionDirection = requirement.direction || criterion.direction || "max";

  let satisfied = true;
  let violationReason: string | undefined = undefined;
  let slack = 0;

  if (direction === "max") {
    // Cannot exceed available limit (e.g. Cost <= Budget, Duration <= Timeline)
    slack = availVal - reqVal;
    if (reqVal > availVal) {
      satisfied = false;
      const deficit = reqVal - availVal;
      violationReason = `Requires ${unit}${reqVal.toLocaleString()} which exceeds available ${unit}${availVal.toLocaleString()} (deficit of ${unit}${deficit.toLocaleString()})`;
    }
  } else if (direction === "min") {
    // Requires minimum available (e.g. Needs at least X team members)
    slack = availVal - reqVal;
    if (availVal < reqVal) {
      satisfied = false;
      const deficit = reqVal - availVal;
      violationReason = `Requires ${reqVal.toLocaleString()} ${unit || "units"}, but only ${availVal.toLocaleString()} ${unit || "units"} available (short by ${deficit.toLocaleString()})`;
    }
  } else {
    // Target
    slack = availVal - reqVal;
    // For soft target, usually satisfied unless strict threshold
    if (isHard && Math.abs(slack) > 0) {
      satisfied = false;
      violationReason = `Target requirement ${reqVal} not strictly met (current: ${availVal})`;
    }
  }

  return {
    criterion_id: criterion.id,
    criterion_name: criterion.name,
    is_hard: isHard,
    direction,
    required_value: reqVal,
    available_value: availVal,
    unit,
    satisfied,
    violation_reason: satisfied ? undefined : violationReason,
    slack,
  };
}
