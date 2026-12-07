const COUNTER_STORAGE_KEY = 'ninaivu_study_counter';

export function generateStudyId(existingIds: string[] = []): string {
  const used = new Set(existingIds);
  let counter = 1;
  try {
    const raw = localStorage.getItem(COUNTER_STORAGE_KEY);
    if (raw) {
      const parsed = Number.parseInt(raw, 10);
      if (Number.isFinite(parsed) && parsed > 0) counter = parsed;
    }
  } catch {
    // Fallback if storage unavailable
  }

  let candidate = `NV-${String(counter).padStart(4, '0')}`;
  while (used.has(candidate)) {
    counter += 1;
    candidate = `NV-${String(counter).padStart(4, '0')}`;
  }

  try {
    localStorage.setItem(COUNTER_STORAGE_KEY, String(counter + 1));
  } catch {
    // Ignore storage error
  }
  return candidate;
}

export function generateSessionUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
