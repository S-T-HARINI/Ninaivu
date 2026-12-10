import type { ScreeningSession } from '../types/session';
import type {
  DomainObservation,
  DomainStatus,
  ProcessMeasureResult,
  ScoringConfig,
} from '../types/scoring';
import { DEFAULT_CHANGE_PROBLEMS } from '../constants/currencyProblems';
import { DRAFT_FAMILY_QUESTIONS } from '../constants/familyQuestions';
import { MARKET_ITEMS } from '../constants/marketItems';
import { PONGAL_SCENE_ELEMENTS } from '../constants/pongalElements';
import { evaluateKolamStructure } from '../kolam/structuralScorer';
import { calculateFamilyRiskSummary } from './familyScoring';
import { scoreProcessMeasures } from './processScoring';

const VALID_MARKET_IDS = new Set(MARKET_ITEMS.map((m) => m.id));

function classifyRatio(score: number, maxScore: number): DomainStatus {
  if (maxScore <= 0) return 'missing';
  const r = score / maxScore;
  if (r >= 0.75) return 'usual';
  if (r >= 0.6) return 'borderline';
  return 'low';
}

export interface ScoredDomainsBundle {
  observations: DomainObservation[];
  participantScore: number;
  completedMaxScore: number;
  totalMaxScore: number;
  productScore: number;
  productMaxScore: number;
  processIndex: number | null;
  processMaxScore: number;
  processAvailableMaxScore: number;
  processMeasures: ProcessMeasureResult[];
  delayedFreeRecallCount: number | null;
  kolamCopyChecklistScore: number | null;
  kolamCopyBeyond2SdCount: number;
  familyScore: number | null;
  familyUnknownCount: number;
}

