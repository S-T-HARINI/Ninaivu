import type { ScreeningSession } from '../types/session';
import type { DomainObservation, FitnessInterpretationFlag } from '../types/scoring';

export function buildExplainableNotes(params: {
  session: ScreeningSession;
  observations: DomainObservation[];
  fitnessFlags: FitnessInterpretationFlag[];
  missingTasks: string[];
  upgradedFromAmberByFamily: boolean;
  escalatedByFamily?: boolean;
  amberTriggersApplied?: string[];
  urgentConfusionTriggered: boolean;
  completedMaxScore?: number;
  totalMaxScore?: number;
}): { en: string[]; ta: string[] } {
  const en: string[] = [
    'PROTOTYPE — NOT CLINICALLY VALIDATED. Cut-offs, checklist definitions, and process placeholder ranges are provisional pending pilot ROC calibration against healthy adults aged 60+.',
  ];
  const ta: string[] = [
    'மாதிரிப் பதிப்பு — மருத்துவ ரீதியாக இன்னும் உறுதிப்படுத்தப்படவில்லை. மதிப்பெண் வரம்புகளும் செயல்முறை அளவுகோல்களும் ஆய்வு மூலம் உறுதி செய்யப்பட வேண்டும்.',
  ];

  if (params.urgentConfusionTriggered) {
    en.push('Rule applied: Sudden confusion on fitness check triggers immediate referral rather than routine cognitive scoring.');
    ta.push('விதி: திடீர் குழப்பம் பதிவானதால் உடனடி மருத்துவப் பரிந்துரை வழங்கப்பட்டுள்ளது.');
  }

  if (params.upgradedFromAmberByFamily) {
    en.push('Rule applied: Provisional Amber task classification escalated to Refer (Red) because Family Risk Score >= 3 (higher indicates more reported difficulties).');
    ta.push('விதி: குடும்ப ஆபத்து மதிப்பெண் 3 அல்லது அதற்கு மேல் உள்ளதால் இடைநிலை (ஆம்பர்) சிவப்பு (பரிந்துரை) நிலைக்கு உயர்த்தப்பட்டது.');
  } else if (params.escalatedByFamily) {
    en.push('Rule applied: Provisional Green classification escalated one level to Amber because Family Risk Score >= 3 (higher indicates more reported difficulties).');
    ta.push('விதி: குடும்ப ஆபத்து மதிப்பெண் 3 அல்லது அதற்கு மேல் உள்ளதால் பச்சை நிலை ஆம்பர் நிலைக்கு உயர்த்தப்பட்டது.');
  }

  if (params.amberTriggersApplied?.includes('delayed_free_recall_low')) {
    en.push('Rule applied: Delayed free recall of 0 or 1 market item triggers at least Amber (6-month repeat).');
    ta.push('விதி: தாமத நினைவாற்றலில் 0 அல்லது 1 பொருள் மட்டுமே நினைவுகூர்ந்ததால் குறைந்தது ஆம்பர் நிலை.');
  }

  if (params.amberTriggersApplied?.includes('normal_kolam_abnormal_process')) {
    en.push('Rule applied: Normal kolam structural checklist accompanied by >=3 copy-process measures >2 SD (provisional placeholder bounds) triggers at least Amber.');
    ta.push('விதி: கோலம் அமைப்பு நன்றாக இருந்தாலும் 3-க்கு மேற்பட்ட வரைதல் செயல்முறை அளவுகள் தாமதமாக உள்ளதால் ஆம்பர் நிலை.');
  }

  if (params.fitnessFlags.some((f) => f.severity === 'caution')) {
    en.push('Interpret with care: Vision, hearing, or finger-drawing difficulties were recorded and must not automatically be interpreted as dementia.');
    ta.push('கவனத்துடன் மதிப்பிடவும்: பார்வை, செவித்திறன் அல்லது கை இயக்கச் சிரமங்கள் மதிப்பெண்ணைப் பாதிக்கலாம்.');
  }

  if (params.missingTasks.length > 0) {
    en.push(
      `Missing/unavailable items (${params.missingTasks.join(', ')}) were NOT awarded full points or silently treated as normal.${
        params.completedMaxScore !== undefined &&
        params.totalMaxScore !== undefined &&
        params.completedMaxScore < params.totalMaxScore
          ? ` Score evaluated over ${params.completedMaxScore}/${params.totalMaxScore} available points (missing-data policy flagged for medical-team confirmation).`
          : ''
      }`,
    );
    ta.push(`விடுபட்ட பகுதிகள் (${params.missingTasks.length}) இயல்பானதாகக் கணக்கிடப்படவில்லை.`);
  }

  if (params.session.kolamCopy) {
    const f = params.session.kolamCopy.features;
    const cl = params.session.kolamCopy.structuralChecklist;
    en.push(
      `Kolam copy details: checklist ${cl?.totalScore ?? 'N/A'}/15, active ${(f.activeDrawingDurationMs / 1000).toFixed(1)}s, ${f.excessFingerLifts ?? Math.max(0, f.strokeCount - 3)} excess lifts (>3 baseline), ${f.pausesOver2SecCount ?? 0} pauses >2s.`,
    );
  }

  return { en, ta };
}
