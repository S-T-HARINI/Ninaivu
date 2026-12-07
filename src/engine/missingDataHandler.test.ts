import { describe, expect, it } from 'vitest';
import { collectMissingTasks, isAssessmentTooIncomplete } from './missingDataHandler';
import { createNewScreeningSession } from '../session/sessionStateMachine';

describe('Missing data handler', () => {
  it('collects all pending or skipped tasks and checks minimum completion ratio', () => {
    const session = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-0101',
        age: 68,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: true,
      },
      isDemo: false,
    });
    const missing = collectMissingTasks(session);
    expect(missing).toHaveLength(7);
    expect(isAssessmentTooIncomplete(10, 38, 0.5)).toBe(true);
    expect(isAssessmentTooIncomplete(20, 38, 0.5)).toBe(false);
  });
});
