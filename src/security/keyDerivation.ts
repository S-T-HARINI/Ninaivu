import {
  base64ToBytes,
  bytesToBase64,
  decryptBytes,
  encryptBytes,
  toArrayBuffer,
} from './crypto';

/**
 * Key Architecture & Security Limitations:
 * - A 4-digit PIN (10^4 combinations) alone is vulnerable to offline brute-force attacks.
 * - Ninaivu mitigates this partially by:
 *   1. Generating a random 256-bit Data Encryption Key (DEK) per worker profile.
 *   2. Combining the worker's PIN with a 256-bit per-device installation secret stored
 *      separately in IndexedDB/origin storage, then stretching with PBKDF2-SHA256
 *      (150,000 iterations) to derive a Key Encryption Key (KEK) that wraps the DEK.
 * - Limitations: Because the device secret resides on the same browser origin for offline
 *   use, an attacker with full physical/OS root access to the unlocked device could extract
 *   both the wrapped DEK and device secret and attempt offline PIN guessing. Production
 *   deployment requires OS hardware keystore integration (Android Keystore) or server-assisted
 *   key escrow plus device screen-lock enforcement.
 */

const PBKDF2_ITERATIONS = 150_000;
const DEVICE_SECRET_STORAGE_KEY = 'ninaivu_device_kdf_secret_v1';

export interface WrappedWorkerKey {
  workerId: string;
  keyVersion: number;
  wrapSaltBase64: string;
  wrappedDekIvBase64: string;
  wrappedDekCiphertextBase64: string;
}

export function getOrCreateDeviceSecret(): Uint8Array {
  try {
    const existing = localStorage.getItem(DEVICE_SECRET_STORAGE_KEY);
    if (existing) {
      return base64ToBytes(existing);
    }
    const fresh = crypto.getRandomValues(new Uint8Array(32));
    localStorage.setItem(DEVICE_SECRET_STORAGE_KEY, bytesToBase64(fresh));
    return fresh;
  } catch {
    // Ephemeral fallback for restricted test environments
    return new Uint8Array(32).fill(0x5a);
  }
}

async function deriveWrappingKey(
  workerId: string,
  pin: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const deviceSecret = getOrCreateDeviceSecret();
  const materialText = new TextEncoder().encode(`${workerId.trim().toUpperCase()}::${pin}::`);
  const combined = new Uint8Array(materialText.length + deviceSecret.length);
  combined.set(materialText, 0);
  combined.set(deviceSecret, materialText.length);

  const baseKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(combined),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export interface OfficerKeyringRecord {
  /** Officer user ID */
  id: string;
  scope: 'real' | 'demo';
  ivBase64: string;
  ciphertextBase64: string;
  updatedAt: number;
}

export interface WorkerEscrowKeyRecord {
  workerId: string;
  scope: 'real' | 'demo';
  ivBase64: string;
  ciphertextBase64: string;
  updatedAt: number;
}

export function importAesKeyFromBytes(rawBytes: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    toArrayBuffer(rawBytes),
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function generateAndWrapDekWithRaw(
  workerId: string,
  secret: string,
): Promise<{ dek: CryptoKey; rawDek: Uint8Array; wrapped: WrappedWorkerKey }> {
  const rawDek = crypto.getRandomValues(new Uint8Array(32));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const kek = await deriveWrappingKey(workerId, secret, salt);
  const encryptedDek = await encryptBytes(kek, rawDek);
  const dek = await importAesKeyFromBytes(rawDek);

  return {
    dek,
    rawDek,
    wrapped: {
      workerId: workerId.trim().toUpperCase(),
      keyVersion: 1,
      wrapSaltBase64: bytesToBase64(salt),
      wrappedDekIvBase64: encryptedDek.ivBase64,
      wrappedDekCiphertextBase64: encryptedDek.ciphertextBase64,
    },
  };
}

export async function generateAndWrapDek(
  workerId: string,
  pin: string,
): Promise<{ dek: CryptoKey; wrapped: WrappedWorkerKey }> {
  const { dek, wrapped } = await generateAndWrapDekWithRaw(workerId, pin);
  return { dek, wrapped };
}

export async function rewrapRawDek(
  workerId: string,
  newSecret: string,
  rawDek: Uint8Array,
): Promise<WrappedWorkerKey> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const kek = await deriveWrappingKey(workerId, newSecret, salt);
  const encryptedDek = await encryptBytes(kek, rawDek);
  return {
    workerId: workerId.trim().toUpperCase(),
    keyVersion: 1,
    wrapSaltBase64: bytesToBase64(salt),
    wrappedDekIvBase64: encryptedDek.ivBase64,
    wrappedDekCiphertextBase64: encryptedDek.ciphertextBase64,
  };
}

export async function unwrapRawDekBytes(
  workerId: string,
  secret: string,
  wrapped: WrappedWorkerKey,
): Promise<Uint8Array> {
  const salt = base64ToBytes(wrapped.wrapSaltBase64);
  const kek = await deriveWrappingKey(workerId, secret, salt);
  return decryptBytes(kek, {
    ivBase64: wrapped.wrappedDekIvBase64,
    ciphertextBase64: wrapped.wrappedDekCiphertextBase64,
  });
}

export async function unwrapWorkerDek(
  workerId: string,
  pin: string,
  wrapped: WrappedWorkerKey,
): Promise<CryptoKey> {
  const rawDek = await unwrapRawDekBytes(workerId, pin, wrapped);
  return importAesKeyFromBytes(rawDek);
}

export async function deriveExportKeyFromPassphrase(
  passphrase: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const encoded = new TextEncoder().encode(passphrase);
  const baseKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(encoded),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}
