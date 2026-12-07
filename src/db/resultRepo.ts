import { db } from './schema';
import { openRecord, sealRecord } from './encryptedStore';
import type { ScreeningResult } from '../types/scoring';

export async function saveResultEncrypted(
  dek: CryptoKey,
  sessionId: string,
  isDemo: boolean,
  result: ScreeningResult,
): Promise<void> {
  const now = Date.now();
  const sealed = await sealRecord(dek, result);
  await db.results.put({
    id: `${sessionId}_result`,
    sessionId,
    studyId: result.studyId,
    isDemo,
    kind: 'result',
    createdAt: now,
    updatedAt: now,
    ivBase64: sealed.ivBase64,
    ciphertextBase64: sealed.ciphertextBase64,
  });
}

export async function loadResultEncrypted(
  dek: CryptoKey,
  sessionId: string,
): Promise<ScreeningResult | null> {
  const row = await db.results.get(`${sessionId}_result`);
  if (!row) return null;
  return openRecord<ScreeningResult>(dek, row);
}
