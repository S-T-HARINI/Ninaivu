export type FamilyQuestionPolarity = 'negative_yes_risk' | 'positive_no_risk';

export interface FamilyQuestionDef {
  id: string;
  order: number;
  isDraftUnvalidated: false;
  /**
   * 'negative_yes_risk': Yes = 1 family risk point, No = 0 family risk points (Content Pack §3).
   * 'positive_no_risk': No = 1 family risk point, Yes = 0 family risk points.
   */
  polarity: FamilyQuestionPolarity;
  supportsNotApplicable?: boolean;
  questionEn: string;
  questionTa: string;
  audioKey: string;
}

/**
 * Ninaivu Final Eight Informant Questions (Content Pack v0.2, §3, p. 7).
 * Kept in Ninaivu's own wording and NOT labelled as AD8.
 * Question 8 additionally supports "Not applicable (பொருந்தாது)".
 */
export const DRAFT_FAMILY_QUESTIONS: FamilyQuestionDef[] = [
  {
    id: 'fq_1',
    order: 1,
    isDraftUnvalidated: false,
    polarity: 'negative_yes_risk',
    questionEn: 'Forgets recent events or conversations?',
    questionTa: 'சமீபத்தில் நடந்த நிகழ்வுகளையோ பேசியவற்றையோ மறந்துவிடுகிறாரா?',
    audioKey: 's14_q1',
  },
  {
    id: 'fq_2',
    order: 2,
    isDraftUnvalidated: false,
    polarity: 'negative_yes_risk',
    questionEn: 'Repeats the same question or story again and again?',
    questionTa: 'ஒரே கேள்வியையோ கதையையோ மீண்டும் மீண்டும் சொல்கிறாரா?',
    audioKey: 's14_q2',
  },
  {
    id: 'fq_3',
    order: 3,
    isDraftUnvalidated: false,
    polarity: 'negative_yes_risk',
    questionEn: 'Forgets where things are kept and searches for them often?',
    questionTa: 'பொருட்களை எங்கே வைத்தார் என்று மறந்து, அடிக்கடி தேடுகிறாரா?',
    audioKey: 's14_q3',
  },
  {
    id: 'fq_4',
    order: 4,
    isDraftUnvalidated: false,
    polarity: 'negative_yes_risk',
    questionEn: 'Has trouble counting money or working out change?',
    questionTa: 'பணம் எண்ணுவதிலோ சில்லறை கணக்கிலோ சிரமப்படுகிறாரா?',
    audioKey: 's14_q4',
  },
  {
    id: 'fq_5',
    order: 5,
    isDraftUnvalidated: false,
    polarity: 'negative_yes_risk',
    questionEn: 'Gets lost in familiar places?',
    questionTa: 'பழக்கமான இடங்களில் வழி தவறுகிறாரா?',
    audioKey: 's14_q5',
  },
  {
    id: 'fq_6',
    order: 6,
    isDraftUnvalidated: false,
    polarity: 'negative_yes_risk',
    questionEn: 'Has more difficulty with cooking or household work?',
    questionTa: 'சமையல் அல்லது வீட்டு வேலைகளைச் செய்வதில் முன்பைவிட சிரமப்படுகிறாரா?',
    audioKey: 's14_q6',
  },
  {
    id: 'fq_7',
    order: 7,
    isDraftUnvalidated: false,
    polarity: 'negative_yes_risk',
    questionEn: 'Has lost interest in usual activities and hobbies?',
    questionTa: 'வழக்கமான செயல்களிலும் விருப்பங்களிலும் ஆர்வம் குறைந்துவிட்டதா?',
    audioKey: 's14_q7',
  },
  {
    id: 'fq_8',
    order: 8,
    isDraftUnvalidated: false,
    polarity: 'negative_yes_risk',
    supportsNotApplicable: true,
    questionEn: 'Has stopped drawing kolam or doing their usual work, or makes mistakes in it?',
    questionTa: 'கோலம் போடுவதையோ தன் வழக்கமான வேலையையோ நிறுத்திவிட்டாரா, அல்லது அதில் தவறுகள் செய்கிறாரா?',
    audioKey: 's14_q8',
  },
];
