import {
  DRAFT_FAMILY_QUESTIONS,
  type FamilyQuestionDef,
  type FamilyQuestionPolarity,
} from '../constants/familyQuestions';
import type { FamilyAnswerValue, FamilyQuestionAnswer } from '../types/assessment';

export interface FamilyScoreSummary {
  /**
   * Functional family score (0–8; higher = fewer difficulties / No = 1 pt;
   * lower = more forgetting / Yes = 0 pts), or null when unavailable/indeterminate.
   */
  score: number | null;
  /** Number of items endorsing forgetting/difficulties (0–8; used for >= 2 Amber-to-Red override) */
  difficultiesCount: number | null;
  /** Number of substantive yes/no responses */
  answeredCount: number;
  /** Number of 'dont_know' or 'not_applicable' responses (never treated as normal) */
  unknownCount: number;
  /** True when zero substantive yes/no answers exist */
  isUnavailable: boolean;
}

/**
 * Scores a single informant answer according to explicit question polarity.
 * Higher points = intact/healthy (no difficulty reported); 0 = forgetting/affected.
 * Returns null for 'dont_know' and 'not_applicable' so missing/unknown responses
 * are never treated as confirmed normal (1 point).
 */
export function scoreFamilyAnswerByPolarity(
  answer: FamilyAnswerValue,
  polarity: FamilyQuestionPolarity,
): 0 | 1 | null {
  if (answer === 'dont_know' || answer === 'not_applicable') {
    return null;
  }
  if (polarity === 'negative_yes_risk') {
    // Negatively worded difficulty question ("Does the person forget...?"):
    // Yes = forgetting/affected -> 0 points; No = not forgetting -> 1 point.
    return answer === 'no' ? 1 : 0;
  }
  // positive_no_risk: positive statement -> Yes = 1 point, No = 0 points.
  return answer === 'yes' ? 1 : 0;
}

/**
 * Computes the informant Family Score (0–8; lower = more forgetting/difficulties reported)
 * from structured answers and explicit question polarity definitions.
 * When all responses are 'dont_know' or 'not_applicable', score is null and isUnavailable is true.
 */
export function calculateFamilyRiskSummary(
  answers: readonly FamilyQuestionAnswer[],
  questions: readonly Pick<FamilyQuestionDef, 'id' | 'polarity'>[] = DRAFT_FAMILY_QUESTIONS,
): FamilyScoreSummary {
  const polarityById = new Map<string, FamilyQuestionPolarity>(
    questions.map((q) => [q.id, q.polarity]),
  );

  let healthyPointsTotal = 0;
  let answeredCount = 0;
  let unknownCount = 0;

  for (const item of answers) {
    const polarity = polarityById.get(item.questionId) ?? 'negative_yes_risk';
    const points = scoreFamilyAnswerByPolarity(item.answer, polarity);
    if (points === null) {
      unknownCount += 1;
    } else {
      answeredCount += 1;
      healthyPointsTotal += points;
    }
  }

  if (answeredCount === 0) {
    return {
      score: null,
      difficultiesCount: null,
      answeredCount: 0,
      unknownCount,
      isUnavailable: true,
    };
  }

  return {
    score: healthyPointsTotal,
    difficultiesCount: answeredCount - healthyPointsTotal,
    answeredCount,
    unknownCount,
    isUnavailable: false,
  };
}
