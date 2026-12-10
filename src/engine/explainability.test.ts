import { describe, expect, it } from 'vitest';
import { buildExplainableNotes } from './explainability';
import { createNewScreeningSession } from '../session/sessionStateMachine';

describe('Explainable assessment notes builder', () => {
  it('includes prototype disclaimer and rule explanations in English and Tamil', () => {
    const session = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-0102',
        age: 68,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: true,
      },
      isDemo: false,
    });
    const notes = buildExplainableNotes({
      session,
      observations: [],
      fitnessFlags: [
        { code: 'vision_limitation', labelEn: 'Uses glasses', labelTa: 'கண்ணாடி', severity: 'caution' },
      ],
      missingTasks: ['Kolam Copy'],
      upgradedFromAmberByFamily: true,
      urgentConfusionTriggered: false,
    });

    expect(notes.en.some((n) => n.includes('PROTOTYPE'))).toBe(true);
    expect(notes.en.some((n) => n.includes('Interpret with care'))).toBe(true);
    expect(notes.en.some((n) => n.includes('escalated to Refer'))).toBe(true);
    expect(notes.ta.length).toBeGreaterThanOrEqual(3);
  });
});
