import type { ScreeningSession } from '../types/session';
import type { ProcessMeasureNorm, ProcessMeasureResult, ScoringConfig } from '../types/scoring';

export interface ProcessScoreBreakdown {
  measures: ProcessMeasureResult[];
  kolamCopyScore: number;
  kolamCopyAvailableMax: number;
  kolamCopyBeyond2SdCount: number;
  kolamRecallScore: number;
  kolamRecallAvailableMax: number;
  pictureTalkScore: number;
  pictureTalkAvailableMax: number;
  totalProcessScore: number | null;
  totalProcessAvailableMax: number;
}

function getRawValueForNorm(
  norm: ProcessMeasureNorm,
  session: ScreeningSession,
): number | null {
  if (norm.task === 'kolam_copy') {
    if (session.taskStatuses.kolam_copy !== 'completed' || !session.kolamCopy) {
      return null;
    }
    const f = session.kolamCopy.features;
    switch (norm.key) {
      case 'kc_first_touch':
        return typeof f.timeToFirstTouchMs === 'number' ? f.timeToFirstTouchMs : null;
      case 'kc_total_time':
        return typeof f.totalTaskDurationMs === 'number' ? f.totalTaskDurationMs : null;
      case 'kc_think_ratio':
        if (typeof f.thinkTimeRatio === 'number') return f.thinkTimeRatio;
        return f.totalTaskDurationMs > 0
          ? Number((Math.max(0, f.totalTaskDurationMs - f.activeDrawingDurationMs) / f.totalTaskDurationMs).toFixed(3))
          : null;
      case 'kc_pauses_2s':
        return typeof f.pausesOver2SecCount === 'number' ? f.pausesOver2SecCount : null;
      case 'kc_excess_lifts':
        return typeof f.excessFingerLifts === 'number'
          ? f.excessFingerLifts
          : Math.max(0, f.strokeCount - 3);
      default:
        return null;
    }
  }

  if (norm.task === 'kolam_recall') {
    if (session.taskStatuses.kolam_recall !== 'completed' || !session.kolamRecall) {
      return null;
    }
    const f = session.kolamRecall.features;
    switch (norm.key) {
      case 'kr_first_touch':
        return typeof f.timeToFirstTouchMs === 'number' ? f.timeToFirstTouchMs : null;
      case 'kr_think_ratio':
        if (typeof f.thinkTimeRatio === 'number') return f.thinkTimeRatio;
        return f.totalTaskDurationMs > 0
          ? Number((Math.max(0, f.totalTaskDurationMs - f.activeDrawingDurationMs) / f.totalTaskDurationMs).toFixed(3))
          : null;
      case 'kr_excess_lifts':
        return typeof f.excessFingerLifts === 'number'
          ? f.excessFingerLifts
          : Math.max(0, f.strokeCount - 3);
      default:
        return null;
    }
  }

  if (norm.task === 'picture_talk') {
    const pt = session.pictureTalk;
    if (
      session.taskStatuses.picture_talk !== 'completed' ||
      !pt ||
      pt.captureStatus !== 'completed' ||
      !pt.speechFeatures
    ) {
      return null;
    }
    const sf = pt.speechFeatures;
    switch (norm.key) {
      case 'pt_time_before_speak':
        return typeof sf.timeBeforeSpeakingMs === 'number' ? sf.timeBeforeSpeakingMs : null;
      case 'pt_silence_prop':
        if (typeof sf.silenceProportion === 'number') return sf.silenceProportion;
        return sf.recordingDurationMs > 0
          ? Number((sf.totalSilentMs / sf.recordingDurationMs).toFixed(3))
          : null;
      case 'pt_pauses_3s':
        return typeof sf.pausesOver3SecCount === 'number' ? sf.pausesOver3SecCount : null;
      default:
        return null;
    }
  }

  return null;
}

export function scoreSingleProcessNorm(
  norm: ProcessMeasureNorm,
  rawValue: number | null,
): ProcessMeasureResult {
  if (rawValue === null || Number.isNaN(rawValue)) {
    return {
      key: norm.key,
      task: norm.task,
      labelEn: norm.labelEn,
      labelTa: norm.labelTa,
      unit: norm.unit,
      rawValue: null,
      maxPoints: norm.maxPoints,
      earnedPoints: null,
      band: 'unavailable',
      isPlaceholderNorm: true,
    };
  }

  if (rawValue <= norm.meanPlus1SdCutoff) {
    return {
      key: norm.key,
      task: norm.task,
      labelEn: norm.labelEn,
      labelTa: norm.labelTa,
      unit: norm.unit,
      rawValue,
      maxPoints: norm.maxPoints,
      earnedPoints: norm.maxPoints,
      band: 'within_1sd',
      isPlaceholderNorm: true,
    };
  }

  if (rawValue <= norm.meanPlus2SdCutoff) {
    return {
      key: norm.key,
      task: norm.task,
      labelEn: norm.labelEn,
      labelTa: norm.labelTa,
      unit: norm.unit,
      rawValue,
      maxPoints: norm.maxPoints,
      earnedPoints: Math.floor(norm.maxPoints / 2),
      band: 'between_1_2sd',
      isPlaceholderNorm: true,
    };
  }

  return {
    key: norm.key,
    task: norm.task,
    labelEn: norm.labelEn,
    labelTa: norm.labelTa,
    unit: norm.unit,
    rawValue,
    maxPoints: norm.maxPoints,
    earnedPoints: 0,
    band: 'beyond_2sd',
    isPlaceholderNorm: true,
  };
}

/**
 * Computes the 18-point behavioural process score across Kolam Copy (10),
 * Kolam From Memory (5), and Pongal Picture Talk (3) using configurable
 * placeholder reference bounds (marked provisional pending healthy 60+ norms).
 */
export function scoreProcessMeasures(
  session: ScreeningSession,
  config: ScoringConfig,
): ProcessScoreBreakdown {
  const norms = config.processNorms ?? [];
  const measures: ProcessMeasureResult[] = norms.map((norm) =>
    scoreSingleProcessNorm(norm, getRawValueForNorm(norm, session)),
  );

  let kolamCopyScore = 0;
  let kolamCopyAvailableMax = 0;
  let kolamCopyBeyond2SdCount = 0;
  let kolamRecallScore = 0;
  let kolamRecallAvailableMax = 0;
  let pictureTalkScore = 0;
  let pictureTalkAvailableMax = 0;

  for (const m of measures) {
    if (m.earnedPoints === null) continue;
    if (m.task === 'kolam_copy') {
      kolamCopyScore += m.earnedPoints;
      kolamCopyAvailableMax += m.maxPoints;
      if (m.band === 'beyond_2sd') kolamCopyBeyond2SdCount += 1;
    } else if (m.task === 'kolam_recall') {
      kolamRecallScore += m.earnedPoints;
      kolamRecallAvailableMax += m.maxPoints;
    } else if (m.task === 'picture_talk') {
      pictureTalkScore += m.earnedPoints;
      pictureTalkAvailableMax += m.maxPoints;
    }
  }

  const totalProcessAvailableMax =
    kolamCopyAvailableMax + kolamRecallAvailableMax + pictureTalkAvailableMax;
  const totalProcessScore =
    totalProcessAvailableMax > 0
      ? kolamCopyScore + kolamRecallScore + pictureTalkScore
      : null;

  return {
    measures,
    kolamCopyScore,
    kolamCopyAvailableMax,
    kolamCopyBeyond2SdCount,
    kolamRecallScore,
    kolamRecallAvailableMax,
    pictureTalkScore,
    pictureTalkAvailableMax,
    totalProcessScore,
    totalProcessAvailableMax,
  };
}
