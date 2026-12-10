import React from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { TAMIL_AUDIO_MANIFEST } from '../../constants/audioManifest';

interface OfflineDiagnosticsModalProps {
  open: boolean;
  onClose: () => void;
}

export const OfflineDiagnosticsModal: React.FC<OfflineDiagnosticsModalProps> = ({
  open,
  onClose,
}) => {
  const { offlineReport, refreshOfflineReport } = useSettings();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1C2433]">Offline & Tamil Audio Status</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-xs bg-[#F8F4EA] rounded-xl p-3 border border-[#D6CFC2] flex flex-col gap-1.5">
          <div>Network: <strong>{offlineReport?.isOnline ? 'Online' : 'Offline'}</strong></div>
          <div>
            Service Worker Controlling:{' '}
            <strong>{offlineReport?.serviceWorkerControlling ? 'Yes' : 'No (dev or first load)'}</strong>
          </div>
          <div>App Shell Cached: <strong>{offlineReport?.appShellCached ? 'Yes' : 'No'}</strong></div>
          <div>Pongal Scene Photo Cached: <strong>{offlineReport?.pongalImageCached ? 'Yes' : 'No'}</strong></div>
          <div>Cached Asset Count: <strong>{offlineReport?.cachedAssetCount ?? 0}</strong></div>
          <div>
            Bundled Tamil MP3s:{' '}
            <strong>
              {offlineReport?.bundledAudioCount ?? 0} / {offlineReport?.totalAudioScripts ?? TAMIL_AUDIO_MANIFEST.length}
            </strong>{' '}
            (SW cached: <strong>{offlineReport?.cachedAudioCount ?? 0}</strong>)
          </div>
        </div>

        {!offlineReport?.audioComplete ? (
          <p className="text-xs bg-[#F7E3AC]/75 border border-[#D6CFC2] rounded-xl p-2.5 text-[#1C2433]">
            Offline voice guidance is incomplete until all required Tamil MP3 files are bundled under{' '}
            <code>public/audio/ta/</code>. Until then, Ninaivu shows the Tamil script and uses a clearly marked development fallback.
          </p>
        ) : (
          <p className="text-xs bg-[#D6EBDD]/70 border border-[#14545D]/25 rounded-xl p-2.5 text-[#1C2433]">
            All {offlineReport.totalAudioScripts} Tamil audio prompts are bundled locally (synthetic <code>ta-IN-PallaviNeural</code> voice). Pronunciation and clinical wording require fluent speaker and medical team review before participant screening.
          </p>
        )}

        <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto border border-[#D6CFC2] rounded-xl p-2.5">
          <p className="text-xs font-bold text-[#1C2433]">Required Tamil Script Manifest ({TAMIL_AUDIO_MANIFEST.length})</p>
          {TAMIL_AUDIO_MANIFEST.map((item) => (
            <div key={item.key} className="text-[11px] border-b border-[#D6CFC2]/60 pb-1 last:border-0">
              <div className="font-mono text-[#14545D]">{item.filePath}</div>
              <div className="font-tamil text-[#1C2433]">{item.tamilScript}</div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void refreshOfflineReport()}
          className="min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-sm inline-flex items-center justify-center gap-1.5"
        >
          <RefreshCw className="w-4 h-4" />
          Re-check Cache & Audio
        </button>
      </div>
    </div>
  );
};
