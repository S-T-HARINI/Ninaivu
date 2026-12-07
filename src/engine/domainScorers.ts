import type { ScreeningSession } from '../types/session';
import type { DomainObservation, DomainStatus, ScoringConfig } from '../types/scoring';
import { MARKET_ITEMS } from '../constants/marketItems';
import { PONGAL_SCENE_ELEMENTS } from '../constants/pongalElements';

function roundHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

function classifyRatio(score: number, maxScore: number): DomainStatus {
  if (maxScore <= 0) return 'missing';
  const r = score / maxScore;
  if (r >= 0.7) return 'usual';
  if (r >= 0.45) return 'borderline';
  return 'low';
}

export function scoreAllDomains(
  session: ScreeningSession,
  config: ScoringConfig,
): {
  observations: DomainObservation[];
  participantScore: number;
  completedMaxScore: number;
  totalMaxScore: number;
  familyScore: number | null;
} {
  const w = config.weights;
  const observations: DomainObservation[] = [];

  // 1. Visuospatial (Kolam copy)
  let visuospatialScore = 0;
  let visuospatialMax = 0;
  let visuospatialMissing = false;
  if (session.taskStatuses.kolam_copy === 'completed' && session.kolamCopy) {
    visuospatialMax = w.kolamCopyMax;
    const sim = session.kolamCopy.comparison.similarity;
    const comp = session.kolamCopy.comparison.completeness;
    const blended = 0.65 * sim + 0.35 * comp;
    visuospatialScore = roundHalf(Math.min(1, blended / 0.85) * w.kolamCopyMax);
  } else {
    visuospatialMissing = true;
  }

  observations.push({
    domain: 'visuospatial',
    labelEn: 'Visuospatial (Kolam)',
    labelTa: 'பார்வை-இடத் திறன் (கோலம்)',
    status: visuospatialMissing
      ? 'missing'
      : classifyRatio(visuospatialScore, visuospatialMax),
    score: visuospatialScore,
    maxScore: w.kolamCopyMax,
    isMissingData: visuospatialMissing,
    summaryEn: visuospatialMissing
      ? 'Kolam copy not completed — not treated as normal.'
      : `Similarity ${Math.round(session.kolamCopy!.comparison.similarity * 100)}%, ${session.kolamCopy!.features.strokeCount} strokes, ${session.kolamCopy!.features.pauseCount} pauses.`,
    summaryTa: visuospatialMissing
      ? 'கோலம் வரைதல் முடிக்கப்படவில்லை — இயல்பானதாகக் கருதப்படாது.'
      : `ஒற்றுமை ${Math.round(session.kolamCopy!.comparison.similarity * 100)}%, ${session.kolamCopy!.features.strokeCount} கோடுகள், ${session.kolamCopy!.features.pauseCount} இடைநிறுத்தங்கள்.`,
  });

  // 2. Memory (Immediate Market + Delayed Market Free/Cued + Delayed Kolam Recall)
  let memoryScore = 0;
  let memoryAvailableMax = 0;
  const memoryMissingParts: string[] = [];

  if (session.taskStatuses.market_list === 'completed' && session.marketList) {
    memoryAvailableMax += w.immediateMarketMax;
    const ratio = Math.min(1, session.marketList.bestTrialRecallCount / MARKET_ITEMS.length);
    memoryScore += roundHalf(ratio * w.immediateMarketMax);
  } else {
    memoryMissingParts.push('Immediate market list');
  }

  if (session.taskStatuses.delayed_recall === 'completed' && session.delayedRecall) {
    memoryAvailableMax += w.delayedMarketFreeMax;
    const freeCount = session.delayedRecall.freeRecalledItemIds.length;
    const cueCorrectCount = session.delayedRecall.cuedRecognitionChoices.filter(
      (c) => c.isCorrect,
    ).length;
    // Free recall receives full weight (1.0/item); cued recognition receives strictly lower partial weight
    const rawDelayed =
      (freeCount / MARKET_ITEMS.length) * w.delayedMarketFreeMax +
      cueCorrectCount * w.delayedMarketCuePerItem;
    memoryScore += roundHalf(Math.min(w.delayedMarketFreeMax, rawDelayed));
  } else {
    memoryMissingParts.push('Delayed market recall');
  }

  if (session.taskStatuses.kolam_recall === 'completed' && session.kolamRecall) {
    memoryAvailableMax += w.kolamRecallMax;
    const sim = session.kolamRecall.comparison.similarity;
    const comp = session.kolamRecall.comparison.completeness;
    const blended = 0.6 * sim + 0.4 * comp;
    memoryScore += roundHalf(Math.min(1, blended / 0.8) * w.kolamRecallMax);
  } else {
    memoryMissingParts.push('Kolam from memory');
  }

  const totalMemoryMax =
    w.immediateMarketMax + w.delayedMarketFreeMax + w.kolamRecallMax;
  const memoryIsMissing = memoryAvailableMax === 0;
  observations.push({
    domain: 'memory',
    labelEn: 'Memory (Immediate & Delayed)',
    labelTa: 'நினைவாற்றல் (உடனடி & தாமத)',
    status: memoryIsMissing
      ? 'missing'
      : classifyRatio(memoryScore, memoryAvailableMax),
    score: memoryScore,
    maxScore: totalMemoryMax,
    isMissingData: memoryMissingParts.length > 0,
    summaryEn:
      memoryMissingParts.length > 0
        ? `Incomplete (${memoryMissingParts.join(', ')} missing).`
        : `Immediate best ${session.marketList?.bestTrialRecallCount ?? 0}/5; delayed free ${session.delayedRecall?.freeRecalledItemIds.length ?? 0}/5; kolam recall ${Math.round((session.kolamRecall?.comparison.similarity ?? 0) * 100)}%.`,
    summaryTa:
      memoryMissingParts.length > 0
        ? `முழுமையடையாதது (${memoryMissingParts.length} பகுதிகள் விடுபட்டுள்ளன).`
        : `உடனடி நினைவு ${session.marketList?.bestTrialRecallCount ?? 0}/5; தாமத நினைவு ${session.delayedRecall?.freeRecalledItemIds.length ?? 0}/5; கோல நினைவு ${Math.round((session.kolamRecall?.comparison.similarity ?? 0) * 100)}%.`,
  });

  // 3. Language (Festival Picture Talk)
  let langScore = 0;
  let langMax = 0;
  let langMissing = false;
  if (session.taskStatuses.picture_talk === 'completed' && session.pictureTalk) {
    langMax = w.pictureTalkMax;
    const elemRatio = Math.min(
      1,
      session.pictureTalk.mentionedElements.length / PONGAL_SCENE_ELEMENTS.length,
    );
    // Acoustic recording failure is marked as missing audio rather than penalized with a fake score
    const hasSpeechAudio =
      session.pictureTalk.captureStatus === 'completed' &&
      Boolean(session.pictureTalk.speechFeatures);
    if (hasSpeechAudio && session.pictureTalk.speechFeatures) {
      const sf = session.pictureTalk.speechFeatures;
      const speechActivityBonus = sf.estimatedSpeechActiveMs >= 6000 ? 1 : 0.5;
      langScore = roundHalf((0.75 * elemRatio + 0.25 * speechActivityBonus) * w.pictureTalkMax);
    } else {
      langScore = roundHalf(elemRatio * w.pictureTalkMax);
    }
  } else {
    langMissing = true;
  }

  observations.push({
    domain: 'language',
    labelEn: 'Language (Picture talk)',
    labelTa: 'மொழித் திறன் (பொங்கல் படம்)',
    status: langMissing ? 'missing' : classifyRatio(langScore, langMax),
    score: langScore,
    maxScore: w.pictureTalkMax,
    isMissingData:
      langMissing || session.pictureTalk?.captureStatus !== 'completed',
    summaryEn: langMissing
      ? 'Picture talk not completed — not treated as normal.'
      : session.pictureTalk?.speechFeatures
        ? `${session.pictureTalk.mentionedElements.length}/${PONGAL_SCENE_ELEMENTS.length} scene elements; ${Math.round(session.pictureTalk.speechFeatures.estimatedSpeechActiveMs / 1000)}s speech active, ${session.pictureTalk.speechFeatures.significantPauseCount} pauses.`
        : `${session.pictureTalk!.mentionedElements.length}/${PONGAL_SCENE_ELEMENTS.length} scene elements (audio missing: ${session.pictureTalk!.captureStatus}).`,
    summaryTa: langMissing
      ? 'பட விளக்கம் முடிக்கப்படவில்லை — இயல்பானதாகக் கருதப்படாது.'
      : `${session.pictureTalk!.mentionedElements.length}/${PONGAL_SCENE_ELEMENTS.length} படக் கூறுகள் குறிப்பிடப்பட்டன.`,
  });

  // 4. Calculation (Change counting)
  let calcScore = 0;
  let calcMax = 0;
  let calcMissing = false;
  if (session.taskStatuses.change_counting === 'completed' && session.changeCounting) {
    calcMax = w.changeCountingMax;
    const totalProblems = Math.max(1, session.changeCounting.problems.length);
    calcScore = roundHalf(
      (session.changeCounting.correctCount / totalProblems) * w.changeCountingMax,
    );
  } else {
    calcMissing = true;
  }

  observations.push({
    domain: 'calculation',
    labelEn: 'Calculation (Change)',
    labelTa: 'கணக்கீடு (சில்லறை)',
    status: calcMissing ? 'missing' : classifyRatio(calcScore, calcMax),
    score: calcScore,
    maxScore: w.changeCountingMax,
    isMissingData: calcMissing,
    summaryEn: calcMissing
      ? 'Change counting not completed — not treated as normal.'
      : `${session.changeCounting!.correctCount}/${session.changeCounting!.problems.length} currency problems solved accurately.`,
    summaryTa: calcMissing
      ? 'சில்லறை கணக்கு முடிக்கப்படவில்லை.'
      : `${session.changeCounting!.correctCount}/${session.changeCounting!.problems.length} சில்லறை கணக்குகள் சரியாகப் போடப்பட்டன.`,
  });

  // 5. Family / Informant Questionnaire (0–8 stored separately; missing != normal)
  let familyScore: number | null = null;
  let familyStatus: DomainStatus = 'not_applicable';
  let familySummaryEn = 'Family member not present — informant data unavailable.';
  let familySummaryTa = 'குடும்ப உறுப்பினர் இல்லை — தகவல் கிடைக்கவில்லை.';
  let familyMissing = true;

  if (
    session.taskStatuses.family_questions === 'completed' &&
    session.familyQuestions?.available
  ) {
    familyScore = session.familyQuestions.yesCount;
    familyMissing = false;
    familyStatus =
      familyScore >= config.thresholds.familyUpgradeThreshold
        ? 'low'
        : familyScore >= 1
          ? 'borderline'
          : 'usual';
    familySummaryEn = `${familyScore}/8 draft everyday-change items endorsed by family.`;
    familySummaryTa = `குடும்பத்தினர் ${familyScore}/8 அன்றாட மாற்றங்களைக் குறிப்பிட்டுள்ளனர்.`;
  }

  observations.push({
    domain: 'family',
    labelEn: 'Family (Informant)',
    labelTa: 'குடும்பத் தகவல்',
    status: familyStatus,
    score: familyScore ?? 0,
    maxScore: 8,
    isMissingData: familyMissing,
    summaryEn: familySummaryEn,
    summaryTa: familySummaryTa,
  });

  const participantScore = roundHalf(visuospatialScore + memoryScore + langScore + calcScore);
  const completedMaxScore =
    visuospatialMax + memoryAvailableMax + langMax + calcMax;
  const totalMaxScore =
    w.kolamCopyMax +
    totalMemoryMax +
    w.pictureTalkMax +
    w.changeCountingMax;

  return {
    observations,
    participantScore,
    completedMaxScore,
    totalMaxScore,
    familyScore,
  };
}
