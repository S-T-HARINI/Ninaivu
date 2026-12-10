import type { SpeechFeatures } from '../types/speech';

export const DEFAULT_VAD_RMS_THRESHOLD = 0.015;
export const DEFAULT_VAD_FRAME_MS = 25;
export const SIGNIFICANT_PAUSE_MIN_MS = 500;
const LONG_PAUSE_THRESHOLD_MS = 3000;
const HANGOVER_FRAMES = 4; // 100ms hangover prevents clipping trailing syllables

export const VAD_METHODOLOGY_NOTE =
  'Energy-based RMS voice activity estimation (threshold 0.015, 25ms frames, >=500ms silent gaps; pauses >3s counted separately). Acoustic pauses can reflect environmental noise, microphone distance, or thinking style and do NOT by themselves prove word-finding impairment.';

function buildSpeechFeaturesFromRmsSeries(
  frameRms: readonly number[],
  recordingDurationMs: number,
  options: {
    rmsThreshold?: number;
    frameMs?: number;
    minPauseMs?: number;
  } = {},
): SpeechFeatures {
  const rmsThreshold = options.rmsThreshold ?? DEFAULT_VAD_RMS_THRESHOLD;
  const frameMs = options.frameMs ?? DEFAULT_VAD_FRAME_MS;
  const minPauseMs = options.minPauseMs ?? SIGNIFICANT_PAUSE_MIN_MS;

  if (frameRms.length === 0 || recordingDurationMs <= 0) {
    return {
      recordingDurationMs: Math.max(0, Math.round(recordingDurationMs)),
      estimatedSpeechActiveMs: 0,
      totalSilentMs: Math.max(0, Math.round(recordingDurationMs)),
      timeBeforeSpeakingMs: Math.max(0, Math.round(recordingDurationMs)),
      silenceProportion: 1,
      pausesOver3SecCount: 0,
      significantPauseCount: 0,
      pauseDurationsMs: [],
      longestSilentIntervalMs: Math.max(0, Math.round(recordingDurationMs)),
      speechToSilenceRatio: 0,
      rmsEnergyThreshold: rmsThreshold,
      frameSizeMs: frameMs,
      methodologyNote: VAD_METHODOLOGY_NOTE,
    };
  }

  const effectiveFrameMs = recordingDurationMs / frameRms.length;
  const frameFlags = frameRms.map((rms) => rms >= rmsThreshold);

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
  const pauseDurationsMs: number[] = [];
  let currentSilentRun = 0;
  let hasSeenSpeech = false;
  let firstSpeechIdx: number | null = null;

  for (let i = 0; i < activeFlags.length; i += 1) {
    if (activeFlags[i]) {
      if (firstSpeechIdx === null) {
        firstSpeechIdx = i;
      }
      speechFrames += 1;
      if (hasSeenSpeech && currentSilentRun > 0) {
        const gapMs = Math.round(currentSilentRun * effectiveFrameMs);
        if (gapMs >= minPauseMs) {
          pauseDurationsMs.push(gapMs);
        }
      }
      currentSilentRun = 0;
      hasSeenSpeech = true;
    } else {
      currentSilentRun += 1;
    }
  }

  if (hasSeenSpeech && currentSilentRun > 0) {
    const trailingMs = Math.round(currentSilentRun * effectiveFrameMs);
    if (trailingMs >= minPauseMs) {
      pauseDurationsMs.push(trailingMs);
    }
  }

  const estimatedSpeechActiveMs = Math.min(
    recordingDurationMs,
    Math.round(speechFrames * effectiveFrameMs),
  );
  const totalSilentMs = Math.max(0, recordingDurationMs - estimatedSpeechActiveMs);
  const longestSilentIntervalMs =
    pauseDurationsMs.length > 0 ? Math.max(...pauseDurationsMs) : totalSilentMs;
  const speechToSilenceRatio =
    totalSilentMs > 0
      ? Number((estimatedSpeechActiveMs / totalSilentMs).toFixed(2))
      : estimatedSpeechActiveMs > 0
        ? Number((estimatedSpeechActiveMs / 1000).toFixed(2))
        : 0;
  const timeBeforeSpeakingMs =
    firstSpeechIdx !== null
      ? Math.round(firstSpeechIdx * effectiveFrameMs)
      : recordingDurationMs;
  const silenceProportion = Number(
    (totalSilentMs / Math.max(1, recordingDurationMs)).toFixed(3),
  );
  const pausesOver3SecCount = pauseDurationsMs.filter(
    (gap) => gap >= LONG_PAUSE_THRESHOLD_MS,
  ).length;

  return {
    recordingDurationMs,
    estimatedSpeechActiveMs,
    totalSilentMs,
    timeBeforeSpeakingMs,
    silenceProportion,
    pausesOver3SecCount,
    significantPauseCount: pauseDurationsMs.length,
    pauseDurationsMs,
    longestSilentIntervalMs,
    speechToSilenceRatio,
    rmsEnergyThreshold: rmsThreshold,
    frameSizeMs: frameMs,
    methodologyNote: VAD_METHODOLOGY_NOTE,
  };
}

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
  const frameMs = options.frameMs ?? DEFAULT_VAD_FRAME_MS;
  if (samples.length === 0 || sampleRateHz <= 0) {
    return buildSpeechFeaturesFromRmsSeries([], 0, options);
  }

  const recordingDurationMs = Math.round((samples.length / sampleRateHz) * 1000);
  const frameSamples = Math.max(1, Math.round((sampleRateHz * frameMs) / 1000));
  const frameRms: number[] = [];

  for (let start = 0; start < samples.length; start += frameSamples) {
    const end = Math.min(samples.length, start + frameSamples);
    let sumSq = 0;
    for (let i = start; i < end; i += 1) {
      sumSq += samples[i] * samples[i];
    }
    frameRms.push(Math.sqrt(sumSq / (end - start)));
  }

  return buildSpeechFeaturesFromRmsSeries(frameRms, recordingDurationMs, options);
}

/**
 * Analyzes real-time RMS energy frames sampled directly from an active microphone AnalyserNode
 * (used as an on-device fallback when MediaRecorder encoded blobs cannot be decoded by decodeAudioData).
 */
export function analyzeLiveRmsFrames(
  frameRms: readonly number[],
  recordingDurationMs: number,
  options: {
    rmsThreshold?: number;
    frameMs?: number;
    minPauseMs?: number;
  } = {},
): SpeechFeatures {
  return buildSpeechFeaturesFromRmsSeries(frameRms, recordingDurationMs, options);
}

export async function analyzeEncodedAudioBlob(
  blob: Blob,
  liveRmsFrames?: readonly number[],
  recordedDurationMs?: number,
): Promise<SpeechFeatures | null> {
  const AudioCtx =
    typeof window !== 'undefined'
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;

  if (AudioCtx && blob.size > 0) {
    const ctx = new AudioCtx();
    try {
      const arrayBuf = await blob.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuf);
      const channelData = audioBuffer.getChannelData(0);
      return analyzePcmSpeechActivity(channelData, audioBuffer.sampleRate);
    } catch {
      // Fallback below uses genuine microphone RMS frames captured during the recording session
    } finally {
      try {
        await ctx.close();
      } catch {
        // Ignore close errors
      }
    }
  }

  if (blob.size > 0 && liveRmsFrames && liveRmsFrames.length > 0) {
    return analyzeLiveRmsFrames(
      liveRmsFrames,
      recordedDurationMs ?? liveRmsFrames.length * DEFAULT_VAD_FRAME_MS,
    );
  }

  return null;
}
