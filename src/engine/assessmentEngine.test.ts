import { describe, expect, it } from 'vitest';
import { evaluateScreeningSession } from './assessmentEngine';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from './defaultConfig';
import { MARKET_ITEMS } from '../constants/marketItems';
import { PONGAL_SCENE_ELEMENTS } from '../constants/pongalElements';
import type { KolamStructuralChecklist } from '../types/kolam';
import type { ScreeningSession } from '../types/session';

function makeChecklist(total: number, options: Partial<KolamStructuralChecklist> = {}): KolamStructuralChecklist {
  return {
    cornerLoops: [total >= 1, total >= 2, total >= 3, total >= 4],
    sideLoops: [total >= 5, total >= 6, total >= 7, total >= 8],
    cornerLoopsCount: Math.min(4, Math.max(0, total)),
    sideLoopsCount: Math.min(4, Math.max(0, total - 4)),
    centerRing: total >= 9,
    crossingsMatchedCount: total >= 11 ? 8 : total >= 10 ? 5 : 0,
    crossingsPoints: total >= 11 ? 2 : total >= 10 ? 1 : 0,
    noDotCollisions: total >= 12,
    allLoopsClosedNoLooseEnds: total >= 13,
    fourWaySymmetry: total >= 14,
    noStrayLines: total >= 15,
    totalScore: total,
    source: 'auto',
    limitationsNote: 'test fixture',
    ...options,
  };
}

