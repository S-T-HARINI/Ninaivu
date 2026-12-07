import { describe, expect, it } from 'vitest';
import { calculateSixMonthFollowUpIso, isOverdue, isSameLocalDay } from './dateUtils';

describe('Date and follow-up utilities', () => {
  it('calculates 6-month repeat date automatically', () => {
    const jan15 = new Date('2026-01-15T10:00:00Z').getTime();
    const due = calculateSixMonthFollowUpIso(jan15);
    expect(due).toBe('2026-07-15');
  });

  it('detects overdue ISO dates relative to reference timestamp', () => {
    const ref = new Date('2026-12-07T12:00:00Z').getTime();
    expect(isOverdue('2026-12-06', ref)).toBe(true);
    expect(isOverdue('2026-12-07', ref)).toBe(false);
    expect(isOverdue('2027-01-01', ref)).toBe(false);
  });

  it('compares same local calendar day accurately', () => {
    const a = new Date(2026, 11, 7, 9, 0, 0).getTime();
    const b = new Date(2026, 11, 7, 21, 30, 0).getTime();
    const c = new Date(2026, 11, 8, 9, 0, 0).getTime();
    expect(isSameLocalDay(a, b)).toBe(true);
    expect(isSameLocalDay(a, c)).toBe(false);
  });
});
