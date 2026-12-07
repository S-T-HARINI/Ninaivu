import { TAMIL_AUDIO_MANIFEST, type AudioScriptItem } from '../constants/audioManifest';

export interface AudioAvailabilityReport {
  totalScripts: number;
  bundledAudioCount: number;
  missingAudioCount: number;
  isComplete: boolean;
  missingKeys: string[];
  manifest: AudioScriptItem[];
}

let inFlightCheck: Promise<AudioAvailabilityReport> | null = null;

async function isAudioAssetAvailable(filePath: string): Promise<boolean> {
  const url = `/${filePath}`;
  if (typeof caches !== 'undefined') {
    try {
      const cached = await caches.match(url, { ignoreSearch: true });
      if (cached && cached.ok) return true;
    } catch {
      // Ignore cache lookup error
    }
  }
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const contentType = res.headers.get('content-type') ?? '';
    return res.ok && (contentType.startsWith('audio/') || contentType.includes('octet-stream'));
  } catch {
    return false;
  }
}

export async function checkBundledTamilAudioAvailability(): Promise<AudioAvailabilityReport> {
  if (inFlightCheck) return inFlightCheck;

  inFlightCheck = (async () => {
    const missingKeys: string[] = [];
    let bundledAudioCount = 0;

    // Check in small batches of 5 to avoid flooding concurrent connections
    const batchSize = 5;
    for (let i = 0; i < TAMIL_AUDIO_MANIFEST.length; i += batchSize) {
      const batch = TAMIL_AUDIO_MANIFEST.slice(i, i + batchSize);
      const results = await Promise.all(
        batch.map(async (item) => ({
          key: item.key,
          ok: await isAudioAssetAvailable(item.filePath),
        })),
      );
      for (const r of results) {
        if (r.ok) bundledAudioCount += 1;
        else missingKeys.push(r.key);
      }
    }

    return {
      totalScripts: TAMIL_AUDIO_MANIFEST.length,
      bundledAudioCount,
      missingAudioCount: missingKeys.length,
      isComplete: missingKeys.length === 0,
      missingKeys,
      manifest: TAMIL_AUDIO_MANIFEST,
    };
  })();

  try {
    return await inFlightCheck;
  } finally {
    inFlightCheck = null;
  }
}
