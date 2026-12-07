export interface NormalizedPoint {
  x: number;
  y: number;
}

export const KOLAM_REFERENCE_VERSION = 'sikku-3x3-v1';

/**
 * 9 pulli dots arranged in a 3x3 grid in normalized [0, 1] canvas space.
 * Spacing = 0.25, margins = 0.25 on each side.
 */
export const KOLAM_PULLI_DOTS: NormalizedPoint[] = [
  { x: 0.25, y: 0.25 },
  { x: 0.5, y: 0.25 },
  { x: 0.75, y: 0.25 },
  { x: 0.25, y: 0.5 },
  { x: 0.5, y: 0.5 },
  { x: 0.75, y: 0.5 },
  { x: 0.25, y: 0.75 },
  { x: 0.5, y: 0.75 },
  { x: 0.75, y: 0.75 },
];

export const KOLAM_CENTER_CIRCLE = {
  cx: 0.5,
  cy: 0.5,
  r: 0.112,
} as const;
