import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { useInstallPrompt } from '../../pwa/useInstallPrompt';

export const InstallPwaBanner: React.FC = () => {
  const { canPromptInstall, isInstalled, promptInstall } = useInstallPrompt();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  return (
    <div className="rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1C2433]">
          <Smartphone className="w-4 h-4 text-[#14545D]" aria-hidden="true" />
          <span>Install Ninaivu App (Offline PWA)</span>
        </div>
        {canPromptInstall ? (
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="min-h-[36px] px-3 rounded-lg bg-[#1C2433] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Install
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="text-xs font-semibold text-[#14545D] underline"
          >
            {showGuide ? 'Hide steps' : 'How to install'}
          </button>
        )}
      </div>

      {showGuide && !canPromptInstall && (
        <p className="text-xs text-[#1C2433]/80 leading-relaxed">
          On Android Chrome: tap the <strong>⋮ menu → Add to Home screen / Install app</strong>. On iPhone/iPad Safari: tap <strong>Share → Add to Home Screen</strong>.
        </p>
      )}
    </div>
  );
};
