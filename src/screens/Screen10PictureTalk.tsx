import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Mic, MicOff, Square } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticipantShell } from '../components/ui/ParticipantShell';
import { AudioPromptBar } from '../components/ui/AudioPromptBar';
import { PongalSceneSvg } from '../components/illustrations/PongalSceneSvg';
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
  const { savePictureTalkAndAdvance } = useScreening();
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

  const taskStartRef = useRef(performance.now());
  const [mentionedIds, setMentionedIds] = useState<string[]>([]);
  const [finalFeatures, setFinalFeatures] = useState<SpeechFeatures | null>(null);
  const [finalStatus, setFinalStatus] = useState<SpeechCaptureStatus | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | undefined>(undefined);
  const [recordedMime, setRecordedMime] = useState<string | undefined>(undefined);
  const [showWorkerControls, setShowWorkerControls] = useState(false);

  useEffect(() => {
    void play('pongal_picture_talk');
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
    let statusToSave = finalStatus ?? captureStatus ?? 'no_audio_captured';
    let featuresToSave = finalFeatures;
    let blobToSave = recordedBlob;
    let mimeToSave = recordedMime;

    if (isRecording) {
      const stopped = await stopRecording();
      if (stopped) {
        statusToSave = stopped.output.status;
        featuresToSave = stopped.features;
        blobToSave = stopped.output.blob;
        mimeToSave = stopped.output.mimeType;
      }
    }

    await savePictureTalkAndAdvance(
      {
        captureStatus: statusToSave,
        captureErrorDetail: errorDetail,
        mimeType: mimeToSave,
        audioStoredLocally: false,
        speechFeatures: featuresToSave ?? undefined,
        mentionedElements: mentionedIds,
        totalElementsCount: PONGAL_SCENE_ELEMENTS.length,
        durationMs: Math.max(0, Math.round(performance.now() - taskStartRef.current)),
        completedAt: Date.now(),
      },
      blobToSave,
    );
    navigate(ROUTES.CHANGE_COUNTING);
  };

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
        audioKey="pongal_picture_talk"
        isPlaying={isPlaying}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        disabled={isRecording}
        onPlay={() => {
          if (!isRecording) void play('pongal_picture_talk');
        }}
      />

      {/* Prominent Pongal scene illustration — no countdown timer shown to participant */}
      <PongalSceneSvg />

      <div className="flex items-center justify-center gap-3">
        {!isRecording ? (
          <button
            type="button"
            onClick={() => {
              // Stop any active instruction playback before opening microphone so TTS cannot leak into VAD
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

      {(captureStatus === 'permission_denied' || captureStatus === 'unsupported_codec') && (
        <div className="rounded-xl bg-[#F4D1C5]/70 border border-[#A54520]/40 p-2.5 text-xs text-[#1C2433] flex items-center gap-2">
          <MicOff className="w-4 h-4 text-[#A54520] shrink-0" />
          <span>
            Microphone unavailable ({captureStatus}). Audio metrics will be marked as missing data; continue using worker scene checklist below.
          </span>
        </div>
      )}

      {/* Worker-only panel (timing + scene elements checklist kept out of participant focus) */}
      <div className="rounded-2xl bg-white/90 border border-[#D6CFC2] p-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setShowWorkerControls((v) => !v)}
          className="text-xs font-bold text-[#14545D] flex items-center justify-between"
        >
          <span>
            Worker Checklist ({mentionedIds.length}/{PONGAL_SCENE_ELEMENTS.length} elements)
          </span>
          <span>
            {isRecording ? `Rec ${elapsedSeconds}s / 60s` : showWorkerControls ? 'Hide' : 'Show'}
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
                className={`min-h-[38px] px-2.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 ${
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

        {showWorkerControls && finalFeatures && (
          <div className="text-[11px] text-[#1C2433]/80 bg-[#F8F4EA] rounded-lg p-2">
            Speech active: {(finalFeatures.estimatedSpeechActiveMs / 1000).toFixed(1)}s · Silent:{' '}
            {(finalFeatures.totalSilentMs / 1000).toFixed(1)}s · Pauses (&ge;0.5s):{' '}
            {finalFeatures.significantPauseCount}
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
