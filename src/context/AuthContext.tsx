import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authenticateWorker,
  ensureDemoWorkerExists,
  setupFirstRealOfficer,
  type LoginResult,
} from '../db/workerRepo';
import type { UserRole, WorkerAccount } from '../types/worker';

interface AuthContextValue {
  workerId: string | null;
  account: WorkerAccount | null;
  role: UserRole | null;
  dek: CryptoKey | null;
  officerKeyringKey: CryptoKey | null;
  isAuthenticated: boolean;
  isOfficer: boolean;
  isWorker: boolean;
  isLocked: boolean;
  login: (
    userId: string,
    secret: string,
    expectedRole?: UserRole,
  ) => Promise<LoginResult>;
  setupFirstOfficerSession: (params: {
    officerId: string;
    fullName: string;
    password: string;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  unlock: (secret: string) => Promise<LoginResult>;
  lockSession: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const LAST_WORKER_STORAGE_KEY = 'ninaivu_last_worker_id';
const LAST_ROLE_STORAGE_KEY = 'ninaivu_last_user_role';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [workerId, setWorkerId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(LAST_WORKER_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [role, setRole] = useState<UserRole | null>(() => {
    try {
      const saved = sessionStorage.getItem(LAST_ROLE_STORAGE_KEY);
      return saved === 'phc_officer' || saved === 'health_worker' ? saved : null;
    } catch {
      return null;
    }
  });
  const [account, setAccount] = useState<WorkerAccount | null>(null);
  const [dek, setDek] = useState<CryptoKey | null>(null);
  const [officerKeyringKey, setOfficerKeyringKey] = useState<CryptoKey | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(false);

  useEffect(() => {
    void ensureDemoWorkerExists();
  }, []);

  const applyAuthenticatedState = useCallback(
    (params: {
      user: WorkerAccount;
      userRole: UserRole;
      userDek: CryptoKey;
      keyringKey?: CryptoKey;
    }) => {
      setWorkerId(params.user.workerId);
      setAccount(params.user);
      setRole(params.userRole);
      setDek(params.userDek);
      setOfficerKeyringKey(params.keyringKey ?? null);
      setIsLocked(false);
      try {
        sessionStorage.setItem(LAST_WORKER_STORAGE_KEY, params.user.workerId);
        sessionStorage.setItem(LAST_ROLE_STORAGE_KEY, params.userRole);
      } catch {
        // Ignore storage restrictions
      }
    },
    [],
  );

  const login = useCallback(
    async (
      rawUserId: string,
      secret: string,
      expectedRole?: UserRole,
    ): Promise<LoginResult> => {
      const res = await authenticateWorker(rawUserId, secret, expectedRole);
      if (res.ok) {
        applyAuthenticatedState({
          user: res.worker,
          userRole: res.role,
          userDek: res.dek,
          keyringKey: res.officerKeyringKey,
        });
      }
      return res;
    },
    [applyAuthenticatedState],
  );

  const setupFirstOfficerSession = useCallback(
    async (params: {
      officerId: string;
      fullName: string;
      password: string;
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      const res = await setupFirstRealOfficer(params);
      if (!res.ok) {
        return res;
      }
      applyAuthenticatedState({
        user: res.officer,
        userRole: 'phc_officer',
        userDek: res.dek,
        keyringKey: res.officerKeyringKey,
      });
      return { ok: true };
    },
    [applyAuthenticatedState],
  );

  const unlock = useCallback(
    async (secret: string): Promise<LoginResult> => {
      if (!workerId) return { ok: false, reason: 'invalid' };
      return login(workerId, secret, role ?? undefined);
    },
    [workerId, role, login],
  );

  const lockSession = useCallback(() => {
    // Wipe in-memory keys while keeping workerId & role for unlock
    setDek(null);
    setOfficerKeyringKey(null);
    setIsLocked(true);
  }, []);

  const logout = useCallback(() => {
    setDek(null);
    setOfficerKeyringKey(null);
    setAccount(null);
    setWorkerId(null);
    setRole(null);
    setIsLocked(false);
    try {
      sessionStorage.removeItem(LAST_WORKER_STORAGE_KEY);
      sessionStorage.removeItem(LAST_ROLE_STORAGE_KEY);
      sessionStorage.removeItem('ninaivu_active_session_id');
    } catch {
      // Ignore
    }
  }, []);

  const isAuthenticated = Boolean(workerId && dek && role && !isLocked);

  return (
    <AuthContext.Provider
      value={{
        workerId,
        account,
        role,
        dek,
        officerKeyringKey,
        isAuthenticated,
        isOfficer: Boolean(isAuthenticated && role === 'phc_officer'),
        isWorker: Boolean(isAuthenticated && role === 'health_worker'),
        isLocked: Boolean(workerId && isLocked),
        login,
        setupFirstOfficerSession,
        unlock,
        lockSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
