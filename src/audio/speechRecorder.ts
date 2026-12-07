import type { SpeechCaptureStatus } from '../types/speech';

const PREFERRED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
];

export function selectSupportedAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  if (typeof MediaRecorder.isTypeSupported !== 'function') return '';
  return PREFERRED_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
}

export interface RecordedAudioOutput {
  status: SpeechCaptureStatus;
  errorDetail?: string;
  mimeType?: string;
  blob?: Blob;
  durationMs: number;
}

export class LocalSpeechRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: BlobPart[] = [];
  private startedAtMs = 0;
  private resolveStop: ((out: RecordedAudioOutput) => void) | null = null;

  async start(): Promise<{ ok: true; mimeType: string } | { ok: false; status: SpeechCaptureStatus; detail: string }> {
    this.cleanup();

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return {
        ok: false,
        status: 'unsupported_codec',
        detail: 'Microphone API (getUserMedia) is not supported in this browser.',
      };
    }

    const mimeType = selectSupportedAudioMimeType();
    if (mimeType === undefined && typeof MediaRecorder === 'undefined') {
      return {
        ok: false,
        status: 'unsupported_codec',
        detail: 'MediaRecorder API is unavailable on this device.',
      };
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Microphone permission denied';
      return {
        ok: false,
        status: 'permission_denied',
        detail: message,
      };
    }

    try {
      const options = mimeType ? { mimeType } : undefined;
      this.mediaRecorder = new MediaRecorder(this.stream, options);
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
        const resolver = this.resolveStop;
        this.cleanupTracks();
        if (resolver) {
          this.resolveStop = null;
          if (blob.size === 0) {
            resolver({
              status: 'no_audio_captured',
              errorDetail: 'No audio frames were captured.',
              durationMs,
            });
          } else {
            resolver({
              status: 'completed',
              mimeType: finalType,
              blob,
              durationMs,
            });
          }
        }
      };

      this.mediaRecorder.onerror = () => {
        const durationMs = Math.max(0, Math.round(performance.now() - this.startedAtMs));
        const resolver = this.resolveStop;
        this.cleanupTracks();
        if (resolver) {
          this.resolveStop = null;
          resolver({
            status: 'interrupted',
            errorDetail: 'Audio recording interrupted by device.',
            durationMs,
          });
        }
      };

      this.mediaRecorder.start(250);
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
    this.chunks = [];
    this.resolveStop = null;
  }
}
