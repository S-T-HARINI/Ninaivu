import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { useSettings } from './SettingsContext';
import {
  deleteSessionById,
  listExistingStudyIds,
  loadSessionEncrypted,
  saveSessionEncrypted,
} from '../db/sessionRepo';
import { saveKolamTaskSeparated } from '../db/kolamRepo';
import { saveSpeechAudioIfPermitted, saveSpeechFeaturesEncrypted } from '../db/speechRepo';
import { saveResultEncrypted } from '../db/resultRepo';
import { saveFollowUpEncrypted } from '../db/followupRepo';
import { getActiveScoringConfig } from '../db/scoringConfigRepo';
import { evaluateScreeningSession } from '../engine/assessmentEngine';
import {
  createNewScreeningSession,
  getNextStepAfter,
  markTaskStatus,
  pauseSession,
  resumeSession,
} from '../session/sessionStateMachine';
import { calculateSixMonthFollowUpIso } from '../utils/dateUtils';
import { generateStudyId } from '../utils/idGenerator';
import type { ParticipantDemographics } from '../types/common';
import type { ScreeningSession, ScreeningStepId, TaskKey } from '../types/session';
import type {
  ChangeCountingResult,
  ConsentRecord,
  DelayedMarketRecallResult,
  FamilyQuestionnaireResult,
  FitnessCheckData,
  MarketListResult,
  PracticeResult,
} from '../types/assessment';
import type { KolamTaskData } from '../types/kolam';
import type { PictureTalkResult } from '../types/speech';
import type { ScreeningResult } from '../types/scoring';

const ACTIVE_SESSION_KEY = 'ninaivu_active_session_id';

interface ScreeningContextValue {
  activeSession: ScreeningSession | null;
  isScreeningActive: boolean;
  startNewScreening: (demographics: ParticipantDemographics) => Promise<ScreeningSession>;
  startPracticeOnlySession: () => ScreeningSession;
  resumeExistingSession: (sessionId: string) => Promise<ScreeningSession | null>;
  saveConsentAndAdvance: (consent: ConsentRecord) => Promise<void>;
  declineConsentAndDiscard: () => Promise<void>;
  saveFitnessAndAdvance: (fitness: FitnessCheckData) => Promise<{ suddenConfusion: boolean }>;
  savePracticeAndAdvance: (practice: PracticeResult) => Promise<void>;
  saveKolamCopyAndAdvance: (data: KolamTaskData) => Promise<void>;
  saveMarketListAndAdvance: (data: MarketListResult) => Promise<void>;
  savePictureTalkAndAdvance: (
    data: PictureTalkResult,
    rawBlob?: Blob,
  ) => Promise<void>;
  saveChangeCountingAndAdvance: (data: ChangeCountingResult) => Promise<void>;
  saveDelayedRecallAndAdvance: (data: DelayedMarketRecallResult) => Promise<void>;
  saveKolamRecallAndAdvance: (data: KolamTaskData) => Promise<void>;
  saveFamilyQuestionsAndAdvance: (data: FamilyQuestionnaireResult) => Promise<void>;
  skipCurrentTask: (taskKey: TaskKey, currentStep: ScreeningStepId) => Promise<ScreeningStepId>;
  pauseActiveScreening: () => Promise<void>;
  resumeActiveScreening: () => Promise<void>;
  cancelActiveScreening: () => Promise<void>;
  computeAndPersistResult: () => Promise<ScreeningResult | null>;
  scheduleFollowUpAction: (type: 'repeat' | 'referral') => Promise<void>;
  clearActiveSessionFromMemory: () => void;
}

const ScreeningContext = createContext<ScreeningContextValue | null>(null);

