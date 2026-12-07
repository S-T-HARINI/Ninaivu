import { KOLAM_REFERENCE_VERSION, type NormalizedPoint } from '../constants/kolamReference';
import type { KolamComparisonResult, KolamStroke } from '../types/kolam';
import { resampleStrokesNormalized } from './coordinateNormalizer';
import { getReferenceKolamPoints } from './kolamGeometry';

const TOLERANCE_RADIUS = 0.068;
const RASTER_GRID_SIZE = 64;
const RASTER_DILATION_RADIUS = 2;

function minDistanceToSet(p: NormalizedPoint, target: NormalizedPoint[]): number {
  let bestSq = Infinity;
  for (let i = 0; i < target.length; i += 1) {
    const dx = p.x - target[i].x;
    const dy = p.y - target[i].y;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestSq) bestSq = dSq;
  }
  return Math.sqrt(bestSq);
}

function rasterizePointsDilated(points: NormalizedPoint[]): Uint8Array {
  const grid = new Uint8Array(RASTER_GRID_SIZE * RASTER_GRID_SIZE);
  for (const pt of points) {
    const cx = Math.max(0, Math.min(RASTER_GRID_SIZE - 1, Math.round(pt.x * (RASTER_GRID_SIZE - 1))));
    const cy = Math.max(0, Math.min(RASTER_GRID_SIZE - 1, Math.round(pt.y * (RASTER_GRID_SIZE - 1))));
    for (let dy = -RASTER_DILATION_RADIUS; dy <= RASTER_DILATION_RADIUS; dy += 1) {
      for (let dx = -RASTER_DILATION_RADIUS; dx <= RASTER_DILATION_RADIUS; dx += 1) {
        if (dx * dx + dy * dy > RASTER_DILATION_RADIUS * RASTER_DILATION_RADIUS) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && nx < RASTER_GRID_SIZE && ny >= 0 && ny < RASTER_GRID_SIZE) {
          grid[ny * RASTER_GRID_SIZE + nx] = 1;
        }
      }
    }
  }
  return grid;
}

function computeRasterIoU(a: Uint8Array, b: Uint8Array): number {
  let intersection = 0;
  let union = 0;
  for (let i = 0; i < a.length; i += 1) {
    const av = a[i];
    const bv = b[i];
    if (av && bv) intersection += 1;
    if (av || bv) union += 1;
  }
  return union === 0 ? 0 : intersection / union;
}

/**
 * Compares participant's normalized drawing strokes against the reference 3x3 sikku kolam
 * curve points (excluding the 9 fixed pulli dots) using bidirectional distance matching
 * and dilated normalized raster IoU.
 */
export function compareStrokesToPattern(
  userStrokes: KolamStroke[],
  referencePoints: NormalizedPoint[] = getReferenceKolamPoints(),
  referenceVersion: string = KOLAM_REFERENCE_VERSION,
): KolamComparisonResult {
  const userPoints = resampleStrokesNormalized(userStrokes, 0.014);
  if (userPoints.length < 3 || referencePoints.length === 0) {
    return {
      similarity: 0,
      completeness: 0,
      precision: 0,
      meanChamferDistance: 1,
      rasterIoU: 0,
      referenceVersion,
    };
  }

  let refMatched = 0;
  let sumRefDist = 0;
  for (const rp of referencePoints) {
    const d = minDistanceToSet(rp, userPoints);
    sumRefDist += d;
    if (d <= TOLERANCE_RADIUS) refMatched += 1;
  }

  let userMatched = 0;
  let sumUserDist = 0;
  for (const up of userPoints) {
    const d = minDistanceToSet(up, referencePoints);
    sumUserDist += d;
    if (d <= TOLERANCE_RADIUS) userMatched += 1;
  }

  const completeness = refMatched / referencePoints.length;
  const precision = userMatched / userPoints.length;
  const meanChamferDistance =
    (sumRefDist / referencePoints.length + sumUserDist / userPoints.length) / 2;

  const userRaster = rasterizePointsDilated(userPoints);
  const refRaster = rasterizePointsDilated(referencePoints);
  const rasterIoU = computeRasterIoU(userRaster, refRaster);

  // Harmonic F1 of completeness & precision blended with dilated raster IoU
  const f1 =
    completeness + precision > 0
      ? (2 * completeness * precision) / (completeness + precision)
      : 0;
  const similarity = Math.max(0, Math.min(1, 0.65 * f1 + 0.35 * rasterIoU));

  return {
    similarity: Number(similarity.toFixed(3)),
    completeness: Number(completeness.toFixed(3)),
    precision: Number(precision.toFixed(3)),
    meanChamferDistance: Number(meanChamferDistance.toFixed(4)),
    rasterIoU: Number(rasterIoU.toFixed(3)),
    referenceVersion,
  };
}
