import { describe, expect, it } from 'vitest';
import { scoreAllDomains } from './domainScorers';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from './defaultConfig';
import { createNewScreeningSession } from '../session/sessionStateMachine';

describe('Domain scorers', () => {
  it('marks uncompleted domains and unavailable family data as missing rather than normal', () => {
    const session = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-0100',
        age: 70,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: false,
      },
      isDemo: false,
    });

    const out = scoreAllDomains(session, DEFAULT_PROTOTYPE_SCORING_CONFIG);
    expect(out.participantScore).toBe(0);
    expect(out.completedMaxScore).toBe(0);
    expect(out.familyScore).toBeNull();
    expect(out.observations.find((o) => o.domain === 'visuospatial')?.status).toBe('missing');
    expect(out.observations.find((o) => o.domain === 'family')?.status).toBe('not_applicable');
  });
});
