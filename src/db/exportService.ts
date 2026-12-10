import { db } from './schema';
import { listSessionsEncrypted } from './sessionRepo';
import { listFollowUpsEncrypted } from './followupRepo';
import { bytesToBase64, encryptJson } from '../security/crypto';
import { deriveExportKeyFromPassphrase } from '../security/keyDerivation';

export interface EncryptedStudyExportBundle {
  format: 'ninaivu-encrypted-export-v1';
  exportedAtIso: string;
  includesDemoRecords: boolean;
  saltBase64: string;
  ivBase64: string;
  ciphertextBase64: string;
  recordCounts: {
    sessions: number;
    followUps: number;
  };
}

export async function createEncryptedExportBundle(
  dek: CryptoKey,
  exportPassphrase: string,
  includeDemo: boolean = false,
  workerId?: string,
): Promise<EncryptedStudyExportBundle> {
  const sessions = await listSessionsEncrypted(dek, { includeDemo, workerId });
  const realFollowUps = await listFollowUpsEncrypted(dek, { isDemo: false, workerId });
  const demoFollowUps = includeDemo
    ? await listFollowUpsEncrypted(dek, { isDemo: true, workerId })
    : [];
  const followUps = [...realFollowUps, ...demoFollowUps];

  const payload = {
    schemaVersion: 1,
    exportedAtIso: new Date().toISOString(),
    disclaimer: 'Prototype cognitive screening data — not clinically validated.',
    sessions,
    followUps,
  };

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const exportKey = await deriveExportKeyFromPassphrase(exportPassphrase, salt);
  const encrypted = await encryptJson(exportKey, payload);

  return {
    format: 'ninaivu-encrypted-export-v1',
    exportedAtIso: payload.exportedAtIso,
    includesDemoRecords: includeDemo,
    saltBase64: bytesToBase64(salt),
    ivBase64: encrypted.ivBase64,
    ciphertextBase64: encrypted.ciphertextBase64,
    recordCounts: {
      sessions: sessions.length,
      followUps: followUps.length,
    },
  };
}

export async function clearDemoRecords(): Promise<void> {
  await db.transaction(
    'rw',
    [db.sessions, db.kolamRecords, db.speechRecords, db.results, db.followUps],
    async () => {
      const demoSessions = (await db.sessions.toArray()).filter((s) => s.isDemo).map((s) => s.id);
      await db.sessions.bulkDelete(demoSessions);
      const demoKolam = (await db.kolamRecords.toArray()).filter((r) => r.isDemo).map((r) => r.id);
      await db.kolamRecords.bulkDelete(demoKolam);
      const demoSpeech = (await db.speechRecords.toArray()).filter((r) => r.isDemo).map((r) => r.id);
      await db.speechRecords.bulkDelete(demoSpeech);
      const demoRes = (await db.results.toArray()).filter((r) => r.isDemo).map((r) => r.id);
      await db.results.bulkDelete(demoRes);
      const demoFu = (await db.followUps.toArray()).filter((r) => r.isDemo).map((r) => r.id);
      await db.followUps.bulkDelete(demoFu);
    },
  );
}

export async function clearRealScreeningRecords(): Promise<void> {
  await db.transaction(
    'rw',
    [db.sessions, db.kolamRecords, db.speechRecords, db.results, db.followUps],
    async () => {
      const realSessions = (await db.sessions.toArray()).filter((s) => !s.isDemo).map((s) => s.id);
      await db.sessions.bulkDelete(realSessions);
      const realKolam = (await db.kolamRecords.toArray()).filter((r) => !r.isDemo).map((r) => r.id);
      await db.kolamRecords.bulkDelete(realKolam);
      const realSpeech = (await db.speechRecords.toArray()).filter((r) => !r.isDemo).map((r) => r.id);
      await db.speechRecords.bulkDelete(realSpeech);
      const realRes = (await db.results.toArray()).filter((r) => !r.isDemo).map((r) => r.id);
      await db.results.bulkDelete(realRes);
      const realFu = (await db.followUps.toArray()).filter((r) => !r.isDemo).map((r) => r.id);
      await db.followUps.bulkDelete(realFu);
    },
  );
}
