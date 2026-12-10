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
  /** Touch/pointer contact pressure [0, 1] when supported */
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

export interface KolamStructuralChecklist {
  /** TL, TR, BL, BR corner loops around their pulli dots (1 pt each, max 4) */
  cornerLoops: [boolean, boolean, boolean, boolean];
  /** Top, Right, Bottom, Left side lens loops around their pulli dots (1 pt each, max 4) */
  sideLoops: [boolean, boolean, boolean, boolean];
  cornerLoopsCount: number;
  sideLoopsCount: number;
  /** Closed ring around centre dot (0.5, 0.5) (1 pt) */
  centerRing: boolean;
  /** Count of detected crossings between neighbouring pulli dots (0..8) */
  crossingsMatchedCount: number;
  /** All 8 = 2 pts; 4..7 = 1 pt; <4 = 0 pts */
  crossingsPoints: 0 | 1 | 2;
  /** No line touches or passes through a pulli dot (1 pt) */
  noDotCollisions: boolean;
  /** Every loop closed with no loose ends (1 pt) */
  allLoopsClosedNoLooseEnds: boolean;
  /** Four-way symmetry kept (1 pt) */
  fourWaySymmetry: boolean;
  /** No extra or stray lines (1 pt) */
  noStrayLines: boolean;
  /** Total structural checklist score (0..15) */
  totalScore: number;
  source: 'auto' | 'worker_verified';
  limitationsNote: string;
  workerOverrides?: {
    cornerLoops?: [boolean, boolean, boolean, boolean];
    sideLoops?: [boolean, boolean, boolean, boolean];
    centerRing?: boolean;
    crossingsPoints?: 0 | 1 | 2;
    noDotCollisions?: boolean;
    allLoopsClosedNoLooseEnds?: boolean;
    fourWaySymmetry?: boolean;
    noStrayLines?: boolean;
  };
}

export interface KolamFeatures {
  totalTaskDurationMs: number;
  activeDrawingDurationMs: number;
  /** Milliseconds from instruction presentation / task start until first touch */
  timeToFirstTouchMs?: number;
  /** Milliseconds of task time spent not actively drawing */
  thinkTimeMs?: number;
  /** Fraction of total task duration spent not drawing [0, 1] */
  thinkTimeRatio?: number;
  strokeCount: number;
  fingerLiftCount: number;
  /** Excess finger lifts beyond the 3-stroke baseline required for the 3x3 sikku kolam */
  excessFingerLifts?: number;
  pauseCount: number;
  /** Count of drawing pauses longer than 2 seconds */
  pausesOver2SecCount?: number;
  totalPauseDurationMs: number;
  longestPauseMs: number;
  /** Normalized path units per second */
  averageDrawingSpeed: number;
  /** Total normalized stroke path length */
  strokeLength: number;
  /** Fraction of 12x12 spatial grid cells covered by strokes [0, 1] */
  spatialCoverage: number;
  /** Supplementary geometric similarity score [0, 1] (not used for primary 15-pt checklist scoring) */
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
  /** 15-point Rey-Complex-style structural checklist score */
  structuralChecklist?: KolamStructuralChecklist;
  /** Recall comparison against participant's own initial copy (only on delayed kolam recall) */
  similarityToInitialCopy?: number;
  completedAt: number;
}
