import { AUDIO_SCRIPT_MAP } from '../constants/audioManifest';
import type { VoiceSpeed } from '../types/common';

export interface PlaybackCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onFallbackUsed?: (reason: 'missing_recording' | 'playback_error') => void;
}

class TamilAudioController {
  private currentAudio: HTMLAudioElement | null = null;
  private activeTimer: number | null = null;
  private isCancelled = false;

  stop(): void {
    this.isCancelled = true;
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
  ): Promise<{ usedFallback: boolean }> {
    this.stop();
    this.isCancelled = false;

    const item = AUDIO_SCRIPT_MAP[audioKey];
    if (!item) {
      callbacks.onEnd?.();
      return { usedFallback: true };
    }

    const playbackRate = speed === 'slow' ? 0.8 : 1.0;
    callbacks.onStart?.();

    // 1. Try pre-recorded bundled audio file first
    try {
      const head = await fetch(`/${item.filePath}`, { method: 'HEAD' });
      const contentType = head.headers.get('content-type') ?? '';
      if (head.ok && contentType.startsWith('audio/')) {
        await this.playHtmlAudio(`/${item.filePath}`, playbackRate);
        if (!this.isCancelled) callbacks.onEnd?.();
        return { usedFallback: false };
      }
    } catch {
      // Fall through to clearly labelled development fallback
    }

    if (this.isCancelled) return { usedFallback: true };

    // 2. Development fallback when studio Tamil recordings are not yet bundled.
    // Note: Browser speechSynthesis availability varies by device & OS and is not
    // guaranteed offline on all Android phones.
    callbacks.onFallbackUsed?.('missing_recording');
    await this.playDevelopmentFallback(item.tamilScript, playbackRate);
    if (!this.isCancelled) {
      callbacks.onEnd?.();
    }
    return { usedFallback: true };
  }

  async playSequence(
    audioKeys: string[],
    speed: VoiceSpeed,
    gapMs: number = 950,
    onItemIndex?: (idx: number) => void,
  ): Promise<void> {
    this.stop();
    this.isCancelled = false;
    for (let i = 0; i < audioKeys.length; i += 1) {
      if (this.isCancelled) return;
      onItemIndex?.(i);
      await this.playScript(audioKeys[i], speed);
      if (this.isCancelled) return;
      if (i < audioKeys.length - 1) {
        await new Promise<void>((resolve) => {
          this.activeTimer = window.setTimeout(resolve, speed === 'slow' ? gapMs * 1.25 : gapMs);
        });
      }
    }
  }

  private playHtmlAudio(src: string, playbackRate: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = new Audio(src);
      audio.playbackRate = playbackRate;
      this.currentAudio = audio;
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error('Audio element error'));
      audio.play().catch(reject);
    });
  }

  private playDevelopmentFallback(tamilText: string, rate: number): Promise<void> {
    return new Promise((resolve) => {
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
            // Safety timeout in case synthesis hangs silently
            this.activeTimer = window.setTimeout(finish, 4500);
            window.speechSynthesis.speak(utter);
            return;
          }
        } catch {
          // Fall through to timed silent indicator
        }
      }
      // Visual-only fallback duration proportional to script length
      const ms = Math.min(3500, Math.max(1200, Math.round((tamilText.length * 45) / rate)));
      this.activeTimer = window.setTimeout(resolve, ms);
    });
  }
}

export const tamilAudioController = new TamilAudioController();
