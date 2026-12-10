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
 * Implements the 100-point provisional Content Pack specification (82 product + 18 process)
 * with separate 0–8 family risk score and override execution order.
 */
export function evaluateScreeningSession(
  session: ScreeningSession,
  config: ScoringConfig = DEFAULT_PROTOTYPE_SCORING_CONFIG,
): ScreeningResult {
  const urgentConfusionTriggered = checkSuddenConfusionOverride(session.fitnessCheck);
  const { flags: fitnessFlags, interpretWithCare } = extractFitnessFlags(session.fitnessCheck);
  const scored = scoreAllDomains(session, config);
  const missingTasks = collectMissingTasks(session);
  const tooIncomplete = isAssessmentTooIncomplete(
    scored.completedMaxScore,
    scored.totalMaxScore,
    config.thresholds.minCompletedTaskRatio,
  );

  const outcome = classifyScreeningOutcome({
    participantScore: scored.participantScore,
    completedMaxScore: scored.completedMaxScore,
    totalMaxScore: scored.totalMaxScore,
    familyScore: scored.familyScore,
    delayedFreeRecallCount: scored.delayedFreeRecallCount,
    kolamCopyChecklistScore: scored.kolamCopyChecklistScore,
    kolamCopyBeyond2SdCount: scored.kolamCopyBeyond2SdCount,
    urgentConfusionTriggered,
    tooIncomplete,
    config,
  });

  const notes = buildExplainableNotes({
    session,
    observations: scored.observations,
    fitnessFlags,
    missingTasks,
    upgradedFromAmberByFamily: outcome.upgradedFromAmberByFamily,
    escalatedByFamily: outcome.escalatedByFamily,
    amberTriggersApplied: outcome.amberTriggersApplied,
    urgentConfusionTriggered,
    completedMaxScore: scored.completedMaxScore,
    totalMaxScore: scored.totalMaxScore,
  });

  return {
    studyId: session.studyId,
    scoringVersion: config.version,
    isPrototypeUnvalidated: true,
    participantScore: scored.participantScore,
    participantMaxScore: scored.totalMaxScore,
    completedMaxScore: scored.completedMaxScore,
    productScore: scored.productScore,
    productMaxScore: scored.productMaxScore,
    processIndex: scored.processIndex,
    processMaxScore: scored.processMaxScore,
    processAvailableMaxScore: scored.processAvailableMaxScore,
    processMeasures: scored.processMeasures,
    familyScore: scored.familyScore,
    familyMaxScore: 8,
    familyUnknownCount: scored.familyUnknownCount,
    trafficLight: outcome.trafficLight,
    recommendationEn: outcome.recommendationEn,
    recommendationTa: outcome.recommendationTa,
    nextActionCode: outcome.nextActionCode,
    upgradedFromAmberByFamily: outcome.upgradedFromAmberByFamily,
    escalatedByFamily: outcome.escalatedByFamily,
    amberTriggersApplied: outcome.amberTriggersApplied,
    urgentConfusionTriggered,
    interpretWithCare,
    fitnessFlags,
    missingTasks,
    domainObservations: scored.observations,
    explainableNotesEn: notes.en,
    explainableNotesTa: notes.ta,
    computedAt: Date.now(),
  };
}
