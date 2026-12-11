import React, { useEffect, useState } from 'react';
import { AlertTriangle, Download, FileText, RotateCw, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WorkerShell } from '../components/ui/WorkerShell';
import { PrototypeBanner } from '../components/ui/PrototypeBanner';
import { TrafficLightCard } from '../components/ui/TrafficLightCard';
import { DomainProfileChart } from '../components/charts/DomainProfileChart';
import { BehaviouralMetricsCard } from '../components/charts/BehaviouralMetricsCard';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useScreening } from '../context/ScreeningContext';
import { useSettings } from '../context/SettingsContext';
import { downloadReferralPdf } from '../reports/pdfReferralGenerator';
import { formatShortDate } from '../utils/dateUtils';
import { ROUTES } from '../constants/routes';
import type { ScreeningResult } from '../types/scoring';

export interface FamilyCardVisualStyle {
  tone: 'green' | 'amber' | 'coral' | 'grey';
  containerClass: string;
  labelClass: string;
  valueClass: string;
  subtextClass: string;
  subtext: string;
}

/**
 * Maps Family Risk Score (0-8) and unknown response count to Ninaivu visual concern
 * indicator colours only (does not alter scoring, escalation threshold >= 3, or traffic light).
 */
export function getFamilyRiskCardStyle(
  familyScore: number | null,
  familyUnknownCount: number = 0,
): FamilyCardVisualStyle {
  if (familyScore === null) {
    return {
      tone: 'grey',
      containerClass: 'border-[#C5BFB4] bg-[#ECEAE4]',
      labelClass: 'text-[#334155]',
      valueClass: 'text-[#1C2433]',
      subtextClass: 'text-[#334155]',
      subtext: 'Insufficient informant information (not counted as confirmed No)',
    };
  }
  if (familyScore >= 3) {
    return {
      tone: 'coral',
      containerClass: 'border-[#A54520]/50 bg-[#F4D1C5]/85',
      labelClass: 'text-[#8C240B]',
      valueClass: 'text-[#8C240B]',
      subtextClass: 'text-[#8C240B]',
      subtext: 'Elevated concern (≥3 reported difficulties)',
    };
  }
  if (familyScore >= 1) {
    return {
      tone: 'amber',
      containerClass: 'border-[#B68216]/45 bg-[#F7E3AC]/75',
      labelClass: 'text-[#6B4A08]',
      valueClass: 'text-[#1C2433]',
      subtextClass: 'text-[#5C3D05]',
      subtext: `${familyScore}/8 reported changes (below escalation threshold 3)`,
    };
  }
  if (familyUnknownCount > 0) {
    return {
      tone: 'grey',
      containerClass: 'border-[#C5BFB4] bg-[#ECEAE4]',
      labelClass: 'text-[#334155]',
      valueClass: 'text-[#1C2433]',
      subtextClass: 'text-[#334155]',
      subtext: `0 difficulties endorsed, but ${familyUnknownCount}/8 unknown/N/A — incomplete informant data`,
    };
  }
  return {
    tone: 'green',
    containerClass: 'border-[#14545D]/35 bg-[#D6EBDD]',
    labelClass: 'text-[#14545D]',
    valueClass: 'text-[#14545D]',
    subtextClass: 'text-[#14545D]',
    subtext: 'No difficulties reported (0/8 with complete responses)',
  };
}

export interface ResultActionButtonsProps {
  trafficLight: ScreeningResult['trafficLight'];
  labels: {
    scheduleRepeat: string;
    scheduleRepeat6m: string;
    refer: string;
    referPhcDoctor: string;
    downloadReport: string;
    done: string;
  };
  onScheduleRepeat: () => void;
  onRefer: () => void;
  onDownloadReport: () => void;
  onDone: () => void;
}

