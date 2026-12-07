import React from 'react';
import type { ScreeningSession } from '../../types/session';

export const BehaviouralMetricsCard: React.FC<{ session: ScreeningSession }> = ({ session }) => {
  const kolamCopy = session.kolamCopy?.features;
  const kolamRecall = session.kolamRecall?.features;
  const speech = session.pictureTalk?.speechFeatures;

  return (
    <div className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col gap-2.5">
      <h3 className="text-xs font-bold uppercase tracking-wide text-[#1C2433]/75">
        Extracted Behavioural Signals (On-device)
      </h3>

      {kolamCopy ? (
        <div className="text-xs bg-[#F8F4EA] rounded-xl p-2.5 flex flex-col gap-1">
          <span className="font-bold text-[#1C2433]">Kolam Copy Process Metrics</span>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[#1C2433]/85">
            <span>Similarity: {Math.round(kolamCopy.geometricSimilarity * 100)}%</span>
            <span>Completeness: {Math.round(kolamCopy.patternCompleteness * 100)}%</span>
            <span>Strokes / Lifts: {kolamCopy.strokeCount} / {kolamCopy.fingerLiftCount}</span>
            <span>Pauses: {kolamCopy.pauseCount} (max {(kolamCopy.longestPauseMs / 1000).toFixed(1)}s)</span>
            <span>Active draw: {(kolamCopy.activeDrawingDurationMs / 1000).toFixed(1)}s</span>
            <span>Avg speed: {kolamCopy.averageDrawingSpeed.toFixed(2)} u/s</span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#1C2433]/65">Kolam copy metrics unavailable.</p>
      )}

      {kolamRecall && (
        <div className="text-xs bg-[#F8F4EA] rounded-xl p-2.5 flex flex-col gap-1">
          <span className="font-bold text-[#1C2433]">Kolam Recall Process Metrics</span>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[#1C2433]/85">
            <span>Vs model: {Math.round(kolamRecall.geometricSimilarity * 100)}%</span>
            <span>
              Vs own copy:{' '}
              {session.kolamRecall?.similarityToInitialCopy !== undefined
                ? `${Math.round(session.kolamRecall.similarityToInitialCopy * 100)}%`
                : 'N/A'}
            </span>
            <span>Strokes / Pauses: {kolamRecall.strokeCount} / {kolamRecall.pauseCount}</span>
            <span>Active draw: {(kolamRecall.activeDrawingDurationMs / 1000).toFixed(1)}s</span>
          </div>
        </div>
      )}

      {speech ? (
        <div className="text-xs bg-[#F8F4EA] rounded-xl p-2.5 flex flex-col gap-1">
          <span className="font-bold text-[#1C2433]">Speech Acoustic Activity (RMS VAD)</span>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[#1C2433]/85">
            <span>Recorded: {(speech.recordingDurationMs / 1000).toFixed(1)}s</span>
            <span>Speech active: {(speech.estimatedSpeechActiveMs / 1000).toFixed(1)}s</span>
            <span>Silent gaps (&ge;0.5s): {speech.significantPauseCount}</span>
            <span>Longest silence: {(speech.longestSilentIntervalMs / 1000).toFixed(1)}s</span>
          </div>
          <p className="text-[11px] text-[#1C2433]/65 mt-0.5">{speech.methodologyNote}</p>
        </div>
      ) : (
        session.pictureTalk && (
          <p className="text-xs text-[#A54520]">
            Speech acoustics marked missing ({session.pictureTalk.captureStatus}).
          </p>
        )
      )}
    </div>
  );
};
