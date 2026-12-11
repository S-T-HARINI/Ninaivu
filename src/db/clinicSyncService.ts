import {
  db,
  type StoredEncryptedItem,
  type StoredFollowUpRecord,
  type StoredSessionRecord,
} from './schema';
import { bytesToBase64, decryptJson, encryptJson } from '../security/crypto';
import {
  deriveExportKeyFromPassphrase,
  getOrCreateDeviceSecret,
  type OfficerKeyringRecord,
  type WorkerEscrowKeyRecord,
  type WrappedWorkerKey,
} from '../security/keyDerivation';
import type { ScoringConfig } from '../types/scoring';
import type { AppSettings, WorkerAccount } from '../types/worker';

const DEVICE_SECRET_STORAGE_KEY = 'ninaivu_device_kdf_secret_v1';

export interface EncryptedClinicSyncBundle {
  format: 'ninaivu-clinic-sync-v1';
  exportedAtIso: string;
  saltBase64: string;
  ivBase64: string;
  ciphertextBase64: string;
  counts: {
    accounts: number;
    sessions: number;
    followUps: number;
  };
}

interface ClinicSyncPayload {
  schemaVersion: 1;
  exportedAtIso: string;
  deviceSecretBase64: string;
  workers: WorkerAccount[];
  wrappedKeys: WrappedWorkerKey[];
  officerKeyrings: OfficerKeyringRecord[];
  workerEscrowKeys: WorkerEscrowKeyRecord[];
  sessions: StoredSessionRecord[];
  kolamRecords: StoredEncryptedItem[];
  speechRecords: StoredEncryptedItem[];
  results: StoredEncryptedItem[];
  followUps: StoredFollowUpRecord[];
  scoringConfigs: ScoringConfig[];
  settings: AppSettings[];
}

export async function exportEncryptedClinicSyncBundle(
  passphrase: string,
): Promise<EncryptedClinicSyncBundle> {
  if (passphrase.trim().length < 6) {
    throw new Error('Passphrase must be at least 6 characters.');
  }

  const deviceSecret = getOrCreateDeviceSecret();
  const payload: ClinicSyncPayload = {
    schemaVersion: 1,
    exportedAtIso: new Date().toISOString(),
    deviceSecretBase64: bytesToBase64(deviceSecret),
    workers: await db.workers.toArray(),
    wrappedKeys: await db.wrappedKeys.toArray(),
    officerKeyrings: await db.officerKeyrings.toArray(),
    workerEscrowKeys: await db.workerEscrowKeys.toArray(),
    sessions: await db.sessions.toArray(),
    kolamRecords: await db.kolamRecords.toArray(),
    speechRecords: await db.speechRecords.toArray(),
    results: await db.results.toArray(),
    followUps: await db.followUps.toArray(),
    scoringConfigs: await db.scoringConfigs.toArray(),
    settings: await db.settings.toArray(),
  };

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveExportKeyFromPassphrase(passphrase.trim(), salt);
  const encrypted = await encryptJson(key, payload);

  return {
    format: 'ninaivu-clinic-sync-v1',
    exportedAtIso: payload.exportedAtIso,
    saltBase64: bytesToBase64(salt),
    ivBase64: encrypted.ivBase64,
    ciphertextBase64: encrypted.ciphertextBase64,
    counts: {
      accounts: payload.workers.length,
      sessions: payload.sessions.length,
      followUps: payload.followUps.length,
    },
  };
}

export async function importEncryptedClinicSyncBundle(
  rawJsonText: string,
  passphrase: string,
): Promise<{ accounts: number; sessions: number; followUps: number }> {
  let parsed: EncryptedClinicSyncBundle;
  try {
    parsed = JSON.parse(rawJsonText) as EncryptedClinicSyncBundle;
  } catch {
    throw new Error('Selected file is not valid JSON.');
  }

  if (parsed?.format !== 'ninaivu-clinic-sync-v1' || !parsed.saltBase64 || !parsed.ivBase64) {
    throw new Error('Unsupported sync file format.');
  }

  const saltBytes = Uint8Array.from(atob(parsed.saltBase64), (c) => c.charCodeAt(0));
  const key = await deriveExportKeyFromPassphrase(passphrase.trim(), saltBytes);

  let payload: ClinicSyncPayload;
  try {
    payload = await decryptJson<ClinicSyncPayload>(key, {
      ivBase64: parsed.ivBase64,
      ciphertextBase64: parsed.ciphertextBase64,
    });
  } catch {
    throw new Error('Incorrect passphrase or corrupted sync file.');
  }

  try {
    localStorage.setItem(DEVICE_SECRET_STORAGE_KEY, payload.deviceSecretBase64);
  } catch {
    // Ignore storage restriction
  }

  await db.transaction(
    'rw',
    [
      db.workers,
      db.wrappedKeys,
      db.officerKeyrings,
      db.workerEscrowKeys,
      db.sessions,
      db.kolamRecords,
      db.speechRecords,
      db.results,
      db.followUps,
      db.scoringConfigs,
      db.settings,
    ],
    async () => {
      if (payload.workers.length) await db.workers.bulkPut(payload.workers);
      if (payload.wrappedKeys.length) await db.wrappedKeys.bulkPut(payload.wrappedKeys);
      if (payload.officerKeyrings.length) await db.officerKeyrings.bulkPut(payload.officerKeyrings);
      if (payload.workerEscrowKeys.length) await db.workerEscrowKeys.bulkPut(payload.workerEscrowKeys);
      if (payload.sessions.length) await db.sessions.bulkPut(payload.sessions);
      if (payload.kolamRecords.length) await db.kolamRecords.bulkPut(payload.kolamRecords);
      if (payload.speechRecords.length) await db.speechRecords.bulkPut(payload.speechRecords);
      if (payload.results.length) await db.results.bulkPut(payload.results);
      if (payload.followUps.length) await db.followUps.bulkPut(payload.followUps);
      if (payload.scoringConfigs.length) await db.scoringConfigs.bulkPut(payload.scoringConfigs);
      if (payload.settings.length) await db.settings.bulkPut(payload.settings);
    },
  );

  return {
    accounts: payload.workers.length,
    sessions: payload.sessions.length,
    followUps: payload.followUps.length,
  };
}
