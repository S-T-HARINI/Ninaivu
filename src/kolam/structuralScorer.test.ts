import { describe, expect, it } from 'vitest';
import { KOLAM_CENTER_CIRCLE, KOLAM_PULLI_DOTS } from '../constants/kolamReference';
import type { KolamStroke } from '../types/kolam';
import {
  SIKKU_LOOP_1_SEGMENTS,
  SIKKU_LOOP_2_SEGMENTS,
  evaluateCubicBezier,
} from './kolamGeometry';
import { evaluateKolamStructure } from './structuralScorer';

function buildReferenceStrokes(options: {
  jitter?: number;
  omitCenter?: boolean;
  omitLoop1Segments?: number[];
  omitLoop2Segments?: number[];
  leaveLoopOpen?: boolean;
  scaleX?: number;
} = {}): KolamStroke[] {
  const jitter = options.jitter ?? 0;
  const scaleX = options.scaleX ?? 1;
  const strokes: KolamStroke[] = [];
  let sid = 1;

  const configs = [
    { segs: SIKKU_LOOP_1_SEGMENTS, omit: options.omitLoop1Segments ?? [] },
    { segs: SIKKU_LOOP_2_SEGMENTS, omit: options.omitLoop2Segments ?? [] },
  ];

  for (const { segs, omit } of configs) {
    const pts = [];
    let t = 0;
    const included = segs.filter((_, i) => !omit.includes(i));
    const maxSegs = options.leaveLoopOpen ? included.slice(0, Math.max(1, included.length - 2)) : included;
    for (const seg of maxSegs) {
      for (let i = 0; i <= 16; i += 1) {
        const p = evaluateCubicBezier(seg, i / 16);
        const wobbleX = jitter * Math.sin((i / 16) * Math.PI * 2 + 0.5);
        const wobbleY = jitter * Math.cos((i / 16) * Math.PI * 2);
        const x = 0.5 + (p.x - 0.5) * scaleX + wobbleX;
        const y = p.y + wobbleY;
        pts.push({
          strokeId: sid,
          x,
          y,
          rawX: x * 300,
          rawY: y * 300,
          t,
          pressure: 0.5,
          pointerType: 'touch' as const,
        });
        t += 20;
      }
    }
    strokes.push({
      strokeId: sid,
      pointerType: 'touch',
      startedAtMs: 0,
      endedAtMs: t,
      points: pts,
    });
    sid += 1;
  }

  if (!options.omitCenter) {
    const circlePts = [];
    const maxSteps = options.leaveLoopOpen ? 28 : 48;
    for (let i = 0; i <= maxSteps; i += 1) {
      const a = (i / 48) * Math.PI * 2;
      const x = 0.5 + (KOLAM_CENTER_CIRCLE.r * Math.cos(a)) * scaleX + (i % 2 === 0 ? jitter : 0);
      const y = KOLAM_CENTER_CIRCLE.cy + KOLAM_CENTER_CIRCLE.r * Math.sin(a);
      circlePts.push({
        strokeId: sid,
        x,
        y,
        rawX: x * 300,
        rawY: y * 300,
        t: i * 15,
        pressure: 0.5,
        pointerType: 'touch' as const,
      });
    }
    strokes.push({
      strokeId: sid,
      pointerType: 'touch',
      startedAtMs: 0,
      endedAtMs: 720,
      points: circlePts,
    });
  }

  return strokes;
}

function buildRandomScribbleStrokes(): KolamStroke[] {
  // Dense chaotic scribble spanning [0.15..0.85] that previously tricked naive bounding similarity (~84%)
  const pts = [];
  for (let i = 0; i <= 260; i += 1) {
    const t = i / 260;
    const x = 0.5 + 0.36 * Math.sin(i * 0.7) * Math.cos(i * 0.13);
    const y = 0.5 + 0.36 * Math.cos(i * 0.55) * Math.sin(i * 0.17);
    pts.push({
      strokeId: 1,
      x,
      y,
      rawX: x * 300,
      rawY: y * 300,
      t: Math.round(t * 8000),
      pressure: 0.5,
      pointerType: 'touch' as const,
    });
  }
  return [
    {
      strokeId: 1,
      pointerType: 'touch',
      startedAtMs: 0,
      endedAtMs: 8000,
      points: pts,
    },
  ];
}

