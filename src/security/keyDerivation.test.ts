import { describe, expect, it } from 'vitest';
import {
  deriveExportKeyFromPassphrase,
  generateAndWrapDek,
  unwrapWorkerDek,
} from './keyDerivation';
import { decryptJson, encryptJson } from './crypto';

describe('DEK wrapping and passphrase key derivation', () => {
  it('wraps a random 256-bit DEK and unwraps it with the right PIN', async () => {
    const { dek, wrapped } = await generateAndWrapDek('W-07', '1234');
    const sealed = await encryptJson(dek, { studyId: 'NV-0010' });

    const unwrapped = await unwrapWorkerDek('W-07', '1234', wrapped);
    const opened = await decryptJson<{ studyId: string }>(unwrapped, sealed);
    expect(opened.studyId).toBe('NV-0010');
  });

  it('fails to unwrap DEK when wrong PIN is supplied', async () => {
    const { wrapped } = await generateAndWrapDek('W-07', '1234');
    await expect(unwrapWorkerDek('W-07', '9999', wrapped)).rejects.toThrow();
  });

  it('derives deterministic AES-256-GCM export keys from passphrase + salt', async () => {
    const salt = new Uint8Array(16).fill(7);
    const key1 = await deriveExportKeyFromPassphrase('study-team-pass', salt);
    const key2 = await deriveExportKeyFromPassphrase('study-team-pass', salt);
    const enc = await encryptJson(key1, { ok: true });
    const dec = await decryptJson<{ ok: boolean }>(key2, enc);
    expect(dec.ok).toBe(true);
  });
});
