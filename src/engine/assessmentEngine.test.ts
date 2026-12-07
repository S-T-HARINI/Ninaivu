import { describe, expect, it } from 'vitest';
import { evaluateScreeningSession } from './assessmentEngine';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from './defaultConfig';
import type { ScreeningSession } from '../types/session';

function buildCompleteSession(overrides: Partial<ScreeningSession> = {}): ScreeningSession {
  const now = Date.now();
  return {
    id: 'sess-1',
    studyId: 'NV-0001',
    workerId: 'W-07',
    isDemo: false,
    isPracticeOnly: false,
    state: 'in_progress',
    currentStep: 'results',
    createdAt: now,
    updatedAt: now,
    startedAt: now - 600_000,
    totalPausedMs: 0,
    demographics: {
      studyId: 'NV-0001',
      age: 68,
      sex: 'woman',
      schooling: 'none',
      kolamHabit: 'daily',
      familyMemberPresent: true,
    },
    fitnessCheck: {
      vision: 'yes',
      hearing: 'yes',
      fingerDrawing: 'yes',
      alertUsualSelf: true,
      checkedAt: now,
    },
    taskStatuses: {
      kolam_copy: 'completed',
      market_list: 'completed',
      picture_talk: 'completed',
      change_counting: 'completed',
      delayed_recall: 'completed',
      kolam_recall: 'completed',
      family_questions: 'completed',
    },
    kolamCopy: {
      referenceVersion: 'sikku-3x3-v1',
      strokes: [],
      features: {
        totalTaskDurationMs: 25000,
        activeDrawingDurationMs: 20000,
        strokeCount: 3,
        fingerLiftCount: 2,
        pauseCount: 1,
        totalPauseDurationMs: 600,
        longestPauseMs: 600,
        averageDrawingSpeed: 0.4,
        strokeLength: 8,
        spatialCoverage: 0.5,
        geometricSimilarity: 0.85,
        patternCompleteness: 0.9,
        patternPrecision: 0.85,
        meanChamferDistance: 0.02,
        restartCount: 0,
      },
      comparison: {
        similarity: 0.85,
        completeness: 0.9,
        precision: 0.85,
        meanChamferDistance: 0.02,
        rasterIoU: 0.8,
        referenceVersion: 'sikku-3x3-v1',
      },
      completedAt: now,
    },
    marketList: {
      trials: [
        { trialNumber: 1, recalledItemIds: ['tomato', 'onion', 'brinjal'], omittedItemIds: ['banana', 'coconut'], responseDurationMs: 8000 },
        { trialNumber: 2, recalledItemIds: ['tomato', 'onion', 'brinjal', 'banana', 'coconut'], omittedItemIds: [], responseDurationMs: 7000 },
      ],
      bestTrialRecallCount: 5,
      audioPlayedCount: 2,
      completedAt: now,
    },
    pictureTalk: {
      captureStatus: 'completed',
      audioStoredLocally: false,
      mentionedElements: ['pot', 'sugarcane', 'kolam', 'sun', 'cow'],
      totalElementsCount: 5,
      durationMs: 40000,
      speechFeatures: {
        recordingDurationMs: 35000,
        estimatedSpeechActiveMs: 22000,
        totalSilentMs: 13000,
        significantPauseCount: 2,
        pauseDurationsMs: [700, 900],
        longestSilentIntervalMs: 900,
        speechToSilenceRatio: 1.69,
        rmsEnergyThreshold: 0.015,
        frameSizeMs: 25,
        methodologyNote: 'RMS VAD',
      },
      completedAt: now,
    },
    changeCounting: {
      problems: [
        { problemId: 'c1', itemNameEn: 'Tomatoes', itemNameTa: 'தக்காளி', priceRupees: 30, paidRupees: 50, expectedChangeRupees: 20, selectedDenominations: [20], submittedTotalRupees: 20, isCorrect: true, attempts: 1, responseDurationMs: 5000 },
        { problemId: 'c2', itemNameEn: 'Bananas', itemNameTa: 'வாழைப்பழம்', priceRupees: 15, paidRupees: 20, expectedChangeRupees: 5, selectedDenominations: [5], submittedTotalRupees: 5, isCorrect: true, attempts: 1, responseDurationMs: 5000 },
        { problemId: 'c3', itemNameEn: 'Coconut', itemNameTa: 'தேங்காய்', priceRupees: 23, paidRupees: 50, expectedChangeRupees: 27, selectedDenominations: [20, 5, 2], submittedTotalRupees: 27, isCorrect: true, attempts: 1, responseDurationMs: 8000 },
      ],
      correctCount: 3,
      totalResponseDurationMs: 18000,
      completedAt: now,
    },
    delayedRecall: {
      freeRecalledItemIds: ['tomato', 'onion', 'brinjal', 'banana', 'coconut'],
      omittedItemIds: [],
      cuedRecognitionChoices: [],
      freeRecallDurationMs: 9000,
      totalDurationMs: 9000,
      completedAt: now,
    },
    kolamRecall: {
      referenceVersion: 'sikku-3x3-v1',
      strokes: [],
      features: {
        totalTaskDurationMs: 28000,
        activeDrawingDurationMs: 22000,
        strokeCount: 3,
        fingerLiftCount: 2,
        pauseCount: 1,
        totalPauseDurationMs: 500,
        longestPauseMs: 500,
        averageDrawingSpeed: 0.35,
        strokeLength: 7.5,
        spatialCoverage: 0.48,
        geometricSimilarity: 0.8,
        patternCompleteness: 0.85,
        patternPrecision: 0.8,
        meanChamferDistance: 0.03,
        restartCount: 0,
      },
      comparison: {
        similarity: 0.8,
        completeness: 0.85,
        precision: 0.8,
        meanChamferDistance: 0.03,
        rasterIoU: 0.75,
        referenceVersion: 'sikku-3x3-v1',
      },
      completedAt: now,
    },
    familyQuestions: {
      available: true,
      answers: [],
      yesCount: 0,
      answeredCount: 8,
      completedAt: now,
    },
    ...overrides,
  };
}

