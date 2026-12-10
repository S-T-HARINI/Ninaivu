import {
  KOLAM_CENTER_CIRCLE,
  KOLAM_PULLI_DOTS,
  type NormalizedPoint,
} from '../constants/kolamReference';
import type { KolamStroke, KolamStructuralChecklist } from '../types/kolam';
import { resampleStrokesNormalized } from './coordinateNormalizer';
import { getReferenceKolamPoints } from './kolamGeometry';

const CORNER_DOTS: NormalizedPoint[] = [
  KOLAM_PULLI_DOTS[0], // (0.25, 0.25) Top-left
  KOLAM_PULLI_DOTS[2], // (0.75, 0.25) Top-right
  KOLAM_PULLI_DOTS[6], // (0.25, 0.75) Bottom-left
  KOLAM_PULLI_DOTS[8], // (0.75, 0.75) Bottom-right
];

const SIDE_DOTS: NormalizedPoint[] = [
  KOLAM_PULLI_DOTS[1], // (0.50, 0.25) Top
  KOLAM_PULLI_DOTS[5], // (0.75, 0.50) Right
  KOLAM_PULLI_DOTS[7], // (0.50, 0.75) Bottom
  KOLAM_PULLI_DOTS[3], // (0.25, 0.50) Left
];

/** Exact 8 sikku crossing intersections between neighbouring pulli dots */
const EXPECTED_CROSSINGS: NormalizedPoint[] = [
  { x: 0.375, y: 0.25 },
  { x: 0.625, y: 0.25 },
  { x: 0.75, y: 0.375 },
  { x: 0.75, y: 0.625 },
  { x: 0.625, y: 0.75 },
  { x: 0.375, y: 0.75 },
  { x: 0.25, y: 0.625 },
  { x: 0.25, y: 0.375 },
];

export const STRUCTURAL_DETECTION_LIMITATIONS =
  'Automated structural checks use geometric tolerances calibrated for finger drawing on a 3x3 pulli grid and can be verified/adjusted by the health worker before finalizing.';

interface SegmentInfo {
  strokeIdx: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  midX: number;
  midY: number;
  len: number;
  angleModPi: number;
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const denom = vx * vx + vy * vy;
  if (denom < 1e-10) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / denom));
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function minDistanceToSet(p: NormalizedPoint, target: readonly NormalizedPoint[]): number {
  let bestSq = Infinity;
  for (let i = 0; i < target.length; i += 1) {
    const dx = p.x - target[i].x;
    const dy = p.y - target[i].y;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestSq) bestSq = dSq;
  }
  return Math.sqrt(bestSq);
}

function angularDifferenceModPi(a: number, b: number): number {
  const d = Math.abs(a - b) % Math.PI;
  return d > Math.PI / 2 ? Math.PI - d : d;
}

function computeSymmetryAlignment(points: readonly NormalizedPoint[], transform: (p: NormalizedPoint) => NormalizedPoint): number {
  if (points.length === 0) return 0;
  let matched = 0;
  for (const pt of points) {
    const tPt = transform(pt);
    if (minDistanceToSet(tPt, points) <= 0.085) {
      matched += 1;
    }
  }
  return matched / points.length;
}

/**
 * Evaluates the 15-point Rey-Complex-style structural checklist for the 3x3 sikku kolam
 * across Screens 8 (Kolam Copy) and 13 (Kolam From Memory).
 * Unlike broad raster overlap, this explicitly rejects scribbles, straight lines, open loops,
 * dot collisions, stray strokes, and asymmetry.
 */
