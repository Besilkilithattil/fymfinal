import { useState } from "react";
import type { InternalUser } from "@/mocks/internalUsers";

interface DeleteConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (user: InternalUser, reason: string) => void;
  user: InternalUser | null;
  canDelete: boolean;
  blockReason?: string;
}

export default function DeleteConfirmModal({ open, onClose, onConfirm, user, canDelete, blockReason }: DeleteConfirmModalProps) {
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  if (!open || !user) return null;

  const handleConfirm = () => {
    if (!canDelete) {
      onClose();
      return;
    }
    if (!reason.trim()) return;
    onConfirm(user, reason);
    setReason("");
    setConfirmed(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 flex items-center justify-center rounded-lg ${canDelete ? "bg-syngh-danger/10 border-syngh-danger/20" : "bg-syngh-warning/10 border-syngh-warning/20"}`}>
              <i className={`ri-${canDelete ? "delete-bin-line" : "error-warning-line"} ${canDelete ? "text-syngh-danger" : "text-syngh-warning"} text-lg`} />
            </div>
            <h2 className="text-lg font-semibold text-white">{canDelete ? "Delete User" : "Cannot Delete"}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted">User</p>
            <p className="text-sm font-medium">{user.fullName}</p>
            <p className="text-xs text-syngh-textMuted">{user.email} · {user.role}</p>
          </div>

          {!canDelete && (
            <div className="rounded-lg p-4 bg-syngh-warning/10 border border-syngh-warning/20">
              <div className="flex items-start gap-2">
                <i className="ri-alert-line text-syngh-warning mt-0.5" />
                <p className="text-sm text-syngh-warning">{blockReason || "You do not have permission to delete this user."}</p>
              </div>
            </div>
          )}

          {canDelete && (
            <>
              <div className="rounded-lg p-4 bg-syngh-danger/10 border border-syngh-danger/20">
                <div className="flex items-start gap-2">
                  <i className="ri-error-warning-line text-syngh-danger mt-0.5" />
                  <p className="text-sm text-syngh-danger">This action is irreversible. The user will be permanently removed from the system.</p>
                </div>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="w-4 h-4 rounded border-syngh-border accent-syngh-gold"
                />
                <span className="text-sm text-white">I understand and want to permanently delete this user</span>
              </label>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-1.5">Reason for Deletion <span className="text-syngh-danger">*</span></label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for deletion..."
                  maxLength={500}
                  className="w-full px-3 py-2 syngh-input-3d text-sm resize-none"
                  rows={3}
                />
                <p className="text-xs text-syngh-textMuted mt-1 text-right">{reason.length}/500</p>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap">
            {canDelete ? "Cancel" : "Got it"}
          </button>
          {canDelete && (
            <button
              onClick={handleConfirm}
              disabled={!confirmed || !reason.trim()}
              className="syngh-btn-danger text-sm px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Delete User
            </button>
          )}
        </div>
      </div>
    </div>
  );
}