import type { LanguageCode, VoiceSpeed, WorkerTextSize } from './common';

export type UserRole = 'phc_officer' | 'health_worker';

export interface WorkerAccount {
  workerId: string;
  /** Account role (defaults to 'health_worker' for historical v1 accounts) */
  role?: UserRole;
  /** Administrative display name (workers & officers only; never participant names) */
  fullName?: string;
  /** Worker age in years (recorded at officer registration) */
  age?: number;
  /** Whether the account is active (defaults to true for historical v1 accounts) */
  isActive?: boolean;
  /** Officer user ID who created this worker account */
  createdByOfficerId?: string;
  /** Prompt user to update an officer-assigned initial password if desired */
  mustChangePassword?: boolean;
  /** PBKDF2-SHA256 derived verifier hash (never plaintext password or PIN) */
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
