import { describe, expect, it } from 'vitest';
import { KOLAM_PULLI_DOTS } from '../constants/kolamReference';
import {
  SIKKU_LOOP_1_SEGMENTS,
  SIKKU_LOOP_2_SEGMENTS,
  getReferenceKolamPoints,
  segmentsToSvgPath,
} from './kolamGeometry';

describe('3x3 Sikku Kolam reference geometry', () => {
  it('defines 9 pulli dots in a 3x3 grid', () => {
    expect(KOLAM_PULLI_DOTS).toHaveLength(9);
    expect(KOLAM_PULLI_DOTS[4]).toEqual({ x: 0.5, y: 0.5 });
  });

  it('samples curve points inside normalized [0, 1] canvas excluding dot centers', () => {
    const pts = getReferenceKolamPoints();
    expect(pts.length).toBeGreaterThan(300);
    for (const p of pts) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(1);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(1);
      for (const dot of KOLAM_PULLI_DOTS) {
        const dist = Math.hypot(p.x - dot.x, p.y - dot.y);
        expect(dist).toBeGreaterThan(0.05);
      }
    }
  });

  it('produces valid closed SVG paths for both braided loops', () => {
    const p1 = segmentsToSvgPath(SIKKU_LOOP_1_SEGMENTS, 100);
    const p2 = segmentsToSvgPath(SIKKU_LOOP_2_SEGMENTS, 100);
    expect(p1.startsWith('M ')).toBe(true);
    expect(p1.endsWith('Z')).toBe(true);
    expect(p2.startsWith('M ')).toBe(true);
    expect(p2.endsWith('Z')).toBe(true);
  });
});
