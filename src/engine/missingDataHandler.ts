import type { ScreeningSession } from '../types/session';
import { calculateFamilyRiskSummary } from './familyScoring';

const PARTICIPANT_TASK_LABELS: Array<{
  key: 'kolam_copy' | 'market_list' | 'picture_talk' | 'change_counting' | 'delayed_recall' | 'kolam_recall';
  label: string;
}> = [
  { key: 'kolam_copy', label: 'Kolam Copy' },
  { key: 'market_list', label: 'Market List' },
  { key: 'picture_talk', label: 'Pongal Picture Talk' },
  { key: 'change_counting', label: 'Shop Calculations' },
  { key: 'delayed_recall', label: 'Delayed Market Recall' },
  { key: 'kolam_recall', label: 'Kolam From Memory' },
];

export function collectMissingTasks(session: ScreeningSession): string[] {
  const missing: string[] = [];
  for (const item of PARTICIPANT_TASK_LABELS) {
    if (session.taskStatuses[item.key] !== 'completed') {
      missing.push(item.label);
    }
  }

  if (
    session.taskStatuses.picture_talk === 'completed' &&
    session.pictureTalk &&
    session.pictureTalk.captureStatus !== 'completed'
  ) {
    missing.push(
      `Pongal Speech Process (${session.pictureTalk.captureStatus}; 3 pts unavailable)`,
    );
  }

  const fq = session.familyQuestions;
  const familyUnavailable =
    session.taskStatuses.family_questions !== 'completed' ||
    !fq ||
    !fq.available ||
    (fq.answers.length > 0
      ? calculateFamilyRiskSummary(fq.answers).isUnavailable
      : fq.answeredCount <= 0);

  if (familyUnavailable) {
    missing.push('Family Questionnaire (Unavailable / Indeterminate)');
  }
  return missing;
}

export function isAssessmentTooIncomplete(
  completedMaxScore: number,
  totalMaxScore: number,
  minCompletedTaskRatio: number,
): boolean {
  if (totalMaxScore <= 0) return true;
  return completedMaxScore / totalMaxScore < minCompletedTaskRatio;
}
