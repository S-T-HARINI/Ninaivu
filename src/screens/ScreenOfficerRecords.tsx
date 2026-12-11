import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { OfficerShell } from '../components/ui/OfficerShell';
import { PrototypeBanner } from '../components/ui/PrototypeBanner';
import { TrafficLightCard } from '../components/ui/TrafficLightCard';
import { useAuth } from '../context/AuthContext';
import {
  loadOfficerDashboardData,
  type OfficerDashboardData,
  type OfficerScreeningSummaryItem,
} from '../db/officerRepo';
import { downloadReferralPdf } from '../reports/pdfReferralGenerator';
import { formatShortDate } from '../utils/dateUtils';
import type { TrafficLight } from '../types/scoring';

type ClassificationFilter = 'all' | TrafficLight;

function pillClass(c?: TrafficLight): string {
  if (c === 'red') return 'bg-[#F4D1C5] text-[#8C240B] border-[#A54520]/40';
  if (c === 'amber') return 'bg-[#F7E3AC] text-[#6B4A08] border-[#B68216]/40';
  if (c === 'green') return 'bg-[#D6EBDD] text-[#14545D] border-[#14545D]/35';
  return 'bg-[#ECEAE4] text-[#1C2433]/80 border-[#D6CFC2]';
}

export const ScreenOfficerRecords: React.FC = () => {
  const { workerId: officerId, officerKeyringKey } = useAuth();
  const [data, setData] = useState<OfficerDashboardData | null>(null);

  const [classFilter, setClassFilter] = useState<ClassificationFilter>('all');
  const [workerFilter, setWorkerFilter] = useState<string>('all');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedRecord, setSelectedRecord] = useState<OfficerScreeningSummaryItem | null>(null);

  const loadData = useCallback(async () => {
    if (!officerId) return;
    const loaded = await loadOfficerDashboardData(officerId, officerKeyringKey);
    setData(loaded);
  }, [officerId, officerKeyringKey]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredRecords = useMemo(() => {
    const rows = data?.records ?? [];
    return rows.filter((item) => {
      if (classFilter !== 'all' && item.classification !== classFilter) {
        return false;
      }
      if (workerFilter === 'legacy') {
        if (!item.isLegacyUnassigned) return false;
      } else if (workerFilter !== 'all' && item.workerId !== workerFilter) {
        return false;
      }
      const iso = new Date(item.createdAt).toISOString().slice(0, 10);
      if (fromDate && iso < fromDate) return false;
      if (toDate && iso > toDate) return false;
      return true;
    });
  }, [data, classFilter, workerFilter, fromDate, toDate]);

  const handleDownloadPdf = async (item: OfficerScreeningSummaryItem) => {
    if (!item.session || !item.result) return;
    await downloadReferralPdf(item.session, item.result);
  };

  return (
    <OfficerShell title="Screening Records">
      {/* Completed vs unique summary */}
      <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-[#1C2433]">
        <span>
          Completed: <strong>{data?.totalScreened ?? 0}</strong> · Unique IDs:{' '}
          <strong>{data?.uniqueParticipantCount ?? 0}</strong>
        </span>
        <span className="text-[11px] font-semibold text-[#14545D]">Local device records</span>
      </div>

      {/* Classification Filter Pills */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Classification filter">
        {(['all', 'green', 'amber', 'red'] as const).map((key) => {
          const active = classFilter === key;
          const label =
            key === 'all'
              ? 'All'
              : key === 'green'
                ? 'Green'
                : key === 'amber'
                  ? 'Amber'
                  : 'Red';
          return (
            <button
              key={key}
              type="button"
              onClick={() => setClassFilter(key)}
              className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border ${
                active
                  ? 'bg-[#1C2433] text-white border-[#1C2433]'
                  : 'bg-white text-[#1C2433] border-[#D6CFC2]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Worker & Date Range Filters */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#D6CFC2] bg-white p-3">
        <label className="text-[11px] font-semibold text-[#1C2433]/75 flex flex-col gap-1">
          Filter by Health Worker
          <select
            value={workerFilter}
            onChange={(e) => setWorkerFilter(e.target.value)}
            className="min-h-[40px] rounded-xl border border-[#D6CFC2] bg-[#F8F4EA]/50 px-2.5 text-xs font-semibold text-[#1C2433]"
          >
            <option value="all">All Workers</option>
            {(data?.workers ?? []).map((w) => (
              <option key={w.workerId} value={w.workerId}>
                {w.fullName ? `${w.fullName} (${w.workerId})` : w.workerId}
              </option>
            ))}
            <option value="legacy">Legacy / Unassigned</option>
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-[11px] font-semibold text-[#1C2433]/75 flex flex-col gap-1">
            From date
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="min-h-[38px] rounded-xl border border-[#D6CFC2] px-2 text-xs text-[#1C2433]"
            />
          </label>
          <label className="text-[11px] font-semibold text-[#1C2433]/75 flex flex-col gap-1">
            To date
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="min-h-[38px] rounded-xl border border-[#D6CFC2] px-2 text-xs text-[#1C2433]"
            />
          </label>
        </div>
      </div>

      {/* Records list */}
      {filteredRecords.length === 0 ? (
        <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-6 text-center text-sm text-[#1C2433]/75">
          No screening records match the selected filters.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredRecords.map((item) => (
            <button
              key={item.sessionId}
              type="button"
              onClick={() => setSelectedRecord(item)}
              className="w-full text-left rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col gap-2 shadow-sm hover:bg-[#F8F4EA]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#1C2433]">{item.studyId}</div>
                  <div className="text-xs text-[#1C2433]/75 mt-0.5">
                    {item.workerLabel} · {formatShortDate(item.createdAt)}
                  </div>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${pillClass(
                    item.classification,
                  )}`}
                >
                  {item.classification ?? item.state.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-[#1C2433]/80 border-t border-[#D6CFC2]/60 pt-2">
                <span>
                  {item.totalScore100 !== undefined ? (
                    <>
                      Score:{' '}
                      <strong>
                        {item.totalScore100} / {item.participantMaxScore ?? 100}
                      </strong>
                    </>
                  ) : item.decryptionUnavailable ? (
                    <span className="text-[#1C2433]/60">Encrypted on prior worker key</span>
                  ) : (
                    <span className="text-[#1C2433]/65">Incomplete (not finished yet)</span>
                  )}
                  {item.familyScore !== undefined && item.familyScore !== null
                    ? ` · Family: ${item.familyScore}/8`
                    : ''}
                </span>
                <span className="text-[#14545D] font-bold inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  Summary
                </span>
              </div>

              {item.followUpStatus && (
                <div className="text-[11px] text-[#1C2433]/70">
                  Follow-up ({item.followUpType}):{' '}
                  <strong className="capitalize">{item.followUpStatus.replace(/_/g, ' ')}</strong>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Read-Only Screening Summary & PDF Report Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="officer-record-modal-title"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#D6CFC2] p-4 flex flex-col gap-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 id="officer-record-modal-title" className="text-base font-bold text-[#1C2433]">
                  Screening Summary · {selectedRecord.studyId}
                </h2>
                <p className="text-xs text-[#1C2433]/70">
                  {selectedRecord.workerLabel} · {formatShortDate(selectedRecord.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close summary"
                className="p-1.5 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <PrototypeBanner />

            {selectedRecord.result ? (
              <>
                <TrafficLightCard
                  trafficLight={selectedRecord.result.trafficLight}
                  headline={selectedRecord.result.recommendationEn}
                  recommendation={selectedRecord.result.recommendationTa}
                />

                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] p-2.5">
                    <div className="text-[11px] font-semibold text-[#1C2433]/75">
                      Participant Score
                    </div>
                    <div className="text-2xl font-bold text-[#1C2433]">
                      {selectedRecord.result.participantScore} /{' '}
                      {selectedRecord.result.participantMaxScore}
                    </div>
                    <div className="text-[10px] text-[#1C2433]/70">
                      Product {selectedRecord.result.productScore ?? 0}/
                      {selectedRecord.result.productMaxScore ?? 82} · Process{' '}
                      {selectedRecord.result.processIndex ?? 'N/A'}/
                      {selectedRecord.result.processMaxScore ?? 18}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] p-2.5">
                    <div className="text-[11px] font-semibold text-[#1C2433]/75">
                      Family Risk Score
                    </div>
                    <div className="text-2xl font-bold text-[#1C2433]">
                      {selectedRecord.result.familyScore !== null
                        ? `${selectedRecord.result.familyScore} / ${selectedRecord.result.familyMaxScore}`
                        : 'Unavailable'}
                    </div>
                    <div className="text-[10px] text-[#1C2433]/70">
                      Higher indicates more difficulties
                    </div>
                  </div>
                </div>

                {/* Domain Breakdown */}
                <div className="rounded-xl border border-[#D6CFC2] bg-white p-3 flex flex-col gap-1.5 text-xs">
                  <div className="font-bold text-[#1C2433] mb-0.5">Domain Scores</div>
                  {selectedRecord.result.domainObservations.map((d) => (
                    <div key={d.domain} className="flex items-center justify-between">
                      <span className="text-[#1C2433]/80">{d.labelEn}</span>
                      <span className="font-bold text-[#1C2433]">
                        {d.isMissingData ? 'Unavailable' : `${d.score} / ${d.maxScore}`}
                      </span>
                    </div>
                  ))}
                </div>

                {selectedRecord.result.explainableNotesEn.length > 0 && (
                  <div className="rounded-xl border border-[#A54520]/30 bg-[#F4D1C5]/40 p-2.5 text-xs text-[#8C240B]">
                    <strong>Clinical / Escalation Notes:</strong>{' '}
                    {selectedRecord.result.explainableNotesEn.join(' ')}
                  </div>
                )}

                {selectedRecord.result.fitnessFlags.length > 0 && (
                  <div className="rounded-xl border border-[#B68216]/35 bg-[#F7E3AC]/45 p-2.5 text-xs text-[#5C3D05]">
                    <strong>Fitness Flags (Interpret with care):</strong>{' '}
                    {selectedRecord.result.fitnessFlags.map((f) => f.labelEn).join(', ')}
                  </div>
                )}

                <p className="text-[11px] text-[#1C2433]/65">
                  Config: {selectedRecord.result.scoringVersion} · Read-only view (original worker
                  responses cannot be altered here).
                </p>

                {selectedRecord.session && (
                  <button
                    type="button"
                    onClick={() => void handleDownloadPdf(selectedRecord)}
                    className="min-h-[46px] rounded-xl bg-[#14545D] text-white font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    Download Referral / Summary PDF
                  </button>
                )}
              </>
            ) : (
              <div className="rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] p-4 text-xs text-[#1C2433]/80">
                {selectedRecord.decryptionUnavailable
                  ? 'This historical record is preserved on this device, but was encrypted with an earlier key prior to officer keyring escrow.'
                  : 'Screening has not been completed yet (paused or in progress).'}
              </div>
            )}
          </div>
        </div>
      )}
    </OfficerShell>
  );
};
