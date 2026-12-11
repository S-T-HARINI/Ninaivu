import React, { useEffect, useState } from 'react';
import { ClipboardList, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { OfficerShell } from '../components/ui/OfficerShell';
import { OfflineBadge } from '../components/ui/OfflineBadge';
import { useAuth } from '../context/AuthContext';
import { loadOfficerDashboardData, type OfficerDashboardData } from '../db/officerRepo';
import { ROUTES } from '../constants/routes';
import { formatShortDate } from '../utils/dateUtils';
import type { TrafficLight } from '../types/scoring';

function classificationPillClass(c?: TrafficLight): string {
  if (c === 'red') return 'bg-[#F4D1C5] text-[#8C240B] border-[#A54520]/40';
  if (c === 'amber') return 'bg-[#F7E3AC] text-[#6B4A08] border-[#B68216]/40';
  if (c === 'green') return 'bg-[#D6EBDD] text-[#14545D] border-[#14545D]/35';
  return 'bg-[#ECEAE4] text-[#1C2433]/80 border-[#D6CFC2]';
}

function classificationLabel(c?: TrafficLight): string {
  if (c === 'red') return 'Red · Refer';
  if (c === 'amber') return 'Amber · Repeat';
  if (c === 'green') return 'Green · Routine';
  return 'In progress';
}

export const ScreenOfficerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { workerId, officerKeyringKey, account } = useAuth();
  const [data, setData] = useState<OfficerDashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!workerId) return;
      try {
        const loaded = await loadOfficerDashboardData(workerId, officerKeyringKey);
        if (mounted) setData(loaded);
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
        }
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [workerId, officerKeyringKey]);

  const recentRecords = (data?.records ?? []).slice(0, 5);

  return (
    <OfficerShell title="PHC Medical Officer">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <OfflineBadge />
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F8F4EA] text-[#1C2433] border border-[#D6CFC2]">
          {account?.isDemoAccount
            ? 'Demo Officer · Isolated Local Records'
            : 'Local Device Records Only'}
        </span>
      </div>

      {error && (
        <p className="text-xs font-semibold text-[#8C240B] bg-[#F4D1C5]/60 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      {/* 2x2 Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="min-h-[104px] rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col items-center justify-center gap-1 shadow-sm text-center">
          <span className="text-3xl font-bold text-[#1C2433]">{data?.totalScreened ?? 0}</span>
          <span className="text-xs font-semibold text-[#1C2433]/80">Total Screened</span>
          {data && data.totalScreened > 0 && (
            <span className="text-[10px] text-[#1C2433]/65">
              Unique IDs: {data.uniqueParticipantCount}
            </span>
          )}
        </div>

        <div className="min-h-[104px] rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col items-center justify-center gap-1 shadow-sm text-center">
          <span className="text-3xl font-bold text-[#A54520]">{data?.totalReferred ?? 0}</span>
          <span className="text-xs font-semibold text-[#1C2433]/80">Total Referred</span>
        </div>

        <div className="min-h-[104px] rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col items-center justify-center gap-1 shadow-sm text-center">
          <span className="text-3xl font-bold text-[#B68216]">{data?.repeatDue ?? 0}</span>
          <span className="text-xs font-semibold text-[#1C2433]/80">Repeat Due</span>
        </div>

        <div className="min-h-[104px] rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col items-center justify-center gap-1 shadow-sm text-center">
          <span className="text-3xl font-bold text-[#14545D]">{data?.activeWorkers ?? 0}</span>
          <span className="text-xs font-semibold text-[#1C2433]/80">Active Workers</span>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => navigate(ROUTES.OFFICER_WORKERS)}
          className="min-h-[54px] rounded-2xl bg-[#D8E5F5] hover:bg-[#c8daf0] border border-[#1C2433]/20 text-[#1C2433] text-sm font-bold flex items-center justify-center gap-2 shadow-sm px-3"
        >
          <Users className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>Manage Workers</span>
        </button>

        <button
          type="button"
          onClick={() => navigate(ROUTES.OFFICER_RECORDS)}
          className="min-h-[54px] rounded-2xl bg-[#14545D] hover:bg-[#0f4249] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm px-3"
        >
          <ClipboardList className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>Screening Records</span>
        </button>
      </div>

      {/* Compact Recent Activity (latest 5) */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1C2433]">Recent Screening Activity</h2>
          {recentRecords.length > 0 && (
            <button
              type="button"
              onClick={() => navigate(ROUTES.OFFICER_RECORDS)}
              className="text-xs font-bold text-[#14545D] underline"
            >
              View all
            </button>
          )}
        </div>

        {recentRecords.length === 0 ? (
          <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-4 text-xs text-[#1C2433]/75 text-center">
            No local screening records recorded in this workspace yet.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {recentRecords.map((item) => (
              <button
                key={item.sessionId}
                type="button"
                onClick={() => navigate(ROUTES.OFFICER_RECORDS)}
                className="w-full text-left rounded-2xl border border-[#D6CFC2] bg-white p-3 flex items-center justify-between gap-2 shadow-sm hover:bg-[#F8F4EA]"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#1C2433] truncate">{item.studyId}</div>
                  <div className="text-xs text-[#1C2433]/70 truncate">
                    {item.workerLabel} · {formatShortDate(item.createdAt)}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${classificationPillClass(
                      item.classification,
                    )}`}
                  >
                    {classificationLabel(item.classification)}
                  </span>
                  {item.totalScore100 !== undefined && (
                    <span className="text-[11px] font-semibold text-[#1C2433]/80">
                      {item.totalScore100} / {item.participantMaxScore ?? 100}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </OfficerShell>
  );
};
