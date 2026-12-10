import { describe, expect, it } from 'vitest';
import { analyzeLiveRmsFrames, analyzePcmSpeechActivity } from './vadAnalyzer';

describe('Energy-based RMS Voice Activity & Pause Analyzer', () => {
  it('returns zero speech and 100% silence for completely silent PCM buffer', () => {
    const sampleRate = 16000;
    const silence = new Float32Array(sampleRate * 2); // 2 seconds of 0
    const res = analyzePcmSpeechActivity(silence, sampleRate);

    expect(res.recordingDurationMs).toBe(2000);
    expect(res.estimatedSpeechActiveMs).toBe(0);
    expect(res.totalSilentMs).toBe(2000);
    expect(res.silenceProportion).toBe(1);
    expect(res.significantPauseCount).toBe(0);
    expect(res.methodologyNote).toContain('do NOT by themselves prove');
  });

  it('detects speech bursts separated by an 800ms pause and computes onset delay', () => {
    const sampleRate = 16000;
    const totalSamples = sampleRate * 3; // 3 seconds
    const buf = new Float32Array(totalSamples);

    // Speech burst 1: 0.2s to 1.0s
    for (let i = Math.floor(0.2 * sampleRate); i < Math.floor(1.0 * sampleRate); i += 1) {
      buf[i] = 0.2 * Math.sin((2 * Math.PI * 220 * i) / sampleRate);
    }
    // Speech burst 2: 1.9s to 2.7s
    for (let i = Math.floor(1.9 * sampleRate); i < Math.floor(2.7 * sampleRate); i += 1) {
      buf[i] = 0.2 * Math.sin((2 * Math.PI * 260 * i) / sampleRate);
    }

    const res = analyzePcmSpeechActivity(buf, sampleRate);
    expect(res.recordingDurationMs).toBe(3000);
    expect(res.estimatedSpeechActiveMs).toBeGreaterThan(1400);
    expect(res.timeBeforeSpeakingMs).toBeGreaterThanOrEqual(150);
    expect(res.significantPauseCount).toBe(1);
    expect(res.pausesOver3SecCount).toBe(0);
    expect(res.longestSilentIntervalMs).toBeGreaterThanOrEqual(700);
    expect(res.speechToSilenceRatio).toBeGreaterThan(0.8);
  });

  it('computes pauses > 3s and fallback metrics from live RMS analyser frames', () => {
    // 200 frames * 25ms = 5s recording: 0.5s speech, 3.5s silence, 1.0s speech
    const rmsFrames = new Array<number>(200).fill(0.001);
    for (let i = 0; i < 20; i += 1) rmsFrames[i] = 0.08; // 0..0.5s
    for (let i = 160; i < 200; i += 1) rmsFrames[i] = 0.09; // 4.0..5.0s

    const res = analyzeLiveRmsFrames(rmsFrames, 5000);
    expect(res.recordingDurationMs).toBe(5000);
    expect(res.timeBeforeSpeakingMs).toBe(0);
    expect(res.pausesOver3SecCount).toBe(1);
    expect(res.silenceProportion).toBeGreaterThan(0.5);
  });
});
