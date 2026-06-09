import { useState } from "react";
import type { SupportTicket } from "@/mocks/supportTickets";

interface GymTicketDetailModalProps {
  ticket: SupportTicket;
  onClose: () => void;
  onReply: (t: SupportTicket, text: string) => void;
  onCloseTicket: (t: SupportTicket) => void;
  onReopenTicket: (t: SupportTicket) => void;
  onShowToast: (msg: string) => void;
}

export default function GymTicketDetailModal({
  ticket,
  onClose,
  onReply,
  onCloseTicket,
  onReopenTicket,
  onShowToast,
}: GymTicketDetailModalProps) {
  const [replyText, setReplyText] = useState("");
  const [detailTab, setDetailTab] = useState("conversation");

  const handleReply = () => {
    if (!replyText.trim()) return;
    onReply(ticket, replyText);
    setReplyText("");
    onShowToast("Reply sent successfully!");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border sticky top-0 bg-syngh-card z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[var(--syngh-accent-bg)] border border-[var(--syngh-accent-border)]">
              <i className="ri-ticket-line text-syngh-gold text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-syngh-text">{ticket.ticketId}</h2>
              <p className="text-sm text-syngh-textMuted">{ticket.subject}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`badge-gold text-xs px-2 py-1 rounded-full`}>{ticket.category}</span>
            <span className={`badge-warning text-xs px-2 py-1 rounded-full`}>{ticket.status}</span>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-syngh-cardHover transition-colors">
              <i className="ri-close-line text-lg text-syngh-text" />
            </button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-6 pb-0">
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Category</p>
            <p className="text-sm font-medium text-syngh-text">{ticket.category}</p>
          </div>
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Related Module</p>
            <p className="text-sm font-medium text-syngh-text">{ticket.relatedModule}</p>
          </div>
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Assigned To</p>
            <p className="text-sm font-medium text-syngh-text">{ticket.assignedTo || "Unassigned"}</p>
          </div>
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Created</p>
            <p className="text-sm font-medium text-syngh-text">{ticket.createdDate}</p>
          </div>
          {ticket.slaBreached ? (
            <div className="syngh-card p-3 border-red-500/30">
              <p className="text-xs text-red-500 mb-1"><i className="ri-error-warning-line" /> SLA Breached</p>
              <p className="text-sm font-medium text-red-500">{ticket.slaDeadline}</p>
            </div>
          ) : (
            <div className="syngh-card p-3">
              <p className="text-xs text-syngh-textMuted mb-1">SLA Deadline</p>
              <p className="text-sm font-medium text-syngh-text">{ticket.slaDeadline}</p>
            </div>
          )}
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Contact</p>
            <p className="text-sm font-medium text-syngh-text">{ticket.contactPerson}</p>
          </div>
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Phone</p>
            <p className="text-sm font-medium text-syngh-text">{ticket.contactNumber}</p>
          </div>
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Priority</p>
            <p className="text-sm font-medium text-syngh-text">{ticket.priority}</p>
          </div>
        </div>

        {/* Description */}
        <div className="p-6 pb-0">
          <div className="syngh-card p-4">
            <h3 className="text-sm font-semibold mb-2 text-syngh-text">Description</h3>
            <p className="text-sm text-syngh-textMuted leading-relaxed">{ticket.description}</p>
          </div>
        </div>

        {/* Detail Tabs */}
        <div className="flex gap-2 px-6 pt-4 pb-2 border-b border-syngh-border">
          {[
            { key: "conversation", label: "Conversation" },
            { key: "attachments", label: "Attachments" },
            { key: "activity", label: "Activity Timeline" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setDetailTab(tab.key)}
              className={`px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${detailTab === tab.key ? "bg-[var(--syngh-accent-bg)] text-syngh-gold font-medium border border-[var(--syngh-accent-border)]" : "text-syngh-textMuted hover:text-syngh-text"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-6">
          {detailTab === "conversation" && (
            <>
              <div className="space-y-3">
                {ticket.conversation.map((msg) => (
                  <div key={msg.id} className={`syngh-card p-4 ${msg.role === "Gym Owner" ? "border-l-4 border-l-amber-400" : "border-l-4 border-l-sky-400"}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold ${msg.role === "Gym Owner" ? "bg-amber-400/10 text-amber-600" : "bg-sky-400/10 text-sky-600"}`}>
                          {msg.from.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-syngh-text">{msg.from}</p>
                          <p className="text-xs text-syngh-textMuted">{msg.role}</p>
                        </div>
                      </div>
                      <span className="text-xs text-syngh-textMuted">{msg.date}</span>
                    </div>
                    <p className="text-sm text-syngh-textMuted leading-relaxed">{msg.message}</p>
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex gap-2 mt-2">
                        {msg.attachments.map((att, i) => (
                          <span key={i} className="text-xs flex items-center gap-1 text-syngh-gold bg-syngh-gold/10 px-2 py-1 rounded-lg">
                            <i className="ri-attachment-line" /> {att.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {ticket.conversation.length === 0 && (
                  <p className="text-sm text-syngh-textMuted text-center py-4">No messages yet. Be the first to reply!</p>
                )}
              </div>
              {ticket.status !== "Closed" && ticket.status !== "Resolved" ? (
                <div className="syngh-card p-4">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                    placeholder="Type your reply..."
                    className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl resize-none mb-3"
                  />
                  <div className="flex items-center justify-between">
                    <button onClick={() => {}} className="syngh-btn-secondary px-3 py-2 text-sm rounded-xl">
                      <i className="ri-attachment-line" /> Attach
                    </button>
                    <button onClick={handleReply} className="syngh-btn-primary px-4 py-2 text-sm rounded-xl">
                      <i className="ri-send-plane-line" /> Send Reply
                    </button>
                  </div>
                </div>
              ) : (
                <div className="syngh-card p-4 text-center">
                  <p className="text-sm text-syngh-textMuted">This ticket is closed. You can reopen it to add more replies.</p>
                  <button onClick={() => onReopenTicket(ticket)} className="syngh-btn-secondary px-4 py-2 text-sm rounded-xl mt-3">
                    <i className="ri-restart-line" /> Reopen Ticket
                  </button>
                </div>
              )}
            </>
          )}

          {detailTab === "attachments" && (
            <>
              {ticket.attachments.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {ticket.attachments.map((att, i) => (
                    <div key={i} className="syngh-card p-3 flex items-center gap-2">
                      <i className="ri-file-line text-syngh-gold" />
                      <div>
                        <p className="text-sm font-medium text-syngh-text">{att.name}</p>
                        <p className="text-xs text-syngh-textMuted">{att.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-syngh-textMuted text-center py-4">No attachments yet.</p>
              )}
            </>
          )}

          {detailTab === "activity" && (
            <div className="space-y-2">
              {ticket.activityLog.map((log) => (
                <div key={log.id} className="flex items-start gap-3 syngh-card p-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[var(--syngh-accent-bg)] border border-[var(--syngh-accent-border)] flex-shrink-0">
                    <i className="ri-record-circle-line text-syngh-gold text-xs" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-syngh-text">{log.action}</p>
                      <span className="text-xs text-syngh-textMuted">{log.date}</span>
                    </div>
                    <p className="text-xs text-syngh-textMuted">{log.by} ({log.role})</p>
                    <p className="text-xs text-syngh-textMuted mt-1">{log.details}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            {ticket.status !== "Closed" && ticket.status !== "Resolved" ? (
              <button onClick={() => onCloseTicket(ticket)} className="syngh-btn-secondary px-4 py-2 text-sm rounded-xl">
                <i className="ri-close-circle-line" /> Close Ticket
              </button>
            ) : (
              <button onClick={() => onReopenTicket(ticket)} className="syngh-btn-secondary px-4 py-2 text-sm rounded-xl">
                <i className="ri-restart-line" /> Reopen Ticket
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}