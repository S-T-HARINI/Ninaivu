import { toArrayBuffer } from './crypto';

export function importAesKeyFromBytes(rawBytes: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    toArrayBuffer(rawBytes),
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function normalizeWorkerIdOrFallback(workerId: string): string {
  return workerId.trim().toUpperCase();
}
