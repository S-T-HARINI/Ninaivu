import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export const PrototypeBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useSettings();
  return (
    <div
      className={`flex items-center gap-2 rounded-xl border border-[#D6CFC2] bg-[#F7E3AC]/70 text-[#1C2433] ${
        compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2.5 text-xs sm:text-sm'
      } font-medium`}
      role="note"
    >
      <AlertTriangle className="w-4 h-4 shrink-0 text-[#A54520]" aria-hidden="true" />
      <span>{t.app.prototypeNotice}</span>
    </div>
  );
};
