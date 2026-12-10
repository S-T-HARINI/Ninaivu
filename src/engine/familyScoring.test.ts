import { describe, expect, it } from 'vitest';
import { DRAFT_FAMILY_QUESTIONS } from '../constants/familyQuestions';
import type { FamilyAnswerValue } from '../types/assessment';
import type { KolamStructuralChecklist } from '../types/kolam';
import type { ScreeningSession } from '../types/session';
import { evaluateScreeningSession } from './assessmentEngine';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from './defaultConfig';
import { calculateFamilyRiskSummary, scoreFamilyAnswerByPolarity } from './familyScoring';

function makeAllAnswers(value: FamilyAnswerValue) {
  return DRAFT_FAMILY_QUESTIONS.map((q) => ({ questionId: q.id, answer: value }));
}

function makeMixedAnswers(yesCount: number, q8Answer: FamilyAnswerValue = 'no') {
  return DRAFT_FAMILY_QUESTIONS.map((q, idx) => ({
    questionId: q.id,
    answer:
      idx === 7
        ? q8Answer
        : idx < yesCount
          ? ('yes' as const)
          : ('no' as const),
  }));
}

function fullChecklist(total = 15): KolamStructuralChecklist {
  return {
    cornerLoops: [true, true, true, true],
    sideLoops: [true, true, true, true],
    cornerLoopsCount: 4,
    sideLoopsCount: 4,
    centerRing: true,
    crossingsMatchedCount: 8,
    crossingsPoints: 2,
    noDotCollisions: true,
    allLoopsClosedNoLooseEnds: true,
    fourWaySymmetry: true,
    noStrayLines: true,
    totalScore: total,
    source: 'auto',
    limitationsNote: 'test',
  };
}

