import { describe, expect, it } from 'vitest';
import { compareRecalledKolam } from './recallComparator';

describe('Kolam delayed recall comparator', () => {
  it('returns zero similarity and undefined self-copy score on empty strokes', () => {
    const res = compareRecalledKolam([], []);
    expect(res.vsReference.similarity).toBe(0);
    expect(res.similarityToInitialCopy).toBeUndefined();
  });
});
