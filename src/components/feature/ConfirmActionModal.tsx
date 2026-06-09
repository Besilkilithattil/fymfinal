import { useState } from "react";
import { useActivityLogStatic } from "@/hooks/useActivityLog";

interface ConfirmActionModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  action: "edit" | "delete";
  documentTitle: string;
  isLocked?: boolean;
  warningMessage?: string;
  moduleName: string;
}

export default function ConfirmActionModal({
  open,
  onClose,
  onConfirm,
  action,
  documentTitle,
  isLocked = false,
  warningMessage,
  moduleName,
}: ConfirmActionModalProps) {
  const { logAction } = useActivityLogStatic();
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  if (!open) return null;

  const isDelete = action === "delete";
  const title = isDelete ? "Delete Document" : "Edit Document";
  const icon = isDelete ? "ri-delete-bin-line" : "ri-edit-line";
  const color = isDelete ? "text-syngh-danger" : "text-syngh-gold";
  const bgColor = isDelete ? "bg-syngh-danger/10 border-syngh-danger/20" : "bg-syngh-gold/10 border-syngh-gold/20";

  const handleConfirm = () => {
    if (!reason.trim()) return;
    logAction(moduleName, isDelete ? "Delete" : "Edit", documentTitle, `Reason: ${reason}`);
    onConfirm(reason);
    setReason("");
    setConfirmed(false);
    onClose();
  };

  const canProceed = !isLocked || confirmed;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 flex items-center justify-center rounded-lg ${bgColor}`}>
              <i className={`${icon} ${color}`} />
            </div>
            <h2 className="text-base font-semibold text-white">{title}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {isLocked && (
            <div className="rounded-lg p-4 bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-start gap-2">
                <i className="ri-alert-line text-amber-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-400">Warning: Document is Locked</p>
                  <p className="text-xs text-syngh-textMuted mt-1">
                    {warningMessage || "This document is locked, paid, approved, or finalized. Changes may affect accounting records."}
                  </p>
                </div>
              </div>
              <label className="flex items-center gap-2 mt-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="w-4 h-4 rounded border-syngh-border accent-syngh-gold"
                />
                <span className="text-sm text-white">I understand and want to proceed</span>
              </label>
            </div>
          )}

          <div>
            <label className="block text-sm text-syngh-textMuted mb-1.5">
              Reason for {isDelete ? "deletion" : "edit"} <span className="text-syngh-danger">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={`Enter reason for ${isDelete ? "deleting" : "editing"} this document...`}
              maxLength={500}
              className="w-full px-3 py-2 rounded-lg text-sm syngh-input-3d resize-none"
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
            disabled={!reason.trim() || !canProceed}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              isDelete
                ? "bg-syngh-danger text-white hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
                : "bg-syngh-gold text-syngh-bg hover:bg-syngh-goldDark disabled:opacity-40 disabled:cursor-not-allowed"
            }`}
          >
            {isDelete ? "Delete" : "Edit"}
          </button>
        </div>
      </div>
    </div>
  );
}