import type { KolamStroke, PointerInputType, StrokePoint } from '../types/kolam';

export function mapPointerType(raw: string | undefined): PointerInputType {
  if (raw === 'touch' || raw === 'pen' || raw === 'mouse') return raw;
  return 'unknown';
}

export function createStroke(
  strokeId: number,
  initialPoint: StrokePoint,
): KolamStroke {
  return {
    strokeId,
    pointerType: initialPoint.pointerType,
    startedAtMs: initialPoint.t,
    endedAtMs: initialPoint.t,
    points: [initialPoint],
  };
}

export function appendPointToStroke(
  stroke: KolamStroke,
  point: StrokePoint,
  minPixelDelta: number = 1.5,
): KolamStroke {
  const last = stroke.points[stroke.points.length - 1];
  if (last) {
    const dist = Math.hypot(point.rawX - last.rawX, point.rawY - last.rawY);
    const dt = point.t - last.t;
    // Retain point if moved enough or if dwelling in place >= 150ms (captures pauses)
    if (dist < minPixelDelta && dt < 150) {
      return stroke;
    }
  }
  return {
    ...stroke,
    endedAtMs: point.t,
    points: [...stroke.points, point],
  };
}
