import React, { useState } from 'react';
import { Lock, LogOut, RefreshCw, ShieldCheck, UserCircle2, X } from 'lucide-react';
import { OfficerBottomNav } from './OfficerBottomNav';
import { KolamLogoSvg } from '../kolam/KolamLogoSvg';
import { ClinicSyncModal } from '../settings/ClinicSyncModal';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

interface OfficerShellProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const OfficerShell: React.FC<OfficerShellProps> = ({
  title = 'PHC Medical Officer',
  subtitle,
  children,
}) => {
  const { account, workerId, lockSession, logout } = useAuth();
  const { swUpdateAvailable, applySwUpdate } = useSettings();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);

  const officerDisplay = account?.fullName
    ? `${account.fullName} · ${workerId ?? ''}`
    : workerId ?? 'PHC Officer';

  return (
    <div className="min-h-screen bg-[#F8F4EA] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-white shadow-sm flex flex-col worker-text-scale relative">
        {swUpdateAvailable && (
          <div className="no-print bg-[#1C2433] text-[#F8F4EA] px-4 py-2 text-xs flex items-center justify-between gap-2">
            <span>New app update ready.</span>
            <button
              type="button"
              onClick={() => void applySwUpdate()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#D49B2A] text-[#1C2433] font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Update
            </button>
          </div>
        )}

        <header className="px-4 py-3.5 bg-[#D8E5F5]/45 border-b border-[#D6CFC2] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <KolamLogoSvg size={34} />
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-[#1C2433] leading-tight truncate">{title}</h1>
              <p className="text-xs text-[#1C2433]/75 truncate">
                {subtitle ?? officerDisplay}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            aria-label="Officer account menu"
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#D6CFC2] bg-white px-2.5 flex items-center gap-1.5 text-xs font-bold text-[#1C2433] shrink-0"
          >
            <UserCircle2 className="w-5 h-5 text-[#14545D]" aria-hidden="true" />
            <span>{workerId}</span>
          </button>
        </header>

        {showProfileMenu && (
          <div
            className="mx-4 mt-3 rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-3.5 flex flex-col gap-2.5 shadow-sm"
            role="region"
            aria-label="Officer profile controls"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#1C2433]">
                  {account?.fullName || 'PHC Medical Officer'}
                </p>
                <p className="text-xs text-[#1C2433]/75">
                  Officer ID: {workerId}{' '}
                  {account?.isDemoAccount ? '· Demo Workspace (isolated)' : '· Local Device'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileMenu(false)}
                aria-label="Close account menu"
                className="p-1 rounded-lg text-[#1C2433]/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-[#1C2433]/80 bg-white rounded-xl p-2.5 border border-[#D6CFC2]">
              <ShieldCheck className="w-4 h-4 text-[#14545D] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Offline local IndexedDB storage with AES-256-GCM encryption. Cross-device
                monitoring requires a future sync backend or encrypted transfer.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowSyncModal(true)}
              className="min-h-[42px] rounded-xl bg-white border border-[#14545D]/35 text-[#14545D] font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Transfer / Sync Across Browsers or Devices
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={lockSession}
                className="min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-xs flex items-center justify-center gap-1.5 border border-[#1C2433]/15"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                Lock
              </button>
              <button
                type="button"
                onClick={logout}
                className="min-h-[44px] rounded-xl bg-[#1C2433] text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Log out
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-4 flex flex-col gap-4 overflow-y-auto">{children}</main>

        <OfficerBottomNav />

        <ClinicSyncModal
          open={showSyncModal}
          onClose={() => setShowSyncModal(false)}
          onImported={() => window.location.reload()}
        />
      </div>
    </div>
  );
};
