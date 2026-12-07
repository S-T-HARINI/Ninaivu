import React from 'react';
import { CheckCircle2, CloudOff, Loader2, Wifi } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export const OfflineBadge: React.FC = () => {
  const { offlineReport, t } = useSettings();

  if (!offlineReport) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-[#F8F4EA] text-[#1C2433]/75 border border-[#D6CFC2]">
        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        {t.home.offlineChecking}
      </span>
    );
  }

  if (offlineReport.isAppOfflineReady) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[#D6EBDD] text-[#14545D] border border-[#14545D]/20">
        {offlineReport.isOnline ? (
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <CloudOff className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        {t.home.offlineReady}
        {!offlineReport.audioComplete && ' (Audio: Dev Fallback)'}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[#F7E3AC] text-[#1C2433] border border-[#D6CFC2]">
      <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
      {t.home.offlineIncomplete}
    </span>
  );
};
