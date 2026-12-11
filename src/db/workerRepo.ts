import { db } from './schema';
import {
  DEMO_OFFICER_ID,
  DEMO_OFFICER_PASSWORD,
  DEMO_WORKER_ID,
  DEMO_WORKER_PIN,
  LOCKOUT_DURATION_MS,
  MAX_FAILED_ATTEMPTS,
  hashPin,
  isValidPassword,
  normalizeWorkerId,
  verifyPinHash,
} from '../security/pinAuth';
import {
  generateAndWrapDek,
  generateAndWrapDekWithRaw,
  importAesKeyFromBytes,
  rewrapRawDek,
  unwrapRawDekBytes,
  unwrapWorkerDek,
} from '../security/keyDerivation';
import { decryptBytes, encryptBytes } from '../security/crypto';
import type { UserRole, WorkerAccount } from '../types/worker';

let demoInitPromise: Promise<void> | null = null;

async function ensureDemoScopeKeyAndAccounts(): Promise<void> {
  const now = Date.now();
  const existingOfficer = await db.workers.get(DEMO_OFFICER_ID);
  const existingOfficerWrapped = await db.wrappedKeys.get(DEMO_OFFICER_ID);
  let demoOfficerDek: CryptoKey;

  if (existingOfficer && existingOfficerWrapped) {
    demoOfficerDek = await unwrapWorkerDek(
      DEMO_OFFICER_ID,
      DEMO_OFFICER_PASSWORD,
      existingOfficerWrapped,
    );
  } else {
    const { hashBase64, saltBase64 } = await hashPin(DEMO_OFFICER_ID, DEMO_OFFICER_PASSWORD);
    const { dek, wrapped } = await generateAndWrapDek(DEMO_OFFICER_ID, DEMO_OFFICER_PASSWORD);
    demoOfficerDek = dek;
    await db.workers.put({
      workerId: DEMO_OFFICER_ID,
      role: 'phc_officer',
      fullName: 'Dr. Kavitha (Demo Officer)',
      isActive: true,
      isDemoAccount: true,
      createdAt: now,
      updatedAt: now,
      failedAttempts: 0,
      pinHashBase64: hashBase64,
      saltBase64,
    });
    await db.wrappedKeys.put(wrapped);
  }

  let demoScopeKey: CryptoKey;
  const existingKeyring = await db.officerKeyrings.get(DEMO_OFFICER_ID);
  if (existingKeyring) {
    const rawScope = await decryptBytes(demoOfficerDek, {
      ivBase64: existingKeyring.ivBase64,
      ciphertextBase64: existingKeyring.ciphertextBase64,
    });
    demoScopeKey = await importAesKeyFromBytes(rawScope);
  } else {
    const rawScope = crypto.getRandomValues(new Uint8Array(32));
    demoScopeKey = await importAesKeyFromBytes(rawScope);
    const sealedScope = await encryptBytes(demoOfficerDek, rawScope);
    await db.officerKeyrings.put({
      id: DEMO_OFFICER_ID,
      scope: 'demo',
      ivBase64: sealedScope.ivBase64,
      ciphertextBase64: sealedScope.ciphertextBase64,
      updatedAt: now,
    });
  }

  const existingWorker = await db.workers.get(DEMO_WORKER_ID);
  const existingWorkerWrapped = await db.wrappedKeys.get(DEMO_WORKER_ID);
  const existingEscrow = await db.workerEscrowKeys.get(DEMO_WORKER_ID);

  if (!existingWorker || !existingWorkerWrapped) {
    const { hashBase64, saltBase64 } = await hashPin(DEMO_WORKER_ID, DEMO_WORKER_PIN);
    const { rawDek, wrapped } = await generateAndWrapDekWithRaw(DEMO_WORKER_ID, DEMO_WORKER_PIN);
    const escrowed = await encryptBytes(demoScopeKey, rawDek);
    await db.workers.put({
      workerId: DEMO_WORKER_ID,
      role: 'health_worker',
      fullName: 'Anitha (Demo Worker)',
      age: 34,
      isActive: true,
      createdByOfficerId: DEMO_OFFICER_ID,
      isDemoAccount: true,
      createdAt: now,
      updatedAt: now,
      failedAttempts: 0,
      pinHashBase64: hashBase64,
      saltBase64,
    });
    await db.wrappedKeys.put(wrapped);
    await db.workerEscrowKeys.put({
      workerId: DEMO_WORKER_ID,
      scope: 'demo',
      ivBase64: escrowed.ivBase64,
      ciphertextBase64: escrowed.ciphertextBase64,
      updatedAt: now,
    });
  } else {
    if (!existingWorker.role || existingWorker.isActive === undefined) {
      await db.workers.update(DEMO_WORKER_ID, {
        role: 'health_worker',
        fullName: existingWorker.fullName ?? 'Anitha (Demo Worker)',
        isActive: existingWorker.isActive ?? true,
        createdByOfficerId: existingWorker.createdByOfficerId ?? DEMO_OFFICER_ID,
      });
    }
    if (!existingEscrow) {
      try {
        const rawDek = await unwrapRawDekBytes(
          DEMO_WORKER_ID,
          DEMO_WORKER_PIN,
          existingWorkerWrapped,
        );
        const escrowed = await encryptBytes(demoScopeKey, rawDek);
        await db.workerEscrowKeys.put({
          workerId: DEMO_WORKER_ID,
          scope: 'demo',
          ivBase64: escrowed.ivBase64,
          ciphertextBase64: escrowed.ciphertextBase64,
          updatedAt: now,
        });
      } catch {
        // Ignore if demo account key was customized
      }
    }
  }
}

