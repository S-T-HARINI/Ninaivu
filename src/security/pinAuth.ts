import { base64ToBytes, bytesToBase64, toArrayBuffer } from './crypto';

const PIN_HASH_ITERATIONS = 120_000;
export const DEMO_WORKER_ID = 'W-07';
export const DEMO_WORKER_PIN = '1234';
export const DEMO_OFFICER_ID = 'O-01';
export const DEMO_OFFICER_PASSWORD = 'Officer@123';
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 60_000;

export function isValidPinFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6 && password.trim().length >= 6;
}

export function normalizeWorkerId(workerId: string): string {
  return workerId.trim().toUpperCase();
}

export async function hashPin(
  workerId: string,
  pin: string,
  saltBytes?: Uint8Array,
): Promise<{ hashBase64: string; saltBase64: string }> {
  const salt = saltBytes ?? crypto.getRandomValues(new Uint8Array(16));
  const input = new TextEncoder().encode(`${normalizeWorkerId(workerId)}:${pin}`);
  const baseKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(input),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PIN_HASH_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    256,
  );
  return {
    hashBase64: bytesToBase64(new Uint8Array(bits)),
    saltBase64: bytesToBase64(salt),
  };
}

export async function verifyPinHash(
  workerId: string,
  pin: string,
  expectedHashBase64: string,
  saltBase64: string,
): Promise<boolean> {
  const salt = base64ToBytes(saltBase64);
  const { hashBase64 } = await hashPin(workerId, pin, salt);
  const a = base64ToBytes(hashBase64);
  const b = base64ToBytes(expectedHashBase64);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}
