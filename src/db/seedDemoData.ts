import { saveFollowUpEncrypted } from './followupRepo';
import { saveSessionEncrypted } from './sessionRepo';
import { db } from './schema';
import type { FollowUpRecord } from '../types/followup';
import type { ScreeningSession } from '../types/session';

/**
 * Seeds clearly isolated DEMO records (isDemo: true) only when demo mode is enabled
 * and no demo follow-ups exist yet. Real screening records remain completely separate.
 */
export async function seedIsolatedDemoRecordsIfEmpty(
  dek: CryptoKey,
  workerId: string,
): Promise<void> {
  const existingDemoFollowUps = (await db.followUps.toArray()).filter((f) => f.isDemo);
  if (existingDemoFollowUps.length > 0) return;

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const isoOffset = (daysDelta: number) =>
    new Date(now + daysDelta * dayMs).toISOString().slice(0, 10);

  const demoFollowUps: FollowUpRecord[] = [
    {
      id: 'demo-fu-1',
      sessionId: 'demo-sess-0031',
      studyId: 'NV-0031',
      workerId,
      isDemo: true,
      type: 'repeat',
      status: 'pending',
      dueDateIso: isoOffset(-14),
      createdAt: now - 180 * dayMs,
      updatedAt: now - 180 * dayMs,
      areaLabel: 'Village 04',
      reasonSummaryEn: 'Demo: Borderline memory & delayed recall score',
      reasonSummaryTa: 'டெமோ: இடைநிலை நினைவாற்றல் மதிப்பெண்',
    },
    {
      id: 'demo-fu-2',
      sessionId: 'demo-sess-0042',
      studyId: 'NV-0042',
      workerId,
      isDemo: true,
      type: 'repeat',
      status: 'pending',
      dueDateIso: isoOffset(45),
      createdAt: now - 135 * dayMs,
      updatedAt: now - 135 * dayMs,
      areaLabel: 'Village 02',
      reasonSummaryEn: 'Demo: Amber repeat in 6 months (hearing aid flag)',
      reasonSummaryTa: 'டெமோ: 6 மாத மறு பரிசோதனை (கேட்கும் கருவி)',
      fitnessFlagsSummary: 'Hearing aid',
    },
    {
      id: 'demo-fu-3',
      sessionId: 'demo-sess-0057',
      studyId: 'NV-0057',
      workerId,
      isDemo: true,
      type: 'referral',
      status: 'pending',
      dueDateIso: isoOffset(-3),
      createdAt: now - 10 * dayMs,
      updatedAt: now - 10 * dayMs,
      areaLabel: 'Village 07',
      reasonSummaryEn: 'Demo: Refer to PHC medical officer (memory + family risk >= 3)',
      reasonSummaryTa: 'டெமோ: ஆரம்ப சுகாதார நிலைய மருத்துவருக்குப் பரிந்துரை',
    },
  ];

  for (const fu of demoFollowUps) {
    await saveFollowUpEncrypted(dek, fu);
  }

  const demoPausedSession: ScreeningSession = {
    id: 'demo-sess-paused-0061',
    studyId: 'NV-0061',
    workerId,
    isDemo: true,
    isPracticeOnly: false,
    state: 'paused',
    currentStep: 'picture_talk',
    createdAt: now - 2 * 3600 * 1000,
    updatedAt: now - 1 * 3600 * 1000,
    startedAt: now - 2 * 3600 * 1000,
    totalPausedMs: 120_000,
    lastPausedAt: now - 1 * 3600 * 1000,
    demographics: {
      studyId: 'NV-0061',
      age: 68,
      sex: 'woman',
      schooling: 'none',
      kolamHabit: 'daily',
      familyMemberPresent: true,
      areaLabel: 'Village 02',
    },
    consent: {
      participantConsented: true,
      familyMemberConsented: true,
      audioPlayedCount: 1,
      voiceRecordingConsented: true,
      consentedAt: now - 2 * 3600 * 1000,
    },
    fitnessCheck: {
      vision: 'glasses',
      hearing: 'yes',
      fingerDrawing: 'yes',
      alertUsualSelf: true,
      checkedAt: now - 2 * 3600 * 1000,
    },
    practice: {
      dotJoinCompleted: true,
      mangoSelected: true,
      workerConfirmedUnderstood: true,
      completedAt: now - 2 * 3600 * 1000,
    },
    taskStatuses: {
      kolam_copy: 'skipped',
      market_list: 'skipped',
      picture_talk: 'pending',
      change_counting: 'pending',
      delayed_recall: 'pending',
      kolam_recall: 'pending',
      family_questions: 'pending',
    },
  };

  await saveSessionEncrypted(dek, demoPausedSession);
}
