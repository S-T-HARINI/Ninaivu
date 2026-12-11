import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticipantShell } from '../components/ui/ParticipantShell';
import { AudioPromptBar } from '../components/ui/AudioPromptBar';
import { MarketItemIcon } from '../components/illustrations/MarketItemIcons';
import { MARKET_ITEMS } from '../constants/marketItems';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { getNextStepAfter, STEP_TO_ROUTE } from '../session/sessionStateMachine';
import type { CuedRecognitionChoice } from '../types/assessment';

export const Screen12DelayedRecall: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const { activeSession, saveDelayedRecallAndAdvance } = useScreening();
  const { isPlaying, usingDevFallback, autoplayBlocked, play } = useTamilAudio(settings.voiceSpeed);

  const startRef = useRef(performance.now());
  const screenStartEpochRef = useRef(Date.now());
  const freeRecallEndRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<'free' | 'cued'>('free');
  const [showWorkerChecklist, setShowWorkerChecklist] = useState(false);
  const [freeRecalledIds, setFreeRecalledIds] = useState<string[]>([]);
  const [cueIndex, setCueIndex] = useState(0);
  const [cueChoices, setCueChoices] = useState<CuedRecognitionChoice[]>([]);

  useEffect(() => {
    void play('s12_recall');
  }, [play]);

  const missedItems = useMemo(
    () => MARKET_ITEMS.filter((m) => !freeRecalledIds.includes(m.id)),
    [freeRecalledIds],
  );

  const toggleFreeItem = (id: string) => {
    setFreeRecalledIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const finishScreen = async (finalCueChoices: CuedRecognitionChoice[]) => {
    const nowPerf = performance.now();
    const freeDur = Math.max(
      0,
      Math.round((freeRecallEndRef.current ?? nowPerf) - startRef.current),
    );
    const marketDoneAt = activeSession?.marketList?.completedAt;
    const delaySinceMarketLearningMs =
      typeof marketDoneAt === 'number'
        ? Math.max(0, screenStartEpochRef.current - marketDoneAt)
        : undefined;

    await saveDelayedRecallAndAdvance({
      freeRecalledItemIds: freeRecalledIds,
      omittedItemIds: missedItems.map((m) => m.id),
      cuedRecognitionChoices: finalCueChoices,
      freeRecallDurationMs: freeDur,
      totalDurationMs: Math.max(0, Math.round(nowPerf - startRef.current)),
      delaySinceMarketLearningMs,
      completedAt: Date.now(),
    });
    const nextStep = activeSession
      ? getNextStepAfter('delayed_recall', activeSession)
      : 'family_questions';
    navigate(STEP_TO_ROUTE[nextStep]);
  };

  const handleProceedFromFree = () => {
    freeRecallEndRef.current = performance.now();
    if (missedItems.length === 0) {
      void finishScreen([]);
    } else {
      setPhase('cued');
      setCueIndex(0);
      void play('s12_cue');
    }
  };

  const currentMissed = missedItems[cueIndex];
  const currentCueOptions = useMemo(() => {
    if (!currentMissed) return [];
    const raw = [
      { id: currentMissed.id, tamil: currentMissed.tamil, english: currentMissed.english },
      ...currentMissed.distractors,
    ];
    // Deterministic rotation based on cueIndex so the target isn't always first
    const shift = (cueIndex + 1) % raw.length;
    return [...raw.slice(shift), ...raw.slice(0, shift)];
  }, [currentMissed, cueIndex]);

  const handleSelectCueChoice = (selectedId: string) => {
    if (!currentMissed) return;
    const choice: CuedRecognitionChoice = {
      itemId: currentMissed.id,
      selectedItemId: selectedId,
      isCorrect: selectedId === currentMissed.id,
    };
    const nextChoices = [...cueChoices, choice];
    setCueChoices(nextChoices);

    if (cueIndex < missedItems.length - 1) {
      setCueIndex((i) => i + 1);
    } else {
      void finishScreen(nextChoices);
    }
  };

  return (
    <ParticipantShell
      stepId="delayed_recall"
      taskKey="delayed_recall"
      onNextOverride={
        phase === 'free' ? handleProceedFromFree : () => void finishScreen(cueChoices)
      }
    >
      <AudioPromptBar
        audioKey={phase === 'free' ? 's12_recall' : 's12_cue'}
        isPlaying={isPlaying}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        onPlay={() =>
          void play(phase === 'free' ? 's12_recall' : 's12_cue')
        }
      />

      {phase === 'free' ? (
        <>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-[#14545D]">
              Phase 1: Free Recall (Do not replay list)
            </span>
            <button
              type="button"
              onClick={() => setShowWorkerChecklist((v) => !v)}
              className="min-h-[38px] px-3 rounded-lg bg-white border border-[#D6CFC2] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {showWorkerChecklist ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showWorkerChecklist ? 'Hide list' : 'Worker: tick recalled'}</span>
            </button>
          </div>

          {showWorkerChecklist ? (
            <div className="grid grid-cols-2 gap-2.5">
              {MARKET_ITEMS.map((item) => {
                const checked = freeRecalledIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleFreeItem(item.id)}
                    className={`min-h-[64px] rounded-2xl border-2 p-3 text-left flex items-center justify-between ${
                      checked
                        ? 'bg-[#D6EBDD] border-[#14545D]'
                        : 'bg-white border-[#D6CFC2]'
                    }`}
                  >
                    <div>
                      <div className="font-tamil text-base font-bold text-[#1C2433]">
                        {item.tamil}
                      </div>
                      <div className="text-xs text-[#1C2433]/75">{item.english}</div>
                    </div>
                    {checked && <Check className="w-5 h-5 text-[#14545D]" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 rounded-2xl bg-white/80 border border-[#D6CFC2] p-6 flex flex-col items-center justify-center text-center gap-2">
              <p className="font-tamil text-lg font-bold text-[#1C2433]">
                முன்பு சொன்ன 5 பொருட்கள் என்னென்ன?
              </p>
              <p className="text-xs text-[#1C2433]/70">
                Checklist hidden from participant during free recall.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleProceedFromFree}
            className="min-h-[52px] mt-auto rounded-2xl bg-[#F7E3AC] border border-[#A54520]/30 text-[#1C2433] font-bold text-base inline-flex items-center justify-center gap-1.5"
          >
            <span>
              {missedItems.length > 0
                ? `Recognition Cues (${missedItems.length} missed)`
                : t.participantControls.next}
            </span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      ) : (
        currentMissed && (
          <div className="flex-1 flex flex-col gap-3">
            <div className="text-xs font-bold uppercase tracking-wide text-[#A54520]">
              Phase 2: Pictorial Recognition Cue ({cueIndex + 1} of {missedItems.length})
            </div>
            <p className="text-sm font-semibold text-[#1C2433]">
              Ask participant to touch the item that was on the market list:
            </p>

            <div className="grid grid-cols-3 gap-2.5 my-auto">
              {currentCueOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-label={`${opt.english} (${opt.tamil})`}
                  onClick={() => handleSelectCueChoice(opt.id)}
                  className="min-h-[126px] rounded-2xl bg-white hover:bg-[#F7E3AC]/45 border-2 border-[#D6CFC2] p-2.5 flex flex-col items-center justify-center shadow-sm"
                >
                  <MarketItemIcon itemId={opt.id} className="w-20 h-20" />
                </button>
              ))}
            </div>
          </div>
        )
      )}
    </ParticipantShell>
  );
};
