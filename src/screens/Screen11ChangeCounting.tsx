import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticipantShell } from '../components/ui/ParticipantShell';
import { AudioPromptBar } from '../components/ui/AudioPromptBar';
import { MarketItemIcon } from '../components/illustrations/MarketItemIcons';
import { CurrencyVisual } from '../components/illustrations/CurrencyVisuals';
import {
  CURRENCY_DENOMINATIONS,
  DEFAULT_CHANGE_PROBLEMS,
} from '../constants/currencyProblems';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { ROUTES } from '../constants/routes';
import type { ChangeProblemAttempt } from '../types/assessment';

export const Screen11ChangeCounting: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const { saveChangeCountingAndAdvance } = useScreening();
  const { isPlaying, usingDevFallback, autoplayBlocked, play } = useTamilAudio(settings.voiceSpeed);

  const [problemIdx, setProblemIdx] = useState(0);
  const [selectedValues, setSelectedValues] = useState<number[]>([]);
  const [attemptsForCurrent, setAttemptsForCurrent] = useState(0);
  const [completedProblems, setCompletedProblems] = useState<ChangeProblemAttempt[]>([]);
  const problemStartRef = useRef(performance.now());

  const currentProblem = DEFAULT_CHANGE_PROBLEMS[problemIdx];
  const currentTotal = selectedValues.reduce((sum, v) => sum + v, 0);

  useEffect(() => {
    void play(currentProblem.audioKey);
    problemStartRef.current = performance.now();
  }, [currentProblem.audioKey, play]);

  const addDenomination = (value: number) => {
    setSelectedValues((prev) => [...prev, value]);
  };

  const removeSelectedAt = (idx: number) => {
    setSelectedValues((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleReset = () => {
    setSelectedValues([]);
    setAttemptsForCurrent((a) => a + 1);
  };

  const handleSubmitProblem = async () => {
    const attempt: ChangeProblemAttempt = {
      problemId: currentProblem.id,
      itemNameEn: currentProblem.itemNameEn,
      itemNameTa: currentProblem.itemNameTa,
      priceRupees: currentProblem.priceRupees,
      paidRupees: currentProblem.paidRupees,
      expectedChangeRupees: currentProblem.expectedChangeRupees,
      selectedDenominations: selectedValues,
      submittedTotalRupees: currentTotal,
      isCorrect: currentTotal === currentProblem.expectedChangeRupees,
      attempts: attemptsForCurrent + 1,
      responseDurationMs: Math.max(0, Math.round(performance.now() - problemStartRef.current)),
    };

    const nextCompleted = [...completedProblems, attempt];
    if (problemIdx < DEFAULT_CHANGE_PROBLEMS.length - 1) {
      setCompletedProblems(nextCompleted);
      setProblemIdx((i) => i + 1);
      setSelectedValues([]);
      setAttemptsForCurrent(0);
    } else {
      await saveChangeCountingAndAdvance({
        problems: nextCompleted,
        correctCount: nextCompleted.filter((p) => p.isCorrect).length,
        totalResponseDurationMs: nextCompleted.reduce(
          (acc, p) => acc + p.responseDurationMs,
          0,
        ),
        completedAt: Date.now(),
      });
      navigate(ROUTES.DELAYED_RECALL);
    }
  };

  return (
    <ParticipantShell
      stepId="change_counting"
      taskKey="change_counting"
      onNextOverride={() => void handleSubmitProblem()}
    >
      <AudioPromptBar
        audioKey={currentProblem.audioKey}
        isPlaying={isPlaying}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        onPlay={() => void play(currentProblem.audioKey)}
      />

      {/* Problem card matching Wireframe 11 & PPT Slide 11 */}
      <div className="rounded-2xl bg-[#D6EBDD] border border-[#14545D]/25 p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <MarketItemIcon itemId={currentProblem.itemKey} className="w-12 h-12 shrink-0" />
          <div>
            <div className="text-base font-bold text-[#1C2433]">
              {currentProblem.itemNameEn} ₹{currentProblem.priceRupees}
            </div>
            <div className="font-tamil text-sm text-[#1C2433]/85">
              {currentProblem.itemNameTa} ₹{currentProblem.priceRupees}
            </div>
            <div className="text-sm font-semibold text-[#14545D]">
              You gave ₹{currentProblem.paidRupees}
            </div>
          </div>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white text-[#1C2433]">
          {problemIdx + 1} / {DEFAULT_CHANGE_PROBLEMS.length}
        </span>
      </div>

      {/* Selectable Indian currency grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {CURRENCY_DENOMINATIONS.map((denom) => (
          <button
            key={denom.value}
            type="button"
            onClick={() => addDenomination(denom.value)}
            aria-label={`Add ${denom.label}`}
            className="min-h-[72px] rounded-2xl bg-white hover:bg-[#F8F4EA] border border-[#D6CFC2] flex items-center justify-center p-2 shadow-sm active:scale-95 transition-transform"
          >
            <CurrencyVisual denom={denom} />
          </button>
        ))}
      </div>

      {/* Selected currency tray */}
      <div className="rounded-2xl border-2 border-dashed border-[#A54520]/50 bg-white/85 p-3 min-h-[82px] flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#1C2433]">
            Change given: ₹{currentTotal}
          </span>
          {selectedValues.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[#A54520] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>

        {selectedValues.length === 0 ? (
          <p className="text-xs text-[#1C2433]/60">
            Tap notes or coins above. Tap any selected piece below to remove it.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {selectedValues.map((val, idx) => {
              const denom = CURRENCY_DENOMINATIONS.find((d) => d.value === val)!;
              return (
                <button
                  key={`${val}-${idx}`}
                  type="button"
                  onClick={() => removeSelectedAt(idx)}
                  aria-label={`Remove ${denom.label}`}
                  className="active:scale-95"
                >
                  <CurrencyVisual denom={denom} compact />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => void handleSubmitProblem()}
        className="min-h-[52px] mt-auto rounded-2xl bg-[#D6EBDD] border border-[#14545D]/30 text-[#1C2433] font-bold text-base"
      >
        {problemIdx < DEFAULT_CHANGE_PROBLEMS.length - 1
          ? `Next Item (${problemIdx + 1} of ${DEFAULT_CHANGE_PROBLEMS.length})`
          : t.participantControls.finished}
      </button>
    </ParticipantShell>
  );
};
