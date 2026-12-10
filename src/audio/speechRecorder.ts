import type { SpeechCaptureStatus } from '../types/speech';
import { DEFAULT_VAD_FRAME_MS } from './vadAnalyzer';

const PREFERRED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4;codecs=mp4a.40.2',
  'audio/mp4',
  'audio/ogg;codecs=opus',
  'audio/aac',
];

export function selectSupportedAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  if (typeof MediaRecorder.isTypeSupported !== 'function') return '';
  return PREFERRED_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
}

export interface RecordedAudioOutput {
  status: SpeechCaptureStatus;
  errorDetail?: string;
  mimeType?: string;
  blob?: Blob;
  durationMs: number;
  liveRmsFrames?: number[];
}

async function openMicrophoneStream(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    // Fallback to relaxed constraints on older/low-cost Android browsers if constraints fail
    const name = err instanceof Error ? err.name : '';
    if (name === 'OverconstrainedError' || name === 'NotSupportedError' || name === 'TypeError') {
      return await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    throw err;
  }
}

export class LocalSpeechRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: BlobPart[] = [];
  private startedAtMs = 0;
  private resolveStop: ((out: RecordedAudioOutput) => void) | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private rmsPollTimer: number | null = null;
  private liveRmsFrames: number[] = [];

  async start(): Promise<
    { ok: true; mimeType: string } | { ok: false; status: SpeechCaptureStatus; detail: string }
  > {
    this.cleanup();

    if (
      typeof window !== 'undefined' &&
      window.isSecureContext === false &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    ) {
      return {
        ok: false,
        status: 'permission_denied',
        detail: 'Microphone requires an HTTPS secure context or installed PWA.',
      };
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return {
        ok: false,
        status: 'unsupported_codec',
        detail: 'Microphone API (getUserMedia) is not supported in this browser.',
      };
    }

    if (typeof MediaRecorder === 'undefined') {
      return {
        ok: false,
        status: 'unsupported_codec',
        detail: 'MediaRecorder API is unavailable on this device.',
      };
    }

    const mimeType = selectSupportedAudioMimeType();

    try {
      this.stream = await openMicrophoneStream();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Microphone permission denied';
      return {
        ok: false,
        status: 'permission_denied',
        detail: message,
      };
    }

    const audioTracks = this.stream.getAudioTracks();
    if (audioTracks.length === 0 || audioTracks.every((t) => t.readyState === 'ended')) {
      this.cleanup();
      return {
        ok: false,
        status: 'no_audio_captured',
        detail: 'No active microphone audio track was available.',
      };
    }

    this.startLiveAnalyser(this.stream);

    try {
      const options = mimeType ? { mimeType } : undefined;
      this.mediaRecorder = options ? new MediaRecorder(this.stream, options) : new MediaRecorder(this.stream);
      this.chunks = [];
      this.startedAtMs = performance.now();

      this.mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          this.chunks.push(ev.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        const durationMs = Math.max(0, Math.round(performance.now() - this.startedAtMs));
        const finalType = this.mediaRecorder?.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(this.chunks, { type: finalType });
        const capturedFrames = [...this.liveRmsFrames];
        const resolver = this.resolveStop;
        this.cleanupTracks();
        this.stopLiveAnalyser();
        if (resolver) {
          this.resolveStop = null;
          if (blob.size === 0) {
            resolver({
              status: 'no_audio_captured',
              errorDetail: 'No audio frames were captured by MediaRecorder.',
              durationMs,
              liveRmsFrames: capturedFrames,
            });
          } else {
            resolver({
              status: 'completed',
              mimeType: finalType,
              blob,
              durationMs,
              liveRmsFrames: capturedFrames,
            });
          }
        }
      };

      this.mediaRecorder.onerror = () => {
        const durationMs = Math.max(0, Math.round(performance.now() - this.startedAtMs));
        const resolver = this.resolveStop;
        this.cleanupTracks();
        this.stopLiveAnalyser();
        if (resolver) {
          this.resolveStop = null;
          resolver({
            status: 'interrupted',
            errorDetail: 'Audio recording interrupted by device.',
            durationMs,
          });
        }
      };

      try {
        this.mediaRecorder.start(250);
      } catch {
        // Fallback when timeslice argument fails on some mobile browsers
        this.mediaRecorder.start();
      }
      return { ok: true, mimeType: this.mediaRecorder.mimeType || mimeType || 'audio/webm' };
    } catch (err) {
      this.cleanup();
      return {
        ok: false,
        status: 'unsupported_codec',
        detail: err instanceof Error ? err.message : 'Could not start MediaRecorder.',
      };
    }
  }

  private startLiveAnalyser(stream: MediaStream): void {
    const AudioCtx =
      typeof window !== 'undefined'
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);

      const timeDomainBuf = new Float32Array(analyser.fftSize);
      this.audioContext = ctx;
      this.sourceNode = source;
      this.analyser = analyser;
      this.liveRmsFrames = [];

      this.rmsPollTimer = window.setInterval(() => {
        if (!this.analyser) return;
        this.analyser.getFloatTimeDomainData(timeDomainBuf);
        let sumSq = 0;
        for (let i = 0; i < timeDomainBuf.length; i += 1) {
          sumSq += timeDomainBuf[i] * timeDomainBuf[i];
        }
        this.liveRmsFrames.push(Math.sqrt(sumSq / timeDomainBuf.length));
      }, DEFAULT_VAD_FRAME_MS);
    } catch {
      // Live Web Audio fallback optional when headless/jsdom lacks Web Audio API
    }
  }

  private stopLiveAnalyser(): void {
    if (this.rmsPollTimer !== null) {
      window.clearInterval(this.rmsPollTimer);
      this.rmsPollTimer = null;
    }
    try {
      this.sourceNode?.disconnect();
      this.analyser?.disconnect();
      void this.audioContext?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.sourceNode = null;
    this.analyser = null;
    this.audioContext = null;
  }

  stop(): Promise<RecordedAudioOutput> {
    if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
      this.cleanup();
      return Promise.resolve({
        status: 'no_audio_captured',
        errorDetail: 'Recorder was not active.',
        durationMs: 0,
      });
    }
    return new Promise((resolve) => {
      this.resolveStop = resolve;
      try {
        if (this.mediaRecorder?.state === 'recording' && typeof this.mediaRecorder.requestData === 'function') {
          this.mediaRecorder.requestData();
        }
      } catch {
        // Ignore requestData errors on browsers that flush only on stop()
      }
      try {
        this.mediaRecorder?.stop();
      } catch {
        this.cleanup();
        resolve({
          status: 'interrupted',
          errorDetail: 'Failed to stop recorder cleanly.',
          durationMs: 0,
        });
      }
    });
  }

  private cleanupTracks(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore track stop error
        }
      }
      this.stream = null;
    }
  }

  cleanup(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch {
        // Ignore
      }
    }
    this.mediaRecorder = null;
    this.cleanupTracks();
    this.stopLiveAnalyser();
    this.chunks = [];
    this.liveRmsFrames = [];
    this.resolveStop = null;
  }
}
