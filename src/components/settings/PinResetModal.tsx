import React, { useState } from 'react';
import { X } from 'lucide-react';
import { registerOrResetWorkerPin } from '../../db/workerRepo';
import { isValidPinFormat, normalizeWorkerId } from '../../security/pinAuth';

interface PinResetModalProps {
  open: boolean;
  defaultWorkerId?: string;
  onClose: () => void;
}

export const PinResetModal: React.FC<PinResetModalProps> = ({
  open,
  defaultWorkerId = 'W-07',
  onClose,
}) => {
  const [workerId, setWorkerId] = useState(defaultWorkerId);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!open) return null;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!normalizeWorkerId(workerId)) {
      setError('Enter a valid Worker ID.');
      return;
    }
    if (!isValidPinFormat(newPin)) {
      setError('PIN must be exactly 4 digits.');
      return;
    }
    if (newPin !== confirmPin) {
      setError('PINs do not match.');
      return;
    }
    await registerOrResetWorkerPin(workerId, newPin, normalizeWorkerId(workerId) === 'W-07');
    setDone(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1C2433]">Reset / Set Worker PIN</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#1C2433]/75 bg-[#F8F4EA] p-2.5 rounded-xl border border-[#D6CFC2]">
          Note: Resetting a forgotten PIN offline generates a new encryption key; previously sealed records require the prior PIN to decrypt.
        </p>

        {done ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-[#14545D]">
              PIN updated for {normalizeWorkerId(workerId)}. You can now log in.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleReset(e)} className="flex flex-col gap-2.5">
            <label className="text-xs font-semibold flex flex-col gap-1">
              Worker ID
              <input
                type="text"
                value={workerId}
                onChange={(e) => setWorkerId(e.target.value)}
                className="border border-[#D6CFC2] rounded-xl px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold flex flex-col gap-1">
              New 4-digit PIN
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                className="border border-[#D6CFC2] rounded-xl px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold flex flex-col gap-1">
              Confirm PIN
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                className="border border-[#D6CFC2] rounded-xl px-3 py-2 text-sm"
              />
            </label>
            {error && <p className="text-xs font-semibold text-[#A54520]">{error}</p>}
            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold mt-1"
            >
              Save New PIN
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
