import type { ParticipantDemographics } from '../types/common';
import type {
  ScreeningSession,
  ScreeningStepId,
  SessionState,
  TaskKey,
} from '../types/session';
import { ROUTES } from '../constants/routes';
import { generateSessionUuid } from '../utils/idGenerator';

export const SCREENING_STEP_ORDER: ScreeningStepId[] = [
  'new_person',
  'consent',
  'fitness_check',
  'practice',
  'kolam_copy',
  'market_list',
  'picture_talk',
  'change_counting',
  'kolam_recall',
  'delayed_recall',
  'family_questions',
  'results',
  'referral_slip',
];

export const STEP_TO_ROUTE: Record<ScreeningStepId, string> = {
  new_person: ROUTES.NEW_PERSON,
  consent: ROUTES.CONSENT,
  fitness_check: ROUTES.FITNESS_CHECK,
  practice: ROUTES.PRACTICE,
  kolam_copy: ROUTES.KOLAM_COPY,
  market_list: ROUTES.MARKET_LIST,
  picture_talk: ROUTES.PICTURE_TALK,
  change_counting: ROUTES.CHANGE_COUNTING,
  delayed_recall: ROUTES.DELAYED_RECALL,
  kolam_recall: ROUTES.KOLAM_RECALL,
  family_questions: ROUTES.FAMILY_QUESTIONS,
  results: ROUTES.RESULTS,
  referral_slip: ROUTES.REFERRAL_SLIP,
};

export function createNewScreeningSession(params: {
  workerId: string;
  demographics: ParticipantDemographics;
  isDemo: boolean;
  isPracticeOnly?: boolean;
}): ScreeningSession {
  const now = Date.now();
  return {
    id: generateSessionUuid(),
    studyId: params.demographics.studyId,
    workerId: params.workerId,
    isDemo: params.isDemo,
    isPracticeOnly: Boolean(params.isPracticeOnly),
    state: 'consent_pending',
    currentStep: 'consent',
    createdAt: now,
    updatedAt: now,
    startedAt: now,
    totalPausedMs: 0,
    demographics: params.demographics,
    taskStatuses: {
      kolam_copy: 'pending',
      market_list: 'pending',
      picture_talk: 'pending',
      change_counting: 'pending',
      delayed_recall: 'pending',
      kolam_recall: 'pending',
      family_questions: params.demographics.familyMemberPresent ? 'pending' : 'unavailable',
    },
  };
}

export function pauseSession(session: ScreeningSession, nowMs: number = Date.now()): ScreeningSession {
  if (session.state === 'paused') return session;
  return {
    ...session,
    state: 'paused',
    lastPausedAt: nowMs,
    updatedAt: nowMs,
  };
}

export function resumeSession(session: ScreeningSession, nowMs: number = Date.now()): ScreeningSession {
  if (session.state !== 'paused') return session;
  const pausedDelta = session.lastPausedAt ? Math.max(0, nowMs - session.lastPausedAt) : 0;
  const resumedState: SessionState =
    session.currentStep === 'consent'
      ? 'consent_pending'
      : session.currentStep === 'fitness_check'
        ? 'fitness_check'
        : session.currentStep === 'practice'
          ? 'practice'
          : 'in_progress';

  return {
    ...session,
    state: resumedState,
    totalPausedMs: session.totalPausedMs + pausedDelta,
    lastPausedAt: undefined,
    updatedAt: nowMs,
  };
}

export function getNextStepAfter(
  currentStep: ScreeningStepId,
  session: ScreeningSession,
): ScreeningStepId {
  // Handle historical pre-update paused sessions safely if delayed_recall already ran before kolam_recall
  if (
    currentStep === 'kolam_recall' &&
    (session.taskStatuses.delayed_recall === 'completed' ||
      session.taskStatuses.delayed_recall === 'skipped')
  ) {
    return session.demographics.familyMemberPresent ? 'family_questions' : 'results';
  }
  if (currentStep === 'delayed_recall' && !session.demographics.familyMemberPresent) {
    return 'results';
  }
  const idx = SCREENING_STEP_ORDER.indexOf(currentStep);
  if (idx === -1 || idx >= SCREENING_STEP_ORDER.length - 1) {
    return 'results';
  }
  return SCREENING_STEP_ORDER[idx + 1];
}

export function markTaskStatus(
  session: ScreeningSession,
  taskKey: TaskKey,
  status: 'completed' | 'skipped' | 'unavailable',
): ScreeningSession {
  return {
    ...session,
    updatedAt: Date.now(),
    taskStatuses: {
      ...session.taskStatuses,
      [taskKey]: status,
    },
  };
}

/**
 * Computes active elapsed screening duration in ms, excluding intentional pauses.
 */
export function getActiveElapsedMs(session: ScreeningSession, nowMs: number = Date.now()): number {
  const endMs = session.completedAt ?? nowMs;
  const currentPauseMs =
    session.state === 'paused' && session.lastPausedAt
      ? Math.max(0, nowMs - session.lastPausedAt)
      : 0;
  return Math.max(0, endMs - session.startedAt - session.totalPausedMs - currentPauseMs);
}
