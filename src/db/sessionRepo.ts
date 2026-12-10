import { db, type StoredSessionRecord } from './schema';
import { openRecord, sealRecord } from './encryptedStore';
import type { ScreeningSession, SessionState } from '../types/session';
import { isSameLocalDay } from '../utils/dateUtils';

export async function saveSessionEncrypted(
  dek: CryptoKey,
  session: ScreeningSession,
): Promise<void> {
  if (session.isPracticeOnly) {
    // Practice mode must never save participant assessment data
    return;
  }
  const sealed = await sealRecord(dek, session);
  const record: StoredSessionRecord = {
    id: session.id,
    studyId: session.studyId,
    workerId: session.workerId,
    isDemo: session.isDemo,
    state: session.state,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    ivBase64: sealed.ivBase64,
    ciphertextBase64: sealed.ciphertextBase64,
  };
  await db.sessions.put(record);
}

export async function loadSessionEncrypted(
  dek: CryptoKey,
  sessionId: string,
): Promise<ScreeningSession | null> {
  const row = await db.sessions.get(sessionId);
  if (!row) return null;
  return openRecord<ScreeningSession>(dek, row);
}

export async function listSessionsEncrypted(
  dek: CryptoKey,
  options: {
    includeDemo?: boolean;
    onlyDemo?: boolean;
    states?: SessionState[];
    workerId?: string;
  } = {},
): Promise<ScreeningSession[]> {
  let rows = await db.sessions.orderBy('updatedAt').reverse().toArray();
  if (options.onlyDemo) {
    rows = rows.filter((r) => r.isDemo);
  } else if (!options.includeDemo) {
    rows = rows.filter((r) => !r.isDemo);
  }
  if (options.workerId) {
    rows = rows.filter((r) => r.workerId === options.workerId);
  }
  if (options.states && options.states.length > 0) {
    const allowed = new Set(options.states);
    rows = rows.filter((r) => allowed.has(r.state));
  }

  const decrypted: ScreeningSession[] = [];
  for (const row of rows) {
    try {
      decrypted.push(await openRecord<ScreeningSession>(dek, row));
    } catch {
      // Skip records sealed with a different/reset key rather than crashing the list
    }
  }
  return decrypted;
}

export async function listExistingStudyIds(includeDemo: boolean = true): Promise<string[]> {
  const rows = await db.sessions.toArray();
  return rows.filter((r) => includeDemo || !r.isDemo).map((r) => r.studyId);
}

export async function deleteSessionById(sessionId: string): Promise<void> {
  await db.transaction(
    'rw',
    [db.sessions, db.kolamRecords, db.speechRecords, db.results, db.followUps],
    async () => {
      await db.sessions.delete(sessionId);
      await db.kolamRecords.where('sessionId').equals(sessionId).delete();
      await db.speechRecords.where('sessionId').equals(sessionId).delete();
      await db.results.where('sessionId').equals(sessionId).delete();
      await db.followUps.where('sessionId').equals(sessionId).delete();
    },
  );
}

export async function getDashboardSessionCounts(
  isDemoMode: boolean,
  workerId?: string,
): Promise<{
  pausedCount: number;
  todayCount: number;
  lastUpdatedAt: number | null;
}> {
  const all = await db.sessions.toArray();
  const rows = all.filter(
    (r) => r.isDemo === isDemoMode && (!workerId || r.workerId === workerId),
  );

  const pausedCount = rows.filter((r) => r.state === 'paused').length;
  const now = Date.now();
  const todayCount = rows.filter(
    (r) =>
      isSameLocalDay(r.createdAt, now) &&
      (r.state === 'completed' || r.state === 'referred' || r.state === 'follow_up_pending'),
  ).length;
  const lastUpdatedAt =
    rows.length > 0 ? Math.max(...rows.map((r) => r.updatedAt)) : null;

  return { pausedCount, todayCount, lastUpdatedAt };
}
