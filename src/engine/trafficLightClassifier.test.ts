import { describe, expect, it } from 'vitest';
import { classifyScreeningOutcome } from './trafficLightClassifier';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from './defaultConfig';

describe('Traffic-light classifier rules', () => {
  it('classifies Green above amberUpperBound', () => {
    const res = classifyScreeningOutcome({
      participantScore: 32,
      completedMaxScore: 38,
      totalMaxScore: 38,
      familyScore: 0,
      urgentConfusionTriggered: false,
      tooIncomplete: false,
      config: DEFAULT_PROTOTYPE_SCORING_CONFIG,
    });
    expect(res.trafficLight).toBe('green');
    expect(res.nextActionCode).toBe('routine_care');
  });

  it('classifies Red at or below redUpperBound', () => {
    const res = classifyScreeningOutcome({
      participantScore: 15,
      completedMaxScore: 38,
      totalMaxScore: 38,
      familyScore: 0,
      urgentConfusionTriggered: false,
      tooIncomplete: false,
      config: DEFAULT_PROTOTYPE_SCORING_CONFIG,
    });
    expect(res.trafficLight).toBe('red');
    expect(res.nextActionCode).toBe('refer_phc');
  });
});
