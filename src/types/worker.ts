import type { LanguageCode, VoiceSpeed, WorkerTextSize } from './common';

export interface WorkerAccount {
  workerId: string;
  /** PBKDF2-SHA256 derived verifier hash (never plaintext PIN) */
  pinHashBase64: string;
  saltBase64: string;
  isDemoAccount: boolean;
  createdAt: number;
  updatedAt: number;
  failedAttempts: number;
  lockedUntil?: number;
}

export interface AppSettings {
  id: 'global';
  workerLanguage: LanguageCode;
  voiceSpeed: VoiceSpeed;
  workerTextSize: WorkerTextSize;
  retainRawAudioWithConsent: boolean;
  demoModeEnabled: boolean;
  updatedAt: number;
}

export interface EncryptedEnvelope {
  id: string;
  ivBase64: string;
  ciphertextBase64: string;
  keyVersion: number;
  updatedAt: number;
}
