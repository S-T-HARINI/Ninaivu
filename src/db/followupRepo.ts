import { db, type StoredFollowUpRecord } from './schema';
import { openRecord, sealRecord } from './encryptedStore';
import type { FollowUpRecord, FollowUpStatus, FollowUpType } from '../types/followup';
import { isOverdue } from '../utils/dateUtils';

export async function saveFollowUpEncrypted(
  dek: CryptoKey,
  record: FollowUpRecord,
): Promise<void> {
  const sealed = await sealRecord(dek, record);
  const stored: StoredFollowUpRecord = {
    id: record.id,
    sessionId: record.sessionId,
    studyId: record.studyId,
    workerId: record.workerId,
    isDemo: record.isDemo,
    type: record.type,
    status: record.status,
    dueDateIso: record.dueDateIso,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    ivBase64: sealed.ivBase64,
    ciphertextBase64: sealed.ciphertextBase64,
  };
  await db.followUps.put(stored);
}

export async function listFollowUpsEncrypted(
  dek: CryptoKey,
  options: { isDemo: boolean; type?: FollowUpType; workerId?: string },
): Promise<FollowUpRecord[]> {
  let rows = await db.followUps.toArray();
  rows = rows.filter((r) => r.isDemo === options.isDemo);
  if (options.type) {
    rows = rows.filter((r) => r.type === options.type);
  }
  if (options.workerId) {
    rows = rows.filter((r) => !r.workerId || r.workerId === options.workerId);
  }

  const list: FollowUpRecord[] = [];
  for (const row of rows) {
    try {
      const dec = await openRecord<FollowUpRecord>(dek, row);
      if (options.workerId && dec.workerId && dec.workerId !== options.workerId) {
        continue;
      }
      list.push(dec);
    } catch {
      // Ignore records from different keys (strict per-worker isolation)
    }
  }

  // Sort overdue pending cases first, then pending by earliest dueDate, then resolved
  return list.sort((a, b) => {
    const aPending = a.status === 'pending';
    const bPending = b.status === 'pending';
    if (aPending !== bPending) return aPending ? -1 : 1;
    const aOver = aPending && isOverdue(a.dueDateIso);
    const bOver = bPending && isOverdue(b.dueDateIso);
    if (aOver !== bOver) return aOver ? -1 : 1;
    return a.dueDateIso.localeCompare(b.dueDateIso);
  });
}

export async function updateFollowUpStatus(
  dek: CryptoKey,
  id: string,
  status: FollowUpStatus,
  notes?: string,
): Promise<FollowUpRecord | null> {
  const existing = await db.followUps.get(id);
  if (!existing) return null;
  const decrypted = await openRecord<FollowUpRecord>(dek, existing);
  const updated: FollowUpRecord = {
    ...decrypted,
    status,
    notes: notes ?? decrypted.notes,
    updatedAt: Date.now(),
  };
  await saveFollowUpEncrypted(dek, updated);
  return updated;
}

export async function getPendingFollowUpCounts(
  isDemoMode: boolean,
  workerId?: string,
): Promise<{
  repeatsDueCount: number;
  referredPendingCount: number;
}> {
  const rows = await db.followUps.toArray();
  const filtered = rows.filter(
    (r) =>
      r.isDemo === isDemoMode &&
      r.status === 'pending' &&
      (!workerId || r.workerId === workerId),
  );
  return {
    repeatsDueCount: filtered.filter((r) => r.type === 'repeat').length,
    referredPendingCount: filtered.filter((r) => r.type === 'referral').length,
  };
}
