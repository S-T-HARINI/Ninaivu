import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './schema';
import {
  listFollowUpsEncrypted,
  saveFollowUpEncrypted,
  updateFollowUpStatus,
} from './followupRepo';

async function makeKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

describe('Follow-up repository overdue sorting and status persistence', () => {
  beforeEach(async () => {
    await db.followUps.clear();
  });

  it('sorts overdue pending records first and persists status transitions', async () => {
    const dek = await makeKey();
    const now = Date.now();

    await saveFollowUpEncrypted(dek, {
      id: 'fu-future',
      sessionId: 's1',
      studyId: 'NV-0002',
      isDemo: false,
      type: 'repeat',
      status: 'pending',
      dueDateIso: '2099-01-01',
      createdAt: now,
      updatedAt: now,
      reasonSummaryEn: 'Future repeat',
      reasonSummaryTa: 'மறு பரிசோதனை',
    });

    await saveFollowUpEncrypted(dek, {
      id: 'fu-overdue',
      sessionId: 's2',
      studyId: 'NV-0001',
      isDemo: false,
      type: 'repeat',
      status: 'pending',
      dueDateIso: '2020-01-01',
      createdAt: now,
      updatedAt: now,
      reasonSummaryEn: 'Overdue repeat',
      reasonSummaryTa: 'காலதாமதம்',
    });

    const list = await listFollowUpsEncrypted(dek, { isDemo: false, type: 'repeat' });
    expect(list.map((r) => r.studyId)).toEqual(['NV-0001', 'NV-0002']);

    await updateFollowUpStatus(dek, 'fu-overdue', 'repeat_completed');
    const updatedList = await listFollowUpsEncrypted(dek, { isDemo: false, type: 'repeat' });
    expect(updatedList[0].studyId).toBe('NV-0002');
    expect(updatedList[1].status).toBe('repeat_completed');
  });
});
