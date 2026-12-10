import type { ParticipantDemographics } from './common';
import type {
  ChangeCountingResult,
  ConsentRecord,
  DelayedMarketRecallResult,
  FamilyQuestionnaireResult,
  FitnessCheckData,
  MarketListResult,
  PracticeResult,
} from './assessment';
import type { KolamTaskData } from './kolam';
import type { PictureTalkResult } from './speech';
import type { ScreeningResult } from './scoring';

export type SessionState =
  | 'created'
  | 'consent_pending'
  | 'fitness_check'
  | 'practice'
  | 'in_progress'
  | 'paused'
  | 'completed'
  | 'incomplete'
  | 'referred'
  | 'follow_up_pending';

export type ScreeningStepId =
  | 'new_person'
  | 'consent'
  | 'fitness_check'
  | 'practice'
  | 'kolam_copy'
  | 'market_list'
  | 'picture_talk'
  | 'change_counting'
  | 'delayed_recall'
  | 'kolam_recall'
  | 'family_questions'
  | 'results'
  | 'referral_slip';

export type TaskKey =
  | 'kolam_copy'
  | 'market_list'
  | 'picture_talk'
  | 'change_counting'
  | 'delayed_recall'
  | 'kolam_recall'
  | 'family_questions';

export type TaskStatus = 'pending' | 'completed' | 'skipped' | 'unavailable';

export interface ScreeningSession {
  id: string;
  studyId: string;
  workerId: string;
  workerNameSnapshot?: string;
  isDemo: boolean;
  isPracticeOnly: boolean;
  state: SessionState;
  currentStep: ScreeningStepId;
  createdAt: number;
  updatedAt: number;
  startedAt: number;
  completedAt?: number;
  /** Accumulated pause duration in ms so active screening time excludes intentional pauses */
  totalPausedMs: number;
  lastPausedAt?: number;
  demographics: ParticipantDemographics;
  consent?: ConsentRecord;
  fitnessCheck?: FitnessCheckData;
  practice?: PracticeResult;
  taskStatuses: Record<TaskKey, TaskStatus>;
  kolamCopy?: KolamTaskData;
  marketList?: MarketListResult;
  pictureTalk?: PictureTalkResult;
  changeCounting?: ChangeCountingResult;
  delayedRecall?: DelayedMarketRecallResult;
  kolamRecall?: KolamTaskData;
  familyQuestions?: FamilyQuestionnaireResult;
  result?: ScreeningResult;
}
