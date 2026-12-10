import type { ScoringConfig, ScreeningResult, TrafficLight } from '../types/scoring';

export interface ClassificationOutcome {
  trafficLight: TrafficLight;
  nextActionCode: ScreeningResult['nextActionCode'];
  upgradedFromAmberByFamily: boolean;
  escalatedByFamily: boolean;
  amberTriggersApplied: string[];
  recommendationEn: string;
  recommendationTa: string;
}

/**
 * Implements provisional prototype classification rules and override order (Content Pack §2, p. 6):
 * 1. Sudden confusion -> immediate Red urgent clinical referral.
 * 2. Incomplete screen -> Indeterminate.
 * 3. Base cut-offs on participant score (0-100): <60 Red; 60-74 Amber; >=75 Green.
 * 4. Delayed free recall of 0 or 1 item -> ensures at least Amber.
 * 5. Normal kolam copy checklist (>= provisional 12/15) + >=3/5 copy process measures >2 SD -> ensures at least Amber.
 * 6. Preserve Red if already Red.
 * 7. Family Risk Score >= 3 escalates provisional risk by one level (Green->Amber, Amber->Red, Red->Red).
 */
export function classifyScreeningOutcome(params: {
  participantScore: number;
  completedMaxScore: number;
  totalMaxScore: number;
  familyScore: number | null;
  delayedFreeRecallCount?: number | null;
  kolamCopyChecklistScore?: number | null;
  kolamCopyBeyond2SdCount?: number;
  urgentConfusionTriggered: boolean;
  tooIncomplete: boolean;
  config: ScoringConfig;
}): ClassificationOutcome {
  const {
    participantScore,
    completedMaxScore,
    familyScore,
    delayedFreeRecallCount = null,
    kolamCopyChecklistScore = null,
    kolamCopyBeyond2SdCount = 0,
    urgentConfusionTriggered,
    tooIncomplete,
    config,
  } = params;

  // Step 1: Sudden confusion always overrides cognitive testing -> urgent medical review
  if (urgentConfusionTriggered) {
    return {
      trafficLight: 'red',
      nextActionCode: 'urgent_delirium_review',
      upgradedFromAmberByFamily: false,
      escalatedByFamily: false,
      amberTriggersApplied: [],
      recommendationEn:
        'Urgent clinical review at PHC/hospital today (sudden confusion / possible delirium).',
      recommendationTa:
        'இன்றே உடனடியாக ஆரம்ப சுகாதார நிலைய / மருத்துவமனை மருத்துவரின் பரிசோதனை தேவை (திடீர் குழப்பம்).',
    };
  }

  // Step 2: Severe incompleteness -> indeterminate (never mark incomplete screen as normal)
  if (tooIncomplete || completedMaxScore <= 0) {
    return {
      trafficLight: 'indeterminate',
      nextActionCode: 'incomplete_screen',
      upgradedFromAmberByFamily: false,
      escalatedByFamily: false,
      amberTriggersApplied: [],
      recommendationEn:
        'Incomplete screening — resume remaining tasks or repeat screening before classifying.',
      recommendationTa:
        'பரிசோதனை முழுமையடையவில்லை — வகைப்படுத்துவதற்கு முன் விடுபட்ட பகுதிகளை முடிக்கவும்.',
    };
  }

  const {
    redUpperBound,
    amberUpperBound,
    familyUpgradeThreshold,
    normalKolamChecklistMin,
    kolamCopyProcessAbnormalMinCount,
  } = config.thresholds;

  const amberTriggersApplied: string[] = [];

  // Step 3: Base score classification (<60 Red; 60-74 Amber; >=75 Green)
  let light: 'green' | 'amber' | 'red';
  if (participantScore < redUpperBound) {
    light = 'red';
  } else if (participantScore < amberUpperBound) {
    light = 'amber';
    amberTriggersApplied.push('score_60_to_74');
  } else {
    light = 'green';
  }

  // Step 4: Delayed free recall of 0 or 1 item triggers Amber (never downgrades Red)
  if (delayedFreeRecallCount !== null && delayedFreeRecallCount <= 1) {
    amberTriggersApplied.push('delayed_free_recall_low');
    if (light === 'green') {
      light = 'amber';
    }
  }

  // Step 5: Normal kolam checklist with >= 3 of 5 copy process measures beyond 2 SD triggers Amber
  if (
    kolamCopyChecklistScore !== null &&
    kolamCopyChecklistScore >= normalKolamChecklistMin &&
    kolamCopyBeyond2SdCount >= kolamCopyProcessAbnormalMinCount
  ) {
    amberTriggersApplied.push('normal_kolam_abnormal_process');
    if (light === 'green') {
      light = 'amber';
    }
  }

  // Step 6 & 7: Family Risk Score >= 3 lifts provisional risk by exactly one level
  let escalatedByFamily = false;
  let upgradedFromAmberByFamily = false;
  if (familyScore !== null && familyScore >= familyUpgradeThreshold) {
    if (light === 'green') {
      light = 'amber';
      escalatedByFamily = true;
      amberTriggersApplied.push('family_risk_escalation');
    } else if (light === 'amber') {
      light = 'red';
      escalatedByFamily = true;
      upgradedFromAmberByFamily = true;
    }
    // Red remains Red (family score alone never jumps Green -> Red)
  }

  if (light === 'red') {
    return {
      trafficLight: 'red',
      nextActionCode: 'refer_phc',
      upgradedFromAmberByFamily,
      escalatedByFamily,
      amberTriggersApplied,
      recommendationEn: upgradedFromAmberByFamily
        ? `Refer to PHC Medical Officer (borderline task performance escalated by ${familyScore}/8 family risk score).`
        : 'Refer to the PHC Medical Officer for clinical evaluation.',
      recommendationTa: upgradedFromAmberByFamily
        ? `ஆரம்ப சுகாதார நிலைய மருத்துவரிடம் பரிந்துரைக்கவும் (இடைநிலை மதிப்பெண் + குடும்ப ஆபத்து ${familyScore}/8).`
        : 'மருத்துவ மதிப்பீட்டிற்காக ஆரம்ப சுகாதார நிலைய மருத்துவரிடம் பரிந்துரைக்கவும்.',
    };
  }

  if (light === 'amber') {
    const reasons: string[] = [];
    if (amberTriggersApplied.includes('score_60_to_74')) reasons.push('score 60–74');
    if (amberTriggersApplied.includes('delayed_free_recall_low')) reasons.push('low delayed free recall (0–1)');
    if (amberTriggersApplied.includes('normal_kolam_abnormal_process')) reasons.push('slowed kolam process (≥3 measures >2 SD)');
    if (escalatedByFamily) reasons.push(`family risk ${familyScore}/8 (≥${familyUpgradeThreshold})`);
    const detail = reasons.length > 0 ? ` (${reasons.join('; ')})` : '';
    return {
      trafficLight: 'amber',
      nextActionCode: 'repeat_6_months',
      upgradedFromAmberByFamily: false,
      escalatedByFamily,
      amberTriggersApplied,
      recommendationEn: `Schedule repeat screening in 6 months${detail}.`,
      recommendationTa: '6 மாதங்களில் மறு பரிசோதனைக்குத் திட்டமிடவும்.',
    };
  }

  return {
    trafficLight: 'green',
    nextActionCode: 'routine_care',
    upgradedFromAmberByFamily: false,
    escalatedByFamily: false,
    amberTriggersApplied: [],
    recommendationEn: 'Routine care — no immediate referral triggered by provisional prototype rules.',
    recommendationTa: 'வழக்கமான பராமரிப்பு — உடனடி பரிந்துரை தேவையில்லை (மாதிரி விதிப்படி).',
  };
}