export async function ensureDemoWorkerExists(): Promise<void> {
  if (!demoInitPromise) {
    demoInitPromise = ensureDemoScopeKeyAndAccounts().finally(() => {
      demoInitPromise = null;
    });
  }
  await demoInitPromise;
}

export async function ensureDemoAccountsExist(): Promise<void> {
  await ensureDemoWorkerExists();
}

export async function hasRealOfficerRegistered(): Promise<boolean> {
  const all = await db.workers.toArray();
  return all.some((w) => w.role === 'phc_officer' && !w.isDemoAccount);
}

export async function setupFirstRealOfficer(params: {
  officerId: string;
  fullName: string;
  password: string;
}): Promise<
  | { ok: true; officer: WorkerAccount; dek: CryptoKey; officerKeyringKey: CryptoKey }
  | { ok: false; error: string }
> {
  await ensureDemoWorkerExists();
  if (await hasRealOfficerRegistered()) {
    return {
      ok: false,
      error: 'A PHC Medical Officer account is already registered on this device.',
    };
  }

  const officerId = normalizeWorkerId(params.officerId);
  const fullName = params.fullName.trim();
  if (!officerId || officerId.length < 2) {
    return { ok: false, error: 'Enter a valid Officer User ID.' };
  }
  if (officerId === DEMO_OFFICER_ID || officerId === DEMO_WORKER_ID) {
    return { ok: false, error: 'This ID is reserved for hackathon demo mode.' };
  }
  if (await db.workers.get(officerId)) {
    return { ok: false, error: 'This User ID already exists.' };
  }
  if (fullName.length < 2) {
    return { ok: false, error: 'Enter the officer full name.' };
  }
  if (!isValidPassword(params.password)) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const now = Date.now();
  const { hashBase64, saltBase64 } = await hashPin(officerId, params.password);
  const { dek, wrapped } = await generateAndWrapDek(officerId, params.password);

  const rawScopeKey = crypto.getRandomValues(new Uint8Array(32));
  const officerKeyringKey = await importAesKeyFromBytes(rawScopeKey);
  const sealedScope = await encryptBytes(dek, rawScopeKey);

  const officer: WorkerAccount = {
    workerId: officerId,
    role: 'phc_officer',
    fullName,
    isActive: true,
    isDemoAccount: false,
    createdAt: now,
    updatedAt: now,
    failedAttempts: 0,
    pinHashBase64: hashBase64,
    saltBase64,
  };

  await db.transaction(
    'rw',
    [db.workers, db.wrappedKeys, db.officerKeyrings],
    async () => {
      await db.workers.put(officer);
      await db.wrappedKeys.put(wrapped);
      await db.officerKeyrings.put({
        id: officerId,
        scope: 'real',
        ivBase64: sealedScope.ivBase64,
        ciphertextBase64: sealedScope.ciphertextBase64,
        updatedAt: now,
      });
    },
  );

  return { ok: true, officer, dek, officerKeyringKey };
}

