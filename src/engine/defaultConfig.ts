import type { ScoringConfig } from '../types/scoring';

/**
 * EXAMPLE / PLACEHOLDER SCORING CONFIGURATION ONLY.
 * Intended participant score range: 0–38. Family score range: 0–8.
 * Exact per-task allocations and ROC-based cut-offs require clinical pilot validation.
 */
export const DEFAULT_PROTOTYPE_SCORING_CONFIG: ScoringConfig = {
  version: 'v0.1.0-prototype-unvalidated',
  isValidated: false,
  prototypeLabel: 'PROTOTYPE — NOT CLINICALLY VALIDATED (Example Weights)',
  weights: {
    kolamCopyMax: 8,
    immediateMarketMax: 5,
    pictureTalkMax: 6,
    changeCountingMax: 6,
    delayedMarketFreeMax: 5,
    delayedMarketCuePerItem: 0.5,
    kolamRecallMax: 8,
  },
  thresholds: {
    redUpperBound: 18,
    amberUpperBound: 26,
    familyUpgradeThreshold: 2,
    minCompletedTaskRatio: 0.5,
  },
  updatedAt: 0,
};
