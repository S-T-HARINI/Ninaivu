import React from 'react';
import type { ScreeningSession } from '../../types/session';
import type { ProcessMeasureResult } from '../../types/scoring';

function formatRawMeasureValue(m: ProcessMeasureResult): string {
  if (m.rawValue === null) return 'Unavailable';
  if (m.unit === 'ms') return `${(m.rawValue / 1000).toFixed(1)}s`;
  if (m.unit === 'ratio') return `${Math.round(m.rawValue * 100)}%`;
  return `${m.rawValue}`;
}

export const BehaviouralMetricsCard: React.FC<{
  session: ScreeningSession;
  processMeasures?: ProcessMeasureResult[];
}> = ({ session, processMeasures }) => {
  const kolamCopy = session.kolamCopy?.features;
  const kolamRecall = session.kolamRecall?.features;
  const speech = session.pictureTalk?.speechFeatures;

  return (
    <div className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col gap-2.5">
      <h3 className="text-xs font-bold uppercase tracking-wide text-[#1C2433]/75">
        Extracted Behavioural Process Signals (On-device)
      </h3>

      {kolamCopy ? (
        <div className="text-xs bg-[#F8F4EA] rounded-xl p-2.5 flex flex-col gap-1">
          <span className="font-bold text-[#1C2433]">
            Kolam Copy ({session.kolamCopy?.structuralChecklist?.totalScore ?? '—'}/15 checklist)
          </span>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[#1C2433]/85">
            <span>
              1st touch: {((kolamCopy.timeToFirstTouchMs ?? 0) / 1000).toFixed(1)}s
            </span>
            <span>Total time: {(kolamCopy.totalTaskDurationMs / 1000).toFixed(1)}s</span>
            <span>
              Think share:{' '}
              {Math.round(
                (kolamCopy.thinkTimeRatio ??
                  (kolamCopy.totalTaskDurationMs > 0
                    ? Math.max(0, kolamCopy.totalTaskDurationMs - kolamCopy.activeDrawingDurationMs) /
                      kolamCopy.totalTaskDurationMs
                    : 0)) * 100,
              )}
              %
            </span>
            <span>Pauses &gt;2s: {kolamCopy.pausesOver2SecCount ?? 0}</span>
            <span>
              Excess lifts (&gt;3): {kolamCopy.excessFingerLifts ?? Math.max(0, kolamCopy.strokeCount - 3)}
            </span>
            <span>Active draw: {(kolamCopy.activeDrawingDurationMs / 1000).toFixed(1)}s</span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#1C2433]/65">Kolam copy process metrics unavailable.</p>
      )}

      {kolamRecall && (
        <div className="text-xs bg-[#F8F4EA] rounded-xl p-2.5 flex flex-col gap-1">
          <span className="font-bold text-[#1C2433]">
            Kolam Recall ({session.kolamRecall?.structuralChecklist?.totalScore ?? '—'}/15 checklist)
          </span>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[#1C2433]/85">
            <span>1st touch: {((kolamRecall.timeToFirstTouchMs ?? 0) / 1000).toFixed(1)}s</span>
            <span>
              Think share: {Math.round((kolamRecall.thinkTimeRatio ?? 0) * 100)}%
            </span>
            <span>
              Excess lifts (&gt;3): {kolamRecall.excessFingerLifts ?? Math.max(0, kolamRecall.strokeCount - 3)}
            </span>
            <span>
              Vs initial copy:{' '}
              {session.kolamRecall?.similarityToInitialCopy !== undefined
                ? `${Math.round(session.kolamRecall.similarityToInitialCopy * 100)}%`
                : 'N/A'}
            </span>
          </div>
        </div>
      )}

      {speech ? (
        <div className="text-xs bg-[#F8F4EA] rounded-xl p-2.5 flex flex-col gap-1">
          <span className="font-bold text-[#1C2433]">Speech Acoustic Activity (RMS VAD)</span>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[#1C2433]/85">
            <span>Start delay: {((speech.timeBeforeSpeakingMs ?? 0) / 1000).toFixed(1)}s</span>
            <span>Silence share: {Math.round((speech.silenceProportion ?? 0) * 100)}%</span>
            <span>Pauses &gt;3s: {speech.pausesOver3SecCount ?? 0}</span>
            <span>Recorded: {(speech.recordingDurationMs / 1000).toFixed(1)}s</span>
          </div>
          <p className="text-[11px] text-[#1C2433]/65 mt-0.5">{speech.methodologyNote}</p>
        </div>
      ) : (
        session.pictureTalk && (
          <p className="text-xs text-[#A54520]">
            Speech acoustics marked unavailable ({session.pictureTalk.captureStatus}).
          </p>
        )
      )}

      {processMeasures && processMeasures.length > 0 && (
        <div className="rounded-xl border border-[#D6CFC2] bg-[#F8F4EA]/50 p-2.5 flex flex-col gap-1.5">
          <div className="text-[11px] font-bold text-[#14545D]">
            11 Process Measures — Provisional Placeholder Reference Ranges (Not Validated 60+ Norms)
          </div>
          <div className="space-y-1 text-[11px]">
            {processMeasures.map((m) => (
              <div key={m.key} className="flex items-center justify-between gap-2 text-[#1C2433]/85">
                <span className="truncate">{m.labelEn}</span>
                <span className="font-mono shrink-0">
                  {formatRawMeasureValue(m)} ·{' '}
                  <strong>{m.earnedPoints !== null ? `${m.earnedPoints}/${m.maxPoints}` : 'N/A'}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
