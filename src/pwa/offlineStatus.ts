import { checkBundledTamilAudioAvailability } from '../audio/audioManifestLoader';

export interface OfflineReadinessReport {
  isOnline: boolean;
  serviceWorkerSupported: boolean;
  serviceWorkerControlling: boolean;
  appShellCached: boolean;
  cachedAssetCount: number;
  bundledAudioCount: number;
  totalAudioScripts: number;
  audioComplete: boolean;
  /** True ONLY when SW controls page and core app shell + icon assets are cached */
  isAppOfflineReady: boolean;
  checkedAt: number;
}

export async function inspectOfflineReadiness(): Promise<OfflineReadinessReport> {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : false;
  const serviceWorkerSupported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const serviceWorkerControlling =
    serviceWorkerSupported && Boolean(navigator.serviceWorker.controller);

  let cachedAssetCount = 0;
  let appShellCached = false;

  if (typeof caches !== 'undefined') {
    try {
      const keys = await caches.keys();
      for (const cacheName of keys) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        cachedAssetCount += requests.length;
        if (
          requests.some(
            (req) => req.url.endsWith('/') || req.url.endsWith('/index.html'),
          )
        ) {
          appShellCached = true;
        }
      }
    } catch {
      // Cache API unavailable or restricted
    }
  }

  const audio = await checkBundledTamilAudioAvailability();

  return {
    isOnline,
    serviceWorkerSupported,
    serviceWorkerControlling,
    appShellCached,
    cachedAssetCount,
    bundledAudioCount: audio.bundledAudioCount,
    totalAudioScripts: audio.totalScripts,
    audioComplete: audio.isComplete,
    isAppOfflineReady: serviceWorkerControlling && appShellCached && cachedAssetCount > 0,
    checkedAt: Date.now(),
  };
}
