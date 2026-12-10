import { afterEach, describe, expect, it, vi } from 'vitest';
import { tamilAudioController } from './tamilAudioPlayer';

describe('TamilAudioController playback and sequential timing', () => {
  const OriginalAudio = globalThis.Audio;

  afterEach(() => {
    tamilAudioController.stop();
    globalThis.Audio = OriginalAudio;
    vi.restoreAllMocks();
  });

  it('plays bundled MP3 directly at slow (0.85x) or normal (1.0x) rate without speechSynthesis fallback', async () => {
    const createdSrcs: string[] = [];
    const rates: number[] = [];

    globalThis.Audio = class MockAudio {
      src: string;
      preload = '';
      playbackRate = 1;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(src: string) {
        this.src = src;
        createdSrcs.push(src);
      }
      pause() {}
      set currentTime(_v: number) {}
      play() {
        rates.push(this.playbackRate);
        queueMicrotask(() => this.onended?.());
        return Promise.resolve();
      }
    } as unknown as typeof Audio;

    const resSlow = await tamilAudioController.playScript('s08_kolam_copy', 'slow');
    expect(resSlow).toEqual({ usedFallback: false, autoplayBlocked: false });
    expect(createdSrcs[0]).toBe('/audio/ta/kolam/s08_kolam_copy.mp3');
    expect(rates[0]).toBe(0.85);

    const resNormal = await tamilAudioController.playScript('s10_picture', 'normal');
    expect(resNormal).toEqual({ usedFallback: false, autoplayBlocked: false });
    expect(rates[1]).toBe(1.0);
  });

  it('handles browser autoplay NotAllowedError cleanly without faking playback', async () => {
    globalThis.Audio = class BlockedAudio {
      src = '';
      preload = '';
      playbackRate = 1;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      pause() {}
      play() {
        const err = new Error('Autoplay blocked');
        err.name = 'NotAllowedError';
        return Promise.reject(err);
      }
    } as unknown as typeof Audio;

    let blockedCallbackFired = false;
    const res = await tamilAudioController.playScript('s05_consent', 'normal', {
      onAutoplayBlocked: () => {
        blockedCallbackFired = true;
      },
    });
    expect(blockedCallbackFired).toBe(true);
    expect(res).toEqual({ usedFallback: false, autoplayBlocked: true });
  });

  it('plays all 5 updated market list items (including greens) sequentially in order', async () => {
    const played: string[] = [];
    globalThis.Audio = class SeqAudio {
      src: string;
      preload = '';
      playbackRate = 1;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(src: string) {
        this.src = src;
      }
      pause() {}
      play() {
        played.push(this.src);
        queueMicrotask(() => this.onended?.());
        return Promise.resolve();
      }
    } as unknown as typeof Audio;

    const indices: number[] = [];
    await tamilAudioController.playSequence(
      ['s09_item1', 's09_item2', 's09_item3', 's09_item4', 's09_item5'],
      'normal',
      5,
      (idx) => indices.push(idx),
    );

    expect(indices).toEqual([0, 1, 2, 3, 4]);
    expect(played).toEqual([
      '/audio/ta/market/s09_item1.mp3',
      '/audio/ta/market/s09_item2.mp3',
      '/audio/ta/market/s09_item3.mp3',
      '/audio/ta/market/s09_item4.mp3',
      '/audio/ta/market/s09_item5.mp3',
    ]);
  });
});
