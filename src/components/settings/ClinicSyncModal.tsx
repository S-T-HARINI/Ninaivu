import React, { useState } from 'react';
import { Download, RefreshCw, Upload, X } from 'lucide-react';
import {
  exportEncryptedClinicSyncBundle,
  importEncryptedClinicSyncBundle,
} from '../../db/clinicSyncService';

interface ClinicSyncModalProps {
  open: boolean;
  allowExport?: boolean;
  onClose: () => void;
  onImported?: () => void;
}

export const ClinicSyncModal: React.FC<ClinicSyncModalProps> = ({
  open,
  allowExport = true,
  onClose,
  onImported,
}) => {
  const [passphrase, setPassphrase] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleExport = async () => {
    setError('');
    setStatus('');
    if (passphrase.trim().length < 6) {
      setError('Enter a transfer passphrase (at least 6 characters).');
      return;
    }
    setBusy(true);
    try {
      const bundle = await exportEncryptedClinicSyncBundle(passphrase);
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ninaivu-clinic-sync-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus(
        `Exported ${bundle.counts.accounts} accounts and ${bundle.counts.sessions} screenings. Open that file in another browser or device and import with the same passphrase.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setStatus('');
    if (passphrase.trim().length < 6) {
      setError('Enter the transfer passphrase first before selecting the sync file.');
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      const imported = await importEncryptedClinicSyncBundle(text, passphrase);
      setStatus(
        `Synced ${imported.accounts} accounts and ${imported.sessions} screenings into this browser. You can now log in cleanly.`,
      );
      onImported?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clinic-sync-title"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="clinic-sync-title" className="text-base font-bold text-[#1C2433] flex items-center gap-1.5">
            <RefreshCw className="w-4 h-4 text-[#14545D]" />
            Browser / Device Sync
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[11px] text-[#1C2433]/80 bg-[#F8F4EA] rounded-xl p-2.5 border border-[#D6CFC2] leading-relaxed">
          Each browser (e.g. Chrome vs Brave) and smartphone stores encrypted IndexedDB data
          separately offline. Use this AES-256-GCM transfer file to sync accounts and screenings
          between browsers or devices without a cloud server.
        </p>

        <label className="text-xs font-semibold flex flex-col gap-1">
          Transfer Passphrase (min 6 chars)
          <input
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder="Enter shared sync passphrase"
            className="min-h-[42px] border border-[#D6CFC2] rounded-xl px-3 text-sm"
          />
        </label>

        {error && (
          <p className="text-xs font-semibold text-[#8C240B]" role="alert">
            {error}
          </p>
        )}
        {status && (
          <p className="text-xs font-semibold text-[#14545D] bg-[#D6EBDD] rounded-xl p-2.5" role="status">
            {status}
          </p>
        )}

        <div className="flex flex-col gap-2 pt-1">
          {allowExport && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleExport()}
              className="min-h-[44px] rounded-xl bg-[#14545D] text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Export Encrypted Clinic Sync (.json)
            </button>
          )}

          <label className="min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border border-[#1C2433]/15">
            <Upload className="w-4 h-4" />
            <span>Import Sync File into This Browser</span>
            <input
              type="file"
              accept=".json,application/json"
              disabled={busy}
              onChange={(e) => void handleImportFile(e)}
              className="sr-only"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
