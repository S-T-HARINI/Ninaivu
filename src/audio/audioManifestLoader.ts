import { TAMIL_AUDIO_MANIFEST, type AudioScriptItem } from '../constants/audioManifest';

export interface AudioAvailabilityReport {
  totalScripts: number;
  bundledAudioCount: number;
  missingAudioCount: number;
  isComplete: boolean;
  missingKeys: string[];
  manifest: AudioScriptItem[];
}

export async function checkBundledTamilAudioAvailability(): Promise<AudioAvailabilityReport> {
  const missingKeys: string[] = [];
  let bundledAudioCount = 0;

  // Check if static audio recordings exist in public/audio/ta/...
  await Promise.all(
    TAMIL_AUDIO_MANIFEST.map(async (item) => {
      try {
        const res = await fetch(`/${item.filePath}`, { method: 'HEAD' });
        const contentType = res.headers.get('content-type') ?? '';
        if (res.ok && (contentType.startsWith('audio/') || contentType.includes('octet-stream'))) {
          bundledAudioCount += 1;
        } else {
          missingKeys.push(item.key);
        }
      } catch {
        missingKeys.push(item.key);
      }
    }),
  );

  return {
    totalScripts: TAMIL_AUDIO_MANIFEST.length,
    bundledAudioCount,
    missingAudioCount: missingKeys.length,
    isComplete: missingKeys.length === 0,
    missingKeys,
    manifest: TAMIL_AUDIO_MANIFEST,
  };
}
