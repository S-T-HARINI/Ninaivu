import { describe, expect, it } from 'vitest';
import { analyzePcmSpeechActivity } from './vadAnalyzer';

describe('Energy-based RMS Voice Activity & Pause Analyzer', () => {
  it('returns zero speech and zero pauses for completely silent PCM buffer', () => {
    const sampleRate = 16000;
    const silence = new Float32Array(sampleRate * 2); // 2 seconds of 0
    const res = analyzePcmSpeechActivity(silence, sampleRate);

    expect(res.recordingDurationMs).toBe(2000);
    expect(res.estimatedSpeechActiveMs).toBe(0);
    expect(res.totalSilentMs).toBe(2000);
    expect(res.significantPauseCount).toBe(0);
    expect(res.methodologyNote).toContain('do NOT by themselves prove');
  });

  it('detects speech bursts separated by an 800ms pause', () => {
    const sampleRate = 16000;
    const totalSamples = sampleRate * 3; // 3 seconds
    const buf = new Float32Array(totalSamples);

    // Speech burst 1: 0.2s to 1.0s (sine wave amplitude 0.2)
    for (let i = Math.floor(0.2 * sampleRate); i < Math.floor(1.0 * sampleRate); i += 1) {
      buf[i] = 0.2 * Math.sin((2 * Math.PI * 220 * i) / sampleRate);
    }
    // Silence from 1.0s to 1.9s (~900ms, minus 100ms hangover = ~800ms gap)
    // Speech burst 2: 1.9s to 2.7s
    for (let i = Math.floor(1.9 * sampleRate); i < Math.floor(2.7 * sampleRate); i += 1) {
      buf[i] = 0.2 * Math.sin((2 * Math.PI * 260 * i) / sampleRate);
    }

    const res = analyzePcmSpeechActivity(buf, sampleRate);
    expect(res.recordingDurationMs).toBe(3000);
    expect(res.estimatedSpeechActiveMs).toBeGreaterThan(1400);
    expect(res.significantPauseCount).toBe(1);
    expect(res.longestSilentIntervalMs).toBeGreaterThanOrEqual(700);
    expect(res.speechToSilenceRatio).toBeGreaterThan(0.8);
  });
});
