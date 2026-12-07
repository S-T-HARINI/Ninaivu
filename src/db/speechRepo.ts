import { db } from './schema';
import { openRecord, sealRecord } from './encryptedStore';
import { bytesToBase64, base64ToBytes } from '../security/crypto';
import type { SpeechFeatures } from '../types/speech';

export async function saveSpeechFeaturesEncrypted(
  dek: CryptoKey,
  sessionId: string,
  studyId: string,
  isDemo: boolean,
  features: SpeechFeatures,
): Promise<void> {
  const now = Date.now();
  const sealed = await sealRecord(dek, features);
  await db.speechRecords.put({
    id: `${sessionId}_speech_features`,
    sessionId,
    studyId,
    isDemo,
    kind: 'speech_features',
    createdAt: now,
    updatedAt: now,
    ivBase64: sealed.ivBase64,
    ciphertextBase64: sealed.ciphertextBase64,
  });
}

/**
 * Retains raw audio ONLY when explicit consent and local retention policy allow it.
 */
export async function saveSpeechAudioIfPermitted(
  dek: CryptoKey,
  params: {
    sessionId: string;
    studyId: string;
    isDemo: boolean;
    voiceConsent: boolean;
    retentionPolicyEnabled: boolean;
    mimeType: string;
    audioBuffer: ArrayBuffer;
  },
): Promise<string | undefined> {
  if (!params.voiceConsent || !params.retentionPolicyEnabled) {
    return undefined;
  }
  const now = Date.now();
  const id = `${params.sessionId}_speech_audio`;
  const sealed = await sealRecord(dek, {
    mimeType: params.mimeType,
    audioBase64: bytesToBase64(new Uint8Array(params.audioBuffer)),
    retainedAt: now,
  });

  await db.speechRecords.put({
    id,
    sessionId: params.sessionId,
    studyId: params.studyId,
    isDemo: params.isDemo,
    kind: 'speech_audio',
    createdAt: now,
    updatedAt: now,
    ivBase64: sealed.ivBase64,
    ciphertextBase64: sealed.ciphertextBase64,
  });
  return id;
}

export async function loadSpeechAudio(
  dek: CryptoKey,
  audioRecordId: string,
): Promise<{ mimeType: string; bytes: Uint8Array } | null> {
  const row = await db.speechRecords.get(audioRecordId);
  if (!row) return null;
  const parsed = await openRecord<{ mimeType: string; audioBase64: string }>(dek, row);
  return {
    mimeType: parsed.mimeType,
    bytes: base64ToBytes(parsed.audioBase64),
  };
}
