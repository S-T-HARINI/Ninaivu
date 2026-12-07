import React, { useEffect, useState } from 'react';
import { ChevronRight, Pause, Play, SkipForward, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useScreening } from '../../context/ScreeningContext';
import { useSettings } from '../../context/SettingsContext';
import { STEP_TO_ROUTE } from '../../session/sessionStateMachine';
import { ROUTES } from '../../constants/routes';
import { tamilAudioController } from '../../audio/tamilAudioPlayer';
import type { ScreeningStepId, TaskKey } from '../../types/session';

interface ParticipantShellProps {
  stepId: ScreeningStepId;
  taskKey?: TaskKey;
  /** Optional custom Next handler; otherwise skips or advances */
  onNextOverride?: () => void;
  onBeforePause?: () => void;
  children: React.ReactNode;
}

export const ParticipantShell: React.FC<ParticipantShellProps> = ({
  stepId,
  taskKey,
  onNextOverride,
  onBeforePause,
  children,
}) => {
  const navigate = useNavigate();
  const { t } = useSettings();
  const {
    activeSession,
    pauseActiveScreening,
    resumeActiveScreening,
    skipCurrentTask,
    cancelActiveScreening,
  } = useScreening();

  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const isPaused = activeSession?.state === 'paused';

  useEffect(() => {
    return () => {
      tamilAudioController.stop();
    };
  }, []);

  const handlePause = async () => {
    tamilAudioController.stop();
    onBeforePause?.();
    await pauseActiveScreening();
  };

  const handleSkip = async () => {
    tamilAudioController.stop();
    if (!taskKey) {
      if (onNextOverride) onNextOverride();
      else navigate(ROUTES.HOME);
      return;
    }
    const nextStep = await skipCurrentTask(taskKey, stepId);
    navigate(STEP_TO_ROUTE[nextStep]);
  };

  const handleCancel = async () => {
    tamilAudioController.stop();
    await cancelActiveScreening();
    navigate(ROUTES.HOME);
  };

  return (
    <div className="min-h-screen bg-[#F8F4EA] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-[#F0E9DA] flex flex-col px-4 py-3 relative">
        {/* Wireframe-faithful top worker control pill */}
        <div className="bg-[#D8E5F5] border border-[#1C2433]/20 rounded-full px-3 py-1.5 flex items-center justify-between text-xs font-semibold text-[#1C2433] mb-3 shadow-sm">
          <button
            type="button"
            onClick={() => void handlePause()}
            className="min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-full hover:bg-white/60"
          >
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.participantControls.pause}</span>
          </button>

          <span className="text-[#1C2433]/35">·</span>

          <button
            type="button"
            onClick={() => void handleSkip()}
            className="min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-full hover:bg-white/60"
          >
            <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.participantControls.skip}</span>
          </button>

          <span className="text-[#1C2433]/35">·</span>

          <button
            type="button"
            onClick={() => (onNextOverride ? onNextOverride() : void handleSkip())}
            className="min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-full hover:bg-white/60"
          >
            <span>{t.participantControls.next}</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <main className="flex-1 flex flex-col gap-3">{children}</main>

        {/* Pause & Safe Cancel Overlay */}
        {isPaused && (
          <div
            className="fixed inset-0 z-40 bg-[#1C2433]/75 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Screening paused"
          >
            <div className="w-full max-w-sm bg-white rounded-2xl p-5 border border-[#D6CFC2] shadow-lg flex flex-col gap-4">
              <h2 className="text-lg font-bold text-[#1C2433]">Screening Paused</h2>
              <p className="text-sm text-[#1C2433]/80">
                Progress is saved encrypted on this device. Pause time is excluded from task performance metrics.
              </p>

              <button
                type="button"
                onClick={() => void resumeActiveScreening()}
                className="min-h-[48px] w-full rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold flex items-center justify-center gap-2 border border-[#1C2433]/20"
              >
                <Play className="w-5 h-5" aria-hidden="true" />
                Resume Screening
              </button>

              <button
                type="button"
                onClick={() => navigate(ROUTES.HOME)}
                className="min-h-[48px] w-full rounded-xl bg-[#F8F4EA] text-[#1C2433] font-semibold border border-[#D6CFC2]"
              >
                Save & Return to Home
              </button>

              {!showCancelConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(true)}
                  className="min-h-[44px] w-full rounded-xl text-sm font-medium text-[#A54520] hover:bg-[#F4D1C5]/40 flex items-center justify-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  End Screening Early
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-[#F4D1C5]/50 border border-[#A54520]/30 flex flex-col gap-2">
                  <p className="text-xs font-medium text-[#1C2433]">
                    Mark this screening as incomplete and return home?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCancel()}
                      className="flex-1 min-h-[40px] rounded-lg bg-[#A54520] text-white text-xs font-bold"
                    >
                      Yes, End Early
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCancelConfirm(false)}
                      className="flex-1 min-h-[40px] rounded-lg bg-white text-[#1C2433] text-xs font-semibold border border-[#D6CFC2]"
                    >
                      Keep Paused
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
