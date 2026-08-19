import { Criterion, ImportanceLevel, CriterionDirection } from "../types";

export const IMPORTANCE_WEIGHTS: Record<ImportanceLevel, number> = {
  high: 0.5,
  medium: 0.3,
  low: 0.2,
};

/**
 * Normalizes categorical weights so they sum to exactly 1.0.
 */
export function calculateNormalizedWeights(criteria: Criterion[]): Map<string, number> {
  const weightMap = new Map<string, number>();
  if (!criteria || criteria.length === 0) return weightMap;

  let totalRawWeight = 0;
  for (const criterion of criteria) {
    const raw = IMPORTANCE_WEIGHTS[criterion.importance] ?? 0.3;
    totalRawWeight += raw;
  }

  if (totalRawWeight === 0) {
    const equalWeight = 1 / criteria.length;
    for (const c of criteria) {
      weightMap.set(c.id, equalWeight);
    }
    return weightMap;
  }

  for (const criterion of criteria) {
    const raw = IMPORTANCE_WEIGHTS[criterion.importance] ?? 0.3;
    weightMap.set(criterion.id, raw / totalRawWeight);
  }

  return weightMap;
}

/**
 * Calculates deterministic satisfaction (0.0 to 1.0) for a criterion value.
 *
 * @param requiredValue The value required or provided by the option
 * @param availableValue The currently available limit/capacity from resources
 * @param direction "max" (lower is better, cannot exceed), "min" (higher is better, must meet), "target"
 * @param isResourceBound Whether this directly measures resource consumption
 */
export function calculateSatisfaction(
  requiredValue: number,
  availableValue: number,
  direction: CriterionDirection,
  isResourceBound: boolean = true
): { satisfaction: number; explanation: string } {
  // Guard against NaN/undefined
  const req = Number.isFinite(requiredValue) ? requiredValue : 0;
  const avail = Number.isFinite(availableValue) ? availableValue : 1;

  if (direction === "max") {
    // For maximum limits (like Budget or Timeline):
    // If it's resource bound, available is the upper ceiling.
    // An option consuming less resource has higher satisfaction (more headroom left).
    if (isResourceBound) {
      if (avail <= 0) {
        return { satisfaction: 0, explanation: "No available resource capacity" };
      }
      if (req > avail) {
        // Exceeds available limit
        const deficitRatio = Math.max(0, 1 - (req - avail) / avail);
        return {
          satisfaction: Math.max(0, Math.min(1, deficitRatio * 0.4)),
          explanation: `Exceeds available limit by ${(req - avail).toLocaleString()}`,
        };
      }
      // Feasible: satisfaction is higher when consuming a smaller fraction of budget/time
      // Headroom bonus: leaving 50% budget is more satisfying than using 99%
      const usageRatio = req / avail;
      const satisfaction = Math.max(0, Math.min(1, 1 - usageRatio * 0.5));
      return {
        satisfaction: Number(satisfaction.toFixed(4)),
        explanation: `Uses ${(usageRatio * 100).toFixed(0)}% of limit (${(avail - req).toLocaleString()} headroom)`,
      };
    } else {
      // Non-resource max criterion (e.g. Risk score 1..5 where 1 is best)
      // Lower requiredValue is better
      const satisfaction = Math.max(0, Math.min(1, Math.max(0, 1 - req / (avail || 5))));
      return {
        satisfaction: Number(satisfaction.toFixed(4)),
        explanation: `Metric value ${req}`,
      };
    }
  } else if (direction === "min") {
    // For minimum requirements (e.g. Team size, or Quality level):
    // Option requires `req`. Available is `avail`.
    if (avail >= req) {
      // Met or exceeded
      const buffer = avail - req;
      const satisfaction = Math.min(1.0, 0.85 + Math.min(0.15, buffer * 0.05));
      return {
        satisfaction: Number(satisfaction.toFixed(4)),
        explanation: `Meets requirement with ${buffer} surplus`,
      };
    } else {
      // Shortfall
      const satisfaction = req > 0 ? Math.max(0, (avail / req) * 0.5) : 0;
      return {
        satisfaction: Number(satisfaction.toFixed(4)),
        explanation: `Shortfall of ${req - avail}`,
      };
    }
  } else {
    // Target direction
    const diff = Math.abs(req - avail);
    const denominator = Math.max(avail, 1);
    const satisfaction = Math.max(0, 1 - diff / denominator);
    return {
      satisfaction: Number(satisfaction.toFixed(4)),
      explanation: `Deviation from target: ${diff.toLocaleString()}`,
    };
  }
}
