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

    const resSlow = await tamilAudioController.playScript('kolam_copy_instruction', 'slow');
    expect(resSlow).toEqual({ usedFallback: false, autoplayBlocked: false });
    expect(createdSrcs[0]).toBe('/audio/ta/kolam/kolam_copy_instruction.mp3');
    expect(rates[0]).toBe(0.85);

    const resNormal = await tamilAudioController.playScript('pongal_picture_talk', 'normal');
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
    const res = await tamilAudioController.playScript('consent_intro', 'normal', {
      onAutoplayBlocked: () => {
        blockedCallbackFired = true;
      },
    });
    expect(blockedCallbackFired).toBe(true);
    expect(res).toEqual({ usedFallback: false, autoplayBlocked: true });
  });

  it('plays all 5 market list items sequentially in order', async () => {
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
      [
        'market_item_tomato',
        'market_item_onion',
        'market_item_brinjal',
        'market_item_banana',
        'market_item_coconut',
      ],
      'normal',
      5,
      (idx) => indices.push(idx),
    );

    expect(indices).toEqual([0, 1, 2, 3, 4]);
    expect(played).toEqual([
      '/audio/ta/market/market_item_tomato.mp3',
      '/audio/ta/market/market_item_onion.mp3',
      '/audio/ta/market/market_item_brinjal.mp3',
      '/audio/ta/market/market_item_banana.mp3',
      '/audio/ta/market/market_item_coconut.mp3',
    ]);
  });
});
