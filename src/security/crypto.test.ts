import { describe, expect, it } from 'vitest';
import { decryptBytes, decryptJson, encryptBytes, encryptJson } from './crypto';

async function makeTestKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

describe('Web Crypto AES-256-GCM module', () => {
  it('encrypts and decrypts JSON payloads with unique IVs per operation', async () => {
    const key = await makeTestKey();
    const sample = { studyId: 'NV-0042', score: 24, flags: ['hearing_limitation'] };

    const enc1 = await encryptJson(key, sample);
    const enc2 = await encryptJson(key, sample);

    expect(enc1.ivBase64).not.toBe(enc2.ivBase64);
    expect(enc1.ciphertextBase64).not.toBe(enc2.ciphertextBase64);

    const decrypted = await decryptJson<typeof sample>(key, enc1);
    expect(decrypted).toEqual(sample);
  });

  it('rejects decryption with a different AES key', async () => {
    const keyA = await makeTestKey();
    const keyB = await makeTestKey();
    const encrypted = await encryptJson(keyA, { secret: 'confidential' });

    await expect(decryptJson(keyB, encrypted)).rejects.toThrow();
  });

  it('encrypts and decrypts raw binary Uint8Array buffers', async () => {
    const key = await makeTestKey();
    const raw = new Uint8Array([10, 20, 30, 40, 255]);
    const enc = await encryptBytes(key, raw);
    const dec = await decryptBytes(key, enc);
    expect(Array.from(dec)).toEqual([10, 20, 30, 40, 255]);
  });
});
