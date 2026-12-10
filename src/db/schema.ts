import Dexie, { type Table } from 'dexie';
import type { AppSettings, WorkerAccount } from '../types/worker';
import type { ScoringConfig } from '../types/scoring';
import type {
  OfficerKeyringRecord,
  WorkerEscrowKeyRecord,
  WrappedWorkerKey,
} from '../security/keyDerivation';
import type { FollowUpStatus, FollowUpType } from '../types/followup';
import type { SessionState } from '../types/session';

export interface StoredSessionRecord {
  id: string;
  studyId: string;
  workerId: string;
  isDemo: boolean;
  state: SessionState;
  createdAt: number;
  updatedAt: number;
  ivBase64: string;
  ciphertextBase64: string;
}

export interface StoredEncryptedItem {
  id: string;
  sessionId: string;
  studyId: string;
  isDemo: boolean;
  kind: 'strokes' | 'features' | 'speech_features' | 'speech_audio' | 'result';
  createdAt: number;
  updatedAt: number;
  ivBase64: string;
  ciphertextBase64: string;
}

export interface StoredFollowUpRecord {
  id: string;
  sessionId: string;
  studyId: string;
  workerId?: string;
  isDemo: boolean;
  type: FollowUpType;
  status: FollowUpStatus;
  dueDateIso: string;
  createdAt: number;
  updatedAt: number;
  ivBase64: string;
  ciphertextBase64: string;
}

export class NinaivuDatabase extends Dexie {
  workers!: Table<WorkerAccount, string>;
  wrappedKeys!: Table<WrappedWorkerKey, string>;
  officerKeyrings!: Table<OfficerKeyringRecord, string>;
  workerEscrowKeys!: Table<WorkerEscrowKeyRecord, string>;
  settings!: Table<AppSettings, string>;
  scoringConfigs!: Table<ScoringConfig, string>;
  sessions!: Table<StoredSessionRecord, string>;
  kolamRecords!: Table<StoredEncryptedItem, string>;
  speechRecords!: Table<StoredEncryptedItem, string>;
  results!: Table<StoredEncryptedItem, string>;
  followUps!: Table<StoredFollowUpRecord, string>;

  constructor() {
    super('NinaivuLocalDB');
    this.version(1).stores({
      workers: 'workerId, isDemoAccount',
      wrappedKeys: 'workerId',
      settings: 'id',
      scoringConfigs: 'version, updatedAt',
      sessions: 'id, studyId, workerId, isDemo, state, createdAt, updatedAt',
      kolamRecords: 'id, sessionId, studyId, isDemo, kind, createdAt',
      speechRecords: 'id, sessionId, studyId, isDemo, kind, createdAt',
      results: 'id, sessionId, studyId, isDemo, createdAt',
      followUps: 'id, sessionId, studyId, isDemo, type, status, dueDateIso, updatedAt',
    });
    this.version(2).stores({
      workers: 'workerId, role, isActive, isDemoAccount, createdByOfficerId',
      wrappedKeys: 'workerId',
      officerKeyrings: 'id, scope',
      workerEscrowKeys: 'workerId, scope',
      settings: 'id',
      scoringConfigs: 'version, updatedAt',
      sessions: 'id, studyId, workerId, isDemo, state, createdAt, updatedAt',
      kolamRecords: 'id, sessionId, studyId, isDemo, kind, createdAt',
      speechRecords: 'id, sessionId, studyId, isDemo, kind, createdAt',
      results: 'id, sessionId, studyId, isDemo, createdAt',
      followUps: 'id, sessionId, studyId, workerId, isDemo, type, status, dueDateIso, updatedAt',
    });
  }
}

export const db = new NinaivuDatabase();
