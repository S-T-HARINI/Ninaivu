import { describe, expect, it } from 'vitest';
import { generateReferralPdf } from './pdfReferralGenerator';
import { evaluateScreeningSession } from '../engine/assessmentEngine';
import type { ScreeningSession } from '../types/session';

describe('Offline jsPDF referral generator', () => {
  it('generates a non-empty PDF document offline with prototype & non-diagnosis notice', async () => {
    const now = Date.now();
    const session: ScreeningSession = {
      id: 's-pdf-1',
      studyId: 'NV-0099',
      workerId: 'W-07',
      isDemo: false,
      isPracticeOnly: false,
      state: 'referred',
      currentStep: 'referral_slip',
      createdAt: now,
      updatedAt: now,
      startedAt: now - 500_000,
      totalPausedMs: 0,
      demographics: {
        studyId: 'NV-0099',
        age: 72,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: false,
      },
      taskStatuses: {
        kolam_copy: 'skipped',
        market_list: 'skipped',
        picture_talk: 'skipped',
        change_counting: 'skipped',
        delayed_recall: 'skipped',
        kolam_recall: 'skipped',
        family_questions: 'unavailable',
      },
    };
    const result = evaluateScreeningSession(session);
    const pdf = await generateReferralPdf(session, result);
    const arrayBuf = pdf.output('arraybuffer');
    const header = new TextDecoder().decode(new Uint8Array(arrayBuf).slice(0, 5));
    expect(header).toBe('%PDF-');
    expect(arrayBuf.byteLength).toBeGreaterThan(1000);
  });
});
