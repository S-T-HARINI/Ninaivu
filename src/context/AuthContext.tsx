import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authenticateWorker,
  ensureDemoWorkerExists,
  type LoginResult,
} from '../db/workerRepo';

interface AuthContextValue {
  workerId: string | null;
  dek: CryptoKey | null;
  isAuthenticated: boolean;
  isLocked: boolean;
  login: (workerId: string, pin: string) => Promise<LoginResult>;
  unlock: (pin: string) => Promise<LoginResult>;
  lockSession: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const LAST_WORKER_STORAGE_KEY = 'ninaivu_last_worker_id';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [workerId, setWorkerId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(LAST_WORKER_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [dek, setDek] = useState<CryptoKey | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(false);

  useEffect(() => {
    void ensureDemoWorkerExists();
  }, []);

  const login = useCallback(async (rawWorkerId: string, pin: string): Promise<LoginResult> => {
    const res = await authenticateWorker(rawWorkerId, pin);
    if (res.ok) {
      setWorkerId(res.worker.workerId);
      setDek(res.dek);
      setIsLocked(false);
      try {
        sessionStorage.setItem(LAST_WORKER_STORAGE_KEY, res.worker.workerId);
      } catch {
        // Ignore storage restrictions
      }
    }
    return res;
  }, []);

  const unlock = useCallback(
    async (pin: string): Promise<LoginResult> => {
      if (!workerId) return { ok: false, reason: 'invalid' };
      return login(workerId, pin);
    },
    [workerId, login],
  );

  const lockSession = useCallback(() => {
    // Wipe in-memory Data Encryption Key while keeping workerId for quick unlock
    setDek(null);
    setIsLocked(true);
  }, []);

  const logout = useCallback(() => {
    setDek(null);
    setWorkerId(null);
    setIsLocked(false);
    try {
      sessionStorage.removeItem(LAST_WORKER_STORAGE_KEY);
      sessionStorage.removeItem('ninaivu_active_session_id');
    } catch {
      // Ignore
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        workerId,
        dek,
        isAuthenticated: Boolean(workerId && dek && !isLocked),
        isLocked: Boolean(workerId && isLocked),
        login,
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
