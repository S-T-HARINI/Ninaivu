import type { ScoringConfig } from '../types/scoring';
import { PROVISIONAL_PROCESS_NORMS } from '../constants/processNorms';

/**
 * PROVISIONAL PROTOTYPE SCORING CONFIGURATION (Content Pack v0.2, 8 Dec 2026).
 * Participant score range: 0–100 (82 product + 18 app-only process).
 * Family risk score range: 0–8 (kept separate; Yes = 1 risk point; >= 3 escalates one level).
 * All weights, placeholder process cut-offs, and thresholds require clinical pilot validation.
 */
export const DEFAULT_PROTOTYPE_SCORING_CONFIG: ScoringConfig = {
  version: 'v0.2.0-content-pack-2026-12-08-unvalidated',
  isValidated: false,
  prototypeLabel: 'PROTOTYPE — NOT CLINICALLY VALIDATED (100-Point Content Pack)',
  scaleMax: 100,
  weights: {
    kolamCopyChecklistMax: 15,
    kolamCopyProcessMax: 10,
    immediateMarketMax: 10,
    pictureTalkProductMax: 12,
    pictureTalkProcessMax: 3,
    shopCalculationsMax: 15,
    delayedMarketTotalMax: 15,
    delayedMarketFreePerItem: 3,
    delayedMarketCuePerItem: 1,
    kolamRecallChecklistMax: 15,
    kolamRecallProcessMax: 5,
  },
  thresholds: {
    redUpperBound: 60,
    amberUpperBound: 75,
    familyUpgradeThreshold: 3,
    minCompletedTaskRatio: 0.5,
    normalKolamChecklistMin: 12,
    kolamCopyProcessAbnormalMinCount: 3,
  },
  processNorms: PROVISIONAL_PROCESS_NORMS,
  updatedAt: 0,
};

/**
 * Archived 38-point prototype configuration preserved solely for reading/identifying
 * historical v0.1.x assessment records without silently reinterpreting them.
 */
export const LEGACY_V1_38PT_SCORING_CONFIG: ScoringConfig = {
  version: 'v0.1.0-prototype-unvalidated',
  isValidated: false,
  prototypeLabel: 'PROTOTYPE — NOT CLINICALLY VALIDATED (Archived 38-Point Draft)',
  scaleMax: 38,
  weights: {
    kolamCopyChecklistMax: 8,
    kolamCopyProcessMax: 0,
    immediateMarketMax: 5,
    pictureTalkProductMax: 6,
    pictureTalkProcessMax: 0,
    shopCalculationsMax: 6,
    delayedMarketTotalMax: 5,
    delayedMarketFreePerItem: 1,
    delayedMarketCuePerItem: 0.5,
    kolamRecallChecklistMax: 8,
    kolamRecallProcessMax: 0,
    kolamCopyMax: 8,
    pictureTalkMax: 6,
    changeCountingMax: 6,
    delayedMarketFreeMax: 5,
    kolamRecallMax: 8,
  },
  thresholds: {
    redUpperBound: 18,
    amberUpperBound: 26,
    familyUpgradeThreshold: 2,
    minCompletedTaskRatio: 0.5,
    normalKolamChecklistMin: 6,
    kolamCopyProcessAbnormalMinCount: 3,
  },
  processNorms: [],
  updatedAt: 0,
};
