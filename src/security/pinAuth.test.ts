import { describe, expect, it } from 'vitest';
import { hashPin, isValidPinFormat, normalizeWorkerId, verifyPinHash } from './pinAuth';

describe('Worker PIN authentication helpers', () => {
  it('validates 4-digit numeric PIN format strictly', () => {
    expect(isValidPinFormat('1234')).toBe(true);
    expect(isValidPinFormat('0000')).toBe(true);
    expect(isValidPinFormat('123')).toBe(false);
    expect(isValidPinFormat('12a4')).toBe(false);
    expect(isValidPinFormat('12345')).toBe(false);
  });

  it('normalizes worker IDs cleanly', () => {
    expect(normalizeWorkerId(' w-07 ')).toBe('W-07');
  });

  it('hashes and verifies matching PIN while rejecting wrong PIN or worker ID', async () => {
    const { hashBase64, saltBase64 } = await hashPin('W-07', '4829');
    expect(hashBase64).not.toContain('4829');

    expect(await verifyPinHash('w-07', '4829', hashBase64, saltBase64)).toBe(true);
    expect(await verifyPinHash('W-07', '4820', hashBase64, saltBase64)).toBe(false);
    expect(await verifyPinHash('W-08', '4829', hashBase64, saltBase64)).toBe(false);
  });
});
