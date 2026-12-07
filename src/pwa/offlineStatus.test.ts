import { afterEach, describe, expect, it, vi } from 'vitest';
import { inspectOfflineReadiness } from './offlineStatus';
import { TAMIL_AUDIO_MANIFEST } from '../constants/audioManifest';

describe('Offline readiness verification', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('never marks isAppOfflineReady true unless SW controls page, shell is cached, and all 25 audio files are verified', async () => {
    const report = await inspectOfflineReadiness();
    expect(report.totalAudioScripts).toBe(TAMIL_AUDIO_MANIFEST.length);
    // In JSDOM test environment without SW controller or Cache API entries, must be false
    expect(report.isAppOfflineReady).toBe(false);
  });

  it('marks isAppOfflineReady true only when SW controller, app shell, and all 25 audio files are cached', async () => {
    const cachedUrls = new Set<string>([
      'http://localhost/index.html',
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
                headers: { 'content-type': 'audio/mpeg' },
              })
            : undefined,
      },
      configurable: true,
    });

    const report = await inspectOfflineReadiness();
    expect(report.serviceWorkerControlling).toBe(true);
    expect(report.appShellCached).toBe(true);
    expect(report.bundledAudioCount).toBe(25);
    expect(report.cachedAudioCount).toBe(25);
    expect(report.audioComplete).toBe(true);
    expect(report.isAppOfflineReady).toBe(true);
  });
});
