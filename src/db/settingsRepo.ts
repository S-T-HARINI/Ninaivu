import { db } from './schema';
import type { AppSettings } from '../types/worker';

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'global',
  workerLanguage: 'en',
  voiceSpeed: 'normal',
  workerTextSize: 'normal',
  retainRawAudioWithConsent: false,
  demoModeEnabled: false,
  updatedAt: 0,
};

export async function getSettings(): Promise<AppSettings> {
  const existing = await db.settings.get('global');
  if (existing) return existing;
  const fresh: AppSettings = { ...DEFAULT_SETTINGS, updatedAt: Date.now() };
  await db.settings.put(fresh);
  return fresh;
}

export async function saveSettings(patch: Partial<Omit<AppSettings, 'id'>>): Promise<AppSettings> {
  const current = await getSettings();
  const next: AppSettings = {
    ...current,
    ...patch,
    id: 'global',
    updatedAt: Date.now(),
  };
  await db.settings.put(next);
  return next;
}
