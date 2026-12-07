import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KolamLogoSvg } from '../components/kolam/KolamLogoSvg';
import { NumericKeypad } from '../components/ui/NumericKeypad';
import { PinResetModal } from '../components/settings/PinResetModal';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { ROUTES } from '../constants/routes';
import { DEMO_WORKER_ID, DEMO_WORKER_PIN } from '../security/pinAuth';

export const Screen01Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLocked, workerId: lockedWorkerId } = useAuth();
  const { settings, updateSettings, t } = useSettings();

  const [workerId, setWorkerId] = useState(lockedWorkerId ?? 'W-07');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showReset, setShowReset] = useState(false);

  const handleDigit = (d: string) => {
    setError('');
    setPin((prev) => (prev.length < 4 ? prev + d : prev));
  };

  const handleDelete = () => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleLogin = async () => {
    if (pin.length !== 4 || !workerId.trim()) {
      setError(t.login.invalidCredentials);
      return;
    }
    setSubmitting(true);
    setError('');
    const res = await login(workerId, pin);
    setSubmitting(false);
    if (res.ok) {
      navigate(ROUTES.HOME);
    } else if (res.reason === 'locked') {
      setError(t.login.lockedOut);
    } else {
      setError(t.login.invalidCredentials);
      setPin('');
    }
  };

  const fillDemo = () => {
    setWorkerId(DEMO_WORKER_ID);
    setPin(DEMO_WORKER_PIN);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F8F4EA] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-white shadow-sm px-5 py-6 flex flex-col justify-between gap-4">
        <div className="flex flex-col items-center gap-2">
          <KolamLogoSvg size={60} />
          <p className="font-tamil text-xl font-bold text-[#A54520] leading-none mt-1">
            {t.app.nameTa}
          </p>
          <h1 className="text-2xl font-bold text-[#1C2433] tracking-tight">
            {t.app.nameEn}
          </h1>

          {/* Language toggle */}
          <div
            className="inline-flex rounded-full border border-[#D6CFC2] bg-[#F8F4EA] p-1 mt-1"
            role="group"
            aria-label="Worker interface language"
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

        <div className="flex flex-col gap-3">
          {isLocked && (
            <p className="text-xs font-semibold text-center text-[#14545D] bg-[#D6EBDD]/60 rounded-xl py-2 px-3">
              Session locked for {lockedWorkerId}. Enter PIN to unlock.
            </p>
          )}

          <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
            <span>{t.login.workerId}</span>
            <input
              type="text"
              value={workerId}
              onChange={(e) => setWorkerId(e.target.value)}
              placeholder="W-07"
              className="min-h-[46px] rounded-xl border border-[#D6CFC2] bg-white px-3.5 text-base font-bold text-[#1C2433]"
            />
          </label>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#1C2433]/80">{t.login.pin}</span>
            <div
              className="min-h-[46px] rounded-xl border border-[#D6CFC2] bg-[#F8F4EA]/70 flex items-center justify-center gap-4"
              aria-label={`PIN entered: ${pin.length} of 4 digits`}
            >
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={`w-3.5 h-3.5 rounded-full border-2 ${
                    idx < pin.length
                      ? 'bg-[#1C2433] border-[#1C2433]'
                      : 'bg-transparent border-[#1C2433]/35'
                  }`}
                />
              ))}
            </div>
          </div>

          <NumericKeypad
            onDigit={handleDigit}
            onDelete={handleDelete}
            deleteLabel={t.login.deleteDigit}
          />

          {error && (
            <p className="text-xs font-semibold text-[#A54520] text-center" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={submitting || pin.length !== 4}
            onClick={() => void handleLogin()}
            className="min-h-[52px] rounded-xl bg-[#D8E5F5] disabled:opacity-50 text-[#1C2433] font-bold text-base border border-[#1C2433]/20 shadow-sm"
          >
            {t.login.loginBtn}
          </button>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => setShowReset(true)}
              className="text-[#14545D] font-semibold underline min-h-[36px]"
            >
              {t.login.forgotPin}
            </button>
            <button
              type="button"
              onClick={fillDemo}
              className="text-[#A54520] font-semibold underline min-h-[36px]"
            >
              {t.login.useDemo}
            </button>
          </div>

          <p className="text-[11px] text-center text-[#1C2433]/65 bg-[#F8F4EA] rounded-lg px-2.5 py-1.5 border border-[#D6CFC2]">
            {t.login.demoHint}
          </p>
        </div>

        <PinResetModal
          open={showReset}
          defaultWorkerId={workerId}
          onClose={() => setShowReset(false)}
        />
      </div>
    </div>
  );
};