function buildFull100Session(overrides: Partial<ScreeningSession> = {}): ScreeningSession {
  const now = 1_770_000_000_000;
  return {
    id: 'sess-100-1',
    studyId: 'NV-0100',
    workerId: 'W-07',
    isDemo: false,
    isPracticeOnly: false,
    state: 'completed',
    currentStep: 'results',
    createdAt: now,
    updatedAt: now,
    startedAt: now - 600_000,
    totalPausedMs: 0,
    demographics: {
      studyId: 'NV-0100',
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
        timeToFirstTouchMs: 2000,
        thinkTimeMs: 5000,
        thinkTimeRatio: 0.2,
        strokeCount: 3,
        fingerLiftCount: 2,
        excessFingerLifts: 0,
        pauseCount: 0,
        pausesOver2SecCount: 0,
        totalPauseDurationMs: 0,
        longestPauseMs: 0,
        averageDrawingSpeed: 0.4,
        strokeLength: 6,
        spatialCoverage: 0.5,
        geometricSimilarity: 0.9,
        patternCompleteness: 0.9,
        patternPrecision: 0.9,
        meanChamferDistance: 0.02,
        restartCount: 0,
      },
      comparison: {
        similarity: 0.9,
        completeness: 0.9,
        precision: 0.9,
        meanChamferDistance: 0.02,
        rasterIoU: 0.85,
        referenceVersion: 'sikku-3x3-v1',
      },
      structuralChecklist: makeChecklist(15),
      completedAt: now,
    },
    marketList: {
      trials: [
        {
          trialNumber: 1,
          recalledItemIds: ['tomato', 'onion', 'brinjal', 'coconut', 'greens'],
          omittedItemIds: [],
          responseDurationMs: 8000,
        },
        {
          trialNumber: 2,
          recalledItemIds: ['tomato', 'onion', 'brinjal', 'coconut', 'greens'],
          omittedItemIds: [],
          responseDurationMs: 7000,
        },
      ],
      bestTrialRecallCount: 5,
      audioPlayedCount: 2,
      completedAt: now,
    },
    pictureTalk: {
      captureStatus: 'completed',
      audioStoredLocally: false,
      voiceConsentGranted: true,
      mentionedElements: PONGAL_SCENE_ELEMENTS.map((e) => e.id),
      activityDescribed: true,
      totalElementsCount: 10,
      durationMs: 40000,
      speechFeatures: {
        recordingDurationMs: 35000,
        estimatedSpeechActiveMs: 25000,
        totalSilentMs: 10000,
        timeBeforeSpeakingMs: 1200,
        silenceProportion: 0.28,
        pausesOver3SecCount: 0,
        significantPauseCount: 1,
        pauseDurationsMs: [700],
        longestSilentIntervalMs: 700,
        speechToSilenceRatio: 2.5,
        rmsEnergyThreshold: 0.015,
        frameSizeMs: 25,
        methodologyNote: 'RMS VAD',
      },
      completedAt: now,
    },
    changeCounting: {
      problems: [
        {
          problemId: 'shop_1',
          itemNameEn: 'Milk packet',
          itemNameTa: 'பால் பாக்கெட்',
          priceRupees: 20,
          paidRupees: 50,
          expectedChangeRupees: 30,
          selectedDenominations: [20, 10],
          submittedTotalRupees: 30,
          isCorrect: true,
          attempts: 1,
          problemMaxScore: 3,
          responseDurationMs: 4000,
        },
        {
          problemId: 'shop_2',
          itemNameEn: 'Soap ₹25 + Tea powder ₹15',
          itemNameTa: 'சோப்பு ₹25 + டீத்தூள் ₹15',
          priceRupees: 40,
          paidRupees: 40,
          expectedChangeRupees: 40,
          selectedDenominations: [20, 20],
          submittedTotalRupees: 40,
          isCorrect: true,
          attempts: 1,
          problemMaxScore: 5,
          responseDurationMs: 5000,
        },
        {
          problemId: 'shop_3',
          itemNameEn: 'Oil ₹45 + Biscuits ₹15',
          itemNameTa: 'எண்ணெய் ₹45 + பிஸ்கட் ₹15',
          priceRupees: 60,
          paidRupees: 100,
          expectedChangeRupees: 40,
          selectedDenominations: [20, 10, 10],
          submittedTotalRupees: 40,
          isCorrect: true,
          attempts: 1,
          problemMaxScore: 7,
          responseDurationMs: 7000,
        },
      ],
      correctCount: 3,
      totalResponseDurationMs: 16000,
      completedAt: now,
    },
    delayedRecall: {
      freeRecalledItemIds: ['tomato', 'onion', 'brinjal', 'coconut', 'greens'],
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
        timeToFirstTouchMs: 2500,
        thinkTimeMs: 6000,
        thinkTimeRatio: 0.21,
        strokeCount: 3,
        fingerLiftCount: 2,
        excessFingerLifts: 0,
        pauseCount: 0,
        pausesOver2SecCount: 0,
        totalPauseDurationMs: 0,
        longestPauseMs: 0,
        averageDrawingSpeed: 0.35,
        strokeLength: 5.5,
        spatialCoverage: 0.48,
        geometricSimilarity: 0.85,
        patternCompleteness: 0.85,
        patternPrecision: 0.85,
        meanChamferDistance: 0.03,
        restartCount: 0,
      },
      comparison: {
        similarity: 0.85,
        completeness: 0.85,
        precision: 0.85,
        meanChamferDistance: 0.03,
        rasterIoU: 0.78,
        referenceVersion: 'sikku-3x3-v1',
      },
      structuralChecklist: makeChecklist(15),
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

describe('100-Point Assessment Engine (Content Pack v0.2)', () => {
  it('computes exact 100 total (82 product + 18 process without double-counting) and domain maxima 45/25/15/15', () => {
    const result = evaluateScreeningSession(buildFull100Session(), DEFAULT_PROTOTYPE_SCORING_CONFIG);

    expect(result.isPrototypeUnvalidated).toBe(true);
    expect(result.participantMaxScore).toBe(100);
    expect(result.productMaxScore).toBe(82);
    expect(result.processMaxScore).toBe(18);
    expect(result.productScore).toBe(82);
    expect(result.processIndex).toBe(18);
    expect(result.participantScore).toBe(100);
    expect(result.familyScore).toBe(0);
    expect(result.trafficLight).toBe('green');

    const byDomain = Object.fromEntries(result.domainObservations.map((d) => [d.domain, d]));
    expect(byDomain.memory.maxScore).toBe(45);
    expect(byDomain.visuospatial.maxScore).toBe(25);
    expect(byDomain.language.maxScore).toBe(15);
    expect(byDomain.calculation.maxScore).toBe(15);
    expect(byDomain.family.maxScore).toBe(8);
  });

  it('uses updated Market List (Tomato, Onion, Brinjal, Coconut, Greens — no Banana) and deduplicated 10-pt + 15-pt recall', () => {
    expect(MARKET_ITEMS.map((m) => m.id)).toEqual(['tomato', 'onion', 'brinjal', 'coconut', 'greens']);

    const base = buildFull100Session();
    const res = evaluateScreeningSession(
      {
        ...base,
        marketList: {
          trials: [
            { trialNumber: 1, recalledItemIds: ['tomato', 'tomato', 'onion'], omittedItemIds: [], responseDurationMs: 5000 },
            { trialNumber: 2, recalledItemIds: ['tomato', 'onion', 'greens'], omittedItemIds: [], responseDurationMs: 5000 },
          ],
          bestTrialRecallCount: 3,
          audioPlayedCount: 2,
          completedAt: Date.now(),
        },
        delayedRecall: {
          // 2 free (6 pts) + duplicate free item in cues ignored + 1 missed cued correctly (1 pt) = 7 pts
          freeRecalledItemIds: ['tomato', 'onion'],
          omittedItemIds: ['brinjal', 'coconut', 'greens'],
          cuedRecognitionChoices: [
            { itemId: 'tomato', selectedItemId: 'tomato', isCorrect: true },
            { itemId: 'greens', selectedItemId: 'greens', isCorrect: true },
            { itemId: 'brinjal', selectedItemId: 'okra', isCorrect: false },
          ],
          freeRecallDurationMs: 5000,
          totalDurationMs: 8000,
          completedAt: Date.now(),
        },
      },
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );

    const mem = res.domainObservations.find((d) => d.domain === 'memory');
    // Imm: 2 + 3 = 5; Delayed: 6 + 1 = 7; Kolam recall: 20 => 32/45
    expect(mem?.score).toBe(32);
  });

  it('weights Shop Calculations P1=3, P2=5, P3=7 (total 15) and accepts alternative denominations like 20+20=40', () => {
    const base = buildFull100Session();
    const resP1Only = evaluateScreeningSession(
      {
        ...base,
        changeCounting: {
          ...base.changeCounting!,
          problems: [
            base.changeCounting!.problems[0],
            { ...base.changeCounting!.problems[1], submittedTotalRupees: 35, isCorrect: false },
            { ...base.changeCounting!.problems[2], submittedTotalRupees: 30, isCorrect: false },
          ],
          correctCount: 1,
        },
      },
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(resP1Only.domainObservations.find((d) => d.domain === 'calculation')?.score).toBe(3);

    const resP2P3 = evaluateScreeningSession(
      {
        ...base,
        changeCounting: {
          ...base.changeCounting!,
          problems: [
            // Submitting ₹20 on updated Problem 1 (expected ₹30) is NOT accepted as correct
            { ...base.changeCounting!.problems[0], submittedTotalRupees: 20, isCorrect: false },
            base.changeCounting!.problems[1],
            base.changeCounting!.problems[2],
          ],
          correctCount: 2,
        },
      },
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(resP2P3.domainObservations.find((d) => d.domain === 'calculation')?.score).toBe(12);

    // Historical pre-update Problem 1 record (expected ₹20) preserves its stored evaluation
    const historicalRes = evaluateScreeningSession(
      {
        ...base,
        changeCounting: {
          ...base.changeCounting!,
          problems: [
            {
              ...base.changeCounting!.problems[0],
              priceRupees: 30,
              expectedChangeRupees: 20,
              submittedTotalRupees: 20,
              isCorrect: true,
            },
            base.changeCounting!.problems[1],
            base.changeCounting!.problems[2],
          ],
        },
      },
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(historicalRes.domainObservations.find((d) => d.domain === 'calculation')?.score).toBe(15);
  });

  it('triggers Amber on delayed free recall <= 1 even when total participant score >= 75, and triggers Amber on slow kolam copy process', () => {
    const base = buildFull100Session();
    // High overall score (~88) with only 1 item freely recalled + 4 cued (+4 = 7/15) -> must be Amber
    const lowFreeRecall = evaluateScreeningSession({
      ...base,
      delayedRecall: {
        freeRecalledItemIds: ['tomato'],
        omittedItemIds: ['onion', 'brinjal', 'coconut', 'greens'],
        cuedRecognitionChoices: [
          { itemId: 'onion', selectedItemId: 'onion', isCorrect: true },
          { itemId: 'brinjal', selectedItemId: 'brinjal', isCorrect: true },
          { itemId: 'coconut', selectedItemId: 'coconut', isCorrect: true },
          { itemId: 'greens', selectedItemId: 'greens', isCorrect: true },
        ],
        freeRecallDurationMs: 6000,
        totalDurationMs: 12000,
        completedAt: Date.now(),
      },
    });
    expect(lowFreeRecall.participantScore).toBeGreaterThanOrEqual(75);
    expect(lowFreeRecall.trafficLight).toBe('amber');
    expect(lowFreeRecall.amberTriggersApplied).toContain('delayed_free_recall_low');

    // Normal kolam structural checklist (15/15) but >= 3 of 5 copy process measures > 2 SD -> Amber
    const abnormalProcess = evaluateScreeningSession({
      ...base,
      kolamCopy: {
        ...base.kolamCopy!,
        features: {
          ...base.kolamCopy!.features,
          timeToFirstTouchMs: 25000, // > 12s (2SD)
          totalTaskDurationMs: 140000, // > 95s (2SD)
          pausesOver2SecCount: 6, // > 3 (2SD)
          excessFingerLifts: 10, // > 7 (2SD)
        },
      },
    });
    expect(abnormalProcess.trafficLight).toBe('amber');
    expect(abnormalProcess.amberTriggersApplied).toContain('normal_kolam_abnormal_process');
  });

  it('does not fabricate or zero-penalize missing speech process when voice consent is declined', () => {
    const base = buildFull100Session();
    const declinedSpeech = evaluateScreeningSession({
      ...base,
      pictureTalk: {
        ...base.pictureTalk!,
        captureStatus: 'skipped',
        voiceConsentGranted: false,
        speechFeatures: undefined,
      },
    });
    // 100 - 3 unavailable speech process points = 97 available max, 97 earned
    expect(declinedSpeech.productScore).toBe(82);
    expect(declinedSpeech.processIndex).toBe(15);
    expect(declinedSpeech.processAvailableMaxScore).toBe(15);
    expect(declinedSpeech.completedMaxScore).toBe(97);
    expect(declinedSpeech.missingTasks.some((m) => /Speech Process/i.test(m))).toBe(true);
  });

  it('Rule 1 & 3: sudden confusion triggers urgent Red and sensory/motor limitations add interpretWithCare flag', () => {
    const session = buildFull100Session({
      fitnessCheck: {
        vision: 'glasses',
        hearing: 'aid',
        fingerDrawing: 'difficulty',
        alertUsualSelf: false,
        checkedAt: Date.now(),
      },
    });
    const result = evaluateScreeningSession(session);
    expect(result.urgentConfusionTriggered).toBe(true);
    expect(result.trafficLight).toBe('red');
    expect(result.nextActionCode).toBe('urgent_delirium_review');
    expect(result.interpretWithCare).toBe(true);
  });
});
