export type SpeechCaptureStatus =
  | 'completed'
  | 'permission_denied'
  | 'unsupported_codec'
  | 'interrupted'
  | 'no_audio_captured'
  | 'skipped';

export interface SpeechFeatures {
  recordingDurationMs: number;
  estimatedSpeechActiveMs: number;
  totalSilentMs: number;
  significantPauseCount: number;
  pauseDurationsMs: number[];
  longestSilentIntervalMs: number;
  speechToSilenceRatio: number;
  /** Documented energy threshold used for RMS voice activity estimation */
  rmsEnergyThreshold: number;
  frameSizeMs: number;
  /** Note documenting acoustic estimation limitations */
  methodologyNote: string;
}

export interface PictureTalkResult {
  captureStatus: SpeechCaptureStatus;
  captureErrorDetail?: string;
  mimeType?: string;
  /** Stored only if explicit consent and retention policy permit */
  audioStoredLocally: boolean;
  audioRecordId?: string;
  speechFeatures?: SpeechFeatures;
  /** Scene elements mentioned by participant as ticked by worker */
  mentionedElements: string[];
  totalElementsCount: number;
  durationMs: number;
  completedAt: number;
}
