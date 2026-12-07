import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './schema';
import {
  getDashboardSessionCounts,
  listSessionsEncrypted,
  loadSessionEncrypted,
  saveSessionEncrypted,
} from './sessionRepo';
import { createNewScreeningSession } from '../session/sessionStateMachine';

async function makeKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

describe('Encrypted Dexie session repository', () => {
  beforeEach(async () => {
    await db.sessions.clear();
  });

  it('encrypts real screening sessions and isolates practice-only sessions', async () => {
    const dek = await makeKey();
    const real = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-1001',
        age: 70,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: true,
      },
      isDemo: false,
    });
    const practice = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'PRACTICE',
        age: 65,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: false,
      },
      isDemo: true,
      isPracticeOnly: true,
    });

    await saveSessionEncrypted(dek, real);
    await saveSessionEncrypted(dek, practice);

    const rawRow = await db.sessions.get(real.id);
    expect(rawRow?.ciphertextBase64).toBeTruthy();
    expect(rawRow?.ciphertextBase64).not.toContain('NV-1001');

    const loaded = await loadSessionEncrypted(dek, real.id);
    expect(loaded?.studyId).toBe('NV-1001');

    const all = await listSessionsEncrypted(dek, { includeDemo: true });
    expect(all).toHaveLength(1);
  });

  it('counts paused and today completed sessions separately for real vs demo mode', async () => {
    const dek = await makeKey();
    const pausedReal = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-1002',
        age: 68,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: false,
      },
      isDemo: false,
    });
    pausedReal.state = 'paused';
    await saveSessionEncrypted(dek, pausedReal);

    const realCounts = await getDashboardSessionCounts(false);
    const demoCounts = await getDashboardSessionCounts(true);
    expect(realCounts.pausedCount).toBe(1);
    expect(demoCounts.pausedCount).toBe(0);
  });
});
