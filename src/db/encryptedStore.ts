import { decryptJson, encryptJson, type EncryptedPayload } from '../security/crypto';

export async function sealRecord<T>(key: CryptoKey, data: T): Promise<EncryptedPayload> {
  return encryptJson(key, data);
}

export async function openRecord<T>(
  key: CryptoKey,
  envelope: { ivBase64: string; ciphertextBase64: string },
): Promise<T> {
  return decryptJson<T>(key, {
    ivBase64: envelope.ivBase64,
    ciphertextBase64: envelope.ciphertextBase64,
  });
}
