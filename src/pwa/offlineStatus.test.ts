import { afterEach, describe, expect, it, vi } from 'vitest';
import { inspectOfflineReadiness, REQUIRED_PONGAL_IMAGE_PATH } from './offlineStatus';
import { TAMIL_AUDIO_MANIFEST } from '../constants/audioManifest';

describe('Offline readiness verification', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('never marks isAppOfflineReady true unless SW controls page, shell, Pongal photo, and all manifest audio files are verified', async () => {
    const report = await inspectOfflineReadiness();
    expect(report.totalAudioScripts).toBe(TAMIL_AUDIO_MANIFEST.length);
    expect(report.isAppOfflineReady).toBe(false);
  });

  it('marks isAppOfflineReady true only when SW controller, app shell, Pongal photo, and all manifest audio files are cached', async () => {
    const cachedUrls = new Set<string>([
      'http://localhost/index.html',
      REQUIRED_PONGAL_IMAGE_PATH,
      ...TAMIL_AUDIO_MANIFEST.map((i) => `/${i.filePath}`),
    ]);

    Object.defineProperty(navigator, 'serviceWorker', {
      value: { controller: {} },
      configurable: true,
    });

    Object.defineProperty(globalThis, 'caches', {
      value: {
        keys: async () => ['workbox-precache-v2'],
        open: async () => ({
          keys: async () => Array.from(cachedUrls).map((url) => ({ url })),
        }),
        match: async (url: string) =>
          cachedUrls.has(url)
            ? new Response(new Uint8Array(1200), {
                status: 200,
                headers: {
                  'content-type': url.endsWith('.jpg') ? 'image/jpeg' : 'audio/mpeg',
                },
              })
            : undefined,
      },
      configurable: true,
    });

    const report = await inspectOfflineReadiness();
    expect(report.audioComplete).toBe(true);
    expect(report.pongalImageCached).toBe(true);
    expect(report.cachedAudioCount).toBe(TAMIL_AUDIO_MANIFEST.length);
    expect(report.isAppOfflineReady).toBe(true);
  });
});
