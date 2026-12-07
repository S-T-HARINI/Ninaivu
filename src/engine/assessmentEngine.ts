import type { ScreeningSession } from '../types/session';
import type { ScoringConfig, ScreeningResult } from '../types/scoring';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from './defaultConfig';
import { checkSuddenConfusionOverride } from './deliriumRule';
import { extractFitnessFlags } from './fitnessFlags';
import { scoreAllDomains } from './domainScorers';
import { collectMissingTasks, isAssessmentTooIncomplete } from './missingDataHandler';
import { classifyScreeningOutcome } from './trafficLightClassifier';
import { buildExplainableNotes } from './explainability';

/**
 * Pure, versioned, React-independent cognitive screening assessment engine.
 * Produces an explainable prototype screening summary without fabricating
 * clinical accuracy or diagnostic claims.
 */
export function evaluateScreeningSession(
  session: ScreeningSession,
  config: ScoringConfig = DEFAULT_PROTOTYPE_SCORING_CONFIG,
): ScreeningResult {
  const urgentConfusionTriggered = checkSuddenConfusionOverride(session.fitnessCheck);
  const { flags: fitnessFlags, interpretWithCare } = extractFitnessFlags(session.fitnessCheck);
  const {
    observations,
    participantScore,
    completedMaxScore,
    totalMaxScore,
    familyScore,
    familyDifficultiesCount,
  } = scoreAllDomains(session, config);
  const missingTasks = collectMissingTasks(session);
  const tooIncomplete = isAssessmentTooIncomplete(
    completedMaxScore,
    totalMaxScore,
    config.thresholds.minCompletedTaskRatio,
  );

  const outcome = classifyScreeningOutcome({
    participantScore,
    completedMaxScore,
    totalMaxScore,
    familyScore,
    familyDifficultiesCount,
    urgentConfusionTriggered,
    tooIncomplete,
    config,
  });

  const notes = buildExplainableNotes({
    session,
    observations,
    fitnessFlags,
    missingTasks,
    upgradedFromAmberByFamily: outcome.upgradedFromAmberByFamily,
    urgentConfusionTriggered,
  });

  return {
    studyId: session.studyId,
    scoringVersion: config.version,
    isPrototypeUnvalidated: true,
    participantScore,
    participantMaxScore: totalMaxScore,
    completedMaxScore,
    familyScore,
    familyMaxScore: 8,
    familyDifficultiesCount,
    trafficLight: outcome.trafficLight,
    recommendationEn: outcome.recommendationEn,
    recommendationTa: outcome.recommendationTa,
    nextActionCode: outcome.nextActionCode,
    upgradedFromAmberByFamily: outcome.upgradedFromAmberByFamily,
    urgentConfusionTriggered,
    interpretWithCare,
    fitnessFlags,
    missingTasks,
    domainObservations: observations,
    explainableNotesEn: notes.en,
    explainableNotesTa: notes.ta,
    computedAt: Date.now(),
  };
}
