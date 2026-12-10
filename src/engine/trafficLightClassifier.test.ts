import { describe, expect, it } from 'vitest';
import { classifyScreeningOutcome } from './trafficLightClassifier';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from './defaultConfig';

describe('Traffic-light classifier rules (100-pt Content Pack)', () => {
  it('classifies 75+ without overrides as Green, 74 and 60 as Amber, and 59 as Red', () => {
    const common = {
      completedMaxScore: 100,
      totalMaxScore: 100,
      familyScore: 0,
      delayedFreeRecallCount: 5,
      kolamCopyChecklistScore: 15,
      kolamCopyBeyond2SdCount: 0,
      urgentConfusionTriggered: false,
      tooIncomplete: false,
      config: DEFAULT_PROTOTYPE_SCORING_CONFIG,
    };

    expect(classifyScreeningOutcome({ ...common, participantScore: 75 }).trafficLight).toBe('green');
    expect(classifyScreeningOutcome({ ...common, participantScore: 74 }).trafficLight).toBe('amber');
    expect(classifyScreeningOutcome({ ...common, participantScore: 60 }).trafficLight).toBe('amber');
    expect(classifyScreeningOutcome({ ...common, participantScore: 59 }).trafficLight).toBe('red');
  });

  it('never downgrades an already Red score when Amber triggers apply', () => {
    const res = classifyScreeningOutcome({
      participantScore: 52,
      completedMaxScore: 100,
      totalMaxScore: 100,
      familyScore: 0,
      delayedFreeRecallCount: 0,
      kolamCopyChecklistScore: 14,
      kolamCopyBeyond2SdCount: 4,
      urgentConfusionTriggered: false,
      tooIncomplete: false,
      config: DEFAULT_PROTOTYPE_SCORING_CONFIG,
    });
    expect(res.trafficLight).toBe('red');
    expect(res.nextActionCode).toBe('refer_phc');
  });
});
