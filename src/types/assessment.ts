export interface ConsentRecord {
  participantConsented: boolean;
  familyMemberConsented: boolean | null;
  audioPlayedCount: number;
  voiceRecordingConsented: boolean;
  consentedAt: number;
}

export type VisionStatus = 'yes' | 'glasses' | 'no';
export type HearingStatus = 'yes' | 'aid' | 'no';
export type HandDrawingStatus = 'yes' | 'difficulty' | 'no';

export interface FitnessCheckData {
  vision: VisionStatus;
  hearing: HearingStatus;
  fingerDrawing: HandDrawingStatus;
  alertUsualSelf: boolean;
  checkedAt: number;
}

export interface PracticeResult {
  dotJoinCompleted: boolean;
  mangoSelected: boolean;
  workerConfirmedUnderstood: boolean;
  completedAt: number;
}

export interface MarketItemTrial {
  trialNumber: 1 | 2;
  recalledItemIds: string[];
  omittedItemIds: string[];
  responseDurationMs: number;
}

export interface MarketListResult {
  trials: MarketItemTrial[];
  bestTrialRecallCount: number;
  audioPlayedCount: number;
  voiceRecordingId?: string;
  completedAt: number;
}

export interface ChangeProblemAttempt {
  problemId: string;
  itemNameEn: string;
  itemNameTa: string;
  priceRupees: number;
  paidRupees: number;
  expectedChangeRupees: number;
  selectedDenominations: number[];
  submittedTotalRupees: number;
  isCorrect: boolean;
  attempts: number;
  tapCount?: number;
  removalCount?: number;
  problemMaxScore?: number;
  responseDurationMs: number;
}

export interface ChangeCountingResult {
  problems: ChangeProblemAttempt[];
  correctCount: number;
  totalResponseDurationMs: number;
  completedAt: number;
}

export interface CuedRecognitionChoice {
  itemId: string;
  selectedItemId: string;
  isCorrect: boolean;
}

export interface DelayedMarketRecallResult {
  freeRecalledItemIds: string[];
  omittedItemIds: string[];
  cuedRecognitionChoices: CuedRecognitionChoice[];
  freeRecallDurationMs: number;
  totalDurationMs: number;
  /** Elapsed ms from end of Screen 9 market learning to start of Screen 12 delayed recall (informational only; not scored) */
  delaySinceMarketLearningMs?: number;
  completedAt: number;
}

export type FamilyAnswerValue = 'yes' | 'no' | 'dont_know' | 'not_applicable';

export interface FamilyQuestionAnswer {
  questionId: string;
  answer: FamilyAnswerValue;
}

export interface FamilyQuestionnaireResult {
  available: boolean;
  unavailableReason?: 'no_family_member' | 'skipped' | 'declined' | 'all_unknown';
  answers: FamilyQuestionAnswer[];
  /** Number of difficulty-endorsed responses out of 8 (each scores 0 points toward family score) */
  yesCount: number;
  answeredCount: number;
  completedAt: number;
}