export const ScreeningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { dek, workerId, account } = useAuth();
  const { settings } = useSettings();
  const [activeSession, setActiveSession] = useState<ScreeningSession | null>(null);
  const effectiveDemoMode = settings.demoModeEnabled;

  // Recover in-progress screening after browser refresh once worker unlocks/logs in
  useEffect(() => {
    if (!dek || activeSession) return;
    try {
      const savedId = sessionStorage.getItem(ACTIVE_SESSION_KEY);
      if (savedId) {
        void loadSessionEncrypted(dek, savedId).then((loaded) => {
          if (loaded && loaded.state !== 'completed' && loaded.state !== 'referred') {
            setActiveSession(loaded);
          }
        });
      }
    } catch {
      // Ignore storage error
    }
  }, [dek, activeSession]);

  const persistSession = useCallback(
    async (next: ScreeningSession) => {
      setActiveSession(next);
      if (!next.isPracticeOnly && dek) {
        await saveSessionEncrypted(dek, next);
        try {
          sessionStorage.setItem(ACTIVE_SESSION_KEY, next.id);
        } catch {
          // Ignore
        }
      }
    },
    [dek],
  );

  const startNewScreening = useCallback(
    async (demographics: ParticipantDemographics) => {
      const existingIds = await listExistingStudyIds(true);
      const studyId = demographics.studyId || generateStudyId(existingIds);
      const session = createNewScreeningSession({
        workerId: workerId ?? 'W-07',
        demographics: { ...demographics, studyId },
        isDemo: effectiveDemoMode,
        isPracticeOnly: false,
      });
      if (account?.fullName) {
        session.workerNameSnapshot = account.fullName;
      }
      await persistSession(session);
      return session;
    },
    [workerId, account?.fullName, effectiveDemoMode, persistSession],
  );

  const startPracticeOnlySession = useCallback(() => {
    const session = createNewScreeningSession({
      workerId: workerId ?? 'W-07',
      demographics: {
        studyId: 'PRACTICE',
        age: 65,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: false,
      },
      isDemo: true,
      isPracticeOnly: true,
    });
    session.state = 'practice';
    session.currentStep = 'practice';
    setActiveSession(session);
    return session;
  }, [workerId]);

  const resumeExistingSession = useCallback(
    async (sessionId: string) => {
      if (!dek) return null;
      const loaded = await loadSessionEncrypted(dek, sessionId);
      if (!loaded) return null;
      const resumed = resumeSession(loaded);
      await persistSession(resumed);
      return resumed;
    },
    [dek, persistSession],
  );

  const saveConsentAndAdvance = useCallback(
    async (consent: ConsentRecord) => {
      if (!activeSession) return;
      await persistSession({
        ...activeSession,
        consent,
        state: 'fitness_check',
        currentStep: 'fitness_check',
        updatedAt: Date.now(),
      });
    },
    [activeSession, persistSession],
  );

  const declineConsentAndDiscard = useCallback(async () => {
    if (!activeSession) return;
    if (!activeSession.isPracticeOnly) {
      await deleteSessionById(activeSession.id);
    }
    try {
      sessionStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
      // Ignore
    }
    setActiveSession(null);
  }, [activeSession]);

  const saveFitnessAndAdvance = useCallback(
    async (fitness: FitnessCheckData) => {
      const suddenConfusion = !fitness.alertUsualSelf;
      if (!activeSession) return { suddenConfusion };
      if (suddenConfusion) {
        const updated: ScreeningSession = {
          ...activeSession,
          fitnessCheck: fitness,
          state: 'referred',
          currentStep: 'results',
          completedAt: Date.now(),
          updatedAt: Date.now(),
        };
        const config = await getActiveScoringConfig();
        const result = evaluateScreeningSession(updated, config);
        updated.result = result;
        await persistSession(updated);
        if (dek && !updated.isPracticeOnly) {
          await saveResultEncrypted(dek, updated.id, updated.isDemo, result);
        }
        return { suddenConfusion: true };
      }

      await persistSession({
        ...activeSession,
        fitnessCheck: fitness,
        state: 'practice',
        currentStep: 'practice',
        updatedAt: Date.now(),
      });
      return { suddenConfusion: false };
    },
    [activeSession, dek, persistSession],
  );

  const savePracticeAndAdvance = useCallback(
    async (practice: PracticeResult) => {
      if (!activeSession) return;
      if (activeSession.isPracticeOnly) {
        setActiveSession(null);
        return;
      }
      await persistSession({
        ...activeSession,
        practice,
        state: 'in_progress',
        currentStep: 'kolam_copy',
        updatedAt: Date.now(),
      });
    },
    [activeSession, persistSession],
  );

  const saveKolamCopyAndAdvance = useCallback(
    async (data: KolamTaskData) => {
      if (!activeSession) return;
      let next = markTaskStatus(activeSession, 'kolam_copy', 'completed');
      next = {
        ...next,
        kolamCopy: data,
        currentStep: 'market_list',
        updatedAt: Date.now(),
      };
      if (dek && !next.isPracticeOnly) {
        await saveKolamTaskSeparated(dek, next.id, next.studyId, next.isDemo, 'copy', data);
      }
      await persistSession(next);
    },
    [activeSession, dek, persistSession],
  );

  const saveMarketListAndAdvance = useCallback(
    async (data: MarketListResult) => {
      if (!activeSession) return;
      let next = markTaskStatus(activeSession, 'market_list', 'completed');
      next = {
        ...next,
        marketList: data,
        currentStep: 'picture_talk',
        updatedAt: Date.now(),
      };
      await persistSession(next);
    },
    [activeSession, persistSession],
  );

  const savePictureTalkAndAdvance = useCallback(
    async (data: PictureTalkResult, rawBlob?: Blob) => {
      if (!activeSession) return;
      let enriched = { ...data };
      if (dek && !activeSession.isPracticeOnly) {
        if (data.speechFeatures) {
          await saveSpeechFeaturesEncrypted(
            dek,
            activeSession.id,
            activeSession.studyId,
            activeSession.isDemo,
            data.speechFeatures,
          );
        }
        if (rawBlob && activeSession.consent?.voiceRecordingConsented && settings.retainRawAudioWithConsent) {
          const buf = await rawBlob.arrayBuffer();
          const audioId = await saveSpeechAudioIfPermitted(dek, {
            sessionId: activeSession.id,
            studyId: activeSession.studyId,
            isDemo: activeSession.isDemo,
            voiceConsent: true,
            retentionPolicyEnabled: settings.retainRawAudioWithConsent,
            mimeType: data.mimeType || 'audio/webm',
            audioBuffer: buf,
          });
          if (audioId) {
            enriched = { ...enriched, audioStoredLocally: true, audioRecordId: audioId };
          }
        }
      }

      let next = markTaskStatus(activeSession, 'picture_talk', 'completed');
      next = {
        ...next,
        pictureTalk: enriched,
        currentStep: 'change_counting',
        updatedAt: Date.now(),
      };
      await persistSession(next);
    },
    [activeSession, dek, settings.retainRawAudioWithConsent, persistSession],
  );

  const saveChangeCountingAndAdvance = useCallback(
    async (data: ChangeCountingResult) => {
      if (!activeSession) return;
      let next = markTaskStatus(activeSession, 'change_counting', 'completed');
      next = {
        ...next,
        changeCounting: data,
        currentStep: getNextStepAfter('change_counting', next),
        updatedAt: Date.now(),
      };
      await persistSession(next);
    },
    [activeSession, persistSession],
  );

  const saveDelayedRecallAndAdvance = useCallback(
    async (data: DelayedMarketRecallResult) => {
      if (!activeSession) return;
      let next = markTaskStatus(activeSession, 'delayed_recall', 'completed');
      next = {
        ...next,
        delayedRecall: data,
        currentStep: getNextStepAfter('delayed_recall', next),
        updatedAt: Date.now(),
      };
      await persistSession(next);
    },
    [activeSession, persistSession],
  );

  const saveKolamRecallAndAdvance = useCallback(
    async (data: KolamTaskData) => {
      if (!activeSession) return;
      let next = markTaskStatus(activeSession, 'kolam_recall', 'completed');
      const nextStep = getNextStepAfter('kolam_recall', next);
      next = {
        ...next,
        kolamRecall: data,
        currentStep: nextStep,
        updatedAt: Date.now(),
      };
      if (dek && !next.isPracticeOnly) {
        await saveKolamTaskSeparated(dek, next.id, next.studyId, next.isDemo, 'recall', data);
      }
      await persistSession(next);
    },
    [activeSession, dek, persistSession],
  );

  const saveFamilyQuestionsAndAdvance = useCallback(
    async (data: FamilyQuestionnaireResult) => {
      if (!activeSession) return;
      let next = markTaskStatus(
        activeSession,
        'family_questions',
        data.available ? 'completed' : 'unavailable',
      );
      next = {
        ...next,
        familyQuestions: data,
        currentStep: 'results',
        updatedAt: Date.now(),
      };
      await persistSession(next);
    },
    [activeSession, persistSession],
  );

  const skipCurrentTask = useCallback(
    async (taskKey: TaskKey, currentStep: ScreeningStepId) => {
      if (!activeSession) return 'results' as ScreeningStepId;
      let next = markTaskStatus(activeSession, taskKey, 'skipped');
      const nextStep = getNextStepAfter(currentStep, next);
      next = {
        ...next,
        currentStep: nextStep,
        updatedAt: Date.now(),
      };
      await persistSession(next);
      return nextStep;
    },
    [activeSession, persistSession],
  );

  const pauseActiveScreening = useCallback(async () => {
    if (!activeSession) return;
    const paused = pauseSession(activeSession);
    await persistSession(paused);
  }, [activeSession, persistSession]);

  const resumeActiveScreening = useCallback(async () => {
    if (!activeSession) return;
    const resumed = resumeSession(activeSession);
    await persistSession(resumed);
  }, [activeSession, persistSession]);

  const cancelActiveScreening = useCallback(async () => {
    if (!activeSession) return;
    if (!activeSession.isPracticeOnly && dek) {
      await persistSession({
        ...activeSession,
        state: 'incomplete',
        completedAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    try {
      sessionStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
      // Ignore
    }
    setActiveSession(null);
  }, [activeSession, dek, persistSession]);

  const computeAndPersistResult = useCallback(async () => {
    if (!activeSession) return null;
    if (activeSession.result) return activeSession.result;

    const config = await getActiveScoringConfig();
    const result = evaluateScreeningSession(activeSession, config);
    const nextState =
      result.trafficLight === 'red'
        ? 'referred'
        : result.trafficLight === 'amber'
          ? 'follow_up_pending'
          : result.trafficLight === 'indeterminate'
            ? 'incomplete'
            : 'completed';

    const updated: ScreeningSession = {
      ...activeSession,
      state: nextState,
      completedAt: activeSession.completedAt ?? Date.now(),
      updatedAt: Date.now(),
      result,
    };

    await persistSession(updated);
    if (dek && !updated.isPracticeOnly) {
      await saveResultEncrypted(dek, updated.id, updated.isDemo, result);
    }
    return result;
  }, [activeSession, dek, persistSession]);

  const scheduleFollowUpAction = useCallback(
    async (type: 'repeat' | 'referral') => {
      if (!activeSession || !dek || activeSession.isPracticeOnly) return;
      const result = activeSession.result ?? (await computeAndPersistResult());
      if (!result) return;

      const now = Date.now();
      const dueDateIso =
        type === 'repeat'
          ? calculateSixMonthFollowUpIso(now)
          : new Date(now).toISOString().slice(0, 10);

      await saveFollowUpEncrypted(dek, {
        id: `${activeSession.id}_${type}`,
        sessionId: activeSession.id,
        studyId: activeSession.studyId,
        workerId: activeSession.workerId,
        workerNameSnapshot: activeSession.workerNameSnapshot,
        isDemo: activeSession.isDemo,
        type,
        status: 'pending',
        dueDateIso,
        createdAt: now,
        updatedAt: now,
        areaLabel: activeSession.demographics.areaLabel,
        reasonSummaryEn: result.recommendationEn,
        reasonSummaryTa: result.recommendationTa,
        fitnessFlagsSummary:
          result.fitnessFlags.map((f) => f.labelEn).join(', ') || undefined,
      });

      await persistSession({
        ...activeSession,
        state: type === 'referral' ? 'referred' : 'follow_up_pending',
        updatedAt: now,
      });
    },
    [activeSession, dek, computeAndPersistResult, persistSession],
  );

  const clearActiveSessionFromMemory = useCallback(() => {
    try {
      sessionStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
      // Ignore
    }
    setActiveSession(null);
  }, []);

  return (
    <ScreeningContext.Provider
      value={{
        activeSession,
        isScreeningActive: Boolean(
          activeSession &&
            !activeSession.isPracticeOnly &&
            activeSession.state !== 'completed' &&
            activeSession.state !== 'referred',
        ),
        startNewScreening,
        startPracticeOnlySession,
        resumeExistingSession,
        saveConsentAndAdvance,
        declineConsentAndDiscard,
        saveFitnessAndAdvance,
        savePracticeAndAdvance,
        saveKolamCopyAndAdvance,
        saveMarketListAndAdvance,
        savePictureTalkAndAdvance,
        saveChangeCountingAndAdvance,
        saveDelayedRecallAndAdvance,
        saveKolamRecallAndAdvance,
        saveFamilyQuestionsAndAdvance,
        skipCurrentTask,
        pauseActiveScreening,
        resumeActiveScreening,
        cancelActiveScreening,
        computeAndPersistResult,
        scheduleFollowUpAction,
        clearActiveSessionFromMemory,
      }}
    >
      {children}
    </ScreeningContext.Provider>
  );
};

export function useScreening(): ScreeningContextValue {
  const ctx = useContext(ScreeningContext);
  if (!ctx) throw new Error('useScreening must be used inside ScreeningProvider');
  return ctx;
}
