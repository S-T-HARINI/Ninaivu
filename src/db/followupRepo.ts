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
  options: { isDemo: boolean; type?: FollowUpType },
): Promise<FollowUpRecord[]> {
  let rows = await db.followUps.toArray();
  rows = rows.filter((r) => r.isDemo === options.isDemo);
  if (options.type) {
    rows = rows.filter((r) => r.type === options.type);
  }

  const list: FollowUpRecord[] = [];
  for (const row of rows) {
    try {
      list.push(await openRecord<FollowUpRecord>(dek, row));
    } catch {
      // Ignore records from different keys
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

export async function getPendingFollowUpCounts(isDemoMode: boolean): Promise<{
  repeatsDueCount: number;
  referredPendingCount: number;
}> {
  const rows = await db.followUps.toArray();
  const filtered = rows.filter((r) => r.isDemo === isDemoMode && r.status === 'pending');
  return {
    repeatsDueCount: filtered.filter((r) => r.type === 'repeat').length,
    referredPendingCount: filtered.filter((r) => r.type === 'referral').length,
  };
}
