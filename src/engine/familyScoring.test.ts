import { describe, expect, it } from 'vitest';
import { DRAFT_FAMILY_QUESTIONS } from '../constants/familyQuestions';
import type { FamilyAnswerValue } from '../types/assessment';
import type { ScreeningSession } from '../types/session';
import { evaluateScreeningSession } from './assessmentEngine';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from './defaultConfig';
import { calculateFamilyRiskSummary, scoreFamilyAnswerByPolarity } from './familyScoring';

function makeAllAnswers(value: FamilyAnswerValue) {
  return DRAFT_FAMILY_QUESTIONS.map((q) => ({ questionId: q.id, answer: value }));
}

function makeMixedAnswers(yesCount: number, unknownCount: number = 0) {
  return DRAFT_FAMILY_QUESTIONS.map((q, idx) => {
    let answer: FamilyAnswerValue = 'no';
    if (idx < yesCount) {
      answer = 'yes';
    } else if (idx < yesCount + unknownCount) {
      answer = 'dont_know';
    }
    return { questionId: q.id, answer };
  });
}

function buildAmberParticipantSession(
  answers: ReturnType<typeof makeAllAnswers>,
  overrides: Partial<ScreeningSession> = {},
): ScreeningSession {
  const now = 1_770_000_000_000;
  return {
    id: 'session-family-test',
    studyId: 'NV-FAM-1',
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
      studyId: 'NV-FAM-1',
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
        strokeCount: 3,
        fingerLiftCount: 4,
        pauseCount: 1,
        totalPauseDurationMs: 900,
        longestPauseMs: 900,
        averageDrawingSpeed: 0.4,
        strokeLength: 6,
        spatialCoverage: 0.5,
        geometricSimilarity: 0.72,
        patternCompleteness: 0.75,
        patternPrecision: 0.72,
        meanChamferDistance: 0.04,
        restartCount: 0,
      },
      comparison: {
        similarity: 0.72,
        completeness: 0.75,
        precision: 0.72,
        meanChamferDistance: 0.04,
        rasterIoU: 0.7,
        referenceVersion: 'sikku-3x3-v1',
      },
      completedAt: now,
    },
    marketList: {
      trials: [
        {
          trialNumber: 1,
          recalledItemIds: ['tomato', 'onion'],
          omittedItemIds: ['brinjal', 'banana', 'coconut'],
          responseDurationMs: 8000,
        },
      ],
      bestTrialRecallCount: 2,
      audioPlayedCount: 1,
      completedAt: now,
    },
    pictureTalk: {
      captureStatus: 'completed',
      audioStoredLocally: false,
      mentionedElements: ['pot', 'sugarcane', 'kolam', 'sun'],
      totalElementsCount: 4,
      durationMs: 30000,
      speechFeatures: {
        recordingDurationMs: 25000,
        estimatedSpeechActiveMs: 16000,
        totalSilentMs: 9000,
        significantPauseCount: 2,
        pauseDurationsMs: [700, 900],
        longestSilentIntervalMs: 900,
        speechToSilenceRatio: 1.77,
        rmsEnergyThreshold: 0.015,
        frameSizeMs: 25,
        methodologyNote: 'RMS VAD',
      },
      completedAt: now,
    },
    changeCounting: {
      problems: [],
      correctCount: 1,
      totalResponseDurationMs: 10000,
      completedAt: now,
    },
    delayedRecall: {
      freeRecalledItemIds: ['tomato'],
      omittedItemIds: ['onion', 'brinjal', 'banana', 'coconut'],
      cuedRecognitionChoices: [
        { itemId: 'onion', selectedItemId: 'onion', isCorrect: true },
        { itemId: 'brinjal', selectedItemId: 'okra', isCorrect: false },
      ],
      freeRecallDurationMs: 5000,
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
        fingerLiftCount: 5,
        pauseCount: 2,
        totalPauseDurationMs: 1000,
        longestPauseMs: 1100,
        averageDrawingSpeed: 0.35,
        strokeLength: 5,
        spatialCoverage: 0.45,
        geometricSimilarity: 0.45,
        patternCompleteness: 0.5,
        patternPrecision: 0.5,
        meanChamferDistance: 0.08,
        restartCount: 0,
      },
      comparison: {
        similarity: 0.45,
        completeness: 0.5,
        precision: 0.5,
        meanChamferDistance: 0.08,
        rasterIoU: 0.45,
        referenceVersion: 'sikku-3x3-v1',
      },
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