describe('Explainable Assessment Engine (Prototype Rules)', () => {
  it('classifies strong performance across all 6 modules as Green and marks prototype unvalidated', () => {
    const result = evaluateScreeningSession(buildCompleteSession(), DEFAULT_PROTOTYPE_SCORING_CONFIG);
    expect(result.isPrototypeUnvalidated).toBe(true);
    expect(result.trafficLight).toBe('green');
    expect(result.participantScore).toBeGreaterThan(30);
    expect(result.participantMaxScore).toBe(38);
    expect(result.familyScore).toBe(0);
  });

  it('Rule 1: sudden confusion triggers immediate Red urgent delirium referral', () => {
    const session = buildCompleteSession({
      fitnessCheck: {
        vision: 'yes',
        hearing: 'yes',
        fingerDrawing: 'yes',
        alertUsualSelf: false,
        checkedAt: Date.now(),
      },
    });
    const result = evaluateScreeningSession(session, DEFAULT_PROTOTYPE_SCORING_CONFIG);
    expect(result.urgentConfusionTriggered).toBe(true);
    expect(result.trafficLight).toBe('red');
    expect(result.nextActionCode).toBe('urgent_delirium_review');
  });

  it('Rule 2: Amber score with family score >= 2 upgrades to Red', () => {
    const base = buildCompleteSession();
    // Lower scores into Amber band (~20-25 out of 38)
    const amberSession = buildCompleteSession({
      marketList: { ...base.marketList!, bestTrialRecallCount: 2 },
      delayedRecall: {
        freeRecalledItemIds: ['tomato'],
        omittedItemIds: ['onion', 'brinjal', 'banana', 'coconut'],
        cuedRecognitionChoices: [
          { itemId: 'onion', selectedItemId: 'onion', isCorrect: true },
          { itemId: 'brinjal', selectedItemId: 'okra', isCorrect: false },
        ],
        freeRecallDurationMs: 5000,
        totalDurationMs: 9000,
        completedAt: Date.now(),
      },
      changeCounting: { ...base.changeCounting!, correctCount: 1 },
      kolamRecall: {
        ...base.kolamRecall!,
        comparison: { ...base.kolamRecall!.comparison, similarity: 0.45, completeness: 0.5 },
      },
      familyQuestions: {
        available: true,
        answers: [],
        yesCount: 0,
        answeredCount: 8,
        completedAt: Date.now(),
      },
    });

    const amberOnly = evaluateScreeningSession(amberSession);
    expect(amberOnly.trafficLight).toBe('amber');
    expect(amberOnly.upgradedFromAmberByFamily).toBe(false);

    const upgraded = evaluateScreeningSession({
      ...amberSession,
      familyQuestions: { ...amberSession.familyQuestions!, yesCount: 2 },
    });
    expect(upgraded.trafficLight).toBe('red');
    expect(upgraded.upgradedFromAmberByFamily).toBe(true);
  });

  it('Rule 3: sensory or motor limitation sets interpretWithCare flag', () => {
    const session = buildCompleteSession({
      fitnessCheck: {
        vision: 'glasses',
        hearing: 'aid',
        fingerDrawing: 'difficulty',
        alertUsualSelf: true,
        checkedAt: Date.now(),
      },
    });
    const result = evaluateScreeningSession(session);
    expect(result.interpretWithCare).toBe(true);
    expect(result.fitnessFlags.map((f) => f.code)).toEqual([
      'vision_limitation',
      'hearing_limitation',
      'motor_limitation',
    ]);
  });

  it('Rule 4 & 5: skipped/missing tasks are never counted as normal and trigger indeterminate when mostly incomplete', () => {
    const session = buildCompleteSession({
      taskStatuses: {
        kolam_copy: 'skipped',
        market_list: 'skipped',
        picture_talk: 'skipped',
        change_counting: 'completed',
        delayed_recall: 'skipped',
        kolam_recall: 'skipped',
        family_questions: 'unavailable',
      },
      familyQuestions: undefined,
    });
    const result = evaluateScreeningSession(session);
    expect(result.trafficLight).toBe('indeterminate');
    expect(result.missingTasks.length).toBeGreaterThanOrEqual(5);
    expect(result.familyScore).toBeNull();
  });

  it('gives lower weight to cued recognition than free recall in delayed market recall', () => {
    const base = buildCompleteSession();
    const allFree = evaluateScreeningSession(base);
    const allCued = evaluateScreeningSession({
      ...base,
      delayedRecall: {
        freeRecalledItemIds: [],
        omittedItemIds: ['tomato', 'onion', 'brinjal', 'banana', 'coconut'],
        cuedRecognitionChoices: [
          { itemId: 'tomato', selectedItemId: 'tomato', isCorrect: true },
          { itemId: 'onion', selectedItemId: 'onion', isCorrect: true },
          { itemId: 'brinjal', selectedItemId: 'brinjal', isCorrect: true },
          { itemId: 'banana', selectedItemId: 'banana', isCorrect: true },
          { itemId: 'coconut', selectedItemId: 'coconut', isCorrect: true },
        ],
        freeRecallDurationMs: 5000,
        totalDurationMs: 12000,
        completedAt: Date.now(),
      },
    });
    expect(allCued.participantScore).toBeLessThan(allFree.participantScore);
  });
});
