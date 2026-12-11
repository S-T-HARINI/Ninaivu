import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, getSettings, saveSettings } from '../db/settingsRepo';
import { getTranslations, type TranslationDict } from '../i18n/useTranslation';
import { inspectOfflineReadiness, type OfflineReadinessReport } from '../pwa/offlineStatus';
import { initServiceWorker } from '../pwa/swManager';
import type { AppSettings } from '../types/worker';

interface SettingsContextValue {
  settings: AppSettings;
  t: TranslationDict;
  offlineReport: OfflineReadinessReport | null;
  swUpdateAvailable: boolean;
  applySwUpdate: () => Promise<void>;
  refreshOfflineReport: () => Promise<void>;
  updateSettings: (patch: Partial<Omit<AppSettings, 'id'>>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [offlineReport, setOfflineReport] = useState<OfflineReadinessReport | null>(null);
  const [pendingUpdateFn, setPendingUpdateFn] = useState<(() => Promise<void>) | null>(null);
  const hasExplicitUpdateRef = React.useRef(false);

  const refreshOfflineReport = useCallback(async () => {
    const report = await inspectOfflineReadiness();
    setOfflineReport(report);
  }, []);

  useEffect(() => {
    let mounted = true;
    void getSettings().then((loaded) => {
      if (mounted && !hasExplicitUpdateRef.current) {
        setSettings(loaded);
      }
    });
    void refreshOfflineReport();

    initServiceWorker({
      onNeedRefresh: (applyFn) => {
        if (mounted) setPendingUpdateFn(() => applyFn);
      },
      onOfflineReady: () => {
        if (mounted) void refreshOfflineReport();
      },
    });

    const onNetworkChange = () => {
      if (mounted) void refreshOfflineReport();
    };
    window.addEventListener('online', onNetworkChange);
    window.addEventListener('offline', onNetworkChange);
    return () => {
      mounted = false;
      window.removeEventListener('online', onNetworkChange);
      window.removeEventListener('offline', onNetworkChange);
    };
  }, [refreshOfflineReport]);

  useEffect(() => {
    document.documentElement.dataset.workerText = settings.workerTextSize;
  }, [settings.workerTextSize]);

  const updateSettings = useCallback(async (patch: Partial<Omit<AppSettings, 'id'>>) => {
    hasExplicitUpdateRef.current = true;
    setSettings((prev) => ({ ...prev, ...patch, updatedAt: Date.now() }));
    const updated = await saveSettings(patch);
    setSettings(updated);
  }, []);

  const applySwUpdate = useCallback(async () => {
    if (pendingUpdateFn) {
      await pendingUpdateFn();
      setPendingUpdateFn(null);
    }
  }, [pendingUpdateFn]);

  const t = getTranslations(settings.workerLanguage) as TranslationDict;

  return (
    <SettingsContext.Provider
      value={{
        settings,
        t,
        offlineReport,
        swUpdateAvailable: Boolean(pendingUpdateFn),
        applySwUpdate,
        refreshOfflineReport,
        updateSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
