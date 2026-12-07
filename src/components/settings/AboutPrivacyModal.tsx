import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { KolamLogoSvg } from '../kolam/KolamLogoSvg';

interface AboutPrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export const AboutPrivacyModal: React.FC<AboutPrivacyModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <KolamLogoSvg size={40} />
            <div>
              <h2 className="text-base font-bold text-[#1C2433]">நினைவு · Ninaivu v0.1.0</h2>
              <p className="text-xs text-[#1C2433]/70">NAVRAS Hackathon 2026 Prototype</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-xs text-[#1C2433]/85 space-y-2 leading-relaxed">
          <p>
            <strong>Purpose:</strong> Literacy-free, Tamil voice-guided smartphone cognitive screening aid built around familiar <em>sikku kolam</em> drawing and everyday tasks.
          </p>
          <p>
            <strong>Clinical Status:</strong> Prototype only — NOT clinically validated and NOT a diagnostic system. Clinical thresholds require Institutional Ethics Committee approval and pilot ROC validation against DSM-5 clinician diagnosis, CDR, RUDAS, and MoCA.
          </p>
          <div className="bg-[#F8F4EA] border border-[#D6CFC2] rounded-xl p-3 flex gap-2">
            <ShieldCheck className="w-4 h-4 text-[#14545D] shrink-0 mt-0.5" />
            <div>
              <strong>Privacy & Encryption:</strong> No participant names are collected. Sensitive records, strokes, and results are encrypted locally in IndexedDB using AES-256-GCM (Web Crypto API) with unique random IVs. No cloud uploads occur.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-sm"
        >
          Close
        </button>
      </div>
    </div>
  );
};
