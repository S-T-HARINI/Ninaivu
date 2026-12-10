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
  /** Time from recording start to first voiced speech frame (ms) */
  timeBeforeSpeakingMs?: number;
  /** Proportion of recording spent in silence [0, 1] */
  silenceProportion?: number;
  /** Number of silent gaps longer than 3 seconds (>3000ms) */
  pausesOver3SecCount?: number;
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
  /** Scene elements mentioned by participant as ticked by worker (0..10) */
  mentionedElements: string[];
  /** +2 bonus points when participant correctly describes the overall Pongal activity */
  activityDescribed?: boolean;
  /** Whether participant granted voice recording consent on Screen 5 */
  voiceConsentGranted?: boolean;
  totalElementsCount: number;
  durationMs: number;
  completedAt: number;
}
