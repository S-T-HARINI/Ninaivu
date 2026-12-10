import { db } from './schema';
import { openRecord } from './encryptedStore';
import { decryptBytes } from '../security/crypto';
import { importAesKeyFromBytes, normalizeWorkerIdOrFallback } from '../security/officerHelpers';
import { listWorkersForOfficer } from './workerRepo';
import type { FollowUpRecord, FollowUpStatus, FollowUpType } from '../types/followup';
import type { ScreeningResult, TrafficLight } from '../types/scoring';
import type { ScreeningSession, SessionState } from '../types/session';
import type { WorkerAccount } from '../types/worker';

export interface OfficerScreeningSummaryItem {
  sessionId: string;
  studyId: string;
  workerId: string;
  workerName?: string;
  workerLabel: string;
  isLegacyUnassigned: boolean;
  isDemo: boolean;
  state: SessionState;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  classification?: TrafficLight;
  totalScore100?: number;
  productScore82?: number;
  processScore18?: number;
  familyScore?: number | null;
  followUpType?: FollowUpType;
  followUpStatus?: FollowUpStatus;
  /** Non-null when decrypted via Officer Keyring */
  session: ScreeningSession | null;
  result: ScreeningResult | null;
  followUp: FollowUpRecord | null;
  decryptionUnavailable: boolean;
}

export interface WorkerMetricsSummary {
  completedCount: number;
  referredCount: number;
  repeatDueCount: number;
}

export interface OfficerDashboardData {
  totalScreened: number;
  uniqueParticipantCount: number;
  totalReferred: number;
  repeatDue: number;
  activeWorkers: number;
  totalWorkers: number;
  workers: WorkerAccount[];
  workerStats: Record<string, WorkerMetricsSummary>;
  records: OfficerScreeningSummaryItem[];
}

function isCompletedSessionState(state: SessionState, completedAt?: number): boolean {
  return (
    state === 'completed' ||
    state === 'referred' ||
    state === 'follow_up_pending' ||
    Boolean(completedAt)
  );
}

