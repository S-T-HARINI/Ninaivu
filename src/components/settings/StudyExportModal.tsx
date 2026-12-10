import React, { useState } from 'react';
import { Download, Lock, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { createEncryptedExportBundle } from '../../db/exportService';

interface StudyExportModalProps {
  open: boolean;
  onClose: () => void;
}

export const StudyExportModal: React.FC<StudyExportModalProps> = ({ open, onClose }) => {
  const { dek, workerId } = useAuth();
  const [passphrase, setPassphrase] = useState('');
  const [includeDemo, setIncludeDemo] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('');
    if (!dek) {
      setError('Session locked. Unlock before exporting.');
      return;
    }
    if (passphrase.trim().length < 8) {
      setError('Enter an export passphrase of at least 8 characters.');
      return;
    }

    const bundle = await createEncryptedExportBundle(
      dek,
      passphrase.trim(),
      includeDemo,
      workerId ?? undefined,
    );
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ninaivu_encrypted_export_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus(
      `Exported ${bundle.recordCounts.sessions} screening(s) and ${bundle.recordCounts.followUps} follow-up(s) encrypted with AES-256-GCM.`,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1C2433] flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#14545D]" />
            Encrypted Study Export
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleExport(e)} className="flex flex-col gap-3">
          <label className="text-xs font-semibold flex flex-col gap-1">
            Study team export passphrase (min 8 chars)
            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Enter strong passphrase"
              className="border border-[#D6CFC2] rounded-xl px-3 py-2 text-sm"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-[#1C2433]">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
            />
            Include isolated demo records
          </label>

          {error && <p className="text-xs font-semibold text-[#A54520]">{error}</p>}
          {status && <p className="text-xs font-semibold text-[#14545D]">{status}</p>}

          <button
            type="submit"
            className="min-h-[48px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-sm inline-flex items-center justify-center gap-2 border border-[#1C2433]/20"
          >
            <Download className="w-4 h-4" />
            Download Encrypted JSON
          </button>
        </form>
      </div>
    </div>
  );
};
