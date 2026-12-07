import type { FitnessCheckData } from '../types/assessment';
import type { FitnessInterpretationFlag } from '../types/scoring';

export function extractFitnessFlags(fitness?: FitnessCheckData): {
  flags: FitnessInterpretationFlag[];
  interpretWithCare: boolean;
} {
  if (!fitness) {
    return { flags: [], interpretWithCare: false };
  }

  const flags: FitnessInterpretationFlag[] = [];

  if (fitness.vision === 'glasses' || fitness.vision === 'no') {
    flags.push({
      code: 'vision_limitation',
      labelEn:
        fitness.vision === 'no'
          ? 'Vision impairment reported'
          : 'Uses glasses (vision flag)',
      labelTa:
        fitness.vision === 'no'
          ? 'பார்வைக் குறைபாடு பதிவாகியுள்ளது'
          : 'கண்ணாடி அணிபவர் (பார்வைக் குறிப்பு)',
      severity: 'caution',
    });
  }

  if (fitness.hearing === 'aid' || fitness.hearing === 'no') {
    flags.push({
      code: 'hearing_limitation',
      labelEn:
        fitness.hearing === 'no'
          ? 'Hearing difficulty reported'
          : 'Uses hearing aid',
      labelTa:
        fitness.hearing === 'no'
          ? 'கேட்கும் திறன் குறைபாடு பதிவாகியுள்ளது'
          : 'கேட்கும் கருவி பயன்படுத்துபவர்',
      severity: 'caution',
    });
  }

  if (fitness.fingerDrawing === 'difficulty' || fitness.fingerDrawing === 'no') {
    flags.push({
      code: 'motor_limitation',
      labelEn:
        fitness.fingerDrawing === 'no'
          ? 'Cannot draw with finger/stylus'
          : 'Finger/hand drawing difficulty',
      labelTa:
        fitness.fingerDrawing === 'no'
          ? 'விரலால் வரைய இயலாமை'
          : 'விரல்/கை வரைவதில் சிரமம்',
      severity: 'caution',
    });
  }

  if (!fitness.alertUsualSelf) {
    flags.push({
      code: 'sudden_confusion',
      labelEn: 'Sudden confusion / acute change in alertness',
      labelTa: 'திடீர் குழப்பம் / விழிப்புநிலையில் மாற்றம்',
      severity: 'urgent',
    });
  }

  const interpretWithCare = flags.some((f) => f.severity === 'caution');
  return { flags, interpretWithCare };
}
