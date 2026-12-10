import React, { useEffect, useState } from 'react';
import { Lock, LogOut, Play, Plus, UserCircle2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WorkerShell } from '../components/ui/WorkerShell';
import { OfflineBadge } from '../components/ui/OfflineBadge';
import { InstallPwaBanner } from '../components/ui/InstallPwaBanner';
import { KolamLogoSvg } from '../components/kolam/KolamLogoSvg';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { getDashboardSessionCounts, listSessionsEncrypted } from '../db/sessionRepo';
import { getPendingFollowUpCounts } from '../db/followupRepo';
import { seedIsolatedDemoRecordsIfEmpty } from '../db/seedDemoData';
import { ROUTES } from '../constants/routes';
import { STEP_TO_ROUTE } from '../session/sessionStateMachine';
import { formatTimeShort } from '../utils/dateUtils';
import type { ScreeningSession } from '../types/session';

export const Screen02Home: React.FC = () => {
  const navigate = useNavigate();
  const { dek, workerId, account, lockSession, logout } = useAuth();
  const { settings, t } = useSettings();
  const { startPracticeOnlySession, resumeExistingSession } = useScreening();
  const effectiveDemoMode = settings.demoModeEnabled;
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const [counts, setCounts] = useState({
    repeatsDue: 0,
    referred: 0,
    paused: 0,
    today: 0,
    lastUpdatedAt: null as number | null,
  });
  const [pausedList, setPausedList] = useState<ScreeningSession[]>([]);
  const [showPausedModal, setShowPausedModal] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (settings.demoModeEnabled && dek && workerId) {
        await seedIsolatedDemoRecordsIfEmpty(dek, workerId);
      }
      const [sessCounts, fuCounts] = await Promise.all([
        getDashboardSessionCounts(effectiveDemoMode, workerId ?? undefined),
        getPendingFollowUpCounts(effectiveDemoMode, workerId ?? undefined),
      ]);
      if (mounted) {
        setCounts({
          repeatsDue: fuCounts.repeatsDueCount,
          referred: fuCounts.referredPendingCount,
          paused: sessCounts.pausedCount,
          today: sessCounts.todayCount,
          lastUpdatedAt: sessCounts.lastUpdatedAt,
        });
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [settings.demoModeEnabled, effectiveDemoMode, dek, workerId]);

  const openPausedModal = async () => {
    if (!dek) return;
    const paused = await listSessionsEncrypted(dek, {
      onlyDemo: effectiveDemoMode,
      includeDemo: effectiveDemoMode,
      workerId: workerId ?? undefined,
      states: ['paused'],
    });
    setPausedList(paused);
    setShowPausedModal(true);
  };

  const handleResume = async (sessionId: string) => {
    const resumed = await resumeExistingSession(sessionId);
    setShowPausedModal(false);
    if (resumed) {
      navigate(STEP_TO_ROUTE[resumed.currentStep]);
    }
  };

  const handleStartPractice = () => {
    startPracticeOnlySession();
    navigate(ROUTES.PRACTICE);
  };

  return (
    <WorkerShell
      title={`${t.app.nameTa} · ${t.app.nameEn}`}
      subtitle={
        account?.fullName
          ? `${account.fullName} · ${workerId ?? ''}`
          : workerId
            ? `Worker ${workerId}`
            : ''
      }
      rightSlot={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAccountMenu((prev) => !prev)}
            aria-label="Worker account menu"
            className="min-h-[40px] rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] px-2.5 flex items-center gap-1.5 text-xs font-bold text-[#1C2433]"
          >
            <UserCircle2 className="w-4 h-4 text-[#14545D]" aria-hidden="true" />
            <span>{workerId}</span>
          </button>
          <KolamLogoSvg size={36} />
        </div>
      }
    >
      {showAccountMenu && (
        <div
          className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-3 flex flex-col gap-2 shadow-sm"
          role="region"
          aria-label="Worker session controls"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#1C2433]">
                {account?.fullName || `Worker ${workerId ?? ''}`}
              </p>
              <p className="text-[11px] text-[#1C2433]/70">ID: {workerId}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAccountMenu(false)}
              aria-label="Close account menu"
              className="p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={lockSession}
              className="min-h-[40px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-xs flex items-center justify-center gap-1.5 border border-[#1C2433]/15"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Lock
            </button>
            <button
              type="button"
              onClick={logout}
              className="min-h-[40px] rounded-xl bg-[#1C2433] text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <OfflineBadge />
        {effectiveDemoMode && (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F7E3AC] text-[#1C2433] border border-[#D6CFC2]">
            {t.home.demoActive}
          </span>
        )}
      </div>

      {/* Prominent + New screening button */}
      <button
        type="button"
        onClick={() => navigate(ROUTES.NEW_PERSON)}
        className="min-h-[60px] w-full rounded-2xl bg-[#D8E5F5] hover:bg-[#c8daf0] border border-[#1C2433]/20 text-[#1C2433] text-lg font-bold flex items-center justify-center gap-2 shadow-sm"
      >
        <Plus className="w-6 h-6" aria-hidden="true" />
        <span>{t.home.newScreening.replace(/^\+\s*/, '')}</span>
      </button>

      {/* 2x2 Dashboard cards matching Wireframe Screen 2 */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => navigate(`${ROUTES.FOLLOW_UP}?tab=repeat`)}
          className="min-h-[104px] rounded-2xl border border-[#D6CFC2] bg-white hover:bg-[#F8F4EA] p-4 flex flex-col items-center justify-center gap-1 shadow-sm"
        >
          <span className="text-3xl font-bold text-[#1C2433]">{counts.repeatsDue}</span>
          <span className="text-xs font-semibold text-[#1C2433]/80">{t.home.repeatsDue}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate(`${ROUTES.FOLLOW_UP}?tab=referral`)}
          className="min-h-[104px] rounded-2xl border border-[#D6CFC2] bg-white hover:bg-[#F8F4EA] p-4 flex flex-col items-center justify-center gap-1 shadow-sm"
        >
          <span className="text-3xl font-bold text-[#A54520]">{counts.referred}</span>
          <span className="text-xs font-semibold text-[#1C2433]/80">{t.home.referred}</span>
        </button>

        <button
          type="button"
          onClick={() => void openPausedModal()}
          className="min-h-[104px] rounded-2xl border border-[#D6CFC2] bg-white hover:bg-[#F8F4EA] p-4 flex flex-col items-center justify-center gap-1 shadow-sm"
        >
          <span className="text-3xl font-bold text-[#14545D]">{counts.paused}</span>
          <span className="text-xs font-semibold text-[#1C2433]/80">{t.home.paused}</span>
        </button>

        <button
          type="button"
          onClick={handleStartPractice}
          className="min-h-[104px] rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] hover:bg-[#F0E9DA] p-4 flex flex-col items-center justify-center gap-1.5 shadow-sm"
        >
          <Play className="w-7 h-7 text-[#1C2433]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#1C2433]/85">{t.home.practice}</span>
        </button>
      </div>

      <p className="text-xs text-center text-[#1C2433]/75">
        {t.home.todayCount.replace('{{count}}', String(counts.today))}
        {counts.lastUpdatedAt ? ` · Saved locally ${formatTimeShort(counts.lastUpdatedAt)}` : ''}
      </p>

      <InstallPwaBanner />

      {/* Paused screenings modal */}
      {showPausedModal && (
        <div
          className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#D6CFC2] p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1C2433]">Paused Screenings</h2>
              <button
                type="button"
                onClick={() => setShowPausedModal(false)}
                aria-label="Close"
                className="p-1.5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {pausedList.length === 0 ? (
              <p className="text-sm text-[#1C2433]/70 py-3">No paused screenings right now.</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
                {pausedList.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => void handleResume(s.id)}
                    className="min-h-[52px] rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] px-3 py-2 flex items-center justify-between text-left"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#1C2433]">{s.studyId}</div>
                      <div className="text-xs text-[#1C2433]/70">
                        Paused at: {s.currentStep.replace(/_/g, ' ')}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#14545D]">Resume &rsaquo;</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </WorkerShell>
  );
};
