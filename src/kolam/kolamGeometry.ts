import type { NormalizedPoint } from '../constants/kolamReference';
import { KOLAM_CENTER_CIRCLE, KOLAM_REFERENCE_VERSION } from '../constants/kolamReference';

export interface CubicBezierSegment {
  p0: NormalizedPoint;
  p1: NormalizedPoint;
  p2: NormalizedPoint;
  p3: NormalizedPoint;
}

/**
 * Exact 3x3 sikku kolam curve segments in normalized [0, 1] canvas space.
 * Matches the reference PPT slide 7 / overview page 2 illustration:
 * - Loop 1: Outer corner loops + inner edge arcs
 * - Loop 2: Outer edge arcs + inner corner arcs
 * - Center: Closed circle around (0.5, 0.5)
 */
export const SIKKU_LOOP_1_SEGMENTS: CubicBezierSegment[] = [
  { p0: { x: 0.25, y: 0.375 }, p1: { x: 0.03, y: 0.239 }, p2: { x: 0.239, y: 0.03 }, p3: { x: 0.375, y: 0.25 } },
  { p0: { x: 0.375, y: 0.25 }, p1: { x: 0.44, y: 0.355 }, p2: { x: 0.56, y: 0.355 }, p3: { x: 0.625, y: 0.25 } },
  { p0: { x: 0.625, y: 0.25 }, p1: { x: 0.761, y: 0.03 }, p2: { x: 0.97, y: 0.239 }, p3: { x: 0.75, y: 0.375 } },
  { p0: { x: 0.75, y: 0.375 }, p1: { x: 0.645, y: 0.44 }, p2: { x: 0.645, y: 0.56 }, p3: { x: 0.75, y: 0.625 } },
  { p0: { x: 0.75, y: 0.625 }, p1: { x: 0.97, y: 0.761 }, p2: { x: 0.761, y: 0.97 }, p3: { x: 0.625, y: 0.75 } },
  { p0: { x: 0.625, y: 0.75 }, p1: { x: 0.56, y: 0.645 }, p2: { x: 0.44, y: 0.645 }, p3: { x: 0.375, y: 0.75 } },
  { p0: { x: 0.375, y: 0.75 }, p1: { x: 0.239, y: 0.97 }, p2: { x: 0.03, y: 0.761 }, p3: { x: 0.25, y: 0.625 } },
  { p0: { x: 0.25, y: 0.625 }, p1: { x: 0.355, y: 0.56 }, p2: { x: 0.355, y: 0.44 }, p3: { x: 0.25, y: 0.375 } },
];

export const SIKKU_LOOP_2_SEGMENTS: CubicBezierSegment[] = [
  { p0: { x: 0.375, y: 0.25 }, p1: { x: 0.44, y: 0.145 }, p2: { x: 0.56, y: 0.145 }, p3: { x: 0.625, y: 0.25 } },
  { p0: { x: 0.625, y: 0.25 }, p1: { x: 0.67, y: 0.323 }, p2: { x: 0.677, y: 0.33 }, p3: { x: 0.75, y: 0.375 } },
  { p0: { x: 0.75, y: 0.375 }, p1: { x: 0.855, y: 0.44 }, p2: { x: 0.855, y: 0.56 }, p3: { x: 0.75, y: 0.625 } },
  { p0: { x: 0.75, y: 0.625 }, p1: { x: 0.677, y: 0.67 }, p2: { x: 0.67, y: 0.677 }, p3: { x: 0.625, y: 0.75 } },
  { p0: { x: 0.625, y: 0.75 }, p1: { x: 0.56, y: 0.855 }, p2: { x: 0.44, y: 0.855 }, p3: { x: 0.375, y: 0.75 } },
  { p0: { x: 0.375, y: 0.75 }, p1: { x: 0.33, y: 0.677 }, p2: { x: 0.323, y: 0.67 }, p3: { x: 0.25, y: 0.625 } },
  { p0: { x: 0.25, y: 0.625 }, p1: { x: 0.145, y: 0.56 }, p2: { x: 0.145, y: 0.44 }, p3: { x: 0.25, y: 0.375 } },
  { p0: { x: 0.25, y: 0.375 }, p1: { x: 0.323, y: 0.33 }, p2: { x: 0.33, y: 0.323 }, p3: { x: 0.375, y: 0.25 } },
];

export function evaluateCubicBezier(seg: CubicBezierSegment, t: number): NormalizedPoint {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * seg.p0.x + 3 * mt2 * t * seg.p1.x + 3 * mt * t2 * seg.p2.x + t2 * t * seg.p3.x,
    y: mt2 * mt * seg.p0.y + 3 * mt2 * t * seg.p1.y + 3 * mt * t2 * seg.p2.y + t2 * t * seg.p3.y,
  };
}

export function segmentsToSvgPath(segments: CubicBezierSegment[], scale: number = 100): string {
  if (segments.length === 0) return '';
  const first = segments[0].p0;
  const parts = [`M ${(first.x * scale).toFixed(2)} ${(first.y * scale).toFixed(2)}`];
  for (const s of segments) {
    parts.push(
      `C ${(s.p1.x * scale).toFixed(2)} ${(s.p1.y * scale).toFixed(2)}, ${(s.p2.x * scale).toFixed(2)} ${(s.p2.y * scale).toFixed(2)}, ${(s.p3.x * scale).toFixed(2)} ${(s.p3.y * scale).toFixed(2)}`,
    );
  }
  parts.push('Z');
  return parts.join(' ');
}

let cachedReferencePoints: NormalizedPoint[] | null = null;

/**
 * Returns uniformly sampled curve points for the reference 3x3 sikku kolam
 * (curves only; fixed 3x3 pulli dots are excluded from comparison).
 */
export function getReferenceKolamPoints(stepsPerSegment: number = 24): NormalizedPoint[] {
  if (cachedReferencePoints && stepsPerSegment === 24) {
    return cachedReferencePoints;
  }
  const points: NormalizedPoint[] = [];
  for (const seg of [...SIKKU_LOOP_1_SEGMENTS, ...SIKKU_LOOP_2_SEGMENTS]) {
    for (let i = 0; i < stepsPerSegment; i += 1) {
      points.push(evaluateCubicBezier(seg, i / stepsPerSegment));
    }
  }
  const circleSteps = 72;
  for (let i = 0; i < circleSteps; i += 1) {
    const theta = (i / circleSteps) * Math.PI * 2;
    points.push({
      x: KOLAM_CENTER_CIRCLE.cx + KOLAM_CENTER_CIRCLE.r * Math.cos(theta),
      y: KOLAM_CENTER_CIRCLE.cy + KOLAM_CENTER_CIRCLE.r * Math.sin(theta),
    });
  }
  if (stepsPerSegment === 24) {
    cachedReferencePoints = points;
  }
  return points;
}

export function getReferenceVersion(): string {
  return KOLAM_REFERENCE_VERSION;
}
