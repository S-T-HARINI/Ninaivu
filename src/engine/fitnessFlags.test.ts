import { describe, expect, it } from 'vitest';
import { extractFitnessFlags } from './fitnessFlags';

describe('Fitness check interpretation flags', () => {
  it('returns empty flags when all sensory/motor checks are normal', () => {
    const res = extractFitnessFlags({
      vision: 'yes',
      hearing: 'yes',
      fingerDrawing: 'yes',
      alertUsualSelf: true,
      checkedAt: 1,
    });
    expect(res.flags).toHaveLength(0);
    expect(res.interpretWithCare).toBe(false);
  });

  it('flags vision, hearing, and finger limitations with interpretWithCare=true', () => {
    const res = extractFitnessFlags({
      vision: 'no',
      hearing: 'aid',
      fingerDrawing: 'difficulty',
      alertUsualSelf: true,
      checkedAt: 1,
    });
    expect(res.interpretWithCare).toBe(true);
    expect(res.flags).toHaveLength(3);
  });
});
