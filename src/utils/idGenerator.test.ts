import { describe, expect, it } from 'vitest';
import { generateStudyId } from './idGenerator';

describe('Anonymous Study ID generator', () => {
  it('generates sequential NV-XXXX IDs skipping already used IDs', () => {
    localStorage.removeItem('ninaivu_study_counter');
    const id1 = generateStudyId(['NV-0001', 'NV-0002']);
    expect(id1).toBe('NV-0003');
    const id2 = generateStudyId(['NV-0003']);
    expect(id2).toBe('NV-0004');
  });
});