export function evaluateKolamStructure(
  strokes: KolamStroke[],
  workerOverrides?: KolamStructuralChecklist['workerOverrides'],
): KolamStructuralChecklist {
  const validStrokes = strokes.filter((s) => s.points.length > 0);
  const emptyResult = (note = STRUCTURAL_DETECTION_LIMITATIONS): KolamStructuralChecklist => ({
    cornerLoops: [false, false, false, false],
    sideLoops: [false, false, false, false],
    cornerLoopsCount: 0,
    sideLoopsCount: 0,
    centerRing: false,
    crossingsMatchedCount: 0,
    crossingsPoints: 0,
    noDotCollisions: false,
    allLoopsClosedNoLooseEnds: false,
    fourWaySymmetry: false,
    noStrayLines: false,
    totalScore: 0,
    source: workerOverrides ? 'worker_verified' : 'auto',
    limitationsNote: note,
    workerOverrides,
  });

  if (validStrokes.length === 0) {
    return applyWorkerOverrides(emptyResult(), workerOverrides);
  }

  const userPoints = resampleStrokesNormalized(validStrokes, 0.014);
  if (userPoints.length < 4) {
    return applyWorkerOverrides(emptyResult(), workerOverrides);
  }

  const refPoints = getReferenceKolamPoints();

  // Extract segments
  const segments: SegmentInfo[] = [];
  let totalLength = 0;
  for (let sIdx = 0; sIdx < validStrokes.length; sIdx += 1) {
    const pts = validStrokes[sIdx].points;
    for (let i = 1; i < pts.length; i += 1) {
      const a = pts[i - 1];
      const b = pts[i];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < 1e-4) continue;
      let angle = Math.atan2(b.y - a.y, b.x - a.x);
      if (angle < 0) angle += Math.PI;
      if (angle >= Math.PI) angle -= Math.PI;
      segments.push({
        strokeIdx: sIdx,
        ax: a.x,
        ay: a.y,
        bx: b.x,
        by: b.y,
        midX: (a.x + b.x) / 2,
        midY: (a.y + b.y) / 2,
        len,
        angleModPi: angle,
      });
      totalLength += len;
    }
  }

  if (totalLength < 0.25) {
    return applyWorkerOverrides(emptyResult(), workerOverrides);
  }

  // Stray ink & off-curve grid coverage (anti-scribble guard)
  let strayLength = 0;
  for (const seg of segments) {
    if (minDistanceToSet({ x: seg.midX, y: seg.midY }, refPoints) > 0.085) {
      strayLength += seg.len;
    }
  }
  const strayFraction = strayLength / Math.max(1e-6, totalLength);

  const GRID_N = 16;
  const refCells = new Set<string>();
  for (const rp of refPoints) {
    const gx = Math.max(0, Math.min(GRID_N - 1, Math.floor(rp.x * GRID_N)));
    const gy = Math.max(0, Math.min(GRID_N - 1, Math.floor(rp.y * GRID_N)));
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        refCells.add(`${gx + dx}:${gy + dy}`);
      }
    }
  }
  const userOffCurveCells = new Set<string>();
  for (const up of userPoints) {
    const gx = Math.max(0, Math.min(GRID_N - 1, Math.floor(up.x * GRID_N)));
    const gy = Math.max(0, Math.min(GRID_N - 1, Math.floor(up.y * GRID_N)));
    const key = `${gx}:${gy}`;
    if (!refCells.has(key)) {
      userOffCurveCells.add(key);
    }
  }

  // A random scribble sweeps extreme length, smears off-curve grid space, or strays far from reference curves
  const isChaoticScribble =
    totalLength > 13.5 || strayFraction > 0.34 || userOffCurveCells.size > 22;

  // 1. Four corner loops around corner pulli dots (max 4, 1 each)
  const cornerLoops = CORNER_DOTS.map((dot) => {
    if (isChaoticScribble) return false;
    const outUx = Math.sign(dot.x - 0.5) * Math.SQRT1_2;
    const outUy = Math.sign(dot.y - 0.5) * Math.SQRT1_2;
    const bins = new Set<number>();
    let outerArcCount = 0;

    for (const p of userPoints) {
      const dx = p.x - dot.x;
      const dy = p.y - dot.y;
      const r = Math.hypot(dx, dy);
      if (r >= 0.048 && r <= 0.235) {
        const theta = Math.atan2(dy, dx);
        const bin = Math.min(11, Math.max(0, Math.floor(((theta + Math.PI) / (Math.PI * 2)) * 12)));
        bins.add(bin);
        const projOut = (dx * outUx + dy * outUy);
        if (projOut >= 0.06 && r >= 0.085) {
          outerArcCount += 1;
        }
      }
    }
    return bins.size >= 8 && outerArcCount >= 3;
  }) as [boolean, boolean, boolean, boolean];

  // 2. Four side lens-shaped loops around side pulli dots (max 4, 1 each)
  const sideLoops = SIDE_DOTS.map((dot) => {
    if (isChaoticScribble) return false;
    const outLen = Math.hypot(dot.x - 0.5, dot.y - 0.5) || 1;
    const nx = (dot.x - 0.5) / outLen;
    const ny = (dot.y - 0.5) / outLen;
    const bins = new Set<number>();
    let outerLobePts = 0;
    let innerLobePts = 0;

    for (const p of userPoints) {
      const dx = p.x - dot.x;
      const dy = p.y - dot.y;
      const r = Math.hypot(dx, dy);
      if (r >= 0.042 && r <= 0.195) {
        const theta = Math.atan2(dy, dx);
        const bin = Math.min(11, Math.max(0, Math.floor(((theta + Math.PI) / (Math.PI * 2)) * 12)));
        bins.add(bin);
        const projOut = dx * nx + dy * ny;
        if (projOut >= 0.035) outerLobePts += 1;
        if (projOut <= -0.035) innerLobePts += 1;
      }
    }
    return bins.size >= 7 && outerLobePts >= 3 && innerLobePts >= 3;
  }) as [boolean, boolean, boolean, boolean];

  // 3. Closed ring around centre dot (0.5, 0.5), ref r = 0.112 (1 pt)
  let centerRing = false;
  if (!isChaoticScribble) {
    const centerBins = new Set<number>();
    const centerRadii: number[] = [];
    let interiorCenterNoise = 0;

    for (const p of userPoints) {
      const r = Math.hypot(p.x - KOLAM_CENTER_CIRCLE.cx, p.y - KOLAM_CENTER_CIRCLE.cy);
      if (r < 0.045) interiorCenterNoise += 1;
      if (r >= 0.06 && r <= 0.155) {
        centerRadii.push(r);
        const theta = Math.atan2(p.y - KOLAM_CENTER_CIRCLE.cy, p.x - KOLAM_CENTER_CIRCLE.cx);
        const bin = Math.min(11, Math.max(0, Math.floor(((theta + Math.PI) / (Math.PI * 2)) * 12)));
        centerBins.add(bin);
      }
    }

    if (centerBins.size >= 9 && centerRadii.length >= 12 && interiorCenterNoise === 0) {
      const meanR = centerRadii.reduce((a, b) => a + b, 0) / centerRadii.length;
      const varianceR =
        centerRadii.reduce((acc, r) => acc + (r - meanR) * (r - meanR), 0) / centerRadii.length;
      const stdR = Math.sqrt(varianceR);
      centerRing = meanR >= 0.075 && meanR <= 0.145 && stdR <= 0.035;
    }
  }

  // 4. Correct crossings between neighbouring dots (all 8 = 2 pts; 4..7 = 1 pt; <4 = 0 pts)
  let crossingsMatchedCount = 0;
  if (!isChaoticScribble) {
    for (const cross of EXPECTED_CROSSINGS) {
      const localAngles: number[] = [];
      for (const seg of segments) {
        if (pointToSegmentDist(cross.x, cross.y, seg.ax, seg.ay, seg.bx, seg.by) <= 0.065) {
          localAngles.push(seg.angleModPi);
        }
      }
      if (localAngles.length >= 2) {
        let maxDiff = 0;
        for (let i = 0; i < localAngles.length; i += 1) {
          for (let j = i + 1; j < localAngles.length; j += 1) {
            const diff = angularDifferenceModPi(localAngles[i], localAngles[j]);
            if (diff > maxDiff) maxDiff = diff;
          }
        }
        // Require transverse crossing directions (>= ~28 degrees apart)
        if (maxDiff >= 0.49) {
          crossingsMatchedCount += 1;
        }
      }
    }
  }
  const crossingsPoints: 0 | 1 | 2 =
    crossingsMatchedCount === 8 ? 2 : crossingsMatchedCount >= 4 ? 1 : 0;

  // 5. No line touching or passing through a pulli dot (1 pt)
  let minDotDist = Infinity;
  for (const seg of segments) {
    for (const dot of KOLAM_PULLI_DOTS) {
      const d = pointToSegmentDist(dot.x, dot.y, seg.ax, seg.ay, seg.bx, seg.by);
      if (d < minDotDist) minDotDist = d;
    }
  }
  const noDotCollisions = totalLength >= 0.5 && minDotDist >= 0.024;

  // 6. Every loop closed with no loose ends (1 pt)
  let allLoopsClosedNoLooseEnds = false;
  if (totalLength >= 1.5 && !isChaoticScribble) {
    let hasOpenEnd = false;
    for (let sIdx = 0; sIdx < validStrokes.length; sIdx += 1) {
      const pts = validStrokes[sIdx].points;
      if (pts.length < 2) {
        hasOpenEnd = true;
        break;
      }
      const start = pts[0];
      const end = pts[pts.length - 1];
      const selfClosed = Math.hypot(start.x - end.x, start.y - end.y) <= 0.095;
      if (selfClosed) continue;

      // Otherwise verify both start and end connect cleanly onto another stroke
      let startConnected = false;
      let endConnected = false;
      for (let oIdx = 0; oIdx < validStrokes.length; oIdx += 1) {
        if (oIdx === sIdx) continue;
        for (const op of validStrokes[oIdx].points) {
          if (Math.hypot(start.x - op.x, start.y - op.y) <= 0.085) startConnected = true;
          if (Math.hypot(end.x - op.x, end.y - op.y) <= 0.085) endConnected = true;
        }
      }
      if (!startConnected || !endConnected) {
        hasOpenEnd = true;
        break;
      }
    }
    allLoopsClosedNoLooseEnds = !hasOpenEnd;
  }

  // 7. Four-way symmetry kept (1 pt)
  let fourWaySymmetry = false;
  if (totalLength >= 1.5 && !isChaoticScribble) {
    const rot90 = computeSymmetryAlignment(userPoints, (p) => ({ x: 1 - p.y, y: p.x }));
    const mirrorH = computeSymmetryAlignment(userPoints, (p) => ({ x: 1 - p.x, y: p.y }));
    const mirrorV = computeSymmetryAlignment(userPoints, (p) => ({ x: p.x, y: 1 - p.y }));
    fourWaySymmetry = rot90 >= 0.72 && mirrorH >= 0.72 && mirrorV >= 0.72;
  }

  // 8. No extra or stray lines (1 pt)
  const noStrayLines =
    totalLength >= 1.5 &&
    !isChaoticScribble &&
    strayFraction <= 0.14 &&
    userOffCurveCells.size <= 10 &&
    totalLength <= 11.5;

  const autoChecklist: KolamStructuralChecklist = {
    cornerLoops,
    sideLoops,
    cornerLoopsCount: cornerLoops.filter(Boolean).length,
    sideLoopsCount: sideLoops.filter(Boolean).length,
    centerRing,
    crossingsMatchedCount,
    crossingsPoints,
    noDotCollisions,
    allLoopsClosedNoLooseEnds,
    fourWaySymmetry,
    noStrayLines,
    totalScore: 0,
    source: 'auto',
    limitationsNote: STRUCTURAL_DETECTION_LIMITATIONS,
  };

  autoChecklist.totalScore = computeChecklistTotal(autoChecklist);
  return applyWorkerOverrides(autoChecklist, workerOverrides);
}

