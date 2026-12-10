import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight, Eye, EyeOff, Plus, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { OfficerShell } from '../components/ui/OfficerShell';
import { useAuth } from '../context/AuthContext';
import { createWorkerByOfficer } from '../db/workerRepo';
import { loadOfficerDashboardData, type WorkerMetricsSummary } from '../db/officerRepo';
import { officerWorkerDetailRoute } from '../constants/routes';
import type { WorkerAccount } from '../types/worker';

export const ScreenOfficerWorkers: React.FC = () => {
  const navigate = useNavigate();
  const { workerId: officerId, officerKeyringKey } = useAuth();

  const [workers, setWorkers] = useState<WorkerAccount[]>([]);
  const [workerStats, setWorkerStats] = useState<Record<string, WorkerMetricsSummary>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Add worker form state
  const [fullName, setFullName] = useState('');
  const [ageInput, setAgeInput] = useState('');
  const [newWorkerId, setNewWorkerId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadWorkers = useCallback(async () => {
    if (!officerId) return;
    const data = await loadOfficerDashboardData(officerId, officerKeyringKey);
    setWorkers(data.workers);
    setWorkerStats(data.workerStats);
  }, [officerId, officerKeyringKey]);

  useEffect(() => {
    void loadWorkers();
  }, [loadWorkers]);

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return workers;
    return workers.filter(
      (w) =>
        w.workerId.toLowerCase().includes(q) ||
        (w.fullName ?? '').toLowerCase().includes(q),
    );
  }, [workers, searchQuery]);

  const resetForm = () => {
    setFullName('');
    setAgeInput('');
    setNewWorkerId('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setFormError('');
  };

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerId || !officerKeyringKey) {
      setFormError('Officer encryption session is locked. Log in again.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    const parsedAge = Number(ageInput);
    const res = await createWorkerByOfficer({
      officerId,
      officerKeyringKey,
      fullName,
      age: parsedAge,
      workerId: newWorkerId,
      password,
      confirmPassword,
    });
    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setSuccessMsg(
      `Health Worker "${res.worker.fullName ?? res.worker.workerId}" (${res.worker.workerId}) registered successfully.`,
    );
    resetForm();
    setShowAddModal(false);
    await loadWorkers();
  };

  return (
    <OfficerShell title="Manage Workers">
      {successMsg && (
        <div
          className="rounded-xl border border-[#14545D]/35 bg-[#D6EBDD] px-3.5 py-2.5 text-xs font-semibold text-[#14545D] flex items-center justify-between gap-2"
          role="status"
        >
          <span>{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            aria-label="Dismiss notification"
            className="p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search + Add Worker */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#1C2433]/50 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name or Worker ID"
            aria-label="Search workers"
            className="w-full min-h-[46px] rounded-xl border border-[#D6CFC2] bg-[#F8F4EA]/60 pl-9 pr-3 text-sm text-[#1C2433]"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="min-h-[46px] px-3.5 rounded-xl bg-[#14545D] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 shadow-sm"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Worker
        </button>
      </div>

      {/* Worker List */}
      {filteredWorkers.length === 0 ? (
        <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-6 text-center text-sm text-[#1C2433]/75">
          {workers.length === 0
            ? 'No health workers registered yet. Tap "Add Worker" to create an account.'
            : 'No workers match your search.'}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredWorkers.map((w) => {
            const stats = workerStats[w.workerId] ?? {
              completedCount: 0,
              referredCount: 0,
              repeatDueCount: 0,
            };
            const isActive = w.isActive !== false;
            return (
              <div
                key={w.workerId}
                className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex flex-col gap-2.5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-base font-bold text-[#1C2433]">
                      {w.fullName || w.workerId}
                    </div>
                    <div className="text-xs text-[#1C2433]/75 mt-0.5">
                      ID: <span className="font-semibold">{w.workerId}</span>
                      {w.age !== undefined ? ` · Age ${w.age}` : ''}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      isActive
                        ? 'bg-[#D6EBDD] text-[#14545D] border-[#14545D]/30'
                        : 'bg-[#ECEAE4] text-[#475569] border-[#C5BFB4]'
                    }`}
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#D6CFC2]/70 pt-2">
                  <div className="flex items-center gap-4 text-xs text-[#1C2433]/80">
                    <span>
                      Completed: <strong>{stats.completedCount}</strong>
                    </span>
                    <span>
                      Referred: <strong className="text-[#A54520]">{stats.referredCount}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(officerWorkerDetailRoute(w.workerId))}
                    className="min-h-[38px] px-3 rounded-xl bg-[#D8E5F5] text-[#1C2433] text-xs font-bold inline-flex items-center gap-1"
                  >
                    View Details
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Worker Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-worker-title"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 id="add-worker-title" className="text-base font-bold text-[#1C2433]">
                Register Health Worker
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close"
                className="p-1.5 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleAddWorker(e)} className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-[#1C2433]/80 flex flex-col gap-1">
                Full name
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Lakshmi Priya"
                  className="min-h-[44px] rounded-xl border border-[#D6CFC2] px-3 text-sm text-[#1C2433]"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-xs font-semibold text-[#1C2433]/80 flex flex-col gap-1">
                  Age
                  <input
                    type="number"
                    required
                    min={18}
                    max={90}
                    value={ageInput}
                    onChange={(e) => setAgeInput(e.target.value)}
                    placeholder="32"
                    className="min-h-[44px] rounded-xl border border-[#D6CFC2] px-3 text-sm text-[#1C2433]"
                  />
                </label>

                <label className="text-xs font-semibold text-[#1C2433]/80 flex flex-col gap-1">
                  Worker User ID
                  <input
                    type="text"
                    required
                    value={newWorkerId}
                    onChange={(e) => setNewWorkerId(e.target.value)}
                    placeholder="e.g. HW-101"
                    className="min-h-[44px] rounded-xl border border-[#D6CFC2] px-3 text-sm font-bold text-[#1C2433]"
                  />
                </label>
              </div>

              <label className="text-xs font-semibold text-[#1C2433]/80 flex flex-col gap-1">
                Initial Password (min 6 chars)
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D6CFC2] px-3 pr-10 text-sm text-[#1C2433]"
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
              </label>

              <label className="text-xs font-semibold text-[#1C2433]/80 flex flex-col gap-1">
                Confirm Password
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#D6CFC2] px-3 text-sm text-[#1C2433]"
                />
              </label>

              {formError && (
                <p className="text-xs font-semibold text-[#8C240B]" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 min-h-[46px] rounded-xl border border-[#D6CFC2] bg-white text-sm font-semibold text-[#1C2433]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 min-h-[46px] rounded-xl bg-[#14545D] text-white text-sm font-bold disabled:opacity-60"
                >
                  {submitting ? 'Creating...' : 'Create Worker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OfficerShell>
  );
};
