import { db } from './schema';
import { openRecord, sealRecord } from './encryptedStore';
import type { KolamFeatures, KolamStroke, KolamTaskData } from '../types/kolam';

/**
 * Stores raw kolam strokes separately from extracted behavioural features,
 * both encrypted via AES-256-GCM.
 */
export async function saveKolamTaskSeparated(
  dek: CryptoKey,
  sessionId: string,
  studyId: string,
  isDemo: boolean,
  taskVariant: 'copy' | 'recall',
  data: KolamTaskData,
): Promise<void> {
  const now = Date.now();
  const strokesId = `${sessionId}_${taskVariant}_strokes`;
  const featuresId = `${sessionId}_${taskVariant}_features`;

  const sealedStrokes = await sealRecord<KolamStroke[]>(dek, data.strokes);
  const sealedFeatures = await sealRecord<{
    referenceVersion: string;
    features: KolamFeatures;
    comparison: KolamTaskData['comparison'];
    similarityToInitialCopy?: number;
  }>(dek, {
    referenceVersion: data.referenceVersion,
    features: data.features,
    comparison: data.comparison,
    similarityToInitialCopy: data.similarityToInitialCopy,
  });

  await db.kolamRecords.bulkPut([
    {
      id: strokesId,
      sessionId,
      studyId,
      isDemo,
      kind: 'strokes',
      createdAt: now,
      updatedAt: now,
      ivBase64: sealedStrokes.ivBase64,
      ciphertextBase64: sealedStrokes.ciphertextBase64,
    },
    {
      id: featuresId,
      sessionId,
      studyId,
      isDemo,
      kind: 'features',
      createdAt: now,
      updatedAt: now,
      ivBase64: sealedFeatures.ivBase64,
      ciphertextBase64: sealedFeatures.ciphertextBase64,
    },
  ]);
}

export async function loadKolamFeatures(
  dek: CryptoKey,
  sessionId: string,
  taskVariant: 'copy' | 'recall',
): Promise<KolamFeatures | null> {
  const row = await db.kolamRecords.get(`${sessionId}_${taskVariant}_features`);
  if (!row) return null;
  const parsed = await openRecord<{ features: KolamFeatures }>(dek, row);
  return parsed.features;
}
