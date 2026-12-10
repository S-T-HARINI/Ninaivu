import type { KolamComparisonResult, KolamFeatures, KolamStroke } from '../types/kolam';

const PAUSE_THRESHOLD_MS = 400;
const DWELL_RADIUS_NORM = 0.008;
const SPATIAL_GRID_BINS = 12;
const REQUIRED_REFERENCE_STROKES = 3; // 2 outer sikku loops + 1 center circle

export function extractKolamFeatures(params: {
  strokes: KolamStroke[];
  totalTaskDurationMs: number;
  restartCount: number;
  comparison: KolamComparisonResult;
}): KolamFeatures {
  const { strokes, totalTaskDurationMs, restartCount, comparison } = params;
  const validStrokes = strokes.filter((s) => s.points.length > 0);

  if (validStrokes.length === 0) {
    const cleanTotal = Math.max(0, Math.round(totalTaskDurationMs));
    return {
      totalTaskDurationMs: cleanTotal,
      activeDrawingDurationMs: 0,
      timeToFirstTouchMs: cleanTotal,
      thinkTimeMs: cleanTotal,
      thinkTimeRatio: cleanTotal > 0 ? 1 : 0,
      strokeCount: 0,
      fingerLiftCount: 0,
      excessFingerLifts: 0,
      pauseCount: 0,
      pausesOver2SecCount: 0,
      totalPauseDurationMs: 0,
      longestPauseMs: 0,
      averageDrawingSpeed: 0,
      strokeLength: 0,
      spatialCoverage: 0,
      geometricSimilarity: comparison.similarity,
      patternCompleteness: comparison.completeness,
      patternPrecision: comparison.precision,
      meanChamferDistance: comparison.meanChamferDistance,
      restartCount,
    };
  }

  let strokeLength = 0;
  let rawActiveDurationMs = 0;
  const pauseDurations: number[] = [];
  const occupiedCells = new Set<string>();
  const timeToFirstTouchMs = Math.max(0, Math.round(validStrokes[0].points[0].t));

  for (let sIdx = 0; sIdx < validStrokes.length; sIdx += 1) {
    const stroke = validStrokes[sIdx];
    const pts = stroke.points;
    rawActiveDurationMs += Math.max(0, stroke.endedAtMs - stroke.startedAtMs);

    // Inter-stroke pause (finger lift between strokes)
    if (sIdx > 0) {
      const prevEnd = validStrokes[sIdx - 1].endedAtMs;
      const gap = Math.max(0, stroke.startedAtMs - prevEnd);
      if (gap >= PAUSE_THRESHOLD_MS) {
        pauseDurations.push(gap);
      }
    }

    let dwellStartMs: number | null = null;
    let anchorX = pts[0].x;
    let anchorY = pts[0].y;

    for (let i = 0; i < pts.length; i += 1) {
      const p = pts[i];
      const gx = Math.min(SPATIAL_GRID_BINS - 1, Math.floor(p.x * SPATIAL_GRID_BINS));
      const gy = Math.min(SPATIAL_GRID_BINS - 1, Math.floor(p.y * SPATIAL_GRID_BINS));
      occupiedCells.add(`${gx}:${gy}`);

      if (i > 0) {
        const prev = pts[i - 1];
        strokeLength += Math.hypot(p.x - prev.x, p.y - prev.y);

        const moveFromAnchor = Math.hypot(p.x - anchorX, p.y - anchorY);
        if (moveFromAnchor <= DWELL_RADIUS_NORM) {
          if (dwellStartMs === null) dwellStartMs = prev.t;
        } else {
          if (dwellStartMs !== null) {
            const dwellDuration = prev.t - dwellStartMs;
            if (dwellDuration >= PAUSE_THRESHOLD_MS) {
              pauseDurations.push(dwellDuration);
            }
            dwellStartMs = null;
          }
          anchorX = p.x;
          anchorY = p.y;
        }
      }
    }
  }

  const totalPauseDurationMs = Math.round(pauseDurations.reduce((a, b) => a + b, 0));
  const longestPauseMs =
    pauseDurations.length > 0 ? Math.round(Math.max(...pauseDurations)) : 0;
  const pausesOver2SecCount = pauseDurations.filter((d) => d >= 2000).length;
  const activeDrawingDurationMs = Math.max(1, Math.round(rawActiveDurationMs));
  const cleanTotalDurationMs = Math.max(activeDrawingDurationMs, Math.round(totalTaskDurationMs));
  const thinkTimeMs = Math.max(0, cleanTotalDurationMs - activeDrawingDurationMs);
  const thinkTimeRatio = Number((thinkTimeMs / Math.max(1, cleanTotalDurationMs)).toFixed(3));
  const fingerLiftCount = Math.max(0, validStrokes.length - 1);
  const excessFingerLifts = Math.max(0, validStrokes.length - REQUIRED_REFERENCE_STROKES);

  const averageDrawingSpeed = Number(
    (strokeLength / (activeDrawingDurationMs / 1000)).toFixed(3),
  );

  return {
    totalTaskDurationMs: cleanTotalDurationMs,
    activeDrawingDurationMs,
    timeToFirstTouchMs,
    thinkTimeMs,
    thinkTimeRatio,
    strokeCount: validStrokes.length,
    fingerLiftCount,
    excessFingerLifts,
    pauseCount: pauseDurations.length,
    pausesOver2SecCount,
    totalPauseDurationMs,
    longestPauseMs,
    averageDrawingSpeed,
    strokeLength: Number(strokeLength.toFixed(4)),
    spatialCoverage: Number(
      (occupiedCells.size / (SPATIAL_GRID_BINS * SPATIAL_GRID_BINS)).toFixed(3),
    ),
    geometricSimilarity: comparison.similarity,
    patternCompleteness: comparison.completeness,
    patternPrecision: comparison.precision,
    meanChamferDistance: comparison.meanChamferDistance,
    restartCount,
  };
}