export async function registerOrResetWorkerPin(
  rawWorkerId: string,
  newPin: string,
  isDemoAccount: boolean = false,
): Promise<{ worker: WorkerAccount; dek: CryptoKey }> {
  const workerId = normalizeWorkerId(rawWorkerId);
  const existing = await db.workers.get(workerId);
  const { hashBase64, saltBase64 } = await hashPin(workerId, newPin);
  const { dek, wrapped } = await generateAndWrapDek(workerId, newPin);
  const now = Date.now();
  const worker: WorkerAccount = {
    workerId,
    role: existing?.role ?? 'health_worker',
    fullName: existing?.fullName,
    age: existing?.age,
    isActive: existing?.isActive ?? true,
    createdByOfficerId: existing?.createdByOfficerId,
    isDemoAccount,
    pinHashBase64: hashBase64,
    saltBase64,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    failedAttempts: 0,
  };
  await db.workers.put(worker);
  await db.wrappedKeys.put(wrapped);
  return { worker, dek };
}

export type LoginFailureReason =
  | 'not_found'
  | 'wrong_password'
  | 'wrong_role'
  | 'deactivated'
  | 'locked'
  | 'invalid';

export type LoginResult =
  | {
      ok: true;
      worker: WorkerAccount;
      role: UserRole;
      dek: CryptoKey;
      officerKeyringKey?: CryptoKey;
    }
  | { ok: false; reason: LoginFailureReason; lockedUntil?: number };

export async function authenticateWorker(
  rawWorkerId: string,
  secret: string,
  expectedRole?: UserRole,
): Promise<LoginResult> {
  await ensureDemoWorkerExists();
  const workerId = normalizeWorkerId(rawWorkerId);
  if (!workerId || !secret) {
    return { ok: false, reason: 'invalid' };
  }

  const account = await db.workers.get(workerId);
  if (!account) {
    return { ok: false, reason: 'not_found' };
  }

  const role: UserRole = account.role ?? 'health_worker';
  if (expectedRole && role !== expectedRole) {
    return { ok: false, reason: 'wrong_role' };
  }

  if (account.isActive === false) {
    return { ok: false, reason: 'deactivated' };
  }

  const now = Date.now();
  if (account.lockedUntil && account.lockedUntil > now) {
    return { ok: false, reason: 'locked', lockedUntil: account.lockedUntil };
  }

  const valid = await verifyPinHash(workerId, secret, account.pinHashBase64, account.saltBase64);
  if (!valid) {
    const failedAttempts = account.failedAttempts + 1;
    const lockedUntil =
      failedAttempts >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_DURATION_MS : undefined;
    await db.workers.update(workerId, {
      failedAttempts,
      lockedUntil,
      updatedAt: now,
    });
    return lockedUntil
      ? { ok: false, reason: 'locked', lockedUntil }
      : { ok: false, reason: 'wrong_password' };
  }

  const wrapped = await db.wrappedKeys.get(workerId);
  if (!wrapped) {
    return { ok: false, reason: 'invalid' };
  }

  const dek = await unwrapWorkerDek(workerId, secret, wrapped);
  let officerKeyringKey: CryptoKey | undefined;
  if (role === 'phc_officer') {
    const keyringRow = await db.officerKeyrings.get(workerId);
    if (keyringRow) {
      const rawScope = await decryptBytes(dek, {
        ivBase64: keyringRow.ivBase64,
        ciphertextBase64: keyringRow.ciphertextBase64,
      });
      officerKeyringKey = await importAesKeyFromBytes(rawScope);
    }
  }

  await db.workers.update(workerId, {
    failedAttempts: 0,
    lockedUntil: undefined,
    updatedAt: now,
  });

  return {
    ok: true,
    worker: {
      ...account,
      role,
      isActive: account.isActive ?? true,
      failedAttempts: 0,
      lockedUntil: undefined,
    },
    role,
    dek,
    officerKeyringKey,
  };
}

async function assertActiveOfficer(rawOfficerId: string): Promise<WorkerAccount | null> {
  const officerId = normalizeWorkerId(rawOfficerId);
  const officer = await db.workers.get(officerId);
  if (!officer || officer.role !== 'phc_officer' || officer.isActive === false) {
    return null;
  }
  return officer;
}

