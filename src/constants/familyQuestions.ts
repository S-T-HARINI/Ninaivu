export type FamilyQuestionPolarity = 'negative_yes_risk' | 'positive_no_risk';

export interface FamilyQuestionDef {
  id: string;
  order: number;
  isDraftUnvalidated: true;
  /**
   * 'negative_yes_risk': Yes (forgetting/difficulty) = 0 points, No = 1 point.
   * 'positive_no_risk': Yes (ability intact) = 1 point, No = 0 points.
   */
  polarity: FamilyQuestionPolarity;
  supportsNotApplicable?: boolean;
  questionEn: string;
  questionTa: string;
  audioKey: string;
}

/**
 * DRAFT informant questionnaire items for clinician review.
 * Explicitly NOT represented as a validated AD8, IQCODE, or CSI-D instrument.
 */
export const DRAFT_FAMILY_QUESTIONS: FamilyQuestionDef[] = [
  {
    id: 'fq_1',
    order: 1,
    isDraftUnvalidated: true,
    polarity: 'negative_yes_risk',
    questionEn: 'Does the person misplace familiar objects more often than before?',
    questionTa: 'முன்பை விட அடிக்கடி பழக்கமான பொருட்களை எங்கே வைத்தோம் என்று மறந்துவிடுகிறார்களா?',
    audioKey: 'family_q1',
  },
  {
    id: 'fq_2',
    order: 2,
    isDraftUnvalidated: true,
    polarity: 'negative_yes_risk',
    questionEn: 'Do they repeat the same questions or stories over and over?',
    questionTa: 'ஒரே கேள்வியை அல்லது செய்தியை மீண்டும் மீண்டும் கேட்கிறார்களா?',
    audioKey: 'family_q2',
  },
  {
    id: 'fq_3',
    order: 3,
    isDraftUnvalidated: true,
    polarity: 'negative_yes_risk',
    questionEn: 'Do they forget recent conversations, visits, or family events?',
    questionTa: 'சமீபத்தில் நடந்த உரையாடல்கள் அல்லது நிகழ்வுகளை மறந்துவிடுகிறார்களா?',
    audioKey: 'family_q3',
  },
  {
    id: 'fq_4',
    order: 4,
    isDraftUnvalidated: true,
    polarity: 'negative_yes_risk',
    questionEn: 'Do they have new difficulty completing familiar household tasks?',
    questionTa: 'வழக்கமாகச் செய்யும் வீட்டு வேலைகளைச் செய்வதில் இப்போது சிரமம் இருக்கிறதா?',
    audioKey: 'family_q4',
  },
  {
    id: 'fq_5',
    order: 5,
    isDraftUnvalidated: true,
    polarity: 'negative_yes_risk',
    questionEn: 'Do they have difficulty handling everyday money or small change?',
    questionTa: 'அன்றாடப் பணம் அல்லது சில்லறை கணக்குப் பார்ப்பதில் சிரமம் இருக்கிறதா?',
    audioKey: 'family_q5',
  },
  {
    id: 'fq_6',
    order: 6,
    isDraftUnvalidated: true,
    polarity: 'negative_yes_risk',
    questionEn: 'Do they become confused about familiar places, routes, or daily routines?',
    questionTa: 'பழக்கமான இடங்கள் அல்லது அன்றாட வழக்கங்களில் குழப்பம் ஏற்படுகிறதா?',
    audioKey: 'family_q6',
  },
  {
    id: 'fq_7',
    order: 7,
    isDraftUnvalidated: true,
    polarity: 'negative_yes_risk',
    supportsNotApplicable: true,
    questionEn:
      'Are they making new mistakes in familiar activities, including drawing kolam (where applicable)?',
    questionTa:
      'கோலம் போடுவது போன்ற பழக்கமான செயல்களில் முன்பில்லாத தவறுகள் இப்போது ஏற்படுகிறதா?',
    audioKey: 'family_q7',
  },
  {
    id: 'fq_8',
    order: 8,
    isDraftUnvalidated: true,
    polarity: 'negative_yes_risk',
    questionEn: 'Do they depend more on family members for everyday decisions or tasks?',
    questionTa: 'அன்றாடச் செயல்களுக்கு குடும்பத்தினரை முன்பை விட அதிகமாகச் சார்ந்திருக்கிறார்களா?',
    audioKey: 'family_q8',
  },
];
