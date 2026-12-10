import React, { useState } from 'react';
import { ChevronRight, Lock, LogOut, Trash2 } from 'lucide-react';
import { WorkerShell } from '../components/ui/WorkerShell';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { StudyExportModal } from '../components/settings/StudyExportModal';
import { ScoringConfigEditor } from '../components/settings/ScoringConfigEditor';
import { OfflineDiagnosticsModal } from '../components/settings/OfflineDiagnosticsModal';
import { AboutPrivacyModal } from '../components/settings/AboutPrivacyModal';
import { ChangePasswordModal } from '../components/settings/ChangePasswordModal';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { clearDemoRecords, clearRealScreeningRecords } from '../db/exportService';

export const Screen03Settings: React.FC = () => {
  const { lockSession, logout } = useAuth();
  const { settings, updateSettings, t } = useSettings();

  const [showExport, setShowExport] = useState(false);
  const [showScoring, setShowScoring] = useState(false);
  const [showOffline, setShowOffline] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<'demo' | 'real' | null>(null);
  const [notice, setNotice] = useState('');

  const handleConfirmDelete = async () => {
    if (confirmTarget === 'demo') {
      await clearDemoRecords();
      setNotice('Cleared all isolated demo records.');
    } else if (confirmTarget === 'real') {
      await clearRealScreeningRecords();
      setNotice('Deleted all local screening records.');
    }
    setConfirmTarget(null);
  };

  return (
    <WorkerShell title={t.settings.title} headerBg="blue">
      {notice && (
        <p className="text-xs font-semibold text-[#14545D] bg-[#D6EBDD] rounded-xl px-3 py-2">
          {notice}
        </p>
      )}

      {/* Voice speed */}
      <div className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#1C2433]">{t.settings.voiceSpeed}</span>
        <div className="inline-flex rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] p-1">
          <button
            type="button"
            onClick={() => void updateSettings({ voiceSpeed: 'slow' })}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold ${
              settings.voiceSpeed === 'slow' ? 'bg-[#1C2433] text-white' : 'text-[#1C2433]'
            }`}
          >
            {t.settings.slow}
          </button>
          <button
            type="button"
            onClick={() => void updateSettings({ voiceSpeed: 'normal' })}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold ${
              settings.voiceSpeed === 'normal' ? 'bg-[#1C2433] text-white' : 'text-[#1C2433]'
            }`}
          >
            {t.settings.normal}
          </button>
        </div>
      </div>

      {/* Worker text size */}
      <div className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#1C2433]">{t.settings.textSize}</span>
        <div className="inline-flex rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] p-1">
          <button
            type="button"
            onClick={() => void updateSettings({ workerTextSize: 'normal' })}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-bold ${
              settings.workerTextSize === 'normal' ? 'bg-[#1C2433] text-white' : 'text-[#1C2433]'
            }`}
          >
            A
          </button>
          <button
            type="button"
            onClick={() => void updateSettings({ workerTextSize: 'large' })}
            className={`min-h-[38px] px-3.5 rounded-lg text-sm font-bold ${
              settings.workerTextSize === 'large' ? 'bg-[#1C2433] text-white' : 'text-[#1C2433]'
            }`}
          >
            A+
          </button>
        </div>
      </div>

      {/* Worker UI Language */}
      <div className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#1C2433]">{t.settings.language}</span>
        <div className="inline-flex rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] p-1">
          <button
            type="button"
            onClick={() => void updateSettings({ workerLanguage: 'ta' })}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold font-tamil ${
              settings.workerLanguage === 'ta' ? 'bg-[#1C2433] text-white' : 'text-[#1C2433]'
            }`}
          >
            தமிழ்
          </button>
          <button
            type="button"
            onClick={() => void updateSettings({ workerLanguage: 'en' })}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold ${
              settings.workerLanguage === 'en' ? 'bg-[#1C2433] text-white' : 'text-[#1C2433]'
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* Consent-gated audio retention policy toggle */}
      <label className="rounded-2xl border border-[#D6CFC2] bg-white p-3.5 flex items-center justify-between gap-3 cursor-pointer">
        <div>
          <div className="text-sm font-semibold text-[#1C2433]">Retain raw speech audio</div>
          <div className="text-xs text-[#1C2433]/70">
            Encrypted local retention only when participant gives audio consent
          </div>
        </div>
        <input
          type="checkbox"
          checked={settings.retainRawAudioWithConsent}
          onChange={(e) => void updateSettings({ retainRawAudioWithConsent: e.target.checked })}
          className="w-5 h-5"
        />
      </label>

      {/* Demo mode toggle */}
      <label className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-3.5 flex items-center justify-between gap-3 cursor-pointer">
        <div>
          <div className="text-sm font-semibold text-[#1C2433]">{t.settings.demoMode}</div>
          <div className="text-xs text-[#1C2433]/70">
            Strictly separated from real clinical screening records
          </div>
        </div>
        <input
          type="checkbox"
          checked={settings.demoModeEnabled}
          onChange={(e) => void updateSettings({ demoModeEnabled: e.target.checked })}
          className="w-5 h-5"
        />
      </label>

      {/* Action rows */}
      <div className="rounded-2xl border border-[#D6CFC2] bg-white divide-y divide-[#D6CFC2]">
        <button
          type="button"
          onClick={() => setShowExport(true)}
          className="w-full min-h-[50px] px-4 flex items-center justify-between text-sm font-semibold text-[#1C2433]"
        >
          <span>{t.settings.exportData}</span>
          <ChevronRight className="w-4 h-4 text-[#1C2433]/60" />
        </button>

        <button
          type="button"
          onClick={() => setShowScoring(true)}
          className="w-full min-h-[50px] px-4 flex items-center justify-between text-sm font-semibold text-[#1C2433]"
        >
          <span>{t.settings.scoringConfig}</span>
          <ChevronRight className="w-4 h-4 text-[#1C2433]/60" />
        </button>

        <button
          type="button"
          onClick={() => setShowOffline(true)}
          className="w-full min-h-[50px] px-4 flex items-center justify-between text-sm font-semibold text-[#1C2433]"
        >
          <span>{t.settings.offlineReadiness}</span>
          <ChevronRight className="w-4 h-4 text-[#1C2433]/60" />
        </button>

        <button
          type="button"
          onClick={() => setShowChangePassword(true)}
          className="w-full min-h-[50px] px-4 flex items-center justify-between text-sm font-semibold text-[#1C2433]"
        >
          <span>{t.settings.changePassword}</span>
          <ChevronRight className="w-4 h-4 text-[#1C2433]/60" />
        </button>

        <button
          type="button"
          onClick={() => setShowAbout(true)}
          className="w-full min-h-[50px] px-4 flex items-center justify-between text-sm font-semibold text-[#1C2433]"
        >
          <span>{t.settings.about}</span>
          <ChevronRight className="w-4 h-4 text-[#1C2433]/60" />
        </button>
      </div>

      {/* Explicit data deletion controls */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setConfirmTarget('demo')}
          className="min-h-[46px] rounded-xl border border-[#D6CFC2] bg-white text-xs font-semibold text-[#1C2433] flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-4 h-4 text-[#A54520]" />
          {t.settings.clearDemo}
        </button>
        <button
          type="button"
          onClick={() => setConfirmTarget('real')}
          className="min-h-[46px] rounded-xl border border-[#A54520]/35 bg-[#F4D1C5]/40 text-xs font-semibold text-[#8C240B] flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-4 h-4" />
          Clear Real Data
        </button>
      </div>

      {/* Lock / Log out */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={lockSession}
          className="min-h-[48px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-sm flex items-center justify-center gap-1.5 border border-[#1C2433]/20"
        >
          <Lock className="w-4 h-4" />
          Lock
        </button>
        <button
          type="button"
          onClick={logout}
          className="min-h-[48px] rounded-xl bg-[#1C2433] text-white font-bold text-sm flex items-center justify-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          Log out
        </button>
      </div>

      <StudyExportModal open={showExport} onClose={() => setShowExport(false)} />
      <ScoringConfigEditor open={showScoring} onClose={() => setShowScoring(false)} />
      <OfflineDiagnosticsModal open={showOffline} onClose={() => setShowOffline(false)} />
      <AboutPrivacyModal open={showAbout} onClose={() => setShowAbout(false)} />
      <ChangePasswordModal
        open={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />
      <ConfirmDialog
        open={confirmTarget !== null}
        title={confirmTarget === 'demo' ? 'Clear demo records?' : 'Delete all screening records?'}
        body={
          confirmTarget === 'demo'
            ? 'This removes only isolated demo records. Real screening records are untouched.'
            : 'This permanently deletes all local real screening sessions, strokes, speech features, and follow-ups from this device.'
        }
        confirmLabel="Delete"
        danger
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmTarget(null)}
      />
    </WorkerShell>
  );
};
