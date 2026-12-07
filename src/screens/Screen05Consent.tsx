import React, { useState } from 'react';
import { ChevronRight, Play, RotateCcw, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WorkerShell } from '../components/ui/WorkerShell';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { useTamilAudio } from '../audio/useTamilAudio';
import { ROUTES } from '../constants/routes';

export const Screen05Consent: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const { activeSession, saveConsentAndAdvance, declineConsentAndDiscard } = useScreening();
  const { isPlaying, usingDevFallback, playCount, play, getScript } = useTamilAudio(
    settings.voiceSpeed,
  );

  const [participantAgrees, setParticipantAgrees] = useState(false);
  const [familyAgrees, setFamilyAgrees] = useState(false);
  const [voiceConsent, setVoiceConsent] = useState(false);

  const familyRequired = Boolean(activeSession?.demographics.familyMemberPresent);
  const canContinue = participantAgrees && (!familyRequired || familyAgrees);
  const script = getScript('consent_intro');

  const handleContinue = async () => {
    if (!canContinue) return;
    await saveConsentAndAdvance({
      participantConsented: participantAgrees,
      familyMemberConsented: familyRequired ? familyAgrees : null,
      audioPlayedCount: playCount,
      voiceRecordingConsented: voiceConsent,
      consentedAt: Date.now(),
    });
    navigate(ROUTES.FITNESS_CHECK);
  };

  const handleDecline = async () => {
    await declineConsentAndDiscard();
    navigate(ROUTES.HOME);
  };

  return (
    <WorkerShell
      title={t.consent.title}
      subtitle={`Study ID ${activeSession?.studyId ?? ''}`}
      headerBg="blue"
      showBottomNav={false}
    >
      <button
        type="button"
        onClick={() => void play('consent_intro')}
        className="min-h-[54px] w-full rounded-2xl bg-[#1C2433] text-white font-bold text-base flex items-center justify-center gap-2.5 shadow-sm"
      >
        {isPlaying ? (
          <Volume2 className="w-5 h-5 animate-pulse" />
        ) : playCount > 0 ? (
          <RotateCcw className="w-5 h-5" />
        ) : (
          <Play className="w-5 h-5" />
        )}
        <span>{playCount > 0 ? t.consent.replayTamil : t.consent.playTamil}</span>
      </button>

      {usingDevFallback && (
        <p className="text-[11px] text-[#A54520] font-medium text-center">
          Development audio fallback active (studio Tamil WAV recording pending).
        </p>
      )}

      {script && (
        <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-3.5 space-y-2">
          <p className="font-tamil text-sm text-[#1C2433] leading-relaxed">{script.tamilScript}</p>
          <p className="text-xs text-[#1C2433]/75">{t.consent.summary}</p>
        </div>
      )}

      <div className="flex flex-col gap-3 pt-1">
        <label className="min-h-[52px] rounded-xl border border-[#D6CFC2] bg-white px-3.5 py-2.5 flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={participantAgrees}
            onChange={(e) => setParticipantAgrees(e.target.checked)}
            className="w-5 h-5 accent-[#14545D]"
          />
          <span className="text-sm font-semibold text-[#1C2433]">{t.consent.participantAgrees}</span>
        </label>

        {familyRequired && (
          <label className="min-h-[52px] rounded-xl border border-[#D6CFC2] bg-white px-3.5 py-2.5 flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={familyAgrees}
              onChange={(e) => setFamilyAgrees(e.target.checked)}
              className="w-5 h-5 accent-[#14545D]"
            />
            <span className="text-sm font-semibold text-[#1C2433]">{t.consent.familyAgrees}</span>
          </label>
        )}

        <label className="min-h-[48px] rounded-xl border border-[#D6CFC2] bg-[#F8F4EA]/60 px-3.5 py-2 flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={voiceConsent}
            onChange={(e) => setVoiceConsent(e.target.checked)}
            className="w-5 h-5 accent-[#14545D]"
          />
          <span className="text-xs text-[#1C2433]/85">{t.consent.voiceConsent}</span>
        </label>
      </div>

      <div className="flex flex-col gap-2.5 pt-2">
        <button
          type="button"
          disabled={!canContinue}
          onClick={() => void handleContinue()}
          className="min-h-[52px] w-full rounded-xl bg-[#D8E5F5] disabled:opacity-45 text-[#1C2433] font-bold text-base inline-flex items-center justify-center gap-1.5 border border-[#1C2433]/20"
        >
          <span>{t.consent.continueBtn}</span>
          <ChevronRight className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => void handleDecline()}
          className="min-h-[48px] w-full rounded-xl bg-[#F8F4EA] border border-[#D6CFC2] text-sm font-semibold text-[#A54520]"
        >
          {t.consent.doesNotAgree}
        </button>
      </div>
    </WorkerShell>
  );
};
