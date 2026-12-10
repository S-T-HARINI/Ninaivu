import {
  DRAFT_FAMILY_QUESTIONS,
  type FamilyQuestionDef,
  type FamilyQuestionPolarity,
} from '../constants/familyQuestions';
import type { FamilyAnswerValue, FamilyQuestionAnswer } from '../types/assessment';

export interface FamilyRiskSummary {
  /**
   * Family Risk Score (0–8; Yes = 1 risk point, No = 0 risk points;
   * higher indicates more reported difficulties), or null when unavailable/indeterminate.
   */
  riskScore: number | null;
  /** Number of substantive yes/no responses */
  answeredCount: number;
  /** Number of 'dont_know' or 'not_applicable' responses (distinguished from confirmed No) */
  unknownCount: number;
  /** True when zero substantive yes/no answers exist */
  isUnavailable: boolean;
}

/**
 * Evaluates a single informant answer according to explicit question polarity.
 * For negatively worded decline questions (Content Pack §3): Yes = 1 risk point, No = 0 risk points.
 * Returns null for 'dont_know' and 'not_applicable' so unknown/N/A responses
 * are never treated as confirmed No (normal).
 */
export function scoreFamilyAnswerByPolarity(
  answer: FamilyAnswerValue,
  polarity: FamilyQuestionPolarity,
): 0 | 1 | null {
  if (answer === 'dont_know' || answer === 'not_applicable') {
    return null;
  }
  if (polarity === 'negative_yes_risk') {
    return answer === 'yes' ? 1 : 0;
  }
  return answer === 'no' ? 1 : 0;
}

/**
 * Computes the informant Family Risk Score (0–8; higher = more reported difficulties)
 * from structured answers and explicit question polarity definitions.
 * When all responses are 'dont_know' or 'not_applicable', riskScore is null and isUnavailable is true.
 */
export function calculateFamilyRiskSummary(
  answers: readonly FamilyQuestionAnswer[],
  questions: readonly Pick<FamilyQuestionDef, 'id' | 'polarity'>[] = DRAFT_FAMILY_QUESTIONS,
): FamilyRiskSummary {
  const polarityById = new Map<string, FamilyQuestionPolarity>(
    questions.map((q) => [q.id, q.polarity]),
  );

  let riskTotal = 0;
  let answeredCount = 0;
  let unknownCount = 0;

  for (const item of answers) {
    const polarity = polarityById.get(item.questionId) ?? 'negative_yes_risk';
    const points = scoreFamilyAnswerByPolarity(item.answer, polarity);
    if (points === null) {
      unknownCount += 1;
    } else {
      answeredCount += 1;
      riskTotal += points;
    }
  }

  if (answeredCount === 0) {
    return {
      riskScore: null,
      answeredCount: 0,
      unknownCount,
      isUnavailable: true,
    };
  }

  return {
    riskScore: riskTotal,
    answeredCount,
    unknownCount,
    isUnavailable: false,
  };
}
