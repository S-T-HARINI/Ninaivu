export type LanguageCode = 'ta' | 'en';

export type VoiceSpeed = 'slow' | 'normal';

export type WorkerTextSize = 'normal' | 'large';

export type SexOption = 'woman' | 'man';

export type SchoolingLevel = 'none' | '1-5' | '6-10' | '10+';

export type KolamHabit = 'daily' | 'sometimes' | 'rarely';

export interface ParticipantDemographics {
  studyId: string;
  age: number;
  sex: SexOption;
  schooling: SchoolingLevel;
  kolamHabit: KolamHabit;
  familyMemberPresent: boolean;
  /** Optional non-identifying village/center code for worker follow-up list */
  areaLabel?: string;
}