export function computeChecklistTotal(
  c: Pick<
    KolamStructuralChecklist,
    | 'cornerLoops'
    | 'sideLoops'
    | 'centerRing'
    | 'crossingsPoints'
    | 'noDotCollisions'
    | 'allLoopsClosedNoLooseEnds'
    | 'fourWaySymmetry'
    | 'noStrayLines'
  >,
): number {
  return (
    c.cornerLoops.filter(Boolean).length +
    c.sideLoops.filter(Boolean).length +
    (c.centerRing ? 1 : 0) +
    c.crossingsPoints +
    (c.noDotCollisions ? 1 : 0) +
    (c.allLoopsClosedNoLooseEnds ? 1 : 0) +
    (c.fourWaySymmetry ? 1 : 0) +
    (c.noStrayLines ? 1 : 0)
  );
}

export function applyWorkerOverrides(
  base: KolamStructuralChecklist,
  overrides?: KolamStructuralChecklist['workerOverrides'],
): KolamStructuralChecklist {
  if (!overrides || Object.keys(overrides).length === 0) {
    return base;
  }
  const merged: KolamStructuralChecklist = {
    ...base,
    cornerLoops: overrides.cornerLoops ?? base.cornerLoops,
    sideLoops: overrides.sideLoops ?? base.sideLoops,
    centerRing: overrides.centerRing ?? base.centerRing,
    crossingsPoints: overrides.crossingsPoints ?? base.crossingsPoints,
    noDotCollisions: overrides.noDotCollisions ?? base.noDotCollisions,
    allLoopsClosedNoLooseEnds:
      overrides.allLoopsClosedNoLooseEnds ?? base.allLoopsClosedNoLooseEnds,
    fourWaySymmetry: overrides.fourWaySymmetry ?? base.fourWaySymmetry,
    noStrayLines: overrides.noStrayLines ?? base.noStrayLines,
    source: 'worker_verified',
    workerOverrides: overrides,
  };
  merged.cornerLoopsCount = merged.cornerLoops.filter(Boolean).length;
  merged.sideLoopsCount = merged.sideLoops.filter(Boolean).length;
  merged.totalScore = computeChecklistTotal(merged);
  return merged;
}
