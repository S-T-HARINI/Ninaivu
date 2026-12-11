import { describe, expect, it } from 'vitest';
import {
  createNewScreeningSession,
  getActiveElapsedMs,
  getNextStepAfter,
  pauseSession,
  resumeSession,
} from './sessionStateMachine';

describe('Screening session state machine', () => {
  it('skips family_questions automatically when no family member is present', () => {
    const session = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-0012',
        age: 70,
        sex: 'man',
        schooling: '1-5',
        kolamHabit: 'rarely',
        familyMemberPresent: false,
      },
      isDemo: false,
    });
    expect(session.taskStatuses.family_questions).toBe('unavailable');
    expect(getNextStepAfter('change_counting', session)).toBe('kolam_recall');
    expect(getNextStepAfter('kolam_recall', session)).toBe('delayed_recall');
    expect(getNextStepAfter('delayed_recall', session)).toBe('results');

    // Legacy paused session compatibility: if delayed_recall already ran, skip past it after kolam_recall
    const legacyPaused = {
      ...session,
      taskStatuses: { ...session.taskStatuses, delayed_recall: 'completed' as const },
    };
    expect(getNextStepAfter('kolam_recall', legacyPaused)).toBe('results');
  });

  it('excludes intentional pause durations from active elapsed time', () => {
    const session = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-0013',
        age: 66,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: true,
      },
      isDemo: false,
    });
    const t0 = session.startedAt;
    const paused = pauseSession(session, t0 + 30_000);
    const resumed = resumeSession(paused, t0 + 90_000); // 60s pause
    const activeMs = getActiveElapsedMs(resumed, t0 + 120_000);
    expect(activeMs).toBe(60_000); // 120s total - 60s paused = 60s active
  });
});