function buildSessionAtBand(
  band: 'green' | 'amber' | 'red',
  answers: ReturnType<typeof makeAllAnswers>,
  overrides: Partial<ScreeningSession> = {},
): ScreeningSession {
  const now = 1_770_000_000_000;
  // Tune checklist & shop problems deterministically for target score bands:
  // green ~ 88, amber ~ 68, red ~ 42
  const copyChecklistPts = band === 'green' ? 15 : band === 'amber' ? 10 : 4;
  const recallChecklistPts = band === 'green' ? 15 : band === 'amber' ? 10 : 4;
  const freeItems =
    band === 'green'
      ? ['tomato', 'onion', 'brinjal', 'coconut', 'greens']
      : band === 'amber'
        ? ['tomato', 'onion', 'brinjal']
        : ['tomato'];
  const calcP3Correct = band !== 'red';

  return {
    id: `sess-fam-${band}`,
    studyId: `NV-${band.toUpperCase()}`,
    workerId: 'W-01',
    isDemo: false,
    isPracticeOnly: false,
    state: 'completed',
    currentStep: 'results',
    createdAt: now,
    updatedAt: now,
    startedAt: now - 600_000,
    totalPausedMs: 0,
    demographics: {
      studyId: `NV-${band.toUpperCase()}`,
      age: 71,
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
      structuralChecklist: fullChecklist(copyChecklistPts),
      completedAt: now,
    },
    marketList: {
      trials: [
        { trialNumber: 1, recalledItemIds: ['tomato', 'onion', 'brinjal', 'coconut'], omittedItemIds: ['greens'], responseDurationMs: 6000 },
        { trialNumber: 2, recalledItemIds: band === 'red' ? ['tomato'] : ['tomato', 'onion', 'brinjal', 'coconut'], omittedItemIds: [], responseDurationMs: 6000 },
      ],
      bestTrialRecallCount: 4,
      audioPlayedCount: 2,
      completedAt: now,
    },
    pictureTalk: {
      captureStatus: 'completed',
      audioStoredLocally: false,
      mentionedElements:
        band === 'red'
          ? ['pot', 'fire']
          : ['pot', 'fire', 'sugarcane', 'turmeric', 'kolam', 'cow', 'woman', 'house'],
      activityDescribed: band !== 'red',
      totalElementsCount: 10,
      durationMs: 30000,
      speechFeatures: {
        recordingDurationMs: 25000,
        estimatedSpeechActiveMs: 18000,
        totalSilentMs: 7000,
        timeBeforeSpeakingMs: 1500,
        silenceProportion: 0.28,
        pausesOver3SecCount: 0,
        significantPauseCount: 0,
        pauseDurationsMs: [],
        longestSilentIntervalMs: 400,
        speechToSilenceRatio: 2.5,
        rmsEnergyThreshold: 0.015,
        frameSizeMs: 25,
        methodologyNote: 'RMS VAD',
      },
      completedAt: now,
    },
    changeCounting: {
      problems: [
        { problemId: 'shop_1', itemNameEn: 'Milk packet', itemNameTa: 'பால் பாக்கெட்', priceRupees: 30, paidRupees: 50, expectedChangeRupees: 20, selectedDenominations: [20], submittedTotalRupees: 20, isCorrect: band !== 'red', attempts: 1, problemMaxScore: 3, responseDurationMs: 4000 },
        { problemId: 'shop_2', itemNameEn: 'Soap + Tea', itemNameTa: 'சோப்பு + டீத்தூள்', priceRupees: 40, paidRupees: 40, expectedChangeRupees: 40, selectedDenominations: [20, 20], submittedTotalRupees: 40, isCorrect: band === 'green', attempts: 1, problemMaxScore: 5, responseDurationMs: 5000 },
        { problemId: 'shop_3', itemNameEn: 'Oil + Biscuits', itemNameTa: 'எண்ணெய் + பிஸ்கட்', priceRupees: 60, paidRupees: 100, expectedChangeRupees: 40, selectedDenominations: [20, 20], submittedTotalRupees: 40, isCorrect: calcP3Correct, attempts: 1, problemMaxScore: 7, responseDurationMs: 6000 },
      ],
      correctCount: band === 'green' ? 3 : band === 'amber' ? 2 : 0,
      totalResponseDurationMs: 15000,
      completedAt: now,
    },
    delayedRecall: {
      freeRecalledItemIds: freeItems,
      omittedItemIds: [],
      cuedRecognitionChoices: [],
      freeRecallDurationMs: 5000,
      totalDurationMs: 8000,
      completedAt: now,
    },
    kolamRecall: {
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
        averageDrawingSpeed: 0.35,
        strokeLength: 5.5,
        spatialCoverage: 0.45,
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
      structuralChecklist: fullChecklist(recallChecklistPts),
      completedAt: now,
    },
    familyQuestions: {
      available: true,
      answers,
      yesCount: answers.filter((a) => a.answer === 'yes').length,
      answeredCount: answers.filter((a) => a.answer === 'yes' || a.answer === 'no').length,
      completedAt: now,
    },
    ...overrides,
  };
}

