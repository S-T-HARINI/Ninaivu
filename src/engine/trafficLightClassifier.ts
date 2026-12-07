import type { ScoringConfig, ScreeningResult, TrafficLight } from '../types/scoring';

export interface ClassificationOutcome {
  trafficLight: TrafficLight;
  nextActionCode: ScreeningResult['nextActionCode'];
  upgradedFromAmberByFamily: boolean;
  recommendationEn: string;
  recommendationTa: string;
}

export function classifyScreeningOutcome(params: {
  participantScore: number;
  completedMaxScore: number;
  totalMaxScore: number;
  familyScore: number | null;
  urgentConfusionTriggered: boolean;
  tooIncomplete: boolean;
  config: ScoringConfig;
}): ClassificationOutcome {
  const {
    participantScore,
    completedMaxScore,
    totalMaxScore,
    familyScore,
    urgentConfusionTriggered,
    tooIncomplete,
    config,
  } = params;

  // Rule 1: Sudden confusion always overrides cognitive testing -> urgent medical review
  if (urgentConfusionTriggered) {
    return {
      trafficLight: 'red',
      nextActionCode: 'urgent_delirium_review',
      upgradedFromAmberByFamily: false,
      recommendationEn:
        'Urgent clinical review at PHC/hospital today (sudden confusion / possible delirium).',
      recommendationTa:
        'இன்றே உடனடியாக ஆரம்ப சுகாதார நிலைய / மருத்துவமனை மருத்துவரின் பரிசோதனை தேவை (திடீர் குழப்பம்).',
    };
  }

  // Rule 4 & 5: Missing tasks are never silently treated as normal; severe incompleteness => indeterminate
  if (tooIncomplete || completedMaxScore <= 0) {
    return {
      trafficLight: 'indeterminate',
      nextActionCode: 'incomplete_screen',
      upgradedFromAmberByFamily: false,
      recommendationEn:
        'Incomplete screening — resume remaining tasks or repeat full screening before classifying.',
      recommendationTa:
        'பரிசோதனை முழுமையடையவில்லை — வகைப்படுத்துவதற்கு முன் விடுபட்ட பகுதிகளை முடிக்கவும்.',
    };
  }

  // Scale score proportionally to 0–38 when some non-critical tasks were skipped,
  // while keeping unscaled raw score visible and flagging missing tasks explicitly.
  const normalizedScore = (participantScore / completedMaxScore) * totalMaxScore;
  const { redUpperBound, amberUpperBound, familyUpgradeThreshold } = config.thresholds;

  if (normalizedScore <= redUpperBound) {
    return {
      trafficLight: 'red',
      nextActionCode: 'refer_phc',
      upgradedFromAmberByFamily: false,
      recommendationEn: 'Refer to the PHC Medical Officer for clinical evaluation.',
      recommendationTa: 'மருத்துவ மதிப்பீட்டிற்காக ஆரம்ப சுகாதார நிலைய மருத்துவரிடம் பரிந்துரைக்கவும்.',
    };
  }

  if (normalizedScore <= amberUpperBound) {
    // Rule 2: Amber with an approved family score of 2 or more upgrades to Red
    if (familyScore !== null && familyScore >= familyUpgradeThreshold) {
      return {
        trafficLight: 'red',
        nextActionCode: 'refer_phc',
        upgradedFromAmberByFamily: true,
        recommendationEn: `Refer to PHC Medical Officer (borderline task score combined with ${familyScore}/8 family-reported changes).`,
        recommendationTa: `ஆரம்ப சுகாதார நிலைய மருத்துவரிடம் பரிந்துரைக்கவும் (இடைநிலை மதிப்பெண் மற்றும் குடும்பத்தினர் குறிப்பிட்ட ${familyScore}/8 மாற்றங்கள்).`,
      };
    }
    return {
      trafficLight: 'amber',
      nextActionCode: 'repeat_6_months',
      upgradedFromAmberByFamily: false,
      recommendationEn: 'Schedule repeat screening in 6 months and monitor everyday changes.',
      recommendationTa: '6 மாதங்களில் மறு பரிசோதனைக்குத் திட்டமிடவும்.',
    };
  }

  return {
    trafficLight: 'green',
    nextActionCode: 'routine_care',
    upgradedFromAmberByFamily: false,
    recommendationEn: 'Routine care — no immediate referral triggered by prototype rules.',
    recommendationTa: 'வழக்கமான பராமரிப்பு — உடனடி பரிந்துரை தேவையில்லை (மாதிரி விதிப்படி).',
  };
}
