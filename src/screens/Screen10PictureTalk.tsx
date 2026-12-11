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
                <span className="font-tamil">
                  {finalStatus === 'completed' ? 'மீண்டும் பதிவு செய்' : 'கேட்கத் தொடங்கு'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleStopRecording()}
                className="min-h-[50px] px-5 rounded-full bg-[#A54520] text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm"
              >
                <Square className="w-4 h-4 fill-current" />
                <span className="font-tamil">பதிவை நிறுத்து</span>
              </button>
            )}
          </div>

          <div className="font-tamil text-[11px] font-semibold text-[#1C2433]/75 text-center">
            {isRecording
              ? 'பேச்சு நேரடியாகப் பதிவு செய்யப்படுகிறது (சாதனத்தில் மட்டும்)...'
              : finalStatus === 'completed' && recordedBlob
                ? `குரல் பதிவு செய்யப்பட்டது (${Math.round((finalFeatures?.recordingDurationMs ?? 0) / 1000)}வி · ${(recordedBlob.size / 1024).toFixed(1)} KB)`
                : !activeFailureStatus
                  ? 'பங்கேற்பாளர் படத்தைப் பற்றிப் பேசும் முன் "கேட்கத் தொடங்கு" என்பதைத் தட்டவும்.'
                  : null}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#E8DCEE]/60 border border-[#D6CFC2] p-2.5 text-xs text-[#1C2433] flex items-center gap-2 font-tamil">
          <MicOff className="w-4 h-4 text-[#1C2433]/75 shrink-0" />
          <span>
            குரல் பதிவுக்கு சம்மதம் இல்லை — கீழே உள்ள பணியாளர் பட்டியலை மட்டும் பயன்படுத்தித் தொடரவும் (3 பேச்சு-செயல் மதிப்பெண்கள் கிடைக்காது).
          </span>
        </div>
      )}

      {voiceConsentGranted && activeFailureStatus && (
        <div className="rounded-xl bg-[#F4D1C5]/70 border border-[#A54520]/40 p-2.5 text-xs text-[#1C2433] flex items-center gap-2 font-tamil">
          <MicOff className="w-4 h-4 text-[#A54520] shrink-0" />
          <span>
            ஒலி கிடைக்கவில்லை ({activeFailureStatus}
            {errorDetail ? `: ${errorDetail}` : ''}). பேச்சு-செயல் அளவீடுகள் கிடைக்காது; கீழே உள்ள பணியாளர் பட்டியலைப் பயன்படுத்தவும்.
          </span>
        </div>
      )}

      {/* Worker-only panel (10 elements + overall activity bonus in Tamil) */}
      <div className="rounded-2xl bg-white/90 border border-[#D6CFC2] p-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setShowWorkerControls((v) => !v)}
          className="font-tamil text-xs font-bold text-[#14545D] flex items-center justify-between gap-2 text-left"
        >
          <span>
            பணியாளர் சரிபார்ப்புப் பட்டியல் ({mentionedIds.length}/{PONGAL_SCENE_ELEMENTS.length} கூறுகள்
            {activityDescribed ? ' + செயல் (+2)' : ''})
          </span>
          <span className="shrink-0">
            {isRecording ? `பதிவு ${elapsedSeconds}வி / 60வி` : showWorkerControls ? 'மறை' : 'விவரம் காட்டு'}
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
                className={`font-tamil min-h-[36px] px-2.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 ${
                  active
                    ? 'bg-[#D6EBDD] border-[#14545D] text-[#14545D]'
                    : 'bg-[#F8F4EA] border-[#D6CFC2] text-[#1C2433]'
                }`}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                <span>{el.labelTa}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setActivityDescribed((v) => !v)}
          className={`font-tamil min-h-[38px] px-3 rounded-xl text-xs font-bold border inline-flex items-center justify-between gap-2 text-left ${
            activityDescribed
              ? 'bg-[#D6EBDD] border-[#14545D] text-[#14545D]'
              : 'bg-[#F7E3AC]/45 border-[#D6CFC2] text-[#1C2433]'
          }`}
        >
          <span>முழுச் செயலையும் விவரித்தார் (பொங்கல் சமைத்தல் / கொண்டாடுதல்)</span>
          <span className="shrink-0">{activityDescribed ? '+2 மதிப்' : '0/2'}</span>
        </button>

        {showWorkerControls && finalFeatures && (
          <div className="font-tamil text-[11px] text-[#1C2433]/80 bg-[#F8F4EA] rounded-lg p-2">
            பேசத் தொடங்கிய நேரம்: {((finalFeatures.timeBeforeSpeakingMs ?? 0) / 1000).toFixed(1)}வி ·
            அமைதி: {Math.round((finalFeatures.silenceProportion ?? 0) * 100)}% ·
            இடைவெளிகள் (&gt;3வி): {finalFeatures.pausesOver3SecCount ?? 0}
          </div>
        )}
      </div>

      <button
        type="button"
        aria-label={t.participantControls.done}
        onClick={() => void handleDone()}
        className="min-h-[52px] mt-auto rounded-2xl bg-[#D6EBDD] border border-[#14545D]/30 text-[#1C2433] font-bold text-base inline-flex items-center justify-center gap-1.5"
      >
        <span className="font-tamil">முடிந்தது</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </ParticipantShell>
  );
};
