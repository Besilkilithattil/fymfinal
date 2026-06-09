import { useState } from "react";
import type { InternalUser } from "@/mocks/internalUsers";
import { userRoles } from "@/mocks/internalUsers";

interface ChangeRoleModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (user: InternalUser, newRole: string, reason: string) => void;
  user: InternalUser | null;
}

export default function ChangeRoleModal({ open, onClose, onConfirm, user }: ChangeRoleModalProps) {
  const [newRole, setNewRole] = useState("");
  const [reason, setReason] = useState("");

  if (!open || !user) return null;

  const handleConfirm = () => {
    if (!newRole || !reason.trim()) return;
    onConfirm(user, newRole, reason);
    setNewRole("");
    setReason("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-shield-user-line text-syngh-gold text-lg" />
            </div>
            <h2 className="text-lg font-semibold text-white">Change Role</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted">Current Role</p>
            <p className="text-sm font-medium text-syngh-gold">{user.role}</p>
          </div>

          <div>
            <label className="block text-sm text-syngh-textMuted mb-1.5">New Role <span className="text-syngh-danger">*</span></label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full px-3 py-2 syngh-input-3d text-sm"
            >
              <option value="">Select new role</option>
              {userRoles.filter((r) => r !== user.role).map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-syngh-textMuted mb-1.5">Reason <span className="text-syngh-danger">*</span></label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for role change..."
              maxLength={500}
              className="w-full px-3 py-2 syngh-input-3d text-sm resize-none"
              rows={3}
            />
            <p className="text-xs text-syngh-textMuted mt-1 text-right">{reason.length}/500</p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!newRole || !reason.trim()}
            className="syngh-btn-primary text-sm px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Change Role
          </button>
        </div>
      </div>
    </div>
  );
}