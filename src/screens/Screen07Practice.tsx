import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticipantShell } from '../components/ui/ParticipantShell';
import { AudioPromptBar } from '../components/ui/AudioPromptBar';
import { KolamDrawingCanvas } from '../components/kolam/KolamDrawingCanvas';
import { GuavaSvg, MangoSvg, PomegranateSvg } from '../components/illustrations/FruitIcons';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { ROUTES } from '../constants/routes';
import type { KolamStroke } from '../types/kolam';

export const Screen07Practice: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const { activeSession, savePracticeAndAdvance, clearActiveSessionFromMemory } = useScreening();
  const { isPlaying, activeKey, usingDevFallback, autoplayBlocked, play } = useTamilAudio(
    settings.voiceSpeed,
  );

  const taskStartRef = useRef(performance.now());
  const [strokes, setStrokes] = useState<KolamStroke[]>([]);
  const [selectedFruit, setSelectedFruit] = useState<'mango' | 'guava' | 'pomegranate' | null>(null);
  const [workerConfirmed, setWorkerConfirmed] = useState(false);

  useEffect(() => {
    void play('s07_dots');
  }, [play]);

  const handleReady = async () => {
    const isPracticeOnly = Boolean(activeSession?.isPracticeOnly);
    await savePracticeAndAdvance({
      dotJoinCompleted: strokes.length > 0,
      mangoSelected: selectedFruit === 'mango',
      workerConfirmedUnderstood: workerConfirmed,
      completedAt: Date.now(),
    });
    if (isPracticeOnly || !activeSession) {
      clearActiveSessionFromMemory();
      navigate(ROUTES.HOME);
    } else {
      navigate(ROUTES.KOLAM_COPY);
    }
  };

  return (
    <ParticipantShell
      stepId="practice"
      onNextOverride={() => void handleReady()}
    >
      {activeSession?.isPracticeOnly && (
        <div className="text-xs font-bold text-center bg-[#D8E5F5] text-[#1C2433] rounded-xl py-1.5 px-3">
          Practice Mode (Unscored — saves no participant data)
        </div>
      )}

      {/* Exercise 1: Join the two dots */}
      <AudioPromptBar
        audioKey="s07_dots"
        isPlaying={isPlaying && activeKey === 's07_dots'}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        onPlay={() => void play('s07_dots')}
      />

      <div className="bg-white rounded-2xl border-2 border-[#A54520]/45 h-36 relative overflow-hidden">
        <KolamDrawingCanvas
          strokes={strokes}
          onStrokesChange={setStrokes}
          dotMode="two-dots"
          showPracticeGuide
          taskStartMs={taskStartRef.current}
          ariaLabel="Practice canvas: join the two dots with your finger"
        />
        {strokes.length > 0 && (
          <button
            type="button"
            onClick={() => setStrokes([])}
            className="absolute bottom-2 right-2 text-xs px-2.5 py-1 rounded-lg bg-[#F8F4EA] border border-[#D6CFC2] font-semibold"
          >
            Clear
          </button>
        )}
      </div>

      {/* Exercise 2: Touch the mango (Options: Mango, Guava, Pomegranate; banana removed) */}
      <AudioPromptBar
        audioKey="s07_mango"
        isPlaying={isPlaying && activeKey === 's07_mango'}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        onPlay={() => void play('s07_mango')}
      />

      <div className="grid grid-cols-3 gap-2.5">
        {(
          [
            { id: 'mango', label: 'Mango', labelTa: 'மாம்பழம்', Icon: MangoSvg },
            { id: 'guava', label: 'Guava', labelTa: 'கொய்யா', Icon: GuavaSvg },
            { id: 'pomegranate', label: 'Pomegranate', labelTa: 'மாதுளை', Icon: PomegranateSvg },
          ] as const
        ).map(({ id, label, labelTa, Icon }) => {
          const isChosen = selectedFruit === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedFruit(id)}
              className={`min-h-[86px] rounded-2xl border-2 p-2 flex flex-col items-center justify-center gap-1 transition-all ${
                isChosen
                  ? id === 'mango'
                    ? 'bg-[#F7E3AC] border-[#A54520] scale-[1.02]'
                    : 'bg-[#F4D1C5]/60 border-[#A54520]'
                  : 'bg-white border-[#D6CFC2]'
              }`}
            >
              <Icon className="w-11 h-11" />
              <span className="text-xs font-bold text-[#1C2433]">{label}</span>
              <span className="font-tamil text-[11px] text-[#1C2433]/75">{labelTa}</span>
            </button>
          );
        })}
      </div>

      <label className="rounded-xl bg-white/80 border border-[#D6CFC2] px-3 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-[#1C2433] cursor-pointer">
        <input
          type="checkbox"
          checked={workerConfirmed}
          onChange={(e) => setWorkerConfirmed(e.target.checked)}
          className="w-5 h-5 accent-[#14545D]"
        />
        <span>Worker confirms participant understands finger drawing &amp; tapping</span>
      </label>

      <button
        type="button"
        onClick={() => void handleReady()}
        className="min-h-[52px] mt-auto rounded-2xl bg-[#F4D1C5] border border-[#A54520]/40 text-[#1C2433] font-bold text-base inline-flex items-center justify-center gap-1.5 shadow-sm"
      >
        {workerConfirmed && <Check className="w-5 h-5 text-[#14545D]" />}
        <span>{t.participantControls.ready}</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </ParticipantShell>
  );
};