describe('Kolam 15-point structural checklist analyzer', () => {
  it('1. scores exact reference drawing 15/15', () => {
    const res = evaluateKolamStructure(buildReferenceStrokes());
    expect(res.cornerLoopsCount).toBe(4);
    expect(res.sideLoopsCount).toBe(4);
    expect(res.centerRing).toBe(true);
    expect(res.crossingsMatchedCount).toBe(8);
    expect(res.crossingsPoints).toBe(2);
    expect(res.noDotCollisions).toBe(true);
    expect(res.allLoopsClosedNoLooseEnds).toBe(true);
    expect(res.fourWaySymmetry).toBe(true);
    expect(res.noStrayLines).toBe(true);
    expect(res.totalScore).toBe(15);
  });

  it('2. scores approximate hand-jitter drawing high without false failure', () => {
    const res = evaluateKolamStructure(buildReferenceStrokes({ jitter: 0.012 }));
    expect(res.totalScore).toBeGreaterThanOrEqual(12);
    expect(res.totalScore).toBeLessThanOrEqual(15);
  });

  it('3. scores blank drawing 0/15', () => {
    const res = evaluateKolamStructure([]);
    expect(res.totalScore).toBe(0);
    expect(res.cornerLoopsCount).toBe(0);
    expect(res.sideLoopsCount).toBe(0);
    expect(res.centerRing).toBe(false);
    expect(res.noDotCollisions).toBe(false);
  });

  it('4. rejects dense random scribble spanning the 3x3 region (scores very low)', () => {
    const res = evaluateKolamStructure(buildRandomScribbleStrokes());
    expect(res.totalScore).toBeLessThanOrEqual(2);
    expect(res.cornerLoopsCount).toBe(0);
    expect(res.sideLoopsCount).toBe(0);
    expect(res.fourWaySymmetry).toBe(false);
    expect(res.noStrayLines).toBe(false);
  });

  it('5. scores straight grid lines very low (no loops or crossings)', () => {
    const straightLines: KolamStroke[] = [0.25, 0.5, 0.75].map((y, idx) => ({
      strokeId: idx + 1,
      pointerType: 'touch',
      startedAtMs: idx * 500,
      endedAtMs: idx * 500 + 300,
      points: [
        { strokeId: idx + 1, x: 0.15, y, rawX: 45, rawY: y * 300, t: idx * 500, pressure: 0.5, pointerType: 'touch' },
        { strokeId: idx + 1, x: 0.85, y, rawX: 255, rawY: y * 300, t: idx * 500 + 300, pressure: 0.5, pointerType: 'touch' },
      ],
    }));
    const res = evaluateKolamStructure(straightLines);
    expect(res.totalScore).toBeLessThanOrEqual(2);
    expect(res.cornerLoopsCount).toBe(0);
    expect(res.sideLoopsCount).toBe(0);
    expect(res.crossingsPoints).toBe(0);
  });

  it('6. deducts centre ring point when missing centre circle', () => {
    const res = evaluateKolamStructure(buildReferenceStrokes({ omitCenter: true }));
    expect(res.centerRing).toBe(false);
    expect(res.totalScore).toBe(14);
  });

  it('7. deducts point(s) for incomplete corner loop (TL corner omitted)', () => {
    const res = evaluateKolamStructure(buildReferenceStrokes({ omitLoop1Segments: [0] }));
    expect(res.cornerLoops[0]).toBe(false);
    expect(res.cornerLoopsCount).toBeLessThan(4);
    expect(res.totalScore).toBeLessThan(15);
  });

  it('8. deducts point(s) for incomplete side loop (Top side arc omitted)', () => {
    const res = evaluateKolamStructure(
      buildReferenceStrokes({ omitLoop1Segments: [1], omitLoop2Segments: [0] }),
    );
    expect(res.sideLoops[0]).toBe(false);
    expect(res.sideLoopsCount).toBeLessThan(4);
    expect(res.totalScore).toBeLessThan(15);
  });

  it('9. detects open loops / loose ends', () => {
    const res = evaluateKolamStructure(buildReferenceStrokes({ leaveLoopOpen: true }));
    expect(res.allLoopsClosedNoLooseEnds).toBe(false);
  });

  it('10. detects extra / stray strokes', () => {
    const strokes = buildReferenceStrokes();
    strokes.push({
      strokeId: 99,
      pointerType: 'touch',
      startedAtMs: 5000,
      endedAtMs: 5500,
      points: [
        { strokeId: 99, x: 0.05, y: 0.05, rawX: 15, rawY: 15, t: 5000, pressure: 0.5, pointerType: 'touch' },
        { strokeId: 99, x: 0.95, y: 0.95, rawX: 285, rawY: 285, t: 5500, pressure: 0.5, pointerType: 'touch' },
      ],
    });
    const res = evaluateKolamStructure(strokes);
    expect(res.noStrayLines).toBe(false);
    expect(res.noDotCollisions).toBe(false); // diagonal hits (0.25, 0.25), (0.5, 0.5), (0.75, 0.75)
  });

  it('11. detects line touching or passing through a pulli dot', () => {
    const strokes = buildReferenceStrokes();
    const dot = KOLAM_PULLI_DOTS[0]; // (0.25, 0.25)
    strokes.push({
      strokeId: 10,
      pointerType: 'touch',
      startedAtMs: 5000,
      endedAtMs: 5300,
      points: [
        { strokeId: 10, x: dot.x - 0.03, y: dot.y, rawX: 66, rawY: 75, t: 5000, pressure: 0.5, pointerType: 'touch' },
        { strokeId: 10, x: dot.x + 0.03, y: dot.y, rawX: 84, rawY: 75, t: 5300, pressure: 0.5, pointerType: 'touch' },
      ],
    });
    const res = evaluateKolamStructure(strokes);
    expect(res.noDotCollisions).toBe(false);
  });

  it('12. detects asymmetric drawing', () => {
    const res = evaluateKolamStructure(buildReferenceStrokes({ scaleX: 0.55 }));
    expect(res.fourWaySymmetry).toBe(false);
  });
});
