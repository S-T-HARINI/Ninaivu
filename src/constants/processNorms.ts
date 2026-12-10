import type { ProcessMeasureNorm } from '../types/scoring';

/**
 * PROVISIONAL / DEVELOPER-SELECTED PLACEHOLDER REFERENCE RANGES (UNVALIDATED).
 * Intended future rule (PDF p. 5):
 *   - Within +1 SD of healthy adults aged 60+ reference mean -> full points
 *   - Between 1 and 2 SD slower/worse -> half points, rounded down (Math.floor(max / 2))
 *   - Beyond 2 SD worse -> 0 points
 *
 * Notice: No healthy 60+ elderly normative dataset exists yet; young team members must NOT
 * be used to calibrate these bounds. Ranges below are developer-selected placeholders
 * awaiting medical-team review and normative pilot data.
 */
export const PROVISIONAL_PROCESS_NORMS: ProcessMeasureNorm[] = [
  // Kolam Copy (10 points total: 5 x 2)
  {
    key: 'kc_first_touch',
    task: 'kolam_copy',
    labelEn: 'Copy: Time to first touch (s)',
    labelTa: 'கோலம் நகல்: முதல் தொடுதல் நேரம்',
    unit: 'ms',
    maxPoints: 2,
    meanPlus1SdCutoff: 6000,
    meanPlus2SdCutoff: 12000,
    isPlaceholder: true,
  },
  {
    key: 'kc_total_time',
    task: 'kolam_copy',
    labelEn: 'Copy: Total drawing time (s)',
    labelTa: 'கோலம் நகல்: மொத்த வரைதல் நேரம்',
    unit: 'ms',
    maxPoints: 2,
    meanPlus1SdCutoff: 50000,
    meanPlus2SdCutoff: 95000,
    isPlaceholder: true,
  },
  {
    key: 'kc_think_ratio',
    task: 'kolam_copy',
    labelEn: 'Copy: Think time proportion (%)',
    labelTa: 'கோலம் நகல்: சிந்திக்கும் நேர விகிதம்',
    unit: 'ratio',
    maxPoints: 2,
    meanPlus1SdCutoff: 0.45,
    meanPlus2SdCutoff: 0.72,
    isPlaceholder: true,
  },
  {
    key: 'kc_pauses_2s',
    task: 'kolam_copy',
    labelEn: 'Copy: Pauses > 2s during drawing',
    labelTa: 'கோலம் நகல்: 2 வினாடிக்கு மேல் இடைநிறுத்தங்கள்',
    unit: 'count',
    maxPoints: 2,
    meanPlus1SdCutoff: 1,
    meanPlus2SdCutoff: 3,
    isPlaceholder: true,
  },
  {
    key: 'kc_excess_lifts',
    task: 'kolam_copy',
    labelEn: 'Copy: Excess finger lifts (>3 strokes)',
    labelTa: 'கோலம் நகல்: கூடுதல் விரல் தூக்கல்கள்',
    unit: 'count',
    maxPoints: 2,
    meanPlus1SdCutoff: 3,
    meanPlus2SdCutoff: 7,
    isPlaceholder: true,
  },

  // Kolam From Memory (5 points total: 2 + 2 + 1)
  {
    key: 'kr_first_touch',
    task: 'kolam_recall',
    labelEn: 'Recall: Time to first touch (s)',
    labelTa: 'நினைவு கோலம்: முதல் தொடுதல் நேரம்',
    unit: 'ms',
    maxPoints: 2,
    meanPlus1SdCutoff: 8000,
    meanPlus2SdCutoff: 15000,
    isPlaceholder: true,
  },
  {
    key: 'kr_think_ratio',
    task: 'kolam_recall',
    labelEn: 'Recall: Think time proportion (%)',
    labelTa: 'நினைவு கோலம்: சிந்திக்கும் நேர விகிதம்',
    unit: 'ratio',
    maxPoints: 2,
    meanPlus1SdCutoff: 0.5,
    meanPlus2SdCutoff: 0.75,
    isPlaceholder: true,
  },
  {
    key: 'kr_excess_lifts',
    task: 'kolam_recall',
    labelEn: 'Recall: Excess finger lifts (>3 strokes)',
    labelTa: 'நினைவு கோலம்: கூடுதல் விரல் தூக்கல்கள்',
    unit: 'count',
    maxPoints: 1,
    meanPlus1SdCutoff: 4,
    meanPlus2SdCutoff: 8,
    isPlaceholder: true,
  },

  // Pongal Picture Talk (3 points total: 1 + 1 + 1)
  {
    key: 'pt_time_before_speak',
    task: 'picture_talk',
    labelEn: 'Speech: Time before speaking (s)',
    labelTa: 'படம்: பேசத் தொடங்கும் நேரம்',
    unit: 'ms',
    maxPoints: 1,
    meanPlus1SdCutoff: 5000,
    meanPlus2SdCutoff: 10000,
    isPlaceholder: true,
  },
  {
    key: 'pt_silence_prop',
    task: 'picture_talk',
    labelEn: 'Speech: Proportion of recording in silence',
    labelTa: 'படம்: மௌன நேர விகிதம்',
    unit: 'ratio',
    maxPoints: 1,
    meanPlus1SdCutoff: 0.55,
    meanPlus2SdCutoff: 0.82,
    isPlaceholder: true,
  },
  {
    key: 'pt_pauses_3s',
    task: 'picture_talk',
    labelEn: 'Speech: Pauses > 3s',
    labelTa: 'படம்: 3 வினாடிக்கு மேல் இடைநிறுத்தங்கள்',
    unit: 'count',
    maxPoints: 1,
    meanPlus1SdCutoff: 1,
    meanPlus2SdCutoff: 3,
    isPlaceholder: true,
  },
];
