export type TrafficLight = 'green' | 'amber' | 'red' | 'indeterminate';

export type DomainStatus = 'usual' | 'borderline' | 'low' | 'missing' | 'not_applicable';

export interface DomainObservation {
  domain: 'memory' | 'visuospatial' | 'language' | 'calculation' | 'family';
  labelEn: string;
  labelTa: string;
  status: DomainStatus;
  /** Optional explicit human-readable status badge overriding raw DomainStatus key */
  statusLabelEn?: string;
  statusLabelTa?: string;
  score: number;
  maxScore: number;
  /** Domain percentage (score / maxScore * 100), or null when unavailable */
  percentage?: number | null;
  summaryEn: string;
  summaryTa: string;
  isMissingData: boolean;
}

export interface ProcessMeasureNorm {
  key:
    | 'kc_first_touch'
    | 'kc_total_time'
    | 'kc_think_ratio'
    | 'kc_pauses_2s'
    | 'kc_excess_lifts'
    | 'kr_first_touch'
    | 'kr_think_ratio'
    | 'kr_excess_lifts'
    | 'pt_time_before_speak'
    | 'pt_silence_prop'
    | 'pt_pauses_3s';
  task: 'kolam_copy' | 'kolam_recall' | 'picture_talk';
  labelEn: string;
  labelTa: string;
  unit: 'ms' | 'ratio' | 'count';
  maxPoints: number;
  /** Within 1 SD of placeholder elderly reference mean -> full points */
  meanPlus1SdCutoff: number;
  /** Within 2 SD -> half points rounded down; >2 SD -> 0 points */
  meanPlus2SdCutoff: number;
  isPlaceholder: true;
}

export interface ProcessMeasureResult {
  key: ProcessMeasureNorm['key'];
  task: ProcessMeasureNorm['task'];
  labelEn: string;
  labelTa: string;
  unit: ProcessMeasureNorm['unit'];
  rawValue: number | null;
  maxPoints: number;
  earnedPoints: number | null;
  band: 'within_1sd' | 'between_1_2sd' | 'beyond_2sd' | 'unavailable';
  isPlaceholderNorm: true;
}

export interface ScoringWeights {
  kolamCopyChecklistMax: number; // 15
  kolamCopyProcessMax: number; // 10
  immediateMarketMax: number; // 10
  pictureTalkProductMax: number; // 12
  pictureTalkProcessMax: number; // 3
  shopCalculationsMax: number; // 15
  delayedMarketTotalMax: number; // 15
  delayedMarketFreePerItem: number; // 3
  delayedMarketCuePerItem: number; // 1
  kolamRecallChecklistMax: number; // 15
  kolamRecallProcessMax: number; // 5
  /** Legacy fields preserved for v0.1 backward compatibility */
  kolamCopyMax?: number;
  pictureTalkMax?: number;
  changeCountingMax?: number;
  delayedMarketFreeMax?: number;
  kolamRecallMax?: number;
}

export interface ScoringThresholds {
  /** Score strictly below redUpperBound (< 60) => Red */
  redUpperBound: number;
  /** Score strictly below amberUpperBound (60 <= score < 75) => Amber; >= 75 => Green */
  amberUpperBound: number;
  /** Family risk score >= this (3) escalates risk by one level */
  familyUpgradeThreshold: number;
  /** Minimum fraction of participant tasks completed before marking indeterminate */
  minCompletedTaskRatio: number;
  /** Provisional checklist floor (out of 15) considered "normal kolam checklist" for process-based Amber rule */
  normalKolamChecklistMin: number;
  /** Minimum Kolam Copy process measures >2 SD (out of 5) triggering Amber when checklist is normal */
  kolamCopyProcessAbnormalMinCount: number;
}

export interface ScoringConfig {
  version: string;
  isValidated: false;
  prototypeLabel: string;
  scaleMax: 100 | 38;
  weights: ScoringWeights;
  thresholds: ScoringThresholds;
  processNorms: ProcessMeasureNorm[];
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
  /** Effective max score excluding unavailable tasks/measures */
  completedMaxScore: number;
  /** Product performance subtotal (max 82 on Content Pack v0.2) */
  productScore?: number;
  productMaxScore?: number;
  /** App-only behavioural process index (max 18; breakdown already included in participantScore) */
  processIndex?: number | null;
  processMaxScore?: number;
  processAvailableMaxScore?: number;
  processMeasures?: ProcessMeasureResult[];
  /** Separate family risk score 0–8 (Yes = 1, higher = more difficulties) */
  familyScore: number | null;
  familyMaxScore: number;
  familyUnknownCount?: number;
  trafficLight: TrafficLight;
  recommendationEn: string;
  recommendationTa: string;
  nextActionCode: 'routine_care' | 'repeat_6_months' | 'refer_phc' | 'urgent_delirium_review' | 'incomplete_screen';
  /** True when family risk >= 3 escalated Green->Amber or Amber->Red */
  upgradedFromAmberByFamily: boolean;
  escalatedByFamily?: boolean;
  amberTriggersApplied?: string[];
  urgentConfusionTriggered: boolean;
  interpretWithCare: boolean;
  fitnessFlags: FitnessInterpretationFlag[];
  missingTasks: string[];
  domainObservations: DomainObservation[];
  explainableNotesEn: string[];
  explainableNotesTa: string[];
  computedAt: number;
}
