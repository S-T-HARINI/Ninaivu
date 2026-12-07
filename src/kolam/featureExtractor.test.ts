import { describe, expect, it } from 'vitest';
import { extractKolamFeatures } from './featureExtractor';
import type { KolamStroke } from '../types/kolam';

const EMPTY_COMP = {
  similarity: 0,
  completeness: 0,
  precision: 0,
  meanChamferDistance: 1,
  rasterIoU: 0,
  referenceVersion: 'sikku-3x3-v1',
};

describe('Kolam behavioural feature extraction', () => {
  it('returns zeroed metrics for empty canvas', () => {
    const features = extractKolamFeatures({
      strokes: [],
      totalTaskDurationMs: 2500,
      restartCount: 0,
      comparison: EMPTY_COMP,
    });
    expect(features.strokeCount).toBe(0);
    expect(features.fingerLiftCount).toBe(0);
    expect(features.strokeLength).toBe(0);
    expect(features.totalTaskDurationMs).toBe(2500);
  });

  it('extracts finger lifts, inter-stroke pauses, active drawing time, and speed', () => {
    const strokes: KolamStroke[] = [
      {
        strokeId: 1,
        pointerType: 'touch',
        startedAtMs: 100,
        endedAtMs: 1100,
        points: [
          { strokeId: 1, x: 0.2, y: 0.2, rawX: 20, rawY: 20, t: 100, pressure: 0.5, pointerType: 'touch' },
          { strokeId: 1, x: 0.5, y: 0.2, rawX: 50, rawY: 20, t: 1100, pressure: 0.5, pointerType: 'touch' },
        ],
      },
      {
        strokeId: 2,
        pointerType: 'touch',
        // 700ms lift pause (>= 400ms threshold)
        startedAtMs: 1800,
        endedAtMs: 2800,
        points: [
          { strokeId: 2, x: 0.5, y: 0.2, rawX: 50, rawY: 20, t: 1800, pressure: 0.5, pointerType: 'touch' },
          { strokeId: 2, x: 0.5, y: 0.5, rawX: 50, rawY: 50, t: 2800, pressure: 0.5, pointerType: 'touch' },
        ],
      },
    ];

    const features = extractKolamFeatures({
      strokes,
      totalTaskDurationMs: 3000,
      restartCount: 1,
      comparison: { ...EMPTY_COMP, similarity: 0.62 },
    });

    expect(features.strokeCount).toBe(2);
    expect(features.fingerLiftCount).toBe(1);
    expect(features.pauseCount).toBe(1);
    expect(features.longestPauseMs).toBe(700);
    expect(features.activeDrawingDurationMs).toBe(2000);
    expect(features.strokeLength).toBeCloseTo(0.6, 2);
    expect(features.averageDrawingSpeed).toBeCloseTo(0.3, 2);
    expect(features.restartCount).toBe(1);
    expect(features.spatialCoverage).toBeGreaterThan(0);
  });
});
