import type { ScreeningSession } from '../types/session';
import type { DomainObservation, FitnessInterpretationFlag } from '../types/scoring';

export function buildExplainableNotes(params: {
  session: ScreeningSession;
  observations: DomainObservation[];
  fitnessFlags: FitnessInterpretationFlag[];
  missingTasks: string[];
  upgradedFromAmberByFamily: boolean;
  urgentConfusionTriggered: boolean;
}): { en: string[]; ta: string[] } {
  const en: string[] = [
    'PROTOTYPE — NOT CLINICALLY VALIDATED. Cut-offs and task weights are illustrative placeholders pending pilot ROC calibration.',
  ];
  const ta: string[] = [
    'மாதிரிப் பதிப்பு — மருத்துவ ரீதியாக இன்னும் உறுதிப்படுத்தப்படவில்லை. மதிப்பெண் வரம்புகள் ஆய்வு மூலம் உறுதி செய்யப்பட வேண்டும்.',
  ];

  if (params.urgentConfusionTriggered) {
    en.push('Rule applied: Sudden confusion on fitness check triggers immediate referral rather than routine cognitive scoring.');
    ta.push('விதி: திடீர் குழப்பம் பதிவானதால் உடனடி மருத்துவப் பரிந்துரை வழங்கப்பட்டுள்ளது.');
  }

  if (params.upgradedFromAmberByFamily) {
    en.push('Rule applied: Borderline (Amber) task score upgraded to Refer (Red) because family reported >= 2 forgetting/difficulty items (lower family score).');
    ta.push('விதி: குடும்பத்தினர் 2 அல்லது அதற்கு மேற்பட்ட மறதி/சிரமங்களைக் குறிப்பிட்டதால் சிவப்பு (பரிந்துரை) நிலைக்கு மாற்றப்பட்டது.');
  }

  if (params.fitnessFlags.some((f) => f.severity === 'caution')) {
    en.push('Interpret with care: Sensory or finger-motor limitations were recorded and may lower task scores without indicating cognitive decline.');
    ta.push('கவனத்துடன் மதிப்பிடவும்: பார்வை, செவித்திறன் அல்லது கை இயக்கச் சிரமங்கள் மதிப்பெண்ணைப் பாதிக்கலாம்.');
  }

  if (params.missingTasks.length > 0) {
    en.push(`Missing/unavailable items (${params.missingTasks.join(', ')}) were NOT counted as normal.`);
    ta.push(`விடுபட்ட பகுதிகள் (${params.missingTasks.length}) இயல்பானதாகக் கணக்கிடப்படவில்லை.`);
  }

  if (params.session.kolamCopy) {
    const f = params.session.kolamCopy.features;
    en.push(
      `Kolam process signals: ${(f.activeDrawingDurationMs / 1000).toFixed(1)}s active drawing, ${f.fingerLiftCount} lifts, ${f.pauseCount} pauses (longest ${(f.longestPauseMs / 1000).toFixed(1)}s), similarity ${Math.round(f.geometricSimilarity * 100)}%.`,
    );
  }

  return { en, ta };
}
