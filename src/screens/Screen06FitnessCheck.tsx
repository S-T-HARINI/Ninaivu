import React, { useState } from 'react';
import { AlertOctagon, ChevronRight, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WorkerShell } from '../components/ui/WorkerShell';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { ROUTES } from '../constants/routes';
import type { HandDrawingStatus, HearingStatus, VisionStatus } from '../types/assessment';

export const Screen06FitnessCheck: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const { activeSession, saveFitnessAndAdvance, clearActiveSessionFromMemory } = useScreening();
  const { play: playAudio, isPlaying: isPlayingHearing } = useTamilAudio(settings.voiceSpeed);

  const [vision, setVision] = useState<VisionStatus>('yes');
  const [hearing, setHearing] = useState<HearingStatus>('yes');
  const [fingerDrawing, setFingerDrawing] = useState<HandDrawingStatus>('yes');
  const [alertUsualSelf, setAlertUsualSelf] = useState<boolean>(true);
  const [urgentTriggered, setUrgentTriggered] = useState(false);

  const pillClass = (active: boolean) =>
    `min-h-[44px] px-4 rounded-full border text-sm font-semibold ${
      active
        ? 'bg-[#1C2433] text-white border-[#1C2433]'
        : 'bg-white text-[#1C2433] border-[#D6CFC2]'
    }`;

  const handleNext = async () => {
    const res = await saveFitnessAndAdvance({
      vision,
      hearing,
      fingerDrawing,
      alertUsualSelf,
      checkedAt: Date.now(),
    });
    if (res.suddenConfusion) {
      setUrgentTriggered(true);
    } else {
      navigate(ROUTES.PRACTICE);
    }
  };

  if (urgentTriggered) {
    return (
      <WorkerShell
        title={t.fitness.suddenConfusionTitle}
        subtitle={`Study ID ${activeSession?.studyId ?? ''}`}
        showBottomNav={false}
      >
        <div className="rounded-2xl border-2 border-[#A54520] bg-[#F4D1C5]/60 p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#8C240B]">
            <AlertOctagon className="w-6 h-6 shrink-0" />
            <h2 className="text-base font-bold">{t.fitness.suddenConfusionTitle}</h2>
          </div>
          <p className="text-sm text-[#1C2433] leading-relaxed">
            {t.fitness.suddenConfusionBody}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(ROUTES.REFERRAL_SLIP)}
          className="min-h-[52px] rounded-xl bg-[#A54520] text-white font-bold text-base"
        >
          {t.fitness.referNow}
        </button>
        <button
          type="button"
          onClick={() => {
            clearActiveSessionFromMemory();
            navigate(ROUTES.HOME);
          }}
          className="min-h-[48px] rounded-xl border border-[#D6CFC2] bg-white text-sm font-semibold"
        >
          {t.fitness.returnHome}
        </button>
      </WorkerShell>
    );
  }

  return (
    <WorkerShell
      title={t.fitness.title}
      subtitle={`Study ID ${activeSession?.studyId ?? ''}`}
      headerBg="blue"
      showBottomNav={false}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#1C2433]">{t.fitness.visionQ}</span>
          <div className="flex gap-2 flex-wrap">
            {(
              [
                ['yes', t.fitness.yes],
                ['glasses', t.fitness.glasses],
                ['no', t.fitness.no],
              ] as Array<[VisionStatus, string]>
            ).map(([val, label]) => (
              <button key={val} type="button" onClick={() => setVision(val)} className={pillClass(vision === val)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#1C2433]">{t.fitness.hearingQ}</span>
            <button
              type="button"
              onClick={() => void playAudio('s06_hearing')}
              className="min-h-[34px] px-2.5 rounded-full bg-[#D8E5F5] text-[#1C2433] text-xs font-semibold inline-flex items-center gap-1"
            >
              <Volume2 className={`w-3.5 h-3.5 ${isPlayingHearing ? 'animate-pulse' : ''}`} />
              <span>Test voice</span>
            </button>
          </div>
          <div className="flex gap-2 flex-wrap">
            {(
              [
                ['yes', t.fitness.yes],
                ['aid', t.fitness.aid],
                ['no', t.fitness.no],
              ] as Array<[HearingStatus, string]>
            ).map(([val, label]) => (
              <button key={val} type="button" onClick={() => setHearing(val)} className={pillClass(hearing === val)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#1C2433]">{t.fitness.handQ}</span>
          <div className="flex gap-2 flex-wrap">
            {(
              [
                ['yes', t.fitness.yes],
                ['difficulty', t.fitness.difficulty],
                ['no', t.fitness.no],
              ] as Array<[HandDrawingStatus, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFingerDrawing(val)}
                className={pillClass(fingerDrawing === val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#1C2433]">{t.fitness.alertQ}</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAlertUsualSelf(true)}
              className={pillClass(alertUsualSelf)}
            >
              {t.fitness.yes}
            </button>
            <button
              type="button"
              onClick={() => setAlertUsualSelf(false)}
              className={pillClass(!alertUsualSelf)}
            >
              {t.fitness.no}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleNext()}
          className="min-h-[52px] mt-2 rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-base inline-flex items-center justify-center gap-1.5 border border-[#1C2433]/20"
        >
          <span>{t.newPerson.next}</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </WorkerShell>
  );
};
