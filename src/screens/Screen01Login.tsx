import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldPlus,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { KolamLogoSvg } from '../components/kolam/KolamLogoSvg';
import { ClinicSyncModal } from '../components/settings/ClinicSyncModal';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { hasRealOfficerRegistered } from '../db/workerRepo';
import { ROUTES } from '../constants/routes';
import {
  DEMO_OFFICER_ID,
  DEMO_OFFICER_PASSWORD,
  DEMO_WORKER_ID,
  DEMO_WORKER_PIN,
} from '../security/pinAuth';
import type { UserRole } from '../types/worker';

type PortalView = UserRole | 'role_select' | 'officer_setup';

export const Screen01Login: React.FC = () => {
  const navigate = useNavigate();
  const {
    login,
    setupFirstOfficerSession,
    logout,
    isLocked,
    workerId: lockedUserId,
    role: lockedRole,
  } = useAuth();
  const { settings, updateSettings, t } = useSettings();

  const [portal, setPortal] = useState<PortalView>(() =>
    isLocked && lockedRole ? lockedRole : 'role_select',
  );
  const [userId, setUserId] = useState(() => (isLocked && lockedUserId ? lockedUserId : ''));
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // First-time officer setup fields
  const [setupFullName, setSetupFullName] = useState('');
  const [setupOfficerId, setSetupOfficerId] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [realOfficerExists, setRealOfficerExists] = useState<boolean>(true);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSyncImport, setShowSyncImport] = useState(false);

  useEffect(() => {
    void hasRealOfficerRegistered().then(setRealOfficerExists);
  }, []);

  const chooseRole = async (nextRole: UserRole) => {
    setUserId('');
    setPassword('');
    setShowPassword(false);
    setError('');
    if (nextRole === 'phc_officer') {
      const exists = await hasRealOfficerRegistered();
      setRealOfficerExists(exists);
      setPortal(exists ? 'phc_officer' : 'officer_setup');
    } else {
      setPortal(nextRole);
    }
  };

  const handleBackToRoles = () => {
    if (isLocked) {
      logout();
    }
    setPortal('role_select');
    setUserId('');
    setPassword('');
    setError('');
  };

  const handleLoginSubmit = async (
    e: React.FormEvent,
    expectedRole: UserRole,
  ) => {
    e.preventDefault();
    if (!userId.trim() || !password) {
      setError(
        expectedRole === 'phc_officer'
          ? t.login.invalidOfficerCredentials
          : t.login.invalidWorkerCredentials,
      );
      return;
    }

    setSubmitting(true);
    setError('');
    const res = await login(userId, password, expectedRole);
    setSubmitting(false);

    if (res.ok) {
      navigate(res.role === 'phc_officer' ? ROUTES.OFFICER_HOME : ROUTES.HOME);
      return;
    }

    if (res.reason === 'not_found') {
      setError(
        expectedRole === 'health_worker'
          ? t.login.workerNotFoundContactOfficer
          : t.login.invalidOfficerCredentials,
      );
    } else if (res.reason === 'deactivated') {
      setError(t.login.accountDeactivated);
    } else if (res.reason === 'locked') {
      setError(t.login.lockedOut);
    } else if (res.reason === 'wrong_role') {
      setError(t.login.wrongRolePortal);
    } else {
      setError(
        expectedRole === 'phc_officer'
          ? t.login.invalidOfficerCredentials
          : t.login.invalidWorkerCredentials,
      );
      setPassword('');
    }
  };

  const handleFirstOfficerSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (setupPassword !== setupConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const res = await setupFirstOfficerSession({
      officerId: setupOfficerId,
      fullName: setupFullName,
      password: setupPassword,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setRealOfficerExists(true);
    navigate(ROUTES.OFFICER_HOME);
  };

  const fillDemoOfficer = () => {
    setUserId(DEMO_OFFICER_ID);
    setPassword(DEMO_OFFICER_PASSWORD);
    setError('');
  };

  const fillDemoWorker = () => {
    setUserId(DEMO_WORKER_ID);
    setPassword(DEMO_WORKER_PIN);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F8F4EA] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-white shadow-sm px-5 py-6 flex flex-col justify-between gap-5">
        {/* Branding & Language Toggle */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <KolamLogoSvg size={64} />
          <p className="font-tamil text-xl font-bold text-[#A54520] leading-none mt-1">
            {t.app.nameTa}
          </p>
          <h1 className="text-2xl font-bold text-[#1C2433] tracking-tight">
            {t.app.nameEn}
          </h1>
          <p className="text-xs text-[#1C2433]/70 text-center">{t.app.subtitle}</p>

          <div
            className="inline-flex rounded-full border border-[#D6CFC2] bg-[#F8F4EA] p-1 mt-1"
            role="group"
            aria-label="Interface language"
          >
            <button
              type="button"
              onClick={() => void updateSettings({ workerLanguage: 'ta' })}
              className={`min-h-[38px] px-4 rounded-full text-sm font-semibold font-tamil ${
                settings.workerLanguage === 'ta'
                  ? 'bg-[#1C2433] text-white'
                  : 'text-[#1C2433]'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => void updateSettings({ workerLanguage: 'en' })}
              className={`min-h-[38px] px-4 rounded-full text-sm font-semibold ${
                settings.workerLanguage === 'en'
                  ? 'bg-[#1C2433] text-white'
                  : 'text-[#1C2433]'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* View 1: Role Selection */}
        {portal === 'role_select' && (
          <div className="flex flex-col gap-3.5 my-auto py-2">
            <h2 className="text-sm font-bold text-center text-[#1C2433]/80 uppercase tracking-wide">
              {t.login.chooseRole}
            </h2>

            <button
              type="button"
              aria-label={t.login.officerRoleTitle}
              onClick={() => void chooseRole('phc_officer')}
              className="min-h-[112px] w-full rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] hover:bg-[#F0E9DA] p-5 flex items-center gap-4 text-left shadow-sm transition-colors"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#14545D] text-white flex items-center justify-center shrink-0">
                <Stethoscope className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#1C2433]">
                  {t.login.officerRoleTitle}
                </div>
                <p className="text-xs text-[#1C2433]/75 mt-1 leading-relaxed">
                  {t.login.officerRoleDesc}
                </p>
              </div>
            </button>

            <button
              type="button"
              aria-label={t.login.workerRoleTitle}
              onClick={() => void chooseRole('health_worker')}
              className="min-h-[112px] w-full rounded-2xl border border-[#D6CFC2] bg-[#D8E5F5]/45 hover:bg-[#D8E5F5]/70 p-5 flex items-center gap-4 text-left shadow-sm transition-colors"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#1C2433] text-white flex items-center justify-center shrink-0">
                <UserCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#1C2433]">
                  {t.login.workerRoleTitle}
                </div>
                <p className="text-xs text-[#1C2433]/75 mt-1 leading-relaxed">
                  {t.login.workerRoleDesc}
                </p>
              </div>
            </button>
          </div>
        )}

        {/* View 2: PHC Medical Officer Login */}
        {portal === 'phc_officer' && (
          <form
            onSubmit={(e) => void handleLoginSubmit(e, 'phc_officer')}
            className="flex flex-col gap-3"
          >
            <button
              type="button"
              onClick={handleBackToRoles}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14545D] self-start min-h-[36px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t.login.backToRoles}
            </button>

            <div className="flex items-center gap-2 rounded-xl bg-[#F8F4EA] border border-[#D6CFC2] px-3 py-2">
              <Stethoscope className="w-5 h-5 text-[#14545D]" aria-hidden="true" />
              <span className="text-sm font-bold text-[#1C2433]">
                {t.login.officerRoleTitle} Login
              </span>
            </div>

            {isLocked && lockedUserId && (
              <p className="text-xs font-semibold text-center text-[#14545D] bg-[#D6EBDD]/60 rounded-xl py-2 px-3">
                Session locked for {lockedUserId}. Enter password to unlock.
              </p>
            )}

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
              <span>{t.login.officerId}</span>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="e.g. PHC-01 or O-01"
                className="min-h-[48px] rounded-xl border border-[#D6CFC2] bg-white px-3.5 text-base font-bold text-[#1C2433]"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
              <span>{t.login.passwordLabel}</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full min-h-[48px] rounded-xl border border-[#D6CFC2] bg-white px-3.5 pr-11 text-base text-[#1C2433]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#1C2433]/70"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </label>

            {error && (
              <p className="text-xs font-semibold text-[#8C240B] text-center" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[52px] rounded-xl bg-[#14545D] disabled:opacity-50 text-white font-bold text-base shadow-sm"
            >
              {t.login.loginBtn}
            </button>

            {!realOfficerExists && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setPortal('officer_setup');
                }}
                className="min-h-[42px] rounded-xl border border-[#14545D]/40 bg-[#D6EBDD]/45 text-[#14545D] text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <ShieldPlus className="w-4 h-4" aria-hidden="true" />
                {t.login.firstTimeOfficerSetup}
              </button>
            )}

            <details className="rounded-xl bg-[#F8F4EA] border border-[#D6CFC2] px-3 py-2 text-center">
              <summary className="text-[11px] font-semibold text-[#1C2433]/75 cursor-pointer">
                Evaluator Demo Officer Access
              </summary>
              <div className="pt-2 flex flex-col gap-1">
                <p className="text-[11px] text-[#1C2433]/75">{t.login.demoOfficerHint}</p>
                <button
                  type="button"
                  onClick={fillDemoOfficer}
                  className="text-xs text-[#A54520] font-bold underline min-h-[32px]"
                >
                  {t.login.useDemoOfficer}
                </button>
              </div>
            </details>
          </form>
        )}

        {/* View 2B: First-Time PHC Medical Officer Setup (only when no real officer registered) */}
        {portal === 'officer_setup' && (
          <form onSubmit={(e) => void handleFirstOfficerSetup(e)} className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleBackToRoles}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14545D] self-start min-h-[36px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t.login.backToRoles}
            </button>

            <h2 className="text-base font-bold text-[#1C2433]">
              Set Up PHC Medical Officer Account
            </h2>
            <p className="text-xs text-[#1C2433]/75">
              Create your officer ID and password for this device. No default officer password is
              hardcoded for clinical use.
            </p>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
              <span>Officer Full Name</span>
              <input
                type="text"
                required
                value={setupFullName}
                onChange={(e) => setSetupFullName(e.target.value)}
                placeholder="e.g. Dr. Meenakshi S"
                className="min-h-[46px] rounded-xl border border-[#D6CFC2] px-3.5 text-sm text-[#1C2433]"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
              <span>Officer User ID</span>
              <input
                type="text"
                required
                value={setupOfficerId}
                onChange={(e) => setSetupOfficerId(e.target.value)}
                placeholder="e.g. PHC-01"
                className="min-h-[46px] rounded-xl border border-[#D6CFC2] px-3.5 text-sm font-bold text-[#1C2433]"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
              <span>Password (min 6 characters)</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-[#D6CFC2] px-3.5 pr-11 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#1C2433]/70"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
              <span>Confirm Password</span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={setupConfirmPassword}
                onChange={(e) => setSetupConfirmPassword(e.target.value)}
                className="min-h-[46px] rounded-xl border border-[#D6CFC2] px-3.5 text-sm"
              />
            </label>

            {error && (
              <p className="text-xs font-semibold text-[#8C240B] text-center" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[50px] rounded-xl bg-[#14545D] text-white font-bold text-sm shadow-sm"
            >
              Create PHC Officer Account
            </button>

            <p className="text-[11px] text-[#1C2433]/65 text-center">
              Credentials are stored salted and PBKDF2-hashed locally on this device.
            </p>

            <button
              type="button"
              onClick={() => {
                setError('');
                setPortal('phc_officer');
              }}
              className="text-xs font-semibold text-[#14545D] underline self-center min-h-[32px]"
            >
              Go to Officer Login / Demo Access
            </button>
          </form>
        )}

        {/* View 3: Health Worker Login (no self sign-up) */}
        {portal === 'health_worker' && (
          <form
            onSubmit={(e) => void handleLoginSubmit(e, 'health_worker')}
            className="flex flex-col gap-3"
          >
            <button
              type="button"
              onClick={handleBackToRoles}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14545D] self-start min-h-[36px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t.login.backToRoles}
            </button>

            <div className="flex items-center gap-2 rounded-xl bg-[#D8E5F5]/45 border border-[#D6CFC2] px-3 py-2">
              <UserCheck className="w-5 h-5 text-[#1C2433]" aria-hidden="true" />
              <span className="text-sm font-bold text-[#1C2433]">
                {t.login.workerRoleTitle} Login
              </span>
            </div>

            {isLocked && lockedUserId && (
              <p className="text-xs font-semibold text-center text-[#14545D] bg-[#D6EBDD]/60 rounded-xl py-2 px-3">
                Session locked for {lockedUserId}. Enter password to unlock.
              </p>
            )}

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
              <span>{t.login.workerId}</span>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="e.g. HW-101 or W-07"
                className="min-h-[48px] rounded-xl border border-[#D6CFC2] bg-white px-3.5 text-base font-bold text-[#1C2433]"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
              <span>{t.login.passwordLabel}</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full min-h-[48px] rounded-xl border border-[#D6CFC2] bg-white px-3.5 pr-11 text-base text-[#1C2433]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#1C2433]/70"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </label>

            {error && (
              <p className="text-xs font-semibold text-[#8C240B] text-center" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[52px] rounded-xl bg-[#D8E5F5] disabled:opacity-50 text-[#1C2433] font-bold text-base border border-[#1C2433]/20 shadow-sm"
            >
              {t.login.loginBtn}
            </button>

            <p className="text-[11px] text-center text-[#1C2433]/75 px-2">
              {t.login.contactOfficerHelper}
            </p>

            <details className="rounded-xl bg-[#F8F4EA] border border-[#D6CFC2] px-3 py-2 text-center">
              <summary className="text-[11px] font-semibold text-[#1C2433]/75 cursor-pointer">
                Evaluator Demo Worker Access
              </summary>
              <div className="pt-2 flex flex-col gap-1">
                <p className="text-[11px] text-[#1C2433]/70">{t.login.demoHint}</p>
                <button
                  type="button"
                  onClick={fillDemoWorker}
                  className="text-xs text-[#A54520] font-bold underline min-h-[32px]"
                >
                  {t.login.useDemo}
                </button>
              </div>
            </details>
          </form>
        )}

        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSyncImport(true)}
            className="text-[11px] font-semibold text-[#14545D] underline inline-flex items-center gap-1 min-h-[28px]"
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            Sync / Restore Clinic Data from Another Browser or Device
          </button>
          <p className="text-[10px] text-center text-[#1C2433]/55">
            {t.app.prototypeNotice} · {t.app.notDiagnosis}
          </p>
        </div>

        <ClinicSyncModal
          open={showSyncImport}
          allowExport={false}
          onClose={() => setShowSyncImport(false)}
          onImported={() => {
            void hasRealOfficerRegistered().then((exists) => {
              setRealOfficerExists(exists);
              if (exists && portal === 'officer_setup') {
                setPortal('phc_officer');
              }
            });
          }}
        />
      </div>
    </div>
  );
};
