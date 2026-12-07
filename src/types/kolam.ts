export type PointerInputType = 'touch' | 'pen' | 'mouse' | 'unknown';

export interface StrokePoint {
  strokeId: number;
  /** Normalized X coordinate in [0, 1] relative to the drawing canvas */
  x: number;
  /** Normalized Y coordinate in [0, 1] relative to the drawing canvas */
  y: number;
  /** Raw pixel X coordinate */
  rawX: number;
  /** Raw pixel Y coordinate */
  rawY: number;
  /** Milliseconds elapsed since task drawing started */
  t: number;
  /** Stylus/touch pressure [0, 1] when supported */
  pressure: number;
  pointerType: PointerInputType;
}

export interface KolamStroke {
  strokeId: number;
  pointerType: PointerInputType;
  startedAtMs: number;
  endedAtMs: number;
  points: StrokePoint[];
}

export interface KolamFeatures {
  totalTaskDurationMs: number;
  activeDrawingDurationMs: number;
  strokeCount: number;
  fingerLiftCount: number;
  pauseCount: number;
  totalPauseDurationMs: number;
  longestPauseMs: number;
  /** Normalized path units per second */
  averageDrawingSpeed: number;
  /** Total normalized stroke path length */
  strokeLength: number;
  /** Fraction of 12x12 spatial grid cells covered by strokes [0, 1] */
  spatialCoverage: number;
  /** Geometric similarity score [0, 1] against reference kolam */
  geometricSimilarity: number;
  /** Pattern completeness [0, 1] estimating how much of reference path is covered */
  patternCompleteness: number;
  /** Precision [0, 1] estimating how closely user strokes stay near reference path */
  patternPrecision: number;
  /** Mean normalized bidirectional Chamfer distance */
  meanChamferDistance: number;
  restartCount: number;
}

export interface KolamComparisonResult {
  similarity: number;
  completeness: number;
  precision: number;
  meanChamferDistance: number;
  rasterIoU: number;
  referenceVersion: string;
}

export interface KolamTaskData {
  referenceVersion: string;
  strokes: KolamStroke[];
  features: KolamFeatures;
  comparison: KolamComparisonResult;
  /** Recall comparison against participant's own initial copy (only on delayed kolam recall) */
  similarityToInitialCopy?: number;
  completedAt: number;
}
