import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { changeOwnPassword } from '../../db/workerRepo';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ open, onClose }) => {
  const { workerId, account } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerId) return;
    setError('');
    const res = await changeOwnPassword(workerId, currentPassword, newPassword, confirmPassword);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setDone(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-pw-title"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="change-pw-title" className="text-base font-bold text-[#1C2433] flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-[#14545D]" />
            Change Password
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5">
            <X className="w-5 h-5" />
          </button>
        </div>

        {account?.isDemoAccount ? (
          <p className="text-xs text-[#1C2433]/80 bg-[#F8F4EA] rounded-xl p-3 border border-[#D6CFC2]">
            Demo worker credentials are fixed for hackathon evaluation. Officer-registered worker
            accounts can update their password here.
          </p>
        ) : done ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-[#14545D]">
              Your password has been updated. All your encrypted screening records remain accessible.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-sm"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-2.5">
            <label className="text-xs font-semibold flex flex-col gap-1">
              Current password
              <div className="relative">
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full border border-[#D6CFC2] rounded-xl px-3 py-2 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((p) => !p)}
                  aria-label={showPasswords ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#1C2433]/70"
                >
                  {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <label className="text-xs font-semibold flex flex-col gap-1">
              New password (min 6 characters)
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="border border-[#D6CFC2] rounded-xl px-3 py-2 text-sm"
              />
            </label>

            <label className="text-xs font-semibold flex flex-col gap-1">
              Confirm new password
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="border border-[#D6CFC2] rounded-xl px-3 py-2 text-sm"
              />
            </label>

            {error && (
              <p className="text-xs font-semibold text-[#8C240B]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#14545D] text-white font-bold text-sm mt-1"
            >
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