describe('Family Score regression suite (Yes = 0 pt / forgetting, No = 1 pt)', () => {
  it('Regression 1: all eight answers Yes (forgetting) produces family score 0 and 8 difficulties', () => {
    const answers = makeAllAnswers('yes');
    const summary = calculateFamilyRiskSummary(answers);
    expect(summary.score).toBe(0);
    expect(summary.difficultiesCount).toBe(8);
    expect(summary.answeredCount).toBe(8);
    expect(summary.isUnavailable).toBe(false);

    const result = evaluateScreeningSession(
      buildAmberParticipantSession(answers),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(result.familyScore).toBe(0);
    expect(result.familyDifficultiesCount).toBe(8);
    const familyObs = result.domainObservations.find((d) => d.domain === 'family');
    expect(familyObs?.score).toBe(0);
    expect(familyObs?.status).toBe('low');
    expect(familyObs?.statusLabelEn).toBe('Low — Elevated concern');
    expect(familyObs?.isMissingData).toBe(false);
  });

  it('Regression 2: all eight answers No (not forgetting) produces family score 8 and 0 difficulties', () => {
    const answers = makeAllAnswers('no');
    const summary = calculateFamilyRiskSummary(answers);
    expect(summary.score).toBe(8);
    expect(summary.difficultiesCount).toBe(0);
    expect(summary.answeredCount).toBe(8);
    expect(summary.isUnavailable).toBe(false);

    const result = evaluateScreeningSession(
      buildAmberParticipantSession(answers),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(result.familyScore).toBe(8);
    expect(result.familyDifficultiesCount).toBe(0);
    const familyObs = result.domainObservations.find((d) => d.domain === 'family');
    expect(familyObs?.score).toBe(8);
    expect(familyObs?.status).toBe('usual');
    expect(familyObs?.statusLabelEn).toBe('No difficulties reported');
    expect(familyObs?.isMissingData).toBe(false);
  });

  it('Regression 3: two Yes and six No produces family score 6 (2 difficulties)', () => {
    const answers = makeMixedAnswers(2);
    const summary = calculateFamilyRiskSummary(answers);
    expect(summary.score).toBe(6);
    expect(summary.difficultiesCount).toBe(2);
    expect(summary.answeredCount).toBe(8);
    expect(summary.isUnavailable).toBe(false);

    const result = evaluateScreeningSession(
      buildAmberParticipantSession(answers),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(result.familyScore).toBe(6);
    expect(result.familyDifficultiesCount).toBe(2);
    const familyObs = result.domainObservations.find((d) => d.domain === 'family');
    expect(familyObs?.statusLabelEn).toBe('Low — Elevated concern');
  });

  it("Regression 4: all answers Don't Know (or Not Applicable) marks family assessment unavailable / indeterminate", () => {
    const allDontKnow = makeAllAnswers('dont_know');
    const summary = calculateFamilyRiskSummary(allDontKnow);
    expect(summary.score).toBeNull();
    expect(summary.difficultiesCount).toBeNull();
    expect(summary.answeredCount).toBe(0);
    expect(summary.unknownCount).toBe(8);
    expect(summary.isUnavailable).toBe(true);

    const result = evaluateScreeningSession(
      buildAmberParticipantSession(allDontKnow, {
        familyQuestions: {
          available: true,
          answers: allDontKnow,
          yesCount: 0,
          answeredCount: 0,
          completedAt: 1_770_000_000_000,
        },
      }),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );

    expect(result.familyScore).toBeNull();
    const familyObs = result.domainObservations.find((d) => d.domain === 'family');
    expect(familyObs?.status).toBe('not_applicable');
    expect(familyObs?.isMissingData).toBe(true);
    expect(familyObs?.statusLabelEn).toMatch(/Unavailable|Indeterminate/i);
    expect(familyObs?.summaryEn).toMatch(/not counted as normal/i);
    expect(result.missingTasks.some((t) => /Family/i.test(t))).toBe(true);

    const mixedUnknown = DRAFT_FAMILY_QUESTIONS.map((q, idx) => ({
      questionId: q.id,
      answer: (idx % 2 === 0 ? 'dont_know' : 'not_applicable') as FamilyAnswerValue,
    }));
    expect(calculateFamilyRiskSummary(mixedUnknown).isUnavailable).toBe(true);
    expect(calculateFamilyRiskSummary(mixedUnknown).score).toBeNull();
  });

  it('handles explicit positive and negative question polarity accurately', () => {
    // Negatively worded ("Does the person forget?"): Yes = 0 pt, No = 1 pt
    expect(scoreFamilyAnswerByPolarity('yes', 'negative_yes_risk')).toBe(0);
    expect(scoreFamilyAnswerByPolarity('no', 'negative_yes_risk')).toBe(1);
    // Positively worded ("Can they manage money independently?"): Yes = 1 pt, No = 0 pt
    expect(scoreFamilyAnswerByPolarity('yes', 'positive_no_risk')).toBe(1);
    expect(scoreFamilyAnswerByPolarity('no', 'positive_no_risk')).toBe(0);
    expect(scoreFamilyAnswerByPolarity('dont_know', 'positive_no_risk')).toBeNull();
    expect(scoreFamilyAnswerByPolarity('not_applicable', 'negative_yes_risk')).toBeNull();

    const customQuestions = [
      { id: 'q_neg', polarity: 'negative_yes_risk' as const },
      { id: 'q_pos', polarity: 'positive_no_risk' as const },
    ];
    const bothAffected = calculateFamilyRiskSummary(
      [
        { questionId: 'q_neg', answer: 'yes' }, // forgetting -> 0 pt
        { questionId: 'q_pos', answer: 'no' }, // unable -> 0 pt
      ],
      customQuestions,
    );
    expect(bothAffected.score).toBe(0);
    expect(bothAffected.difficultiesCount).toBe(2);
  });

  it('Regression 5: more forgetting (lower family score 8 -> 6 -> 0) never increases participant cognitive score or lowers screening risk', () => {
    const noDifficulties = evaluateScreeningSession(
      buildAmberParticipantSession(makeAllAnswers('no')),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    const twoDifficulties = evaluateScreeningSession(
      buildAmberParticipantSession(makeMixedAnswers(2)),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    const eightDifficulties = evaluateScreeningSession(
      buildAmberParticipantSession(makeAllAnswers('yes')),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );

    expect(noDifficulties.familyScore).toBe(8);
    expect(twoDifficulties.familyScore).toBe(6);
    expect(eightDifficulties.familyScore).toBe(0);

    expect(noDifficulties.participantScore).toBe(twoDifficulties.participantScore);
    expect(twoDifficulties.participantScore).toBe(eightDifficulties.participantScore);
    expect(noDifficulties.participantMaxScore).toBe(38);

    const riskRank = { green: 0, amber: 1, red: 2, indeterminate: 3 };
    expect(riskRank[twoDifficulties.trafficLight]).toBeGreaterThanOrEqual(
      riskRank[noDifficulties.trafficLight],
    );
    expect(riskRank[eightDifficulties.trafficLight]).toBeGreaterThanOrEqual(
      riskRank[twoDifficulties.trafficLight],
    );
  });

  it('Regression 6: Amber participant score with >= 2 family-reported difficulties upgrades to Red under demonstration scoring config', () => {
    const amberWithNoRisk = evaluateScreeningSession(
      buildAmberParticipantSession(makeAllAnswers('no')),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(amberWithNoRisk.participantScore).toBeGreaterThan(
      DEFAULT_PROTOTYPE_SCORING_CONFIG.thresholds.redUpperBound,
    );
    expect(amberWithNoRisk.participantScore).toBeLessThanOrEqual(
      DEFAULT_PROTOTYPE_SCORING_CONFIG.thresholds.amberUpperBound,
    );
    expect(amberWithNoRisk.familyScore).toBe(8);
    expect(amberWithNoRisk.trafficLight).toBe('amber');
    expect(amberWithNoRisk.upgradedFromAmberByFamily).toBe(false);

    const redFromTwoYes = evaluateScreeningSession(
      buildAmberParticipantSession(makeMixedAnswers(2)),
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    expect(redFromTwoYes.familyScore).toBe(6);
    expect(redFromTwoYes.familyDifficultiesCount).toBe(2);
    expect(redFromTwoYes.trafficLight).toBe('red');
    expect(redFromTwoYes.upgradedFromAmberByFamily).toBe(true);
    expect(redFromTwoYes.nextActionCode).toBe('refer_phc');
    expect(redFromTwoYes.isPrototypeUnvalidated).toBe(true);
    expect(
      redFromTwoYes.explainableNotesEn.some((n) =>
        n.includes('PROTOTYPE — NOT CLINICALLY VALIDATED'),
      ),
    ).toBe(true);
  });
});
