import { describe, expect, it } from 'vitest';
import { appendPointToStroke, createStroke, mapPointerType } from './strokeCapture';

describe('Pointer Events stroke capture helpers', () => {
  it('maps pointerType safely', () => {
    expect(mapPointerType('touch')).toBe('touch');
    expect(mapPointerType('pen')).toBe('pen');
    expect(mapPointerType('mouse')).toBe('mouse');
    expect(mapPointerType(undefined)).toBe('unknown');
  });

  it('filters redundant micro-jitter unless dwelling >= 150ms', () => {
    const p0 = { strokeId: 1, x: 0.2, y: 0.2, rawX: 20, rawY: 20, t: 0, pressure: 0.5, pointerType: 'pen' as const };
    let s = createStroke(1, p0);
    // Tiny move + short dt => ignored
    s = appendPointToStroke(s, { ...p0, rawX: 20.5, t: 20 });
    expect(s.points).toHaveLength(1);
    // Tiny move + long dwell (>= 150ms) => kept to record pause
    s = appendPointToStroke(s, { ...p0, rawX: 20.5, t: 250 });
    expect(s.points).toHaveLength(2);
  });
});
