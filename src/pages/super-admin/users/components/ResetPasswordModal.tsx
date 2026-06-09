import { useState } from "react";
import type { InternalUser } from "@/mocks/internalUsers";

interface ResetPasswordModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (user: InternalUser, password: string) => void;
  user: InternalUser | null;
}

export default function ResetPasswordModal({ open, onClose, onConfirm, user }: ResetPasswordModalProps) {
  const [password, setPassword] = useState("");
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [forceChange, setForceChange] = useState(true);

  if (!open || !user) return null;

  const handleConfirm = () => {
    if (!password.trim()) return;
    onConfirm(user, password);
    setPassword("");
    setNotifyEmail(true);
    setForceChange(true);
    onClose();
  };

  const generatePassword = () => {
    setPassword(Math.random().toString(36).slice(2, 10) + "A1!");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-lock-password-line text-syngh-gold text-lg" />
            </div>
            <h2 className="text-lg font-semibold text-white">Reset Password</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted">User</p>
            <p className="text-sm font-medium">{user.fullName}</p>
            <p className="text-xs text-syngh-textMuted">{user.email}</p>
          </div>

          <div>
            <label className="block text-sm text-syngh-textMuted mb-1.5">New Temporary Password <span className="text-syngh-danger">*</span></label>
            <div className="flex gap-2">
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter or generate password"
                className="flex-1 px-3 py-2 syngh-input-3d text-sm"
              />
              <button onClick={generatePassword} className="px-3 py-2 text-sm syngh-btn-secondary whitespace-nowrap">
                Generate
              </button>
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.checked)}
              className="w-4 h-4 rounded border-syngh-border accent-syngh-gold"
            />
            <span className="text-sm text-white">Send password reset email to user</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={forceChange}
              onChange={(e) => setForceChange(e.target.checked)}
              className="w-4 h-4 rounded border-syngh-border accent-syngh-gold"
            />
            <span className="text-sm text-white">Force password change on next login</span>
          </label>
        </div>

        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!password.trim()}
            className="syngh-btn-primary text-sm px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Reset Password
          </button>
        </div>
      </div>
    </div>
  );
}