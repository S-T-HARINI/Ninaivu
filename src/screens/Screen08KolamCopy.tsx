import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticipantShell } from '../components/ui/ParticipantShell';
import { AudioPromptBar } from '../components/ui/AudioPromptBar';
import { KolamReferenceSvg } from '../components/kolam/KolamReferenceSvg';
import { KolamDrawingCanvas } from '../components/kolam/KolamDrawingCanvas';
import { KolamWorkerVerificationPanel } from '../components/kolam/KolamWorkerVerificationPanel';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { compareStrokesToPattern } from '../kolam/geometricComparator';
import { extractKolamFeatures } from '../kolam/featureExtractor';
import { evaluateKolamStructure } from '../kolam/structuralScorer';
import { getReferenceVersion } from '../kolam/kolamGeometry';
import { ROUTES } from '../constants/routes';
import type { KolamStroke, KolamStructuralChecklist } from '../types/kolam';

export const Screen08KolamCopy: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const { activeSession, saveKolamCopyAndAdvance } = useScreening();
  const { isPlaying, usingDevFallback, autoplayBlocked, play } = useTamilAudio(settings.voiceSpeed);

  const taskStartRef = useRef<number>(performance.now());
  const [strokes, setStrokes] = useState<KolamStroke[]>(
    () => activeSession?.kolamCopy?.strokes ?? [],
  );
  const [restartCount, setRestartCount] = useState(
    () => activeSession?.kolamCopy?.features.restartCount ?? 0,
  );
  const [workerOverrides, setWorkerOverrides] = useState<
    KolamStructuralChecklist['workerOverrides'] | undefined
  >(() => activeSession?.kolamCopy?.structuralChecklist?.workerOverrides);

  useEffect(() => {
    void play('kolam_copy_instruction');
  }, [play]);

  const handleRestart = () => {
    if (restartCount >= 1) return;
    setStrokes([]);
    setWorkerOverrides(undefined);
    setRestartCount((c) => c + 1);
    taskStartRef.current = performance.now();
  };

  const handleFinish = async () => {
    const totalDuration = Math.max(0, performance.now() - taskStartRef.current);
    const comparison = compareStrokesToPattern(strokes);
    const structuralChecklist = evaluateKolamStructure(strokes, workerOverrides);
    const features = extractKolamFeatures({
      strokes,
      totalTaskDurationMs: totalDuration,
      restartCount,
      comparison,
    });

    await saveKolamCopyAndAdvance({
      referenceVersion: getReferenceVersion(),
      strokes,
      features,
      comparison,
      structuralChecklist,
      completedAt: Date.now(),
    });
    navigate(ROUTES.MARKET_LIST);
  };

  return (
    <ParticipantShell
      stepId="kolam_copy"
      taskKey="kolam_copy"
      onNextOverride={() => void handleFinish()}
    >
      <AudioPromptBar
        audioKey="kolam_copy_instruction"
        isPlaying={isPlaying}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        onPlay={() => void play('kolam_copy_instruction')}
      />

      {/* Top box: exact 3x3 sikku kolam reference */}
      <div className="bg-white rounded-2xl border-2 border-[#A54520]/70 p-2.5 flex items-center justify-center h-44">
        <div className="w-40 h-40">
          <KolamReferenceSvg />
        </div>
      </div>

      {/* Bottom box: interactive drawing canvas */}
      <div className="bg-white rounded-2xl border-2 border-dashed border-[#A54520]/65 flex-1 min-h-[220px] overflow-hidden">
        <KolamDrawingCanvas
          strokes={strokes}
          onStrokesChange={setStrokes}
          dotMode="grid-3x3"
          taskStartMs={taskStartRef.current}
          ariaLabel="Draw the 3 by 3 sikku kolam here"
        />
      </div>

      <KolamWorkerVerificationPanel
        strokes={strokes}
        overrides={workerOverrides}
        onChangeOverrides={setWorkerOverrides}
      />

      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          disabled={restartCount >= 1 || strokes.length === 0}
          onClick={handleRestart}
          className="min-h-[50px] rounded-2xl bg-white disabled:opacity-45 border border-[#D6CFC2] text-sm font-bold text-[#1C2433] inline-flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" />
          <span>
            {t.participantControls.startAgain} ({1 - restartCount} left)
          </span>
        </button>

        <button
          type="button"
          onClick={() => void handleFinish()}
          className="min-h-[50px] rounded-2xl bg-[#F4D1C5] border border-[#A54520]/40 text-base font-bold text-[#1C2433]"
        >
          {t.participantControls.finished}
        </button>
      </div>
    </ParticipantShell>
  );
};
