import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { OfficerShell } from '../components/ui/OfficerShell';
import { useAuth } from '../context/AuthContext';
import {
  getWorkerForOfficer,
  resetWorkerPasswordByOfficer,
  setWorkerActiveStatusByOfficer,
  updateWorkerDetailsByOfficer,
} from '../db/workerRepo';
import {
  loadOfficerDashboardData,
  type OfficerScreeningSummaryItem,
  type WorkerMetricsSummary,
} from '../db/officerRepo';
import { ROUTES } from '../constants/routes';
import { formatShortDate } from '../utils/dateUtils';
import type { WorkerAccount } from '../types/worker';

export const ScreenOfficerWorkerDetail: React.FC = () => {
  const { workerId: routeParam } = useParams<{ workerId: string }>();
  const targetWorkerId = decodeURIComponent(routeParam ?? '');
  const navigate = useNavigate();
  const { workerId: officerId, officerKeyringKey } = useAuth();

  const [worker, setWorker] = useState<WorkerAccount | null>(null);
  const [stats, setStats] = useState<WorkerMetricsSummary>({
    completedCount: 0,
    referredCount: 0,
    repeatDueCount: 0,
  });
  const [workerRecords, setWorkerRecords] = useState<OfficerScreeningSummaryItem[]>([]);

  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const loadDetail = useCallback(async () => {
    if (!officerId || !targetWorkerId) return;
    const found = await getWorkerForOfficer(officerId, targetWorkerId);
    setWorker(found);
    if (found) {
      setEditName(found.fullName ?? '');
      setEditAge(found.age !== undefined ? String(found.age) : '');
    }
    const dash = await loadOfficerDashboardData(officerId, officerKeyringKey);
    if (found) {
      setStats(
        dash.workerStats[found.workerId] ?? {
          completedCount: 0,
          referredCount: 0,
          repeatDueCount: 0,
        },
      );
      setWorkerRecords(dash.records.filter((r) => r.workerId === found.workerId));
    }
  }, [officerId, targetWorkerId, officerKeyringKey]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerId || !worker) return;
    setErrorMessage('');
    setStatusMessage('');
    const res = await updateWorkerDetailsByOfficer(officerId, worker.workerId, {
      fullName: editName,
      age: Number(editAge),
    });
    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }
    setStatusMessage('Worker details updated.');
    await loadDetail();
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerId || !officerKeyringKey || !worker) return;
    setErrorMessage('');
    setStatusMessage('');
    const res = await resetWorkerPasswordByOfficer(
      officerId,
      officerKeyringKey,
      worker.workerId,
      newPassword,
      confirmPassword,
    );
    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setStatusMessage(`Password reset securely for ${worker.workerId}.`);
  };

  const handleToggleActive = async () => {
    if (!officerId || !worker) return;
    const nextActive = worker.isActive === false;
    await setWorkerActiveStatusByOfficer(officerId, worker.workerId, nextActive);
    setStatusMessage(
      nextActive
        ? `Account ${worker.workerId} activated.`
        : `Account ${worker.workerId} deactivated. Existing screening records are preserved.`,
    );
    await loadDetail();
  };

  if (!worker) {
    return (
      <OfficerShell title="Worker Details">
        <button
          type="button"
          onClick={() => navigate(ROUTES.OFFICER_WORKERS)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#14545D] self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workers
        </button>
        <p className="text-sm text-[#1C2433]/75">Worker account not found in this workspace.</p>
      </OfficerShell>
    );
  }

  const isActive = worker.isActive !== false;

  return (
    <OfficerShell title={worker.fullName || worker.workerId} subtitle={`Worker ID: ${worker.workerId}`}>
      <button
        type="button"
        onClick={() => navigate(ROUTES.OFFICER_WORKERS)}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14545D] self-start min-h-[36px]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Workers
      </button>

      {statusMessage && (
        <p className="text-xs font-semibold text-[#14545D] bg-[#D6EBDD] rounded-xl px-3 py-2" role="status">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p className="text-xs font-semibold text-[#8C240B] bg-[#F4D1C5]/75 rounded-xl px-3 py-2" role="alert">
          {errorMessage}
        </p>
      )}

      {/* Profile & Stats Card */}
      <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-[#1C2433]">{worker.fullName || worker.workerId}</div>
            <div className="text-xs text-[#1C2433]/75">
              ID: {worker.workerId}
              {worker.age !== undefined ? ` · Age ${worker.age}` : ''}
            </div>
          </div>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
              isActive
                ? 'bg-[#D6EBDD] text-[#14545D] border-[#14545D]/30'
                : 'bg-[#F4D1C5] text-[#8C240B] border-[#A54520]/30'
            }`}
          >
            {isActive ? 'Active' : 'Deactivated'}
          </span>
        </div>

        <div className="text-[11px] text-[#1C2433]/70">
          Created {formatShortDate(worker.createdAt)}
          {worker.createdByOfficerId ? ` by ${worker.createdByOfficerId}` : ''}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-xl bg-white border border-[#D6CFC2] p-2 text-center">
            <div className="text-lg font-bold text-[#1C2433]">{stats.completedCount}</div>
            <div className="text-[11px] text-[#1C2433]/75">Completed</div>
          </div>
          <div className="rounded-xl bg-white border border-[#D6CFC2] p-2 text-center">
            <div className="text-lg font-bold text-[#A54520]">{stats.referredCount}</div>
            <div className="text-[11px] text-[#1C2433]/75">Referred</div>
          </div>
          <div className="rounded-xl bg-white border border-[#D6CFC2] p-2 text-center">
            <div className="text-lg font-bold text-[#B68216]">{stats.repeatDueCount}</div>
            <div className="text-[11px] text-[#1C2433]/75">Repeat Due</div>
          </div>
        </div>
      </div>

      {/* Edit Worker Info */}
      <form
        onSubmit={(e) => void handleSaveDetails(e)}
        className="rounded-2xl border border-[#D6CFC2] bg-white p-4 flex flex-col gap-2.5"
      >
        <h2 className="text-sm font-bold text-[#1C2433]">Edit Administrative Details</h2>
        <div className="grid grid-cols-3 gap-2">
          <label className="col-span-2 text-xs font-semibold text-[#1C2433]/80 flex flex-col gap-1">
            Full name
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#D6CFC2] px-3 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#1C2433]/80 flex flex-col gap-1">
            Age
            <input
              type="number"
              required
              min={18}
              max={90}
              value={editAge}
              onChange={(e) => setEditAge(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#D6CFC2] px-3 text-sm"
            />
          </label>
        </div>
        <button
          type="submit"
          className="min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-xs self-start px-4"
        >
          Save Details
        </button>
      </form>

      {/* Reset Password */}
      <form
        onSubmit={(e) => void handleResetPassword(e)}
        className="rounded-2xl border border-[#D6CFC2] bg-white p-4 flex flex-col gap-2.5"
      >
        <h2 className="text-sm font-bold text-[#1C2433] flex items-center gap-1.5">
          <KeyRound className="w-4 h-4 text-[#14545D]" />
          Reset Worker Password
        </h2>
        <p className="text-[11px] text-[#1C2433]/70">
          Existing passwords are never stored in readable form. Setting a new password preserves
          access to this worker&apos;s historical screenings.
        </p>

        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full min-h-[42px] rounded-xl border border-[#D6CFC2] px-3 pr-10 text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#1C2433]/70"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <input
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          className="min-h-[42px] rounded-xl border border-[#D6CFC2] px-3 text-sm"
        />

        <button
          type="submit"
          className="min-h-[44px] rounded-xl bg-[#14545D] text-white font-bold text-xs self-start px-4"
        >
          Reset Password
        </button>
      </form>

      {/* Activate / Deactivate */}
      <div className="rounded-2xl border border-[#D6CFC2] bg-white p-4 flex flex-col gap-2">
        <h2 className="text-sm font-bold text-[#1C2433]">Account Status</h2>
        <p className="text-xs text-[#1C2433]/75">
          Deactivating blocks login immediately while preserving all completed screening records and
          referrals.
        </p>
        <button
          type="button"
          onClick={() => void handleToggleActive()}
          className={`min-h-[46px] rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 ${
            isActive
              ? 'bg-[#F4D1C5] text-[#8C240B] border border-[#A54520]/40'
              : 'bg-[#D6EBDD] text-[#14545D] border border-[#14545D]/30'
          }`}
        >
          {isActive ? (
            <>
              <ShieldAlert className="w-4 h-4" />
              Deactivate Worker Account
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              Activate Worker Account
            </>
          )}
        </button>
      </div>

      {/* Associated Screening Records */}
      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-bold text-[#1C2433]">
          Screenings by {worker.fullName || worker.workerId} ({workerRecords.length})
        </h2>
        {workerRecords.length === 0 ? (
          <p className="text-xs text-[#1C2433]/70 bg-[#F8F4EA] rounded-xl p-3 border border-[#D6CFC2]">
            No screenings recorded for this worker yet.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {workerRecords.map((rec) => (
              <button
                key={rec.sessionId}
                type="button"
                onClick={() => navigate(ROUTES.OFFICER_RECORDS)}
                className="w-full text-left rounded-xl border border-[#D6CFC2] bg-white p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-bold text-[#1C2433]">{rec.studyId}</div>
                  <div className="text-xs text-[#1C2433]/70">
                    {formatShortDate(rec.createdAt)} · State: {rec.state.replace(/_/g, ' ')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold uppercase text-[#1C2433]">
                    {rec.classification ?? 'Pending'}
                  </div>
                  {rec.totalScore100 !== undefined && (
                    <div className="text-[11px] text-[#1C2433]/75">{rec.totalScore100} / 100</div>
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
