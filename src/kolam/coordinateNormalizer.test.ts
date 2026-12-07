import { describe, expect, it } from 'vitest';
import { clientToNormalizedCanvasPoint, resampleStrokesNormalized } from './coordinateNormalizer';
import type { KolamStroke } from '../types/kolam';

describe('Kolam coordinate normalization & arc-length resampling', () => {
  it('maps client coordinates to clamped [0, 1] normalized space', () => {
    const p = clientToNormalizedCanvasPoint(150, 250, {
      left: 50,
      top: 50,
      width: 200,
      height: 400,
    });
    expect(p.x).toBeCloseTo(0.5);
    expect(p.y).toBeCloseTo(0.5);
    expect(p.rawX).toBe(100);
    expect(p.rawY).toBe(200);

    const clamped = clientToNormalizedCanvasPoint(-20, 999, {
      left: 0,
      top: 0,
      width: 100,
      height: 100,
    });
    expect(clamped.x).toBe(0);
    expect(clamped.y).toBe(1);
  });

  it('resamples straight strokes uniformly by arc length', () => {
    const stroke: KolamStroke = {
      strokeId: 1,
      pointerType: 'pen',
      startedAtMs: 0,
      endedAtMs: 500,
      points: [
        { strokeId: 1, x: 0.1, y: 0.5, rawX: 10, rawY: 50, t: 0, pressure: 0.5, pointerType: 'pen' },
        { strokeId: 1, x: 0.6, y: 0.5, rawX: 60, rawY: 50, t: 500, pressure: 0.5, pointerType: 'pen' },
      ],
    };
    const resampled = resampleStrokesNormalized([stroke], 0.1);
    expect(resampled.length).toBeGreaterThanOrEqual(5);
    expect(resampled[0]).toEqual({ x: 0.1, y: 0.5 });
  });
});