export const ResultActionButtons: React.FC<ResultActionButtonsProps> = ({
  trafficLight,
  labels,
  onScheduleRepeat,
  onRefer,
  onDownloadReport,
  onDone,
}) => (
  <div className="flex flex-col gap-2.5 pt-1">
    {trafficLight === 'red' ? (
      <>
        <button
          type="button"
          onClick={onRefer}
          className="min-h-[48px] rounded-xl bg-[#F4D1C5] border border-[#A54520]/40 text-sm font-bold text-[#8C240B] inline-flex items-center justify-center gap-1.5"
        >
          <FileText className="w-4 h-4" />
          <span>{labels.referPhcDoctor}</span>
        </button>

        <button
          type="button"
          onClick={onDownloadReport}
          className="min-h-[48px] rounded-xl bg-white border border-[#D6CFC2] text-sm font-bold text-[#1C2433] inline-flex items-center justify-center gap-1.5"
        >
          <Download className="w-4 h-4" />
          <span>{labels.downloadReport}</span>
        </button>
      </>
    ) : trafficLight === 'amber' ? (
      <>
        <button
          type="button"
          onClick={onScheduleRepeat}
          className="min-h-[48px] rounded-xl bg-[#F7E3AC] border border-[#1C2433]/20 text-sm font-bold text-[#1C2433] inline-flex items-center justify-center gap-1.5"
        >
          <RotateCw className="w-4 h-4" />
          <span>{labels.scheduleRepeat6m}</span>
        </button>

        <button
          type="button"
          onClick={onDownloadReport}
          className="min-h-[48px] rounded-xl bg-white border border-[#D6CFC2] text-sm font-bold text-[#1C2433] inline-flex items-center justify-center gap-1.5"
        >
          <Download className="w-4 h-4" />
          <span>{labels.downloadReport}</span>
        </button>
      </>
    ) : (
      <>
        <button
          type="button"
          onClick={onScheduleRepeat}
          className="min-h-[48px] rounded-xl bg-[#F7E3AC] border border-[#1C2433]/20 text-sm font-bold text-[#1C2433] inline-flex items-center justify-center gap-1.5"
        >
          <RotateCw className="w-4 h-4" />
          <span>{labels.scheduleRepeat}</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onRefer}
            className="min-h-[48px] rounded-xl bg-[#F4D1C5] border border-[#A54520]/40 text-sm font-bold text-[#8C240B] inline-flex items-center justify-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            <span>{labels.refer}</span>
          </button>

          <button
            type="button"
            onClick={onDownloadReport}
            className="min-h-[48px] rounded-xl bg-white border border-[#D6CFC2] text-sm font-bold text-[#1C2433] inline-flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>{labels.downloadReport}</span>
          </button>
        </div>
      </>
    )}

    <button
      type="button"
      onClick={onDone}
      className="min-h-[48px] rounded-xl bg-[#D6EBDD] border border-[#14545D]/25 text-sm font-bold text-[#1C2433]"
    >
      {labels.done}
    </button>
  </div>
);

