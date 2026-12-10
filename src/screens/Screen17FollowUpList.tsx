import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { WorkerShell } from '../components/ui/WorkerShell';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { listFollowUpsEncrypted, updateFollowUpStatus } from '../db/followupRepo';
import { formatShortDate, isOverdue } from '../utils/dateUtils';
import type { FollowUpRecord, FollowUpStatus, FollowUpType } from '../types/followup';

export const Screen17FollowUpList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { dek, workerId, account } = useAuth();
  const { settings, t } = useSettings();
  const effectiveDemoMode = Boolean(settings.demoModeEnabled || account?.isDemoAccount);

  const initialTab: FollowUpType =
    searchParams.get('tab') === 'referral' ? 'referral' : 'repeat';
  const [activeTab, setActiveTab] = useState<FollowUpType>(initialTab);
  const [records, setRecords] = useState<FollowUpRecord[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    if (!dek) return;
    const rows = await listFollowUpsEncrypted(dek, {
      isDemo: effectiveDemoMode,
      type: activeTab,
      workerId: workerId ?? undefined,
    });
    setRecords(rows);
  }, [dek, effectiveDemoMode, activeTab, workerId]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const switchTab = (tab: FollowUpType) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setExpandedId(null);
  };

  const handleStatusUpdate = async (id: string, status: FollowUpStatus) => {
    if (!dek) return;
    await updateFollowUpStatus(dek, id, status);
    setExpandedId(null);
    await loadList();
  };

  return (
    <WorkerShell title={t.followUp.title} headerBg="blue">
      {/* Tabs: Repeats | Referred */}
      <div className="inline-flex rounded-full border border-[#D6CFC2] bg-[#F8F4EA] p-1 self-start">
        <button
          type="button"
          onClick={() => switchTab('repeat')}
          className={`min-h-[40px] px-5 rounded-full text-sm font-bold ${
            activeTab === 'repeat' ? 'bg-[#1C2433] text-white' : 'text-[#1C2433]'
          }`}
        >
          {t.followUp.repeatsTab}
        </button>
        <button
          type="button"
          onClick={() => switchTab('referral')}
          className={`min-h-[40px] px-5 rounded-full text-sm font-bold ${
            activeTab === 'referral' ? 'bg-[#1C2433] text-white' : 'text-[#1C2433]'
          }`}
        >
          {t.followUp.referredTab}
        </button>
      </div>

      {records.length === 0 ? (
        <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-6 text-center text-sm text-[#1C2433]/75">
          {t.followUp.empty}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {records.map((rec) => {
            const overdue = rec.status === 'pending' && isOverdue(rec.dueDateIso);
            const isExpanded = expandedId === rec.id;
            return (
              <div
                key={rec.id}
                className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col gap-2 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                  className="w-full text-left flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-bold text-[#1C2433]">
                      {rec.studyId}
                      {rec.areaLabel ? ` · ${rec.areaLabel}` : ''}
                    </div>
                    <div className="text-xs text-[#1C2433]/75 mt-0.5">
                      {rec.reasonSummaryEn}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    {overdue ? (
                      <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-[#F4D1C5] text-[#8C240B]">
                        {t.followUp.overdue}
                      </span>
                    ) : rec.status === 'pending' ? (
                      <span className="text-xs font-semibold text-[#14545D]">
                        {formatShortDate(rec.dueDateIso)}
                      </span>
                    ) : (
                      <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#D6EBDD] text-[#14545D] capitalize">
                        {rec.status.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="pt-2 border-t border-[#D6CFC2] grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleStatusUpdate(rec.id, 'visit_confirmed')}
                      className="min-h-[42px] rounded-xl bg-[#D6EBDD] text-xs font-bold text-[#14545D]"
                    >
                      Visit confirmed
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleStatusUpdate(rec.id, 'repeat_completed')}
                      className="min-h-[42px] rounded-xl bg-[#D8E5F5] text-xs font-bold text-[#1C2433]"
                    >
                      Repeat completed
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleStatusUpdate(rec.id, 'could_not_contact')}
                      className="min-h-[42px] rounded-xl bg-[#F7E3AC] text-xs font-bold text-[#1C2433]"
                    >
                      Could not contact
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleStatusUpdate(rec.id, 'moved_away')}
                      className="min-h-[42px] rounded-xl bg-[#F8F4EA] border border-[#D6CFC2] text-xs font-semibold text-[#1C2433]"
                    >
                      Moved away
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </WorkerShell>
  );
};
