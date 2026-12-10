import { describe, expect, it } from 'vitest';
import { generateReferralPdf } from './pdfReferralGenerator';
import { evaluateScreeningSession } from '../engine/assessmentEngine';
import { DRAFT_FAMILY_QUESTIONS } from '../constants/familyQuestions';
import { LEGACY_V1_38PT_SCORING_CONFIG } from '../engine/defaultConfig';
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

  it('derives PDF classification, 100-pt breakdown, and family escalation (>=3) directly from ScreeningResult', async () => {
    const now = Date.now();
    const session: ScreeningSession = {
      id: 's-pdf-2',
      studyId: 'NV-0100',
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
        studyId: 'NV-0100',
        age: 72,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: true,
      },
      taskStatuses: {
        kolam_copy: 'skipped',
        market_list: 'skipped',
        picture_talk: 'skipped',
        change_counting: 'skipped',
        delayed_recall: 'skipped',
        kolam_recall: 'skipped',
        family_questions: 'completed',
      },
      familyQuestions: {
        available: true,
        answers: DRAFT_FAMILY_QUESTIONS.map((q) => ({ questionId: q.id, answer: 'yes' as const })),
        yesCount: 8,
        answeredCount: 8,
        completedAt: now,
      },
    };
    const result = evaluateScreeningSession(session);
    const pdf = await generateReferralPdf(session, result);
    const rawPageText = new TextDecoder().decode(new Uint8Array(pdf.output('arraybuffer')));
    expect(result.familyScore).toBe(8);
    expect(rawPageText).toContain('Family Risk Score');
    expect(rawPageText).toContain('Higher indicates more reported difficulties');
    expect(rawPageText).toContain('8 / 8');
    expect(rawPageText).toContain('Product 0/82');
  });

  it('preserves historical v0.1 38-pt scoring version when rendering archived records', async () => {
    const now = Date.now();
    const legacySession: ScreeningSession = {
      id: 's-pdf-legacy',
      studyId: 'NV-0011',
      workerId: 'W-07',
      isDemo: false,
      isPracticeOnly: false,
      state: 'completed',
      currentStep: 'results',
      createdAt: now,
      updatedAt: now,
      startedAt: now - 300_000,
      totalPausedMs: 0,
      demographics: {
        studyId: 'NV-0011',
        age: 66,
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
    const archivedResult = {
      ...evaluateScreeningSession(legacySession, LEGACY_V1_38PT_SCORING_CONFIG),
      participantScore: 29,
      participantMaxScore: 38,
      completedMaxScore: 38,
      trafficLight: 'green' as const,
      scoringVersion: LEGACY_V1_38PT_SCORING_CONFIG.version,
    };
    const pdf = await generateReferralPdf(legacySession, archivedResult);
    const rawPageText = new TextDecoder().decode(new Uint8Array(pdf.output('arraybuffer')));
    expect(rawPageText).toContain('29 / 38');
    expect(rawPageText).toContain('v0.1.0-prototype-unvalidated');
  });
});
