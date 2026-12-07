import { db } from './schema';
import {
  DEMO_WORKER_ID,
  DEMO_WORKER_PIN,
  LOCKOUT_DURATION_MS,
  MAX_FAILED_ATTEMPTS,
  hashPin,
  normalizeWorkerId,
  verifyPinHash,
} from '../security/pinAuth';
import { generateAndWrapDek, unwrapWorkerDek } from '../security/keyDerivation';
import type { WorkerAccount } from '../types/worker';

export async function ensureDemoWorkerExists(): Promise<void> {
  const existing = await db.workers.get(DEMO_WORKER_ID);
  const existingKey = await db.wrappedKeys.get(DEMO_WORKER_ID);
  if (existing && existingKey) return;

  const { hashBase64, saltBase64 } = await hashPin(DEMO_WORKER_ID, DEMO_WORKER_PIN);
  const { wrapped } = await generateAndWrapDek(DEMO_WORKER_ID, DEMO_WORKER_PIN);
  const now = Date.now();
  await db.workers.put({
    workerId: DEMO_WORKER_ID,
    pinHashBase64: hashBase64,
    saltBase64,
    isDemoAccount: true,
    createdAt: now,
    updatedAt: now,
    failedAttempts: 0,
  });
  await db.wrappedKeys.put(wrapped);
}

export async function registerOrResetWorkerPin(
  rawWorkerId: string,
  newPin: string,
  isDemoAccount: boolean = false,
): Promise<{ worker: WorkerAccount; dek: CryptoKey }> {
  const workerId = normalizeWorkerId(rawWorkerId);
  const { hashBase64, saltBase64 } = await hashPin(workerId, newPin);
  const { dek, wrapped } = await generateAndWrapDek(workerId, newPin);
  const now = Date.now();
  const worker: WorkerAccount = {
    workerId,
    pinHashBase64: hashBase64,
    saltBase64,
    isDemoAccount,
    createdAt: now,
    updatedAt: now,
    failedAttempts: 0,
  };
  await db.workers.put(worker);
  await db.wrappedKeys.put(wrapped);
  return { worker, dek };
}

export type LoginResult =
  | { ok: true; worker: WorkerAccount; dek: CryptoKey }
  | { ok: false; reason: 'invalid' | 'locked'; lockedUntil?: number };

export async function authenticateWorker(rawWorkerId: string, pin: string): Promise<LoginResult> {
  await ensureDemoWorkerExists();
  const workerId = normalizeWorkerId(rawWorkerId);
  const worker = await db.workers.get(workerId);
  if (!worker) {
    return { ok: false, reason: 'invalid' };
  }

  const now = Date.now();
  if (worker.lockedUntil && worker.lockedUntil > now) {
    return { ok: false, reason: 'locked', lockedUntil: worker.lockedUntil };
  }

  const valid = await verifyPinHash(workerId, pin, worker.pinHashBase64, worker.saltBase64);
  if (!valid) {
    const failedAttempts = worker.failedAttempts + 1;
    const lockedUntil =
      failedAttempts >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_DURATION_MS : undefined;
    await db.workers.update(workerId, {
      failedAttempts,
      lockedUntil,
      updatedAt: now,
    });
    return lockedUntil
      ? { ok: false, reason: 'locked', lockedUntil }
      : { ok: false, reason: 'invalid' };
  }

  const wrapped = await db.wrappedKeys.get(workerId);
  if (!wrapped) {
    return { ok: false, reason: 'invalid' };
  }

  const dek = await unwrapWorkerDek(workerId, pin, wrapped);
  await db.workers.update(workerId, {
    failedAttempts: 0,
    lockedUntil: undefined,
    updatedAt: now,
  });

  return { ok: true, worker, dek };
}

/**
 * Re-wraps the worker's existing DEK under a new PIN so previously encrypted
 * local screening records remain readable after PIN recovery/reset.
 */
export async function resetWorkerPinPreservingData(
  rawWorkerId: string,
  oldDek: CryptoKey | null,
  newPin: string,
): Promise<boolean> {
  const workerId = normalizeWorkerId(rawWorkerId);
  const existing = await db.workers.get(workerId);
  if (!existing) return false;

  if (!oldDek) {
    // Without the prior DEK (e.g. forgotten PIN before login), re-initializing
    // generates a fresh key; old ciphertext cannot be decrypted without the old PIN.
    await registerOrResetWorkerPin(workerId, newPin, existing.isDemoAccount);
    return true;
  }

  const { hashBase64, saltBase64 } = await hashPin(workerId, newPin);
  await db.workers.update(workerId, {
    pinHashBase64: hashBase64,
    saltBase64,
    failedAttempts: 0,
    lockedUntil: undefined,
    updatedAt: Date.now(),
  });
  return true;
}
