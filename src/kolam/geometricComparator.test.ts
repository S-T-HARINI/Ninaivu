import { describe, expect, it } from 'vitest';
import { compareStrokesToPattern } from './geometricComparator';
import { compareRecalledKolam } from './recallComparator';
import {
  SIKKU_LOOP_1_SEGMENTS,
  SIKKU_LOOP_2_SEGMENTS,
  evaluateCubicBezier,
} from './kolamGeometry';
import { KOLAM_CENTER_CIRCLE } from '../constants/kolamReference';
import type { KolamStroke } from '../types/kolam';

function buildReferenceTracingStrokes(jitter: number = 0): KolamStroke[] {
  const strokes: KolamStroke[] = [];
  let sid = 1;
  for (const segs of [SIKKU_LOOP_1_SEGMENTS, SIKKU_LOOP_2_SEGMENTS]) {
    const pts = [];
    let t = 0;
    for (const seg of segs) {
      for (let i = 0; i <= 16; i += 1) {
        const p = evaluateCubicBezier(seg, i / 16);
        pts.push({
          strokeId: sid,
          x: p.x + jitter,
          y: p.y - jitter,
          rawX: p.x * 300,
          rawY: p.y * 300,
          t,
          pressure: 0.5,
          pointerType: 'pen' as const,
        });
        t += 20;
      }
    }
    strokes.push({
      strokeId: sid,
      pointerType: 'pen',
      startedAtMs: 0,
      endedAtMs: t,
      points: pts,
    });
    sid += 1;
  }

  const circlePts = [];
  for (let i = 0; i <= 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const x = KOLAM_CENTER_CIRCLE.cx + KOLAM_CENTER_CIRCLE.r * Math.cos(a) + jitter;
    const y = KOLAM_CENTER_CIRCLE.cy + KOLAM_CENTER_CIRCLE.r * Math.sin(a);
    circlePts.push({
      strokeId: sid,
      x,
      y,
      rawX: x * 300,
      rawY: y * 300,
      t: i * 15,
      pressure: 0.5,
      pointerType: 'pen' as const,
    });
  }
  strokes.push({
    strokeId: sid,
    pointerType: 'pen',
    startedAtMs: 0,
    endedAtMs: 720,
    points: circlePts,
  });
  return strokes;
}

describe('Kolam geometric comparison algorithm', () => {
  it('scores an accurate 3x3 sikku kolam trace very high even with mild hand jitter', () => {
    const traced = buildReferenceTracingStrokes(0.015);
    const result = compareStrokesToPattern(traced);
    expect(result.similarity).toBeGreaterThan(0.8);
    expect(result.completeness).toBeGreaterThan(0.85);
    expect(result.precision).toBeGreaterThan(0.85);
  });

  it('scores an unrelated straight diagonal line very low', () => {
    const unrelated: KolamStroke[] = [
      {
        strokeId: 1,
        pointerType: 'touch',
        startedAtMs: 0,
        endedAtMs: 400,
        points: [
          { strokeId: 1, x: 0.05, y: 0.05, rawX: 15, rawY: 15, t: 0, pressure: 0.5, pointerType: 'touch' },
          { strokeId: 1, x: 0.95, y: 0.95, rawX: 285, rawY: 285, t: 400, pressure: 0.5, pointerType: 'touch' },
        ],
      },
    ];
    const result = compareStrokesToPattern(unrelated);
    expect(result.similarity).toBeLessThan(0.35);
    expect(result.completeness).toBeLessThan(0.35);
  });

  it('compares delayed kolam recall against both reference model and initial copy', () => {
    const initial = buildReferenceTracingStrokes(0.01);
    const recall = buildReferenceTracingStrokes(0.02);
    const comp = compareRecalledKolam(recall, initial);
    expect(comp.vsReference.similarity).toBeGreaterThan(0.75);
    expect(comp.similarityToInitialCopy).toBeGreaterThan(0.85);
  });
});