export async function loadOfficerDashboardData(
  officerId: string,
  officerKeyringKey: CryptoKey | null,
): Promise<OfficerDashboardData> {
  const officer = await db.workers.get(normalizeWorkerIdOrFallback(officerId));
  if (!officer || officer.role !== 'phc_officer' || officer.isActive === false) {
    throw new Error('Unauthorized: PHC Medical Officer access required.');
  }

  const isDemoScope = Boolean(officer.isDemoAccount);
  const scope: 'demo' | 'real' = isDemoScope ? 'demo' : 'real';

  const workers = await listWorkersForOfficer(officer.workerId);
  const workerById = new Map<string, WorkerAccount>();
  for (const w of workers) {
    workerById.set(w.workerId, w);
  }

  // Decrypt all worker DEKs in scope using the unlocked Officer Keyring Key
  const deksByWorkerId = new Map<string, CryptoKey>();
  if (officerKeyringKey) {
    const escrows = (await db.workerEscrowKeys.toArray()).filter((e) => e.scope === scope);
    for (const esc of escrows) {
      try {
        const rawDek = await decryptBytes(officerKeyringKey, {
          ivBase64: esc.ivBase64,
          ciphertextBase64: esc.ciphertextBase64,
        });
        deksByWorkerId.set(esc.workerId, await importAesKeyFromBytes(rawDek));
      } catch {
        // Ignore individual damaged escrow entries safely
      }
    }
  }

  const allSessions = (await db.sessions.orderBy('updatedAt').reverse().toArray()).filter(
    (s) => Boolean(s.isDemo) === isDemoScope,
  );
  const allFollowUps = (await db.followUps.toArray()).filter(
    (f) => Boolean(f.isDemo) === isDemoScope,
  );
  const allResults = (await db.results.toArray()).filter(
    (r) => Boolean(r.isDemo) === isDemoScope,
  );

  const followUpRowBySession = new Map<string, (typeof allFollowUps)[number]>();
  for (const fu of allFollowUps) {
    const existing = followUpRowBySession.get(fu.sessionId);
    if (!existing || fu.updatedAt >= existing.updatedAt) {
      followUpRowBySession.set(fu.sessionId, fu);
    }
  }

  const resultRowBySession = new Map<string, (typeof allResults)[number]>();
  for (const res of allResults) {
    resultRowBySession.set(res.sessionId, res);
  }

  const seenSessionIds = new Set<string>();
  const records: OfficerScreeningSummaryItem[] = [];
  const workerStats: Record<string, WorkerMetricsSummary> = {};
  for (const w of workers) {
    workerStats[w.workerId] = { completedCount: 0, referredCount: 0, repeatDueCount: 0 };
  }

  const tryDecryptWithWorkerKeys = async <T>(
    preferredWorkerId: string | undefined,
    row: { ivBase64: string; ciphertextBase64: string },
  ): Promise<T | null> => {
    const preferredKey = preferredWorkerId ? deksByWorkerId.get(preferredWorkerId) : undefined;
    if (preferredKey) {
      try {
        return await openRecord<T>(preferredKey, row);
      } catch {
        // Fallback below
      }
    }
    for (const [wid, key] of deksByWorkerId.entries()) {
      if (wid === preferredWorkerId) continue;
      try {
        return await openRecord<T>(key, row);
      } catch {
        // Try next key in scope
      }
    }
    return null;
  };

  for (const row of allSessions) {
    if (seenSessionIds.has(row.id)) continue;
    seenSessionIds.add(row.id);

    const matchedWorker = row.workerId ? workerById.get(row.workerId) : undefined;
    const isLegacyUnassigned = !row.workerId || !matchedWorker;

    const decryptedSession = await tryDecryptWithWorkerKeys<ScreeningSession>(row.workerId, row);
    const fuRow = followUpRowBySession.get(row.id);
    const decryptedFollowUp = fuRow
      ? await tryDecryptWithWorkerKeys<FollowUpRecord>(row.workerId, fuRow)
      : null;

    let result: ScreeningResult | null = decryptedSession?.result ?? null;
    if (!result) {
      const resRow = resultRowBySession.get(row.id);
      if (resRow) {
        result = await tryDecryptWithWorkerKeys<ScreeningResult>(row.workerId, resRow);
      }
    }

    const effectiveName = matchedWorker?.fullName ?? decryptedSession?.workerNameSnapshot;
    const workerLabel = isLegacyUnassigned
      ? 'Legacy / Unassigned'
      : effectiveName
        ? `${effectiveName} (${matchedWorker.workerId})`
        : matchedWorker.workerId;

    const item: OfficerScreeningSummaryItem = {
      sessionId: row.id,
      studyId: row.studyId,
      workerId: row.workerId || '',
      workerName: effectiveName,
      workerLabel,
      isLegacyUnassigned,
      isDemo: Boolean(row.isDemo),
      state: decryptedSession?.state ?? row.state,
      createdAt: decryptedSession?.createdAt ?? row.createdAt,
      updatedAt: decryptedSession?.updatedAt ?? row.updatedAt,
      completedAt: decryptedSession?.completedAt,
      classification: result?.trafficLight,
      totalScore100: result?.participantScore,
      productScore82: result?.productScore,
      processScore18: result?.processIndex ?? undefined,
      familyScore: result?.familyScore,
      followUpType: decryptedFollowUp?.type ?? fuRow?.type,
      followUpStatus: decryptedFollowUp?.status ?? fuRow?.status,
      session: decryptedSession,
      result,
      followUp: decryptedFollowUp,
      decryptionUnavailable: decryptedSession === null,
    };
    records.push(item);

    const isCompleted = isCompletedSessionState(item.state, item.completedAt);
    const isReferred =
      item.followUpType === 'referral' ||
      item.state === 'referred' ||
      item.classification === 'red';
    const isRepeatDue =
      (item.followUpType === 'repeat' && item.followUpStatus === 'pending') ||
      (!item.followUpType && item.classification === 'amber' && item.state === 'completed');

    if (matchedWorker) {
      const bucket = workerStats[matchedWorker.workerId];
      if (isCompleted) bucket.completedCount += 1;
      if (isReferred) bucket.referredCount += 1;
      if (isRepeatDue) bucket.repeatDueCount += 1;
    }
  }

  const completedItems = records.filter((r) => isCompletedSessionState(r.state, r.completedAt));
  const uniqueParticipantCount = new Set(completedItems.map((r) => r.studyId)).size;

  const totalReferred = records.filter(
    (r) =>
      r.followUpType === 'referral' ||
      r.state === 'referred' ||
      r.classification === 'red',
  ).length;

  const repeatDue = records.filter(
    (r) =>
      (r.followUpType === 'repeat' && r.followUpStatus === 'pending') ||
      (!r.followUpType && r.classification === 'amber' && r.state === 'completed'),
  ).length;

  return {
    totalScreened: completedItems.length,
    uniqueParticipantCount,
    totalReferred,
    repeatDue,
    activeWorkers: workers.filter((w) => w.isActive !== false).length,
    totalWorkers: workers.length,
    workers,
    workerStats,
    records,
  };
}
