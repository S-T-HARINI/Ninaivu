import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticipantShell } from '../components/ui/ParticipantShell';
import { AudioPromptBar } from '../components/ui/AudioPromptBar';
import { KolamDrawingCanvas } from '../components/kolam/KolamDrawingCanvas';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { extractKolamFeatures } from '../kolam/featureExtractor';
import { compareRecalledKolam } from '../kolam/recallComparator';
import { getReferenceVersion } from '../kolam/kolamGeometry';
import { STEP_TO_ROUTE } from '../session/sessionStateMachine';
import type { KolamStroke } from '../types/kolam';

export const Screen13KolamRecall: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const { activeSession, saveKolamRecallAndAdvance } = useScreening();
  const { isPlaying, usingDevFallback, autoplayBlocked, play } = useTamilAudio(settings.voiceSpeed);

  const taskStartRef = useRef(performance.now());
  const [strokes, setStrokes] = useState<KolamStroke[]>(
    () => activeSession?.kolamRecall?.strokes ?? [],
  );
  const [restartCount, setRestartCount] = useState(
    () => activeSession?.kolamRecall?.features.restartCount ?? 0,
  );

  useEffect(() => {
    void play('kolam_recall_instruction');
  }, [play]);

  const handleRestart = () => {
    if (restartCount >= 1) return;
    setStrokes([]);
    setRestartCount((c) => c + 1);
    taskStartRef.current = performance.now();
  };

  const handleFinish = async () => {
    const totalDuration = Math.max(0, performance.now() - taskStartRef.current);
    const { vsReference, similarityToInitialCopy } = compareRecalledKolam(
      strokes,
      activeSession?.kolamCopy?.strokes,
    );
    const features = extractKolamFeatures({
      strokes,
      totalTaskDurationMs: totalDuration,
      restartCount,
      comparison: vsReference,
    });

    await saveKolamRecallAndAdvance({
      referenceVersion: getReferenceVersion(),
      strokes,
      features,
      comparison: vsReference,
      similarityToInitialCopy,
      completedAt: Date.now(),
    });

    const nextStep = activeSession?.demographics.familyMemberPresent
      ? 'family_questions'
      : 'results';
    navigate(STEP_TO_ROUTE[nextStep]);
  };

  return (
    <ParticipantShell
      stepId="kolam_recall"
      taskKey="kolam_recall"
      onNextOverride={() => void handleFinish()}
    >
      <AudioPromptBar
        audioKey="kolam_recall_instruction"
        isPlaying={isPlaying}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        onPlay={() => void play('kolam_recall_instruction')}
      />

      {/* Empty 3x3 dot grid only — NO model pattern shown */}
      <div className="bg-white rounded-2xl border-2 border-dashed border-[#A54520]/65 flex-1 min-h-[300px] overflow-hidden">
        <KolamDrawingCanvas
          strokes={strokes}
          onStrokesChange={setStrokes}
          dotMode="grid-3x3"
          taskStartMs={taskStartRef.current}
          ariaLabel="Draw the kolam from memory on the 3 by 3 dot grid"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          disabled={restartCount >= 1 || strokes.length === 0}
          onClick={handleRestart}
          className="min-h-[50px] rounded-2xl bg-white disabled:opacity-45 border border-[#D6CFC2] text-sm font-bold text-[#1C2433] inline-flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.participantControls.startAgain}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleFinish()}
          className="min-h-[50px] rounded-2xl bg-[#F7E3AC] border border-[#A54520]/35 text-base font-bold text-[#1C2433]"
        >
          {t.participantControls.finished}
        </button>
      </div>
    </ParticipantShell>
  );
};
