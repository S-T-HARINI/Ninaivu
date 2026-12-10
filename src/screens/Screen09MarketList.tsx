import React, { useRef, useState } from 'react';
import { Check, ChevronRight, Eye, EyeOff, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticipantShell } from '../components/ui/ParticipantShell';
import { MARKET_ITEMS } from '../constants/marketItems';
import { tamilAudioController } from '../audio/tamilAudioPlayer';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { ROUTES } from '../constants/routes';
import type { MarketItemTrial } from '../types/assessment';

export const Screen09MarketList: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useSettings();
  const { saveMarketListAndAdvance } = useScreening();

  const [trialNumber, setTrialNumber] = useState<1 | 2>(1);
  const [isReadingList, setIsReadingList] = useState(false);
  const [currentReadingIdx, setCurrentReadingIdx] = useState<number | null>(null);
  const [showWorkerChecklist, setShowWorkerChecklist] = useState(false);
  const [trial1Ids, setTrial1Ids] = useState<string[]>([]);
  const [trial2Ids, setTrial2Ids] = useState<string[]>([]);
  const [trial1Saved, setTrial1Saved] = useState<MarketItemTrial | null>(null);
  const [audioCount, setAudioCount] = useState(0);
  const trialStartRef = useRef(performance.now());
  const sequenceActiveRef = useRef(false);

  const currentSelection = trialNumber === 1 ? trial1Ids : trial2Ids;
  const setCurrentSelection = trialNumber === 1 ? setTrial1Ids : setTrial2Ids;

  /**
   * Standardized 9-step market list sequence (Content Pack §1):
   * - Trial 1: s09_intro -> 5 items (1s inter-item gap, normal speed) -> s09_say_back
   * - Trial 2: s09_trial2 -> 5 items (1s inter-item gap, normal speed) -> s09_say_back
   * Playback speed setting does NOT alter standardized memory list timing.
   */
  const playMarketItemsSequence = async () => {
    setShowWorkerChecklist(false);
    setIsReadingList(true);
    sequenceActiveRef.current = true;
    setAudioCount((c) => c + 1);

    const leadKey = trialNumber === 1 ? 's09_intro' : 's09_trial2';
    await tamilAudioController.playScript(leadKey, 'normal');
    if (!sequenceActiveRef.current) return;

    await tamilAudioController.playSequence(
      MARKET_ITEMS.map((m) => m.audioKey),
      'normal',
      1000,
      (idx) => setCurrentReadingIdx(idx),
    );
    setCurrentReadingIdx(null);
    if (!sequenceActiveRef.current) return;

    await tamilAudioController.playScript('s09_say_back', 'normal');
    sequenceActiveRef.current = false;
    setIsReadingList(false);
    trialStartRef.current = performance.now();
  };

  const toggleItem = (id: string) => {
    setCurrentSelection((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      // Enforce deduplicated selection within a single trial
      return Array.from(new Set([...prev, id]));
    });
  };

  const buildTrialRecord = (num: 1 | 2, recalled: string[]): MarketItemTrial => {
    const uniqueRecalled = Array.from(new Set(recalled));
    return {
      trialNumber: num,
      recalledItemIds: uniqueRecalled,
      omittedItemIds: MARKET_ITEMS.map((m) => m.id).filter((id) => !uniqueRecalled.includes(id)),
      responseDurationMs: Math.max(0, Math.round(performance.now() - trialStartRef.current)),
    };
  };

  const handleAdvanceTrialOrFinish = async () => {
    sequenceActiveRef.current = false;
    tamilAudioController.stop();
    if (trialNumber === 1) {
      setTrial1Saved(buildTrialRecord(1, trial1Ids));
      setTrialNumber(2);
      setShowWorkerChecklist(false);
      trialStartRef.current = performance.now();
      return;
    }

    const t1 = trial1Saved ?? buildTrialRecord(1, trial1Ids);
    const t2 = buildTrialRecord(2, trial2Ids);
    await saveMarketListAndAdvance({
      trials: [t1, t2],
      bestTrialRecallCount: Math.max(t1.recalledItemIds.length, t2.recalledItemIds.length),
      audioPlayedCount: audioCount,
      completedAt: Date.now(),
    });
    navigate(ROUTES.PICTURE_TALK);
  };

  return (
    <ParticipantShell
      stepId="market_list"
      taskKey="market_list"
      onBeforePause={() => {
        sequenceActiveRef.current = false;
        tamilAudioController.stop();
      }}
      onNextOverride={() => void handleAdvanceTrialOrFinish()}
    >
      <div className="bg-white/90 rounded-2xl border border-[#D6CFC2] p-3 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-[#14545D]">
            Trial {trialNumber} of 2 · Standardized 1.0x speed
          </div>
          <div className="text-sm font-semibold text-[#1C2433]">
            {isReadingList
              ? `Speaking item ${(currentReadingIdx ?? 0) + 1} of 5...`
              : trialNumber === 1
                ? 'Tap Play for Trial 1 (intro + 5 items + recall cue)'
                : 'Tap Play for Trial 2 (repeat + 5 items + recall cue)'}
          </div>
        </div>
        <button
          type="button"
          disabled={isReadingList}
          onClick={() => void playMarketItemsSequence()}
          className="min-h-[48px] px-4 rounded-xl bg-[#A54520] disabled:opacity-50 text-white font-bold text-sm inline-flex items-center gap-1.5"
        >
          <Volume2 className="w-5 h-5" />
          <span>Play</span>
        </button>
      </div>

      {/* Shield prevents participant from reading answers while listening */}
      <div className="flex items-center justify-between gap-2">
        {trialNumber === 2 ? (
          <button
            type="button"
            disabled={isReadingList}
            onClick={() => void tamilAudioController.playScript('s09_remember', 'normal')}
            className="min-h-[38px] px-3 rounded-lg bg-[#F7E3AC] border border-[#D6CFC2] text-xs font-semibold text-[#1C2433] inline-flex items-center gap-1.5"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Play remember cue</span>
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => setShowWorkerChecklist((v) => !v)}
          className="min-h-[38px] px-3 rounded-lg bg-white border border-[#D6CFC2] text-xs font-semibold text-[#1C2433] inline-flex items-center gap-1.5"
        >
          {showWorkerChecklist ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>{showWorkerChecklist ? 'Hide worker checklist' : 'Worker: mark recalled items'}</span>
        </button>
      </div>

      {showWorkerChecklist ? (
        <div className="grid grid-cols-2 gap-2.5">
          {MARKET_ITEMS.map((item) => {
            const checked = currentSelection.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                className={`min-h-[64px] rounded-2xl border-2 p-3 text-left flex items-center justify-between transition-colors ${
                  checked
                    ? 'bg-[#D6EBDD] border-[#14545D]'
                    : 'bg-white border-[#D6CFC2]'
                }`}
              >
                <div>
                  <div className="font-tamil text-base font-bold text-[#1C2433]">{item.tamil}</div>
                  <div className="text-xs text-[#1C2433]/75">{item.english}</div>
                </div>
                {checked && <Check className="w-5 h-5 text-[#14545D] shrink-0" />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 rounded-2xl bg-white/75 border border-[#D6CFC2] p-6 flex flex-col items-center justify-center text-center gap-2">
          <Volume2
            className={`w-12 h-12 ${isReadingList ? 'text-[#A54520] animate-pulse' : 'text-[#14545D]'}`}
          />
          <p className="font-tamil text-base font-semibold text-[#1C2433]">
            {isReadingList ? 'கவனமாகக் கேளுங்கள்...' : 'கேட்ட பொருட்களைத் திரும்பச் சொல்லுங்கள்'}
          </p>
          <p className="text-xs text-[#1C2433]/70">
            Checklist hidden from participant during free recall.
          </p>
        </div>
      )}

      <p className="text-xs text-center font-semibold text-[#1C2433]/80">
        Worker ticked recalled: {currentSelection.length} of {MARKET_ITEMS.length} (1 pt each; max 10 across 2 trials)
      </p>

      <button
        type="button"
        onClick={() => void handleAdvanceTrialOrFinish()}
        className="min-h-[52px] mt-auto rounded-2xl bg-[#D6EBDD] border border-[#14545D]/30 text-[#1C2433] font-bold text-base inline-flex items-center justify-center gap-1.5"
      >
        <span>{trialNumber === 1 ? 'Start Trial 2' : t.participantControls.next}</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </ParticipantShell>
  );
};