export const Screen15Results: React.FC = () => {
  const navigate = useNavigate();
  const { settings, t } = useSettings();
  const {
    activeSession,
    computeAndPersistResult,
    scheduleFollowUpAction,
    clearActiveSessionFromMemory,
  } = useScreening();
  const { isPlaying, play, stop } = useTamilAudio(settings.voiceSpeed);

  const [result, setResult] = useState<ScreeningResult | null>(
    () => activeSession?.result ?? null,
  );
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    if (!activeSession) return;
    // Preserves historical saved results (including archived 38-point v0.1 records)
    void computeAndPersistResult().then((res) => {
      if (res) setResult(res);
    });
    return () => {
      stop();
    };
  }, [activeSession, computeAndPersistResult, stop]);

  if (!activeSession || !result) {
    return (
      <WorkerShell title={t.results.title}>
        <p className="text-sm text-[#1C2433]/75">No active screening result to display.</p>
        <button
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          className="min-h-[48px] rounded-xl bg-[#D8E5F5] font-bold"
        >
          Return Home
        </button>
      </WorkerShell>
    );
  }

  const headline =
    result.trafficLight === 'green'
      ? 'Green: Routine Care'
      : result.trafficLight === 'amber'
        ? 'Amber: Repeat in 6 Months'
        : result.trafficLight === 'red'
          ? 'Red: Refer to PHC Medical Officer'
          : 'Indeterminate: Incomplete Screen';

  const resultAudioKey =
    result.trafficLight === 'green'
      ? 's15_green'
      : result.trafficLight === 'amber'
        ? 's15_amber'
        : result.trafficLight === 'red'
          ? 's15_red'
          : null;

  const isLegacy38 = result.participantMaxScore === 38;
  const familyCardStyle = getFamilyRiskCardStyle(result.familyScore, result.familyUnknownCount ?? 0);

  const handleScheduleRepeat = async () => {
    await scheduleFollowUpAction('repeat');
    setActionMsg('Scheduled 6-month repeat in Follow-up list.');
  };

  const handleRefer = async () => {
    await scheduleFollowUpAction('referral');
    navigate(ROUTES.REFERRAL_SLIP);
  };

  const handleDone = () => {
    clearActiveSessionFromMemory();
    navigate(ROUTES.HOME);
  };

  return (
    <WorkerShell
      title={`${t.results.title} · ${result.studyId}`}
      subtitle={`Screened ${formatShortDate(activeSession.createdAt)} · ${result.scoringVersion}`}
      showBottomNav={false}
    >
      <PrototypeBanner />

      <TrafficLightCard
        trafficLight={result.trafficLight}
        headline={headline}
        recommendation={
          settings.workerLanguage === 'ta' ? result.recommendationTa : result.recommendationEn
        }
      />

      {/* Result audio (strictly corresponds to final classification; withheld if indeterminate) */}
      <div className="flex items-center gap-2">
        {resultAudioKey ? (
          <button
            type="button"
            onClick={() => void play(resultAudioKey)}
            className="min-h-[44px] flex-1 rounded-xl bg-[#1C2433] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Volume2 className={`w-4 h-4 ${isPlaying ? 'animate-pulse' : ''}`} />
            <span>Play Result Guidance Audio (Tamil)</span>
          </button>
        ) : (
          <div className="flex-1 rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] px-3 py-2 text-[11px] font-semibold text-[#1C2433]">
            Result audio withheld for indeterminate / incomplete assessment.
          </div>
        )}
        <button
          type="button"
          onClick={() => void play('s99_thanks')}
          className="min-h-[44px] px-3 rounded-xl border border-[#D6CFC2] bg-white text-xs font-semibold text-[#1C2433]"
        >
          Thank you
        </button>
      </div>

      {/* Participant Total (0-100) + Separate Family Risk Score (0-8) */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] p-3">
          <div className="text-[11px] font-semibold text-[#1C2433]/75">
            {t.results.participantScore}
          </div>
          <div className="text-xl font-bold text-[#1C2433]">
            {result.participantScore}{' '}
            <span className="text-xs font-normal">/ {result.participantMaxScore}</span>
          </div>
          {result.completedMaxScore < result.participantMaxScore && (
            <p className="text-[10px] text-[#A54520] font-semibold mt-0.5">
              Available max: {result.completedMaxScore}/{result.participantMaxScore}
            </p>
          )}
          {isLegacy38 && (
            <p className="text-[10px] text-[#14545D] font-semibold mt-0.5">
              Historical 38-pt record preserved
            </p>
          )}
        </div>

        <div
          data-testid="family-risk-card"
          data-tone={familyCardStyle.tone}
          className={`rounded-xl border p-3 ${familyCardStyle.containerClass}`}
        >
          <div className={`text-[11px] font-semibold ${familyCardStyle.labelClass}`}>
            {t.results.familyScore}
          </div>
          <div className={`text-xl font-bold ${familyCardStyle.valueClass}`}>
            {result.familyScore !== null ? (
              <>
                {result.familyScore} <span className="text-xs font-normal">/ 8</span>
              </>
            ) : (
              <span className="text-sm font-semibold">Unavailable / Indeterminate</span>
            )}
          </div>
          <p className={`text-[11px] mt-0.5 ${familyCardStyle.subtextClass}`}>
            {familyCardStyle.subtext}
          </p>
        </div>
      </div>

      {/* Product (82) + Separate Process Index (18) breakdown (included in total above; NOT added twice) */}
      {!isLegacy38 && typeof result.productScore === 'number' && (
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#D6CFC2] bg-white p-2.5">
            <div className="text-[11px] font-semibold text-[#1C2433]/75">
              Product Score
            </div>
            <div className="text-base font-bold text-[#1C2433]">
              {result.productScore}{' '}
              <span className="text-xs font-normal">/ {result.productMaxScore ?? 82}</span>
            </div>
          </div>

          <div className="rounded-xl border border-[#D6CFC2] bg-[#D8E5F5]/40 p-2.5">
            <div className="text-[11px] font-semibold text-[#1C2433]/75">
              App Process Index (in total)
            </div>
            <div className="text-base font-bold text-[#1C2433]">
              {result.processIndex !== null && result.processIndex !== undefined ? (
                <>
                  {result.processIndex}{' '}
                  <span className="text-xs font-normal">
                    / {result.processMaxScore ?? 18}
                    {result.processAvailableMaxScore !== undefined &&
                    result.processAvailableMaxScore < (result.processMaxScore ?? 18)
                      ? ` (${result.processAvailableMaxScore} avail.)`
                      : ''}
                  </span>
                </>
              ) : (
                <span className="text-xs font-semibold">Unavailable</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fitness interpretation flags */}
      {result.fitnessFlags.length > 0 && (
        <div className="rounded-xl border border-[#A54520]/40 bg-[#F4D1C5]/50 p-3 flex flex-col gap-1">
          <div className="text-xs font-bold text-[#8C240B] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            <span>
              {result.interpretWithCare ? 'Interpret with care — Fitness Flags' : 'Urgent Fitness Flag'}
            </span>
          </div>
          {result.fitnessFlags.map((flag) => (
            <div key={flag.code} className="text-xs text-[#1C2433]">
              • {settings.workerLanguage === 'ta' ? flag.labelTa : flag.labelEn}
            </div>
          ))}
        </div>
      )}

      {/* Missing assessments notice */}
      {result.missingTasks.length > 0 && (
        <div className="rounded-xl border border-[#D6CFC2] bg-[#F7E3AC]/45 p-3 text-xs text-[#1C2433]">
          <strong>Missing / Unavailable data:</strong> {result.missingTasks.join(', ')}. Unavailable measures are not silently scored as normal or awarded fake points.
        </div>
      )}

      {/* Recharts Domain Chart */}
      <DomainProfileChart observations={result.domainObservations} />

      {/* Domain observations breakdown */}
      <div className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-[#1C2433]/75">
          Domain Observations
        </h3>
        {result.domainObservations.map((obs) => {
          const dotColor =
            obs.status === 'usual'
              ? 'bg-[#14545D]'
              : obs.status === 'borderline'
                ? 'bg-[#D49B2A]'
                : obs.status === 'low'
                  ? 'bg-[#A54520]'
                  : 'bg-[#D6CFC2]';
          const pctText =
            obs.domain !== 'family' && typeof obs.percentage === 'number'
              ? ` (${obs.percentage}%)`
              : '';
          return (
            <div key={obs.domain} className="text-xs border-b border-[#D6CFC2]/60 pb-2 last:border-0 last:pb-0">
              <div className="flex items-center justify-between font-bold text-[#1C2433]">
                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`} />
                  {obs.labelEn}
                  {pctText}
                </span>
                <span className="uppercase text-[11px]">
                  {obs.statusLabelEn ?? obs.status}
                </span>
              </div>
              <p className="text-[#1C2433]/80 mt-0.5">{obs.summaryEn}</p>
            </div>
          );
        })}
      </div>

      {/* Process metrics */}
      <BehaviouralMetricsCard
        session={activeSession}
        processMeasures={result.processMeasures}
      />

      {actionMsg && (
        <p className="text-xs font-semibold text-[#14545D] bg-[#D6EBDD] rounded-xl px-3 py-2">
          {actionMsg}
        </p>
      )}

      {/* Action controls: classification-specific clinical buttons + common report/home actions */}
      <ResultActionButtons
        trafficLight={result.trafficLight}
        labels={t.results}
        onScheduleRepeat={() => void handleScheduleRepeat()}
        onRefer={() => void handleRefer()}
        onDownloadReport={() => void downloadReferralPdf(activeSession, result)}
        onDone={handleDone}
      />
    </WorkerShell>
  );
};
