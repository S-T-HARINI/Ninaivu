export type TrafficLight = 'green' | 'amber' | 'red' | 'indeterminate';

export type DomainStatus = 'usual' | 'borderline' | 'low' | 'missing' | 'not_applicable';

export interface DomainObservation {
  domain: 'memory' | 'visuospatial' | 'language' | 'calculation' | 'family';
  labelEn: string;
  labelTa: string;
  status: DomainStatus;
  /** Optional explicit human-readable status badge overriding raw DomainStatus key (e.g., family risk direction) */
  statusLabelEn?: string;
  statusLabelTa?: string;
  score: number;
  maxScore: number;
  summaryEn: string;
  summaryTa: string;
  isMissingData: boolean;
}

export interface ScoringWeights {
  kolamCopyMax: number; // e.g., 8
  immediateMarketMax: number; // e.g., 5
  pictureTalkMax: number; // e.g., 6
  changeCountingMax: number; // e.g., 6
  delayedMarketFreeMax: number; // e.g., 5 (plus partial cue weight)
  delayedMarketCuePerItem: number; // e.g., 0.5 (capped within delayed memory)
  kolamRecallMax: number; // e.g., 8
}

export interface ScoringThresholds {
  /** Below lowerCutOff => Red (refer), unless overridden */
  redUpperBound: number;
  /** Between redUpperBound and amberUpperBound => Amber (repeat) */
  amberUpperBound: number;
  /** Family score >= this upgrades Amber to Red */
  familyUpgradeThreshold: number;
  /** Minimum fraction of participant tasks completed before marking indeterminate */
  minCompletedTaskRatio: number;
}

export interface ScoringConfig {
  version: string;
  isValidated: false;
  prototypeLabel: string;
  weights: ScoringWeights;
  thresholds: ScoringThresholds;
  updatedAt: number;
}

export interface FitnessInterpretationFlag {
  code: 'vision_limitation' | 'hearing_limitation' | 'motor_limitation' | 'sudden_confusion';
  labelEn: string;
  labelTa: string;
  severity: 'caution' | 'urgent';
}

export interface ScreeningResult {
  studyId: string;
  scoringVersion: string;
  isPrototypeUnvalidated: true;
  participantScore: number;
  participantMaxScore: number;
  /** Effective max score excluding unavailable tasks (never silently treated as normal) */
  completedMaxScore: number;
  familyScore: number | null;
  familyMaxScore: number;
  /** Number of informant items endorsing forgetting/difficulties (0–8; used for >= 2 Amber-to-Red override) */
  familyDifficultiesCount?: number | null;
  trafficLight: TrafficLight;
  recommendationEn: string;
  recommendationTa: string;
  nextActionCode: 'routine_care' | 'repeat_6_months' | 'refer_phc' | 'urgent_delirium_review' | 'incomplete_screen';
  upgradedFromAmberByFamily: boolean;
  urgentConfusionTriggered: boolean;
  interpretWithCare: boolean;
  fitnessFlags: FitnessInterpretationFlag[];
  missingTasks: string[];
  domainObservations: DomainObservation[];
  explainableNotesEn: string[];
  explainableNotesTa: string[];
  computedAt: number;
}
