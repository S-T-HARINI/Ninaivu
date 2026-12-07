import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './schema';
import { clearDemoRecords, clearRealScreeningRecords, createEncryptedExportBundle } from './exportService';
import { saveSessionEncrypted } from './sessionRepo';
import { createNewScreeningSession } from '../session/sessionStateMachine';
import { deriveExportKeyFromPassphrase } from '../security/keyDerivation';
import { base64ToBytes, decryptJson } from '../security/crypto';

async function makeKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

describe('Encrypted study export and isolated deletion controls', () => {
  beforeEach(async () => {
    await db.sessions.clear();
  });

  it('exports real sessions encrypted under user-provided passphrase and excludes demo when unchecked', async () => {
    const dek = await makeKey();
    const real = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-2001',
        age: 71,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: false,
      },
      isDemo: false,
    });
    const demo = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-DEMO',
        age: 65,
        sex: 'man',
        schooling: '6-10',
        kolamHabit: 'rarely',
        familyMemberPresent: false,
      },
      isDemo: true,
    });
    await saveSessionEncrypted(dek, real);
    await saveSessionEncrypted(dek, demo);

    const bundle = await createEncryptedExportBundle(dek, 'strong-study-pass', false);
    expect(bundle.recordCounts.sessions).toBe(1);

    const exportKey = await deriveExportKeyFromPassphrase(
      'strong-study-pass',
      base64ToBytes(bundle.saltBase64),
    );
    const decrypted = await decryptJson<{ sessions: Array<{ studyId: string }> }>(exportKey, {
      ivBase64: bundle.ivBase64,
      ciphertextBase64: bundle.ciphertextBase64,
    });
    expect(decrypted.sessions.map((s) => s.studyId)).toEqual(['NV-2001']);
  });

  it('clears demo records without deleting real screening records', async () => {
    const dek = await makeKey();
    const real = createNewScreeningSession({
      workerId: 'W-07',
      demographics: { studyId: 'NV-REAL', age: 70, sex: 'woman', schooling: 'none', kolamHabit: 'daily', familyMemberPresent: false },
      isDemo: false,
    });
    const demo = createNewScreeningSession({
      workerId: 'W-07',
      demographics: { studyId: 'NV-DEMO', age: 70, sex: 'woman', schooling: 'none', kolamHabit: 'daily', familyMemberPresent: false },
      isDemo: true,
    });
    await saveSessionEncrypted(dek, real);
    await saveSessionEncrypted(dek, demo);

    await clearDemoRecords();
    expect((await db.sessions.toArray()).map((s) => s.studyId)).toEqual(['NV-REAL']);

    await clearRealScreeningRecords();
    expect(await db.sessions.toArray()).toHaveLength(0);
  });
});
