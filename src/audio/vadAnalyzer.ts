import type { SpeechFeatures } from '../types/speech';

export const DEFAULT_VAD_RMS_THRESHOLD = 0.015;
export const DEFAULT_VAD_FRAME_MS = 25;
export const SIGNIFICANT_PAUSE_MIN_MS = 500;
const HANGOVER_FRAMES = 4; // 100ms hangover prevents clipping trailing syllables

export const VAD_METHODOLOGY_NOTE =
  'Energy-based RMS voice activity estimation (threshold 0.015, 25ms frames, >=500ms silent gaps). Acoustic pauses can reflect environmental noise, microphone distance, or thinking style and do NOT by themselves prove word-finding impairment.';

/**
 * Pure PCM sample energy-based Voice Activity Detection (VAD).
 * Decoupled from DOM/AudioContext decoding so it can run deterministically in tests and on-device.
 */
export function analyzePcmSpeechActivity(
  samples: Float32Array,
  sampleRateHz: number,
  options: {
    rmsThreshold?: number;
    frameMs?: number;
    minPauseMs?: number;
  } = {},
): SpeechFeatures {
  const rmsThreshold = options.rmsThreshold ?? DEFAULT_VAD_RMS_THRESHOLD;
  const frameMs = options.frameMs ?? DEFAULT_VAD_FRAME_MS;
  const minPauseMs = options.minPauseMs ?? SIGNIFICANT_PAUSE_MIN_MS;

  if (samples.length === 0 || sampleRateHz <= 0) {
    return {
      recordingDurationMs: 0,
      estimatedSpeechActiveMs: 0,
      totalSilentMs: 0,
      significantPauseCount: 0,
      pauseDurationsMs: [],
      longestSilentIntervalMs: 0,
      speechToSilenceRatio: 0,
      rmsEnergyThreshold: rmsThreshold,
      frameSizeMs: frameMs,
      methodologyNote: VAD_METHODOLOGY_NOTE,
    };
  }

  const recordingDurationMs = Math.round((samples.length / sampleRateHz) * 1000);
  const frameSamples = Math.max(1, Math.round((sampleRateHz * frameMs) / 1000));
  const frameFlags: boolean[] = [];

  for (let start = 0; start < samples.length; start += frameSamples) {
    const end = Math.min(samples.length, start + frameSamples);
    let sumSq = 0;
    for (let i = start; i < end; i += 1) {
      sumSq += samples[i] * samples[i];
    }
    const rms = Math.sqrt(sumSq / (end - start));
    frameFlags.push(rms >= rmsThreshold);
  }

  // Smooth short dropouts with hangover window
  const activeFlags = new Array<boolean>(frameFlags.length).fill(false);
  let hangover = 0;
  for (let i = 0; i < frameFlags.length; i += 1) {
    if (frameFlags[i]) {
      activeFlags[i] = true;
      hangover = HANGOVER_FRAMES;
    } else if (hangover > 0) {
      activeFlags[i] = true;
      hangover -= 1;
    }
  }

  let speechFrames = 0;
  let silentFrames = 0;
  const pauseDurationsMs: number[] = [];
  let currentSilentRun = 0;
  let hasSeenSpeech = false;

  for (let i = 0; i < activeFlags.length; i += 1) {
    if (activeFlags[i]) {
      speechFrames += 1;
      if (hasSeenSpeech && currentSilentRun > 0) {
        const gapMs = currentSilentRun * frameMs;
        if (gapMs >= minPauseMs) {
          pauseDurationsMs.push(gapMs);
        }
      }
      currentSilentRun = 0;
      hasSeenSpeech = true;
    } else {
      silentFrames += 1;
      currentSilentRun += 1;
    }
  }

  // Also record trailing silence if speech occurred before it and silence >= minPauseMs
  if (hasSeenSpeech && currentSilentRun > 0) {
    const trailingMs = currentSilentRun * frameMs;
    if (trailingMs >= minPauseMs) {
      pauseDurationsMs.push(trailingMs);
    }
  }

  const estimatedSpeechActiveMs = Math.min(recordingDurationMs, speechFrames * frameMs);
  const totalSilentMs = Math.max(0, recordingDurationMs - estimatedSpeechActiveMs);
  const longestSilentIntervalMs =
    pauseDurationsMs.length > 0 ? Math.max(...pauseDurationsMs) : totalSilentMs;
  const speechToSilenceRatio =
    totalSilentMs > 0
      ? Number((estimatedSpeechActiveMs / totalSilentMs).toFixed(2))
      : estimatedSpeechActiveMs > 0
        ? Number((estimatedSpeechActiveMs / 1000).toFixed(2))
        : 0;

  return {
    recordingDurationMs,
    estimatedSpeechActiveMs,
    totalSilentMs,
    significantPauseCount: pauseDurationsMs.length,
    pauseDurationsMs,
    longestSilentIntervalMs,
    speechToSilenceRatio,
    rmsEnergyThreshold: rmsThreshold,
    frameSizeMs: frameMs,
    methodologyNote: VAD_METHODOLOGY_NOTE,
  };
}

export async function analyzeEncodedAudioBlob(blob: Blob): Promise<SpeechFeatures | null> {
  const AudioCtx =
    typeof window !== 'undefined'
      ? window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  try {
    const arrayBuf = await blob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuf);
    const channelData = audioBuffer.getChannelData(0);
    return analyzePcmSpeechActivity(channelData, audioBuffer.sampleRate);
  } catch {
    return null;
  } finally {
    try {
      await ctx.close();
    } catch {
      // Ignore close errors
    }
  }
}