export function scoreAllDomains(
  session: ScreeningSession,
  config: ScoringConfig,
): ScoredDomainsBundle {
  const w = config.weights;
  const observations: DomainObservation[] = [];
  const processBreakdown = scoreProcessMeasures(session, config);

  let productScore = 0;
  const productMaxScore =
    w.kolamCopyChecklistMax +
    w.immediateMarketMax +
    w.pictureTalkProductMax +
    w.shopCalculationsMax +
    w.delayedMarketTotalMax +
    w.kolamRecallChecklistMax;
  const processMaxScore =
    w.kolamCopyProcessMax + w.kolamRecallProcessMax + w.pictureTalkProcessMax;

  // 1. Visuospatial & Executive: Kolam Copy (Checklist 15 + Process 10 = 25)
  let visuospatialScore = 0;
  let visuospatialAvailableMax = 0;
  let visuospatialMissing = false;
  let kolamCopyChecklistScore: number | null = null;

  if (session.taskStatuses.kolam_copy === 'completed' && session.kolamCopy) {
    const checklist =
      session.kolamCopy.structuralChecklist ??
      evaluateKolamStructure(session.kolamCopy.strokes);
    kolamCopyChecklistScore = Math.min(w.kolamCopyChecklistMax, checklist.totalScore);
    productScore += kolamCopyChecklistScore;

    const procPts = Math.min(w.kolamCopyProcessMax, processBreakdown.kolamCopyScore);
    const procMax = processBreakdown.kolamCopyAvailableMax;
    visuospatialScore = kolamCopyChecklistScore + procPts;
    visuospatialAvailableMax = w.kolamCopyChecklistMax + procMax;
  } else {
    visuospatialMissing = true;
  }

  const visuospatialDomainMax = w.kolamCopyChecklistMax + w.kolamCopyProcessMax;
  const visuospatialPct =
    !visuospatialMissing && visuospatialAvailableMax > 0
      ? Math.round((visuospatialScore / visuospatialAvailableMax) * 100)
      : null;

  observations.push({
    domain: 'visuospatial',
    labelEn: 'Visuospatial & Executive (Kolam Copy)',
    labelTa: 'பார்வை-இடத் திறன் (கோலம் நகல்)',
    status: visuospatialMissing
      ? 'missing'
      : classifyRatio(visuospatialScore, visuospatialAvailableMax),
    score: visuospatialScore,
    maxScore: visuospatialDomainMax,
    percentage: visuospatialPct,
    isMissingData: visuospatialMissing,
    summaryEn: visuospatialMissing
      ? 'Kolam copy not completed — not treated as normal.'
      : `Checklist ${kolamCopyChecklistScore}/${w.kolamCopyChecklistMax} · Process ${processBreakdown.kolamCopyScore}/${processBreakdown.kolamCopyAvailableMax} (${visuospatialPct}%).`,
    summaryTa: visuospatialMissing
      ? 'கோலம் நகல் முடிக்கப்படவில்லை — இயல்பானதாகக் கருதப்படாது.'
      : `கோலம் அமைப்பு ${kolamCopyChecklistScore}/${w.kolamCopyChecklistMax} · செயல்முறை ${processBreakdown.kolamCopyScore}/${processBreakdown.kolamCopyAvailableMax} (${visuospatialPct}%).`,
  });

  // 2. Memory: Immediate Market (10) + Delayed Market (15) + Kolam Recall (15+5=20) = 45
  let memoryScore = 0;
  let memoryAvailableMax = 0;
  const memoryMissingParts: string[] = [];
  let delayedFreeRecallCount: number | null = null;

  if (session.taskStatuses.market_list === 'completed' && session.marketList) {
    memoryAvailableMax += w.immediateMarketMax;
    let immRaw = 0;
    if (session.marketList.trials.length > 0) {
      const t1Unique = new Set(session.marketList.trials[0]?.recalledItemIds ?? []);
      const t2Unique = new Set(session.marketList.trials[1]?.recalledItemIds ?? []);
      immRaw = t1Unique.size + t2Unique.size;
    } else {
      immRaw = Math.min(w.immediateMarketMax, session.marketList.bestTrialRecallCount);
    }
    const immPts = Math.min(w.immediateMarketMax, immRaw);
    productScore += immPts;
    memoryScore += immPts;
  } else {
    memoryMissingParts.push('Immediate market list');
  }

  if (session.taskStatuses.delayed_recall === 'completed' && session.delayedRecall) {
    memoryAvailableMax += w.delayedMarketTotalMax;
    const freeSet = new Set(
      session.delayedRecall.freeRecalledItemIds.filter(
        (id) => VALID_MARKET_IDS.has(id) || session.delayedRecall!.freeRecalledItemIds.length > 0,
      ),
    );
    delayedFreeRecallCount = freeSet.size;
    // Free recall items cannot also earn cued recognition points; deduplicate cue targets
    const seenCues = new Set<string>();
    let cueCorrectCount = 0;
    for (const c of session.delayedRecall.cuedRecognitionChoices) {
      if (c.isCorrect && !freeSet.has(c.itemId) && !seenCues.has(c.itemId)) {
        seenCues.add(c.itemId);
        cueCorrectCount += 1;
      }
    }
    const delayedPts = Math.min(
      w.delayedMarketTotalMax,
      delayedFreeRecallCount * w.delayedMarketFreePerItem +
        cueCorrectCount * w.delayedMarketCuePerItem,
    );
    productScore += delayedPts;
    memoryScore += delayedPts;
  } else {
    memoryMissingParts.push('Delayed market recall');
  }

  let kolamRecallChecklistScore: number | null = null;
  if (session.taskStatuses.kolam_recall === 'completed' && session.kolamRecall) {
    const checklist =
      session.kolamRecall.structuralChecklist ??
      evaluateKolamStructure(session.kolamRecall.strokes);
    kolamRecallChecklistScore = Math.min(w.kolamRecallChecklistMax, checklist.totalScore);
    productScore += kolamRecallChecklistScore;

    const procPts = Math.min(w.kolamRecallProcessMax, processBreakdown.kolamRecallScore);
    const procMax = processBreakdown.kolamRecallAvailableMax;
    memoryAvailableMax += w.kolamRecallChecklistMax + procMax;
    memoryScore += kolamRecallChecklistScore + procPts;
  } else {
    memoryMissingParts.push('Kolam from memory');
  }

  const totalMemoryMax =
    w.immediateMarketMax +
    w.delayedMarketTotalMax +
    w.kolamRecallChecklistMax +
    w.kolamRecallProcessMax;
  const memoryIsMissing = memoryAvailableMax === 0;
  const memoryPct =
    !memoryIsMissing && memoryAvailableMax > 0
      ? Math.round((memoryScore / memoryAvailableMax) * 100)
      : null;

  observations.push({
    domain: 'memory',
    labelEn: 'Memory (Market + Kolam Recall)',
    labelTa: 'நினைவாற்றல் (சந்தை + கோல நினைவு)',
    status: memoryIsMissing
      ? 'missing'
      : classifyRatio(memoryScore, memoryAvailableMax),
    score: memoryScore,
    maxScore: totalMemoryMax,
    percentage: memoryPct,
    isMissingData: memoryMissingParts.length > 0,
    summaryEn:
      memoryMissingParts.length > 0
        ? `Incomplete (${memoryMissingParts.join(', ')} missing); current ${memoryScore}/${memoryAvailableMax}.`
        : `Immediate + delayed recall + kolam memory (${kolamRecallChecklistScore ?? 0}/15 + ${processBreakdown.kolamRecallScore}/5) = ${memoryScore}/${totalMemoryMax} (${memoryPct}%).`,
    summaryTa:
      memoryMissingParts.length > 0
        ? `முழுமையடையாதது (${memoryMissingParts.length} பகுதிகள் விடுபட்டுள்ளன).`
        : `மொத்த நினைவாற்றல் ${memoryScore}/${totalMemoryMax} (${memoryPct}%).`,
  });

  // 3. Language: Pongal Picture Talk (10 elements + 2 activity = 12 product + 3 speech process = 15)
  let langScore = 0;
  let langAvailableMax = 0;
  let langMissing = false;

  if (session.taskStatuses.picture_talk === 'completed' && session.pictureTalk) {
    const uniqueElems = new Set(session.pictureTalk.mentionedElements).size;
    const elementsScore = Math.min(PONGAL_SCENE_ELEMENTS.length, uniqueElems);
    const activityBonus = session.pictureTalk.activityDescribed ? 2 : 0;
    const pictureProduct = Math.min(w.pictureTalkProductMax, elementsScore + activityBonus);
    productScore += pictureProduct;

    const speechMax = processBreakdown.pictureTalkAvailableMax;
    const speechPts =
      session.pictureTalk.captureStatus === 'completed'
        ? Math.min(w.pictureTalkProcessMax, processBreakdown.pictureTalkScore)
        : 0;

    langAvailableMax = w.pictureTalkProductMax + speechMax;
    langScore = pictureProduct + speechPts;
  } else {
    langMissing = true;
  }

  const langTotalMax = w.pictureTalkProductMax + w.pictureTalkProcessMax;
  const langAudioUnavailable =
    !langMissing && session.pictureTalk?.captureStatus !== 'completed';
  const langPct =
    !langMissing && langAvailableMax > 0
      ? Math.round((langScore / langAvailableMax) * 100)
      : null;

  observations.push({
    domain: 'language',
    labelEn: 'Language (Pongal Picture Talk)',
    labelTa: 'மொழித் திறன் (பொங்கல் படம்)',
    status: langMissing ? 'missing' : classifyRatio(langScore, langAvailableMax),
    score: langScore,
    maxScore: langTotalMax,
    percentage: langPct,
    isMissingData: langMissing || langAudioUnavailable,
    summaryEn: langMissing
      ? 'Picture talk not completed — not treated as normal.'
      : langAudioUnavailable
        ? `${session.pictureTalk!.mentionedElements.length}/10 elements${session.pictureTalk!.activityDescribed ? ' + activity (2)' : ''}; speech process unavailable (${session.pictureTalk!.captureStatus}).`
        : `${session.pictureTalk!.mentionedElements.length}/10 elements${session.pictureTalk!.activityDescribed ? ' + activity (2)' : ''} · speech process ${processBreakdown.pictureTalkScore}/3 (${langPct}%).`,
    summaryTa: langMissing
      ? 'பட விளக்கம் முடிக்கப்படவில்லை — இயல்பானதாகக் கருதப்படாது.'
      : `${session.pictureTalk!.mentionedElements.length}/10 படக் கூறுகள் (${langPct ?? 0}%).`,
  });

  // 4. Calculation: Shop Calculations (P1=3, P2=5, P3=7 => 15)
  let calcScore = 0;
  let calcAvailableMax = 0;
  let calcMissing = false;

  if (session.taskStatuses.change_counting === 'completed' && session.changeCounting) {
    calcAvailableMax = w.shopCalculationsMax;
    if (session.changeCounting.problems.length > 0) {
      let earned = 0;
      session.changeCounting.problems.forEach((attempt, idx) => {
        if (!attempt.isCorrect) return;
        const matchedDef =
          DEFAULT_CHANGE_PROBLEMS.find((d) => d.id === attempt.problemId) ??
          DEFAULT_CHANGE_PROBLEMS[idx];
        const pts = attempt.problemMaxScore ?? matchedDef?.maxPoints ?? 5;
        earned += pts;
      });
      calcScore = Math.min(w.shopCalculationsMax, earned);
    } else {
      // Legacy fallback if fixture omits problem list
      calcScore = Math.min(
        w.shopCalculationsMax,
        Math.round((session.changeCounting.correctCount / 3) * w.shopCalculationsMax),
      );
    }
    productScore += calcScore;
  } else {
    calcMissing = true;
  }

  const calcPct =
    !calcMissing && calcAvailableMax > 0
      ? Math.round((calcScore / calcAvailableMax) * 100)
      : null;

  observations.push({
    domain: 'calculation',
    labelEn: 'Calculation (Shop)',
    labelTa: 'கணக்கீடு (கடை சில்லறை)',
    status: calcMissing ? 'missing' : classifyRatio(calcScore, calcAvailableMax),
    score: calcScore,
    maxScore: w.shopCalculationsMax,
    percentage: calcPct,
    isMissingData: calcMissing,
    summaryEn: calcMissing
      ? 'Shop calculations not completed — not treated as normal.'
      : `${session.changeCounting!.correctCount}/${Math.max(3, session.changeCounting!.problems.length)} problems correct (${calcScore}/${w.shopCalculationsMax} pts, ${calcPct}%).`,
    summaryTa: calcMissing
      ? 'கடை சில்லறை கணக்கு முடிக்கப்படவில்லை.'
      : `${calcScore}/${w.shopCalculationsMax} மதிப்பெண்கள் (${calcPct}%).`,
  });

  // 5. Family Risk Score (0–8 stored separately; Yes = 1 risk point, No = 0; >= 3 escalates one level)
  let familyScore: number | null = null;
  let familyUnknownCount = 0;
  let familyStatus: DomainStatus = 'not_applicable';
  let familyStatusLabelEn = 'Unavailable / Indeterminate';
  let familyStatusLabelTa = 'தகவல் கிடைக்கவில்லை';
  let familySummaryEn = 'Family member not present or declined — informant data unavailable.';
  let familySummaryTa = 'குடும்ப உறுப்பினர் இல்லை — தகவல் கிடைக்கவில்லை.';
  let familyMissing = true;

  const fq = session.familyQuestions;
  if (fq && (session.taskStatuses.family_questions === 'completed' || fq.unavailableReason === 'all_unknown')) {
    const hasStructuredAnswers = fq.answers.length > 0;
    const summary = hasStructuredAnswers
      ? calculateFamilyRiskSummary(fq.answers, DRAFT_FAMILY_QUESTIONS)
      : fq.available && fq.answeredCount > 0
        ? {
            riskScore: Math.max(0, Math.min(8, fq.yesCount)),
            answeredCount: fq.answeredCount,
            unknownCount: Math.max(0, 8 - fq.answeredCount),
            isUnavailable: false,
          }
        : {
            riskScore: null,
            answeredCount: 0,
            unknownCount: 8,
            isUnavailable: true,
          };

    familyUnknownCount = summary.unknownCount;
    if (!fq.available || summary.isUnavailable || summary.riskScore === null) {
      familyScore = null;
      familyMissing = true;
      familyStatus = 'not_applicable';
      familyStatusLabelEn = 'Unavailable / Indeterminate';
      familyStatusLabelTa = 'உறுதிப்படுத்த இயலாதது';
      if (fq.unavailableReason === 'all_unknown' || (hasStructuredAnswers && summary.isUnavailable)) {
        familySummaryEn =
          "Family assessment unavailable/indeterminate — all responses were Don't Know or Not Applicable (not counted as normal No).";
        familySummaryTa =
          "குடும்ப மதிப்பீடு உறுதிப்படுத்த இயலாதது — அனைத்து பதில்களும் 'தெரியாது' அல்லது 'பொருந்தாது'.";
      }
    } else {
      familyScore = summary.riskScore;
      familyMissing = false;
      if (familyScore >= config.thresholds.familyUpgradeThreshold) {
        familyStatus = 'low';
        familyStatusLabelEn = `Elevated risk (≥${config.thresholds.familyUpgradeThreshold})`;
        familyStatusLabelTa = `உயர் ஆபத்து (≥${config.thresholds.familyUpgradeThreshold})`;
      } else if (familyScore >= 1) {
        familyStatus = 'borderline';
        familyStatusLabelEn = 'Some difficulties (<3)';
        familyStatusLabelTa = 'சில மாற்றங்கள் (<3)';
      } else {
        familyStatus = 'usual';
        familyStatusLabelEn = 'No difficulties reported';
        familyStatusLabelTa = 'சிரமங்கள் இல்லை';
      }
      const unknownClauseEn =
        summary.unknownCount > 0
          ? `, ${summary.unknownCount} unknown/N/A kept distinct from confirmed No`
          : '';
      const unknownClauseTa =
        summary.unknownCount > 0
          ? `, ${summary.unknownCount} தெரியாது/பொருந்தாது தனியாகப் பதிவாகியுள்ளது`
          : '';
      familySummaryEn = `Family Risk Score ${familyScore}/8 (${summary.answeredCount} Yes/No answered${unknownClauseEn}; higher indicates more reported difficulties).`;
      familySummaryTa = `குடும்ப ஆபத்து மதிப்பெண் ${familyScore}/8 (${summary.answeredCount} பதில்கள்${unknownClauseTa}; அதிகம் எனில் அதிக சிரமங்கள்).`;
    }
  }

  observations.push({
    domain: 'family',
    labelEn: 'Family Risk Score (Informant)',
    labelTa: 'குடும்ப ஆபத்து மதிப்பெண் (தகவலாளர்)',
    status: familyStatus,
    statusLabelEn: familyStatusLabelEn,
    statusLabelTa: familyStatusLabelTa,
    score: familyScore ?? 0,
    maxScore: 8,
    percentage: null,
    isMissingData: familyMissing,
    summaryEn: familySummaryEn,
    summaryTa: familySummaryTa,
  });

  // Participant total (out of 100) = productScore (out of 82) + processIndex (out of 18; included once, not double-counted)
  const participantScore = visuospatialScore + memoryScore + langScore + calcScore;
  const completedMaxScore =
    visuospatialAvailableMax + memoryAvailableMax + langAvailableMax + calcAvailableMax;
  const totalMaxScore = productMaxScore + processMaxScore;

  return {
    observations,
    participantScore,
    completedMaxScore,
    totalMaxScore,
    productScore,
    productMaxScore,
    processIndex: processBreakdown.totalProcessScore,
    processMaxScore,
    processAvailableMaxScore: processBreakdown.totalProcessAvailableMax,
    processMeasures: processBreakdown.measures,
    delayedFreeRecallCount,
    kolamCopyChecklistScore,
    kolamCopyBeyond2SdCount: processBreakdown.kolamCopyBeyond2SdCount,
    familyScore,
    familyUnknownCount,
  };
}
