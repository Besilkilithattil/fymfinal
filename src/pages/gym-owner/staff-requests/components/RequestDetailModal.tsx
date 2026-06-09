import type { StaffRequest } from "@/contexts/NotificationContext";

interface RequestDetailModalProps {
  open: boolean;
  request: StaffRequest | null;
  onClose: () => void;
  onApprove: () => void;
  onReject: (reason: string) => void;
}

function formatPeso(amount: number) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);
}

function getStatusBadge(status: string) {
  switch (status) {
    case "Pending": return "badge-pending";
    case "Approved": return "badge-active";
    case "Rejected": return "badge-expired";
    default: return "badge-muted";
  }
}

function getPriorityBadge(p: string) {
  switch (p) {
    case "High": return "badge-expired";
    case "Medium": return "badge-expiring";
    case "Low": return "badge-muted";
    default: return "badge-muted";
  }
}

export default function RequestDetailModal({ open, request, onClose, onApprove, onReject }: RequestDetailModalProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  if (!open || !request) return null;

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    onReject(rejectReason.trim());
    setRejectReason("");
    setShowRejectInput(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto" onClick={onClose}>
      <div
        className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-3xl my-8 max-h-[90vh] overflow-y-auto"
        style={{ boxShadow: "var(--syngh-shadow-lift)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border sticky top-0 bg-syngh-card z-10 rounded-t-xl">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold font-semibold text-sm flex-shrink-0">
              {request.staffPhoto}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>{request.subject}</h2>
                <span className={getStatusBadge(request.status)}>{request.status}</span>
              </div>
              <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>
                {request.requestId} · {request.staffName} · {request.staffRole}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-syngh-textDark mb-1">Type</p>
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{request.type}</span>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-syngh-textDark mb-1">Priority</p>
              <span className={getPriorityBadge(request.priority)}>{request.priority}</span>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-syngh-textDark mb-1">Branch</p>
              <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{request.branch}</span>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-syngh-textDark mb-1">Amount</p>
              <span className="text-sm font-semibold text-syngh-gold">{request.amount > 0 ? formatPeso(request.amount) : "N/A"}</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-sm font-semibold mb-2" style={{ color: "var(--syngh-text)" }}>Description</h4>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
              <p className="text-sm leading-relaxed" style={{ color: "var(--syngh-text-muted)" }}>{request.description}</p>
            </div>
          </div>

          {/* Attachments */}
          {request.attachments.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold mb-2" style={{ color: "var(--syngh-text)" }}>Attachments ({request.attachments.length})</h4>
              <div className="flex flex-wrap gap-2">
                {request.attachments.map((att, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 bg-syngh-bg border border-syngh-border rounded-lg cursor-pointer hover:border-syngh-gold/30 transition-colors">
                    <i className="ri-file-text-line text-syngh-gold text-sm" />
                    <span className="text-xs" style={{ color: "var(--syngh-text)" }}>{att}</span>
                    <i className="ri-download-line text-syngh-textDark text-xs ml-1" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div>
            <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>Timeline</h4>
            <div className="space-y-3">
              {/* Created */}
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-syngh-gold" />
                  <div className="w-px flex-1 bg-syngh-border my-1" />
                </div>
                <div className="pb-2">
                  <p className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>Request Created</p>
                  <p className="text-xs text-syngh-textDark">{request.staffName} submitted this request</p>
                  <p className="text-[10px] text-syngh-textDark mt-0.5">{request.createdAt}</p>
                </div>
              </div>
              {/* Approved/Rejected */}
              {request.approvedBy && (
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-syngh-success" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-syngh-success">Approved</p>
                    <p className="text-xs text-syngh-textDark">Approved by {request.approvedBy}</p>
                    <p className="text-[10px] text-syngh-textDark mt-0.5">{request.approvedAt}</p>
                  </div>
                </div>
              )}
              {request.rejectedBy && (
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-syngh-danger" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-syngh-danger">Rejected</p>
                    <p className="text-xs text-syngh-textDark">Rejected by {request.rejectedBy}</p>
                    {request.rejectionReason && (
                      <div className="mt-1.5 p-2 bg-syngh-danger/5 border border-syngh-danger/10 rounded-lg">
                        <p className="text-xs text-syngh-danger italic">{request.rejectionReason}</p>
                      </div>
                    )}
                    <p className="text-[10px] text-syngh-textDark mt-0.5">{request.rejectedAt}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Comments */}
          {request.comments.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>Comments ({request.comments.length})</h4>
              <div className="space-y-2">
                {request.comments.map((c) => (
                  <div key={c.id} className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold" style={{ color: "var(--syngh-text)" }}>{c.author}</span>
                        <span className="text-[10px] text-syngh-gold/80 px-1.5 py-0.5 rounded bg-syngh-gold/8 border border-syngh-gold/15">{c.role}</span>
                      </div>
                      <span className="text-[10px] text-syngh-textDark">{c.date}</span>
                    </div>
                    <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {request.status === "Pending" && (
          <div className="px-6 py-4 border-t border-syngh-border flex items-center justify-end gap-3 sticky bottom-0 bg-syngh-card rounded-b-xl">
            {!showRejectInput ? (
              <>
                <button
                  onClick={() => setShowRejectInput(true)}
                  className="syngh-btn-danger px-4 py-2 text-sm whitespace-nowrap"
                >
                  <i className="ri-close-line mr-1.5" /> Reject
                </button>
                <button
                  onClick={onApprove}
                  className="syngh-btn-primary px-4 py-2 text-sm whitespace-nowrap"
                >
                  <i className="ri-check-line mr-1.5" /> Approve
                </button>
              </>
            ) : (
              <div className="w-full space-y-3">
                <div>
                  <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Rejection Reason</label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Explain why this request is being rejected..."
                    rows={3}
                    maxLength={500}
                    className="w-full syngh-input-3d px-3 py-2 text-sm resize-none"
                  />
                </div>
                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => { setShowRejectInput(false); setRejectReason(""); }}
                    className="syngh-pill px-4 py-2 text-sm whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={!rejectReason.trim()}
                    className={`px-4 py-2 text-sm font-semibold rounded-xl whitespace-nowrap transition-all ${
                      rejectReason.trim()
                        ? "bg-syngh-danger text-white hover:bg-red-600"
                        : "bg-syngh-bg text-syngh-textDark border border-syngh-border cursor-not-allowed"
                    }`}
                  >
                    Confirm Rejection
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {request.status !== "Pending" && (
          <div className="px-6 py-4 border-t border-syngh-border flex items-center justify-end sticky bottom-0 bg-syngh-card rounded-b-xl">
            <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm whitespace-nowrap">Close</button>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";