export async function createWorkerByOfficer(params: {
  officerId: string;
  officerKeyringKey: CryptoKey;
  fullName: string;
  age: number;
  workerId: string;
  password: string;
  confirmPassword: string;
}): Promise<{ ok: true; worker: WorkerAccount } | { ok: false; error: string }> {
  const officer = await assertActiveOfficer(params.officerId);
  if (!officer) {
    return { ok: false, error: 'Only an authenticated PHC Medical Officer can register workers.' };
  }

  const fullName = params.fullName.trim();
  const workerId = normalizeWorkerId(params.workerId);
  if (fullName.length < 2) {
    return { ok: false, error: 'Enter the health worker full name.' };
  }
  if (!Number.isFinite(params.age) || params.age < 18 || params.age > 90) {
    return { ok: false, error: 'Enter a valid age between 18 and 90 years.' };
  }
  if (!workerId || workerId.length < 2) {
    return { ok: false, error: 'Enter a unique Worker User ID.' };
  }
  if (workerId === DEMO_OFFICER_ID || workerId === DEMO_WORKER_ID) {
    return { ok: false, error: 'That ID is reserved for built-in demo accounts.' };
  }
  if (await db.workers.get(workerId)) {
    return { ok: false, error: `Worker ID "${workerId}" already exists.` };
  }
  if (!isValidPassword(params.password)) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  if (params.password !== params.confirmPassword) {
    return { ok: false, error: 'Passwords do not match.' };
  }

  const now = Date.now();
  const { hashBase64, saltBase64 } = await hashPin(workerId, params.password);
  const { rawDek, wrapped } = await generateAndWrapDekWithRaw(workerId, params.password);
  const escrowed = await encryptBytes(params.officerKeyringKey, rawDek);

  const worker: WorkerAccount = {
    workerId,
    role: 'health_worker',
    fullName,
    age: Math.round(params.age),
    isActive: true,
    createdByOfficerId: officer.workerId,
    mustChangePassword: true,
    isDemoAccount: officer.isDemoAccount,
    createdAt: now,
    updatedAt: now,
    failedAttempts: 0,
    pinHashBase64: hashBase64,
    saltBase64,
  };

  await db.transaction(
    'rw',
    [db.workers, db.wrappedKeys, db.workerEscrowKeys],
    async () => {
      await db.workers.put(worker);
      await db.wrappedKeys.put(wrapped);
      await db.workerEscrowKeys.put({
        workerId,
        scope: officer.isDemoAccount ? 'demo' : 'real',
        ivBase64: escrowed.ivBase64,
        ciphertextBase64: escrowed.ciphertextBase64,
        updatedAt: now,
      });
    },
  );

  return { ok: true, worker };
}

