import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Mic, MicOff, Square } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticipantShell } from '../components/ui/ParticipantShell';
import { AudioPromptBar } from '../components/ui/AudioPromptBar';
import { PONGAL_SCENE_ELEMENTS } from '../constants/pongalElements';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useSpeechCapture } from '../audio/useSpeechCapture';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { ROUTES } from '../constants/routes';
import type { SpeechCaptureStatus, SpeechFeatures } from '../types/speech';

export const Screen10PictureTalk: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const { activeSession, savePictureTalkAndAdvance } = useScreening();
  const { isPlaying, usingDevFallback, autoplayBlocked, play, stop: stopAudio } = useTamilAudio(
    settings.voiceSpeed,
  );
  const {
    isRecording,
    elapsedSeconds,
    status: captureStatus,
    errorDetail,
    startRecording,
    stopRecording,
    cleanup,
  } = useSpeechCapture(60);

  const voiceConsentGranted =
    activeSession?.consent === undefined ? true : Boolean(activeSession.consent.voiceRecordingConsented);

  const taskStartRef = useRef(performance.now());
  const [mentionedIds, setMentionedIds] = useState<string[]>([]);
  const [activityDescribed, setActivityDescribed] = useState(false);
  const [finalFeatures, setFinalFeatures] = useState<SpeechFeatures | null>(null);
  const [finalStatus, setFinalStatus] = useState<SpeechCaptureStatus | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | undefined>(undefined);
  const [recordedMime, setRecordedMime] = useState<string | undefined>(undefined);
  const [showWorkerControls, setShowWorkerControls] = useState(false);

  useEffect(() => {
    void play('s10_picture');
    return () => {
      cleanup();
    };
  }, [play, cleanup]);

  const handleStopRecording = async () => {
    const res = await stopRecording();
    if (res) {
      setFinalStatus(res.output.status);
      setRecordedMime(res.output.mimeType);
      setRecordedBlob(res.output.blob);
      setFinalFeatures(res.features);
    }
  };

  // Auto-stop recording when 60s target is reached
  useEffect(() => {
    if (isRecording && elapsedSeconds >= 60) {
      void handleStopRecording();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording, elapsedSeconds]);

  const toggleElement = (id: string) => {
    setMentionedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleDone = async () => {
    stopAudio();
    let statusToSave: SpeechCaptureStatus = voiceConsentGranted
      ? finalStatus ?? captureStatus ?? 'no_audio_captured'
      : 'skipped';
    let featuresToSave = finalFeatures;
    let blobToSave = recordedBlob;
    let mimeToSave = recordedMime;

    if (voiceConsentGranted && isRecording) {
      const stopped = await stopRecording();
      if (stopped) {
        statusToSave = stopped.output.status;
        featuresToSave = stopped.features;
        blobToSave = stopped.output.blob;
        mimeToSave = stopped.output.mimeType;
      }
    }

    if (statusToSave === 'completed' && (!blobToSave || blobToSave.size === 0)) {
      statusToSave = 'no_audio_captured';
      featuresToSave = null;
      blobToSave = undefined;
    }

    await savePictureTalkAndAdvance(
      {
        captureStatus: statusToSave,
        captureErrorDetail: voiceConsentGranted
          ? errorDetail
          : 'Voice recording consent declined on Screen 5.',
        mimeType: mimeToSave,
        audioStoredLocally: false,
        voiceConsentGranted,
        speechFeatures: featuresToSave ?? undefined,
        mentionedElements: mentionedIds,
        activityDescribed,
        totalElementsCount: PONGAL_SCENE_ELEMENTS.length,
        durationMs: Math.max(0, Math.round(performance.now() - taskStartRef.current)),
        completedAt: Date.now(),
      },
      voiceConsentGranted ? blobToSave : undefined,
    );
    navigate(ROUTES.CHANGE_COUNTING);
  };

  const activeFailureStatus =
    finalStatus && finalStatus !== 'completed'
      ? finalStatus
      : captureStatus && captureStatus !== 'completed'
        ? captureStatus
        : null;

  return (
    <ParticipantShell
      stepId="picture_talk"
      taskKey="picture_talk"
      onBeforePause={() => {
        if (isRecording) void handleStopRecording();
      }}
      onNextOverride={() => void handleDone()}
    >
      <AudioPromptBar
        audioKey="s10_picture"
        isPlaying={isPlaying}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        disabled={isRecording}
        onPlay={() => {
          if (!isRecording) void play('s10_picture');
        }}
      />

      {/* Exact AI-generated Pongal photograph from Content Pack p. 8 (display whole via object-contain) */}
      <div className="w-full rounded-2xl border-2 border-[#D6CFC2] bg-white overflow-hidden flex items-center justify-center p-1">
        <img
          src="/images/pongal/pongal-scene.jpg"
          alt="Tamil Pongal scene with woman cooking pot over fire, sugarcane, kolam, cow, house, banana tree, and mango-leaf garland"
          className="w-full max-h-[340px] object-contain rounded-xl"
        />
      </div>

      {/* Microphone capture OR explicit voice-declined status */}
      {voiceConsentGranted ? (
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center justify-center gap-3">
            {!isRecording ? (
              <button
                type="button"
                onClick={() => {
                  // Stop instruction audio strictly before opening microphone so TTS cannot contaminate speech capture
                  stopAudio();
                  void startRecording();
                }}
                className="min-h-[50px] px-5 rounded-full bg-[#14545D] text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm"
              >
                <Mic className="w-5 h-5" />
                <span>{finalStatus === 'completed' ? 'Re-record Speech' : 'Start Listening'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleStopRecording()}
                className="min-h-[50px] px-5 rounded-full bg-[#A54520] text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>Stop Recording</span>
              </button>
            )}
          </div>

          <div className="text-[11px] font-semibold text-[#1C2433]/75">
            {isRecording
              ? 'Recording speech live (local on-device only)...'
              : finalStatus === 'completed' && recordedBlob
                ? `Audio captured (${Math.round((finalFeatures?.recordingDurationMs ?? 0) / 1000)}s · ${(recordedBlob.size / 1024).toFixed(1)} KB)`
                : !activeFailureStatus
                  ? 'Tap Start Listening before participant describes the picture.'
                  : null}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#E8DCEE]/60 border border-[#D6CFC2] p-2.5 text-xs text-[#1C2433] flex items-center gap-2">
          <MicOff className="w-4 h-4 text-[#1C2433]/75 shrink-0" />
          <span>
            Voice recording declined — continue picture talk using the worker scene checklist only (3 speech-process points marked unavailable).
          </span>
        </div>
      )}

      {voiceConsentGranted && activeFailureStatus && (
        <div className="rounded-xl bg-[#F4D1C5]/70 border border-[#A54520]/40 p-2.5 text-xs text-[#1C2433] flex items-center gap-2">
          <MicOff className="w-4 h-4 text-[#A54520] shrink-0" />
          <span>
            Audio unavailable ({activeFailureStatus}
            {errorDetail ? `: ${errorDetail}` : ''}). Speech process metrics marked unavailable; continue using worker scene checklist below.
          </span>
        </div>
      )}

      {/* Worker-only panel (10 elements + overall activity bonus kept out of participant focus) */}
      <div className="rounded-2xl bg-white/90 border border-[#D6CFC2] p-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setShowWorkerControls((v) => !v)}
          className="text-xs font-bold text-[#14545D] flex items-center justify-between"
        >
          <span>
            Worker Checklist ({mentionedIds.length}/{PONGAL_SCENE_ELEMENTS.length} elements
            {activityDescribed ? ' + activity (+2)' : ''})
          </span>
          <span>
            {isRecording ? `Rec ${elapsedSeconds}s / 60s` : showWorkerControls ? 'Hide' : 'Show details'}
          </span>
        </button>

        <div className="flex flex-wrap gap-1.5">
          {PONGAL_SCENE_ELEMENTS.map((el) => {
            const active = mentionedIds.includes(el.id);
            return (
              <button
                key={el.id}
                type="button"
                onClick={() => toggleElement(el.id)}
                className={`min-h-[36px] px-2.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 ${
                  active
                    ? 'bg-[#D6EBDD] border-[#14545D] text-[#14545D]'
                    : 'bg-[#F8F4EA] border-[#D6CFC2] text-[#1C2433]'
                }`}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                <span>{el.labelEn}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setActivityDescribed((v) => !v)}
          className={`min-h-[38px] px-3 rounded-xl text-xs font-bold border inline-flex items-center justify-between ${
            activityDescribed
              ? 'bg-[#D6EBDD] border-[#14545D] text-[#14545D]'
              : 'bg-[#F7E3AC]/45 border-[#D6CFC2] text-[#1C2433]'
          }`}
        >
          <span>Described overall activity (cooking / celebrating Pongal)</span>
          <span>{activityDescribed ? '+2 pts' : '0/2'}</span>
        </button>

        {showWorkerControls && finalFeatures && (
          <div className="text-[11px] text-[#1C2433]/80 bg-[#F8F4EA] rounded-lg p-2">
            Start delay: {((finalFeatures.timeBeforeSpeakingMs ?? 0) / 1000).toFixed(1)}s ·
            Silence: {Math.round((finalFeatures.silenceProportion ?? 0) * 100)}% ·
            Pauses (&gt;3s): {finalFeatures.pausesOver3SecCount ?? 0}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => void handleDone()}
        className="min-h-[52px] mt-auto rounded-2xl bg-[#D6EBDD] border border-[#14545D]/30 text-[#1C2433] font-bold text-base inline-flex items-center justify-center gap-1.5"
      >
        <span>{t.participantControls.done}</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </ParticipantShell>
  );
};