describe('Family Risk Score & Escalation Override Suite (Content Pack §3, threshold = 3)', () => {
  it('scores all 8 Yes = 8 risk points and all 8 No = 0 risk points', () => {
    const allYes = calculateFamilyRiskSummary(makeAllAnswers('yes'));
    expect(allYes.riskScore).toBe(8);
    expect(allYes.answeredCount).toBe(8);

    const allNo = calculateFamilyRiskSummary(makeAllAnswers('no'));
    expect(allNo.riskScore).toBe(0);
    expect(allNo.answeredCount).toBe(8);
  });

  it('distinguishes unknown/NA from confirmed No and marks all-unknown as unavailable/indeterminate', () => {
    const allDontKnow = makeAllAnswers('dont_know');
    const summary = calculateFamilyRiskSummary(allDontKnow);
    expect(summary.riskScore).toBeNull();
    expect(summary.unknownCount).toBe(8);
    expect(summary.isUnavailable).toBe(true);

    const res = evaluateScreeningSession(buildSessionAtBand('green', allDontKnow));
    expect(res.familyScore).toBeNull();
    expect(res.familyUnknownCount).toBe(8);
    expect(res.trafficLight).toBe('green');
    expect(res.domainObservations.find((d) => d.domain === 'family')?.status).toBe('not_applicable');
  });

  it('2 Yes answers do NOT trigger the updated threshold of 3; 3 Yes triggers 1-level escalation (Green -> Amber -> Red -> Red)', () => {
    // Verify baseline bands without family risk
    const baseGreen = evaluateScreeningSession(buildSessionAtBand('green', makeAllAnswers('no')));
    const baseAmber = evaluateScreeningSession(buildSessionAtBand('amber', makeAllAnswers('no')));
    const baseRed = evaluateScreeningSession(buildSessionAtBand('red', makeAllAnswers('no')));
    expect(baseGreen.trafficLight).toBe('green');
    expect(baseAmber.trafficLight).toBe('amber');
    expect(baseRed.trafficLight).toBe('red');

    // 2 Yes: no escalation on Green or Amber
    const greenTwoYes = evaluateScreeningSession(buildSessionAtBand('green', makeMixedAnswers(2)));
    const amberTwoYes = evaluateScreeningSession(buildSessionAtBand('amber', makeMixedAnswers(2)));
    expect(greenTwoYes.familyScore).toBe(2);
    expect(greenTwoYes.trafficLight).toBe('green');
    expect(amberTwoYes.familyScore).toBe(2);
    expect(amberTwoYes.trafficLight).toBe('amber');

    // 3 Yes: Green -> Amber (NEVER directly to Red)
    const greenThreeYes = evaluateScreeningSession(buildSessionAtBand('green', makeMixedAnswers(3)));
    expect(greenThreeYes.familyScore).toBe(3);
    expect(greenThreeYes.trafficLight).toBe('amber');
    expect(greenThreeYes.escalatedByFamily).toBe(true);
    expect(greenThreeYes.upgradedFromAmberByFamily).toBe(false);

    // 3 Yes: Amber -> Red
    const amberThreeYes = evaluateScreeningSession(buildSessionAtBand('amber', makeMixedAnswers(3)));
    expect(amberThreeYes.trafficLight).toBe('red');
    expect(amberThreeYes.upgradedFromAmberByFamily).toBe(true);

    // 3 Yes: Red -> Red
    const redThreeYes = evaluateScreeningSession(buildSessionAtBand('red', makeMixedAnswers(3)));
    expect(redThreeYes.trafficLight).toBe('red');
  });

  it('keeps override threshold at 3 even when Question 8 is Not Applicable', () => {
    const twoYesQ8Na = evaluateScreeningSession(
      buildSessionAtBand('amber', makeMixedAnswers(2, 'not_applicable')),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(twoYesQ8Na.familyScore).toBe(2);
    expect(twoYesQ8Na.familyUnknownCount).toBe(1);
    expect(twoYesQ8Na.trafficLight).toBe('amber');

    const threeYesQ8Na = evaluateScreeningSession(
      buildSessionAtBand('amber', makeMixedAnswers(3, 'not_applicable')),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(threeYesQ8Na.familyScore).toBe(3);
    expect(threeYesQ8Na.familyUnknownCount).toBe(1);
    expect(threeYesQ8Na.trafficLight).toBe('red');
  });

  it('never adds family risk points into participant cognitive score or lowers risk as family risk increases', () => {
    const f0 = evaluateScreeningSession(buildSessionAtBand('amber', makeAllAnswers('no')));
    const f3 = evaluateScreeningSession(buildSessionAtBand('amber', makeMixedAnswers(3)));
    const f8 = evaluateScreeningSession(buildSessionAtBand('amber', makeAllAnswers('yes')));

    expect(f0.participantScore).toBe(f3.participantScore);
    expect(f3.participantScore).toBe(f8.participantScore);
    expect(scoreFamilyAnswerByPolarity('yes', 'negative_yes_risk')).toBe(1);
    expect(scoreFamilyAnswerByPolarity('no', 'negative_yes_risk')).toBe(0);
  });
});
