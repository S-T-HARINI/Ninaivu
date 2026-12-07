import { AUDIO_SCRIPT_MAP } from '../constants/audioManifest';
import type { VoiceSpeed } from '../types/common';

export interface PlaybackCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onAutoplayBlocked?: () => void;
  onFallbackUsed?: (reason: 'missing_recording' | 'playback_error') => void;
}

class TamilAudioController {
  private currentAudio: HTMLAudioElement | null = null;
  private activeTimer: number | null = null;
  private playbackToken = 0;

  stop(): void {
    this.playbackToken += 1;
    if (this.activeTimer !== null) {
      window.clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.src = '';
      } catch {
        // Ignore media cleanup error
      }
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel error
      }
    }
  }

  async playScript(
    audioKey: string,
    speed: VoiceSpeed = 'normal',
    callbacks: PlaybackCallbacks = {},
  ): Promise<{ usedFallback: boolean; autoplayBlocked: boolean }> {
    this.stop();
    const myToken = this.playbackToken;

    const item = AUDIO_SCRIPT_MAP[audioKey];
    if (!item) {
      callbacks.onEnd?.();
      return { usedFallback: true, autoplayBlocked: false };
    }

    const playbackRate = speed === 'slow' ? 0.85 : 1.0;
    callbacks.onStart?.();

    // 1. Play bundled MP3 recording directly (works offline from Workbox Cache API)
    try {
      const outcome = await this.playHtmlAudio(`/${item.filePath}`, playbackRate, myToken);
      if (myToken !== this.playbackToken) {
        return { usedFallback: false, autoplayBlocked: false };
      }
      if (outcome === 'autoplay_blocked') {
        callbacks.onAutoplayBlocked?.();
        callbacks.onEnd?.();
        return { usedFallback: false, autoplayBlocked: true };
      }
      callbacks.onEnd?.();
      return { usedFallback: false, autoplayBlocked: false };
    } catch {
      // Asset missing or unplayable -> fall through to clearly labelled dev fallback
    }

    if (myToken !== this.playbackToken) {
      return { usedFallback: true, autoplayBlocked: false };
    }

    callbacks.onFallbackUsed?.('missing_recording');
    await this.playDevelopmentFallback(item.tamilScript, playbackRate, myToken);
    if (myToken === this.playbackToken) {
      callbacks.onEnd?.();
    }
    return { usedFallback: true, autoplayBlocked: false };
  }

  /**
   * Plays a sequence of audio keys (used for standardized Market List trials).
   * Note: Standardized memory presentation passes speed='normal' and a fixed gapMs
   * so general instruction playback preferences do not distort test timing.
   */
  async playSequence(
    audioKeys: string[],
    speed: VoiceSpeed = 'normal',
    gapMs: number = 950,
    onItemIndex?: (idx: number) => void,
  ): Promise<void> {
    this.stop();
    const seqToken = this.playbackToken;

    for (let i = 0; i < audioKeys.length; i += 1) {
      if (seqToken !== this.playbackToken) return;
      onItemIndex?.(i);

      // Play item without bumping seqToken out from under the loop
      const item = AUDIO_SCRIPT_MAP[audioKeys[i]];
      if (item) {
        const rate = speed === 'slow' ? 0.85 : 1.0;
        try {
          const outcome = await this.playHtmlAudio(`/${item.filePath}`, rate, seqToken);
          if (outcome === 'autoplay_blocked') {
            return;
          }
        } catch {
          await this.playDevelopmentFallback(item.tamilScript, rate, seqToken);
        }
      }

      if (seqToken !== this.playbackToken) return;
      if (i < audioKeys.length - 1) {
        await new Promise<void>((resolve) => {
          this.activeTimer = window.setTimeout(resolve, gapMs);
        });
      }
    }
  }

  private playHtmlAudio(
    src: string,
    playbackRate: number,
    expectedToken: number,
  ): Promise<'played' | 'autoplay_blocked'> {
    return new Promise((resolve, reject) => {
      if (typeof Audio === 'undefined') {
        reject(new Error('HTMLAudioElement unavailable'));
        return;
      }
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.playbackRate = playbackRate;
      this.currentAudio = audio;

      let settled = false;
      const done = (fn: () => void) => {
        if (!settled) {
          settled = true;
          if (this.currentAudio === audio) {
            this.currentAudio = null;
          }
          fn();
        }
      };

      audio.onended = () => done(() => resolve('played'));
      audio.onerror = () => done(() => reject(new Error(`Failed to load ${src}`)));

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.catch((err: unknown) => {
          if (expectedToken !== this.playbackToken) {
            done(() => resolve('played'));
            return;
          }
          const name = err instanceof Error ? err.name : '';
          if (name === 'NotAllowedError') {
            done(() => resolve('autoplay_blocked'));
          } else {
            done(() => reject(err instanceof Error ? err : new Error('Audio play failed')));
          }
        });
      }
    });
  }

  private playDevelopmentFallback(
    tamilText: string,
    rate: number,
    expectedToken: number,
  ): Promise<void> {
    return new Promise((resolve) => {
      if (expectedToken !== this.playbackToken) {
        resolve();
        return;
      }
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined'
      ) {
        try {
          const voices = window.speechSynthesis.getVoices();
          const tamilVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ta'));
          if (tamilVoice) {
            const utter = new SpeechSynthesisUtterance(tamilText);
            utter.voice = tamilVoice;
            utter.lang = 'ta-IN';
            utter.rate = rate;
            let settled = false;
            const finish = () => {
              if (!settled) {
                settled = true;
                resolve();
              }
            };
            utter.onend = finish;
            utter.onerror = finish;
            this.activeTimer = window.setTimeout(finish, 4500);
            window.speechSynthesis.speak(utter);
            return;
          }
        } catch {
          // Fall through to timed visual fallback
        }
      }
      const ms = Math.min(3500, Math.max(1200, Math.round((tamilText.length * 45) / rate)));
      this.activeTimer = window.setTimeout(resolve, ms);
    });
  }
}

export const tamilAudioController = new TamilAudioController();