export async function listWorkersForOfficer(officerId: string): Promise<WorkerAccount[]> {
  const officer = await assertActiveOfficer(officerId);
  if (!officer) {
    throw new Error('Unauthorized: PHC Medical Officer privileges required.');
  }
  const all = await db.workers.toArray();
  return all
    .filter(
      (a) =>
        (a.role ?? 'health_worker') === 'health_worker' &&
        Boolean(a.isDemoAccount) === Boolean(officer.isDemoAccount),
    )
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function getWorkerForOfficer(
  officerId: string,
  targetWorkerId: string,
): Promise<WorkerAccount | null> {
  const officer = await assertActiveOfficer(officerId);
  if (!officer) {
    throw new Error('Unauthorized: PHC Medical Officer privileges required.');
  }
  const target = await db.workers.get(normalizeWorkerId(targetWorkerId));
  if (!target || (target.role ?? 'health_worker') !== 'health_worker') {
    return null;
  }
  if (Boolean(target.isDemoAccount) !== Boolean(officer.isDemoAccount)) {
    // Allow real officer to inspect built-in W-07 if W-07 conducted real sessions on this device
    if (target.workerId === DEMO_WORKER_ID && !officer.isDemoAccount) {
      const hasRealW07Sessions = (await db.sessions.where('workerId').equals(DEMO_WORKER_ID).toArray()).some(
        (s) => !s.isDemo,
      );
      if (hasRealW07Sessions) {
        return target;
      }
    }
    return null;
  }
  return target;
}

export async function updateWorkerDetailsByOfficer(
  officerId: string,
  targetWorkerId: string,
  patch: { fullName: string; age: number },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const target = await getWorkerForOfficer(officerId, targetWorkerId);
  if (!target) {
    return { ok: false, error: 'Worker account not found.' };
  }
  const fullName = patch.fullName.trim();
  if (fullName.length < 2) {
    return { ok: false, error: 'Enter a valid full name.' };
  }
  if (!Number.isFinite(patch.age) || patch.age < 18 || patch.age > 90) {
    return { ok: false, error: 'Enter a valid age between 18 and 90.' };
  }
  await db.workers.update(target.workerId, {
    fullName,
    age: Math.round(patch.age),
    updatedAt: Date.now(),
  });
  return { ok: true };
}

export async function setWorkerActiveStatusByOfficer(
  officerId: string,
  targetWorkerId: string,
  isActive: boolean,
): Promise<boolean> {
  const target = await getWorkerForOfficer(officerId, targetWorkerId);
  if (!target) return false;
  await db.workers.update(target.workerId, {
    isActive,
    updatedAt: Date.now(),
  });
  return true;
}

export async function resetWorkerPasswordByOfficer(
  officerId: string,
  officerKeyringKey: CryptoKey,
  targetWorkerId: string,
  newPassword: string,
  confirmPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const officer = await assertActiveOfficer(officerId);
  if (!officer) {
    return { ok: false, error: 'Unauthorized action.' };
  }
  const target = await getWorkerForOfficer(officerId, targetWorkerId);
  if (!target) {
    return { ok: false, error: 'Worker account not found.' };
  }
  if (!isValidPassword(newPassword)) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'Passwords do not match.' };
  }

  const now = Date.now();
  const { hashBase64, saltBase64 } = await hashPin(target.workerId, newPassword);
  const escrow = await db.workerEscrowKeys.get(target.workerId);

  let updatedWrapped;
  if (escrow) {
    // Re-wrap the existing worker DEK so historical records remain readable
    const rawDek = await decryptBytes(officerKeyringKey, {
      ivBase64: escrow.ivBase64,
      ciphertextBase64: escrow.ciphertextBase64,
    });
    updatedWrapped = await rewrapRawDek(target.workerId, newPassword, rawDek);
  } else {
    const generated = await generateAndWrapDekWithRaw(target.workerId, newPassword);
    updatedWrapped = generated.wrapped;
    const newEscrow = await encryptBytes(officerKeyringKey, generated.rawDek);
    await db.workerEscrowKeys.put({
      workerId: target.workerId,
      scope: officer.isDemoAccount ? 'demo' : 'real',
      ivBase64: newEscrow.ivBase64,
      ciphertextBase64: newEscrow.ciphertextBase64,
      updatedAt: now,
    });
  }

  await db.transaction('rw', [db.workers, db.wrappedKeys], async () => {
    await db.workers.update(target.workerId, {
      pinHashBase64: hashBase64,
      saltBase64,
      mustChangePassword: true,
      failedAttempts: 0,
      lockedUntil: undefined,
      updatedAt: now,
    });
    await db.wrappedKeys.put(updatedWrapped);
  });

  return { ok: true };
}

export async function changeOwnPassword(
  rawUserId: string,
  currentSecret: string,
  newPassword: string,
  confirmPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const userId = normalizeWorkerId(rawUserId);
  const account = await db.workers.get(userId);
  if (!account || account.isActive === false) {
    return { ok: false, error: 'Account unavailable.' };
  }
  if (account.isDemoAccount) {
    return { ok: false, error: 'Built-in demo password cannot be modified.' };
  }
  const currentValid = await verifyPinHash(
    userId,
    currentSecret,
    account.pinHashBase64,
    account.saltBase64,
  );
  if (!currentValid) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  if (!isValidPassword(newPassword)) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'New passwords do not match.' };
  }

  const wrapped = await db.wrappedKeys.get(userId);
  if (!wrapped) {
    return { ok: false, error: 'Encryption key not found for account.' };
  }

  const rawDek = await unwrapRawDekBytes(userId, currentSecret, wrapped);
  const nextWrapped = await rewrapRawDek(userId, newPassword, rawDek);
  const { hashBase64, saltBase64 } = await hashPin(userId, newPassword);

  await db.transaction('rw', [db.workers, db.wrappedKeys], async () => {
    await db.workers.update(userId, {
      pinHashBase64: hashBase64,
      saltBase64,
      mustChangePassword: false,
      updatedAt: Date.now(),
    });
    await db.wrappedKeys.put(nextWrapped);
  });

  return { ok: true };
}

export async function resetWorkerPinPreservingData(
  rawWorkerId: string,
  newPin: string,
): Promise<boolean> {
  const workerId = normalizeWorkerId(rawWorkerId);
  const existing = await db.workers.get(workerId);
  if (!existing) {
    await registerOrResetWorkerPin(workerId, newPin, false);
    return true;
  }

  const wrapped = await db.wrappedKeys.get(workerId);
  if (!wrapped) {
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
