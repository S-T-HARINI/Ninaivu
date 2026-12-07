import type { NormalizedPoint } from '../constants/kolamReference';
import type { KolamStroke } from '../types/kolam';

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function clientToNormalizedCanvasPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { x: number; y: number; rawX: number; rawY: number } {
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const rawX = clientX - rect.left;
  const rawY = clientY - rect.top;
  return {
    x: clamp01(rawX / width),
    y: clamp01(rawY / height),
    rawX,
    rawY,
  };
}

/**
 * Resamples strokes by arc length in normalized space so scoring and
 * geometric comparison are invariant to device resolution and pointer sampling rate.
 */
export function resampleStrokesNormalized(
  strokes: KolamStroke[],
  stepSize: number = 0.012,
): NormalizedPoint[] {
  const output: NormalizedPoint[] = [];
  for (const stroke of strokes) {
    const pts = stroke.points;
    if (pts.length === 0) continue;
    output.push({ x: pts[0].x, y: pts[0].y });
    let carry = 0;

    for (let i = 1; i < pts.length; i += 1) {
      let prevX = pts[i - 1].x;
      let prevY = pts[i - 1].y;
      const curX = pts[i].x;
      const curY = pts[i].y;
      let segLen = Math.hypot(curX - prevX, curY - prevY);
      if (segLen < 1e-6) continue;

      while (carry + segLen >= stepSize) {
        const remain = stepSize - carry;
        const t = remain / segLen;
        const nx = prevX + t * (curX - prevX);
        const ny = prevY + t * (curY - prevY);
        output.push({ x: nx, y: ny });
        prevX = nx;
        prevY = ny;
        segLen -= remain;
        carry = 0;
      }
      carry += segLen;
    }
  }
  return output;
}
