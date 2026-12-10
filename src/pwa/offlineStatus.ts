import { checkBundledTamilAudioAvailability } from '../audio/audioManifestLoader';
import { TAMIL_AUDIO_MANIFEST } from '../constants/audioManifest';

export const REQUIRED_PONGAL_IMAGE_PATH = '/images/pongal/pongal-scene.jpg';

export interface OfflineReadinessReport {
  isOnline: boolean;
  serviceWorkerSupported: boolean;
  serviceWorkerControlling: boolean;
  appShellCached: boolean;
  pongalImageCached: boolean;
  cachedAssetCount: number;
  cachedAudioCount: number;
  bundledAudioCount: number;
  totalAudioScripts: number;
  audioComplete: boolean;
  /** True ONLY when SW controls page, app shell, Pongal photo, AND all required Tamil audio assets are verified cached */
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
  let pongalImageCached = false;
  let cachedAudioCount = 0;

  if (typeof caches !== 'undefined') {
    try {
      const keys = await caches.keys();
      for (const cacheName of keys) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        cachedAssetCount += requests.length;
        if (
          requests.some((req) => {
            try {
              const p = new URL(req.url).pathname;
              return p === '/' || p === '/index.html';
            } catch {
              return req.url.endsWith('/') || req.url.endsWith('/index.html');
            }
          })
        ) {
          appShellCached = true;
        }
      }

      const [pongalMatch, ...audioMatches] = await Promise.all([
        caches.match(REQUIRED_PONGAL_IMAGE_PATH, { ignoreSearch: true }),
        ...TAMIL_AUDIO_MANIFEST.map((item) =>
          caches.match(`/${item.filePath}`, { ignoreSearch: true }),
        ),
      ]);
      pongalImageCached = Boolean(pongalMatch);
      cachedAudioCount = audioMatches.filter((m) => Boolean(m)).length;
    } catch {
      // Cache API unavailable or restricted
    }
  }

  const audio = await checkBundledTamilAudioAvailability();
  const audioCachedInSw = cachedAudioCount === TAMIL_AUDIO_MANIFEST.length;

  return {
    isOnline,
    serviceWorkerSupported,
    serviceWorkerControlling,
    appShellCached,
    pongalImageCached,
    cachedAssetCount,
    cachedAudioCount,
    bundledAudioCount: audio.bundledAudioCount,
    totalAudioScripts: audio.totalScripts,
    audioComplete: audio.isComplete,
    isAppOfflineReady:
      serviceWorkerControlling &&
      appShellCached &&
      pongalImageCached &&
      cachedAssetCount > 0 &&
      audio.isComplete &&
      audioCachedInSw,
    checkedAt: Date.now(),
  };
}
