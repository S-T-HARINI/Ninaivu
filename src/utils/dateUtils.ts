export function calculateSixMonthFollowUpIso(fromMs: number = Date.now()): string {
  const d = new Date(fromMs);
  const targetMonth = d.getMonth() + 6;
  d.setMonth(targetMonth);
  return d.toISOString().slice(0, 10);
}

export function isOverdue(dueDateIso: string, nowMs: number = Date.now()): boolean {
  const todayIso = new Date(nowMs).toISOString().slice(0, 10);
  return dueDateIso < todayIso;
}

export function isSameLocalDay(tsMs: number, referenceMs: number = Date.now()): boolean {
  const a = new Date(tsMs);
  const b = new Date(referenceMs);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatShortDate(isoOrMs: string | number): string {
  const d = typeof isoOrMs === 'number' ? new Date(isoOrMs) : new Date(`${isoOrMs}T00:00:00`);
  if (Number.isNaN(d.getTime())) return String(isoOrMs);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimeShort(tsMs: number): string {
  return new Date(tsMs).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
}
