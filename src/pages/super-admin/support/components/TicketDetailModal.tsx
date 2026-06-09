import { useState } from "react";
import { useActivityLogStatic } from "@/hooks/useActivityLog";
import type { SupportTicket, TicketMessage } from "@/mocks/supportTickets";
import { supportTicketStatuses, supportTicketPriorities } from "@/mocks/supportTickets";

const priorityBadge = (p: string) => {
  const map: Record<string, string> = {
    Low: "badge-info",
    Medium: "badge-warning",
    High: "badge-danger",
    Urgent: "badge-danger",
  };
  return map[p] || "badge-muted";
};

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    New: "badge-info",
    Open: "badge-warning",
    "In Progress": "badge-info",
    "Waiting Gym Reply": "badge-warning",
    "Waiting Internal Team": "badge-warning",
    Resolved: "badge-success",
    Closed: "badge-muted",
    Reopened: "badge-danger",
  };
  return map[status] || "badge-muted";
};

interface TicketDetailModalProps {
  ticket: SupportTicket;
  onClose: () => void;
  onChangeStatus: (t: SupportTicket, s: string) => void;
  onChangePriority: (t: SupportTicket, p: string) => void;
  onShowToast: (msg: string) => void;
}

export default function TicketDetailModal({
  ticket,
  onClose,
  onChangeStatus,
  onChangePriority,
  onShowToast,
}: TicketDetailModalProps) {
  const [replyText, setReplyText] = useState("");
  const [newNote, setNewNote] = useState("");
  const [detailTab, setDetailTab] = useState("overview");
  const [showAddNote, setShowAddNote] = useState(false);
  const { logAction } = useActivityLogStatic();

  const handleReply = () => {
    if (!replyText.trim()) return;
    const msg: TicketMessage = {
      id: `m-${Date.now()}`,
      from: "Carlos Reyes",
      role: "Super Admin",
      message: replyText,
      date: new Date().toISOString().replace("T", " ").slice(0, 19),
    };
    ticket.conversation.push(msg);
    ticket.lastUpdate = msg.date;
    ticket.status = "Waiting Gym Reply";
    ticket.activityLog.unshift({
      id: `a-${Date.now()}`,
      action: "Reply Added",
      by: "Carlos Reyes",
      role: "Super Admin",
      date: msg.date,
      details: "Support team replied",
    });
    logAction("Support Tickets", "Reply", ticket.ticketId, "Super Admin replied from detail view");
    setReplyText("");
    onShowToast("Reply sent successfully!");
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const note = {
      id: `n-${Date.now()}`,
      from: "Carlos Reyes",
      role: "Super Admin",
      note: newNote,
      date: new Date().toISOString().replace("T", " ").slice(0, 19),
    };
    ticket.internalNotes.push(note);
    ticket.activityLog.unshift({
      id: `a-${Date.now()}`,
      action: "Internal Note",
      by: "Carlos Reyes",
      role: "Super Admin",
      date: note.date,
      details: "Internal note added",
    });
    logAction("Support Tickets", "Internal Note", ticket.ticketId, "Note from detail view");
    setNewNote("");
    setShowAddNote(false);
    onShowToast("Internal note added!");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-5xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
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
            <span className={`${priorityBadge(ticket.priority)} text-xs px-2 py-1 rounded-full`}>{ticket.priority}</span>
            <span className={`${statusBadge(ticket.status)} text-xs px-2 py-1 rounded-full`}>{ticket.status}</span>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-syngh-cardHover transition-colors">
              <i className="ri-close-line text-lg text-syngh-text" />
            </button>
          </div>
        </div>

        {/* Detail Tabs */}
        <div className="flex gap-2 px-6 pt-4 pb-2 border-b border-syngh-border">
          {[
            { key: "overview", label: "Overview" },
            { key: "conversation", label: "Conversation" },
            { key: "internalNotes", label: "Internal Notes" },
            { key: "activityLog", label: "Activity Log" },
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
          {detailTab === "overview" && (
            <>
              {/* Gym Info */}
              <div className="syngh-card p-4">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-syngh-text">
                  <i className="ri-building-line text-syngh-gold" /> Gym Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div><p className="text-xs text-syngh-textMuted">Gym Name</p><p className="text-sm font-medium text-syngh-text">{ticket.gymName}</p></div>
                  <div><p className="text-xs text-syngh-textMuted">Owner</p><p className="text-sm font-medium text-syngh-text">{ticket.ownerName}</p></div>
                  <div><p className="text-xs text-syngh-textMuted">Email</p><p className="text-sm font-medium text-syngh-text">{ticket.ownerEmail}</p></div>
                  <div><p className="text-xs text-syngh-textMuted">Phone</p><p className="text-sm font-medium text-syngh-text">{ticket.contactNumber}</p></div>
                  <div><p className="text-xs text-syngh-textMuted">Subscription</p><p className="text-sm font-medium text-syngh-text">{ticket.subscriptionPlan}</p></div>
                  <div><p className="text-xs text-syngh-textMuted">Subscription Status</p><p className="text-sm font-medium text-syngh-text">{ticket.subscriptionStatus}</p></div>
                  <div><p className="text-xs text-syngh-textMuted">Contact Person</p><p className="text-sm font-medium text-syngh-text">{ticket.contactPerson}</p></div>
                  <div><p className="text-xs text-syngh-textMuted">Contact Number</p><p className="text-sm font-medium text-syngh-text">{ticket.contactNumber}</p></div>
                </div>
              </div>

              {/* Ticket Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                  <p className="text-xs text-syngh-textMuted">{ticket.assignedRole || "-"}</p>
                </div>
                <div className="syngh-card p-3">
                  <p className="text-xs text-syngh-textMuted mb-1">Created</p>
                  <p className="text-sm font-medium text-syngh-text">{ticket.createdDate}</p>
                </div>
                {ticket.slaBreached ? (
                  <div className="syngh-card p-3 border-red-500/30">
                    <p className="text-xs text-red-500 mb-1"><i className="ri-error-warning-line" /> SLA Breached</p>
                    <p className="text-sm font-medium text-red-500">Deadline: {ticket.slaDeadline}</p>
                  </div>
                ) : (
                  <div className="syngh-card p-3">
                    <p className="text-xs text-syngh-textMuted mb-1">SLA Deadline</p>
                    <p className="text-sm font-medium text-syngh-text">{ticket.slaDeadline}</p>
                  </div>
                )}
                <div className="syngh-card p-3">
                  <p className="text-xs text-syngh-textMuted mb-1">Last Update</p>
                  <p className="text-sm font-medium text-syngh-text">{ticket.lastUpdate}</p>
                </div>
                {ticket.resolvedDate && (
                  <div className="syngh-card p-3">
                    <p className="text-xs text-syngh-textMuted mb-1">Resolved Date</p>
                    <p className="text-sm font-medium text-syngh-text">{ticket.resolvedDate}</p>
                  </div>
                )}
                {ticket.closedDate && (
                  <div className="syngh-card p-3">
                    <p className="text-xs text-syngh-textMuted mb-1">Closed Date</p>
                    <p className="text-sm font-medium text-syngh-text">{ticket.closedDate}</p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="syngh-card p-4">
                <h3 className="text-sm font-semibold mb-2 text-syngh-text">Description</h3>
                <p className="text-sm text-syngh-textMuted leading-relaxed">{ticket.description}</p>
              </div>

              {/* Attachments */}
              {ticket.attachments.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-2 text-syngh-text">Attachments</h3>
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
                </div>
              )}

              {/* Admin Actions */}
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-syngh-text">Status:</span>
                  <select
                    value={ticket.status}
                    onChange={(e) => onChangeStatus(ticket, e.target.value)}
                    className="syngh-input-3d px-3 py-2 text-sm rounded-xl"
                  >
                    {supportTicketStatuses.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-syngh-text">Priority:</span>
                  <select
                    value={ticket.priority}
                    onChange={(e) => onChangePriority(ticket, e.target.value)}
                    className="syngh-input-3d px-3 py-2 text-sm rounded-xl"
                  >
                    {supportTicketPriorities.map((p) => (
                      <option key={p.label} value={p.label}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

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
                  <p className="text-sm text-syngh-textMuted text-center py-4">No conversation yet.</p>
                )}
              </div>
              {!ticket.status || !["Resolved", "Closed"].includes(ticket.status) ? (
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
              ) : null}
            </>
          )}

          {detailTab === "internalNotes" && (
            <>
              <div className="syngh-card p-3 border-red-500/20 mb-3">
                <p className="text-xs text-red-500"><i className="ri-eye-off-line" /> These notes are only visible to SYNGH internal team.</p>
              </div>
              {showAddNote && (
                <div className="syngh-card p-4 mb-3">
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={3}
                    placeholder="Write internal note..."
                    className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl resize-none mb-3"
                  />
                  <div className="flex gap-2">
                    <button onClick={handleAddNote} className="syngh-btn-primary px-4 py-2 text-sm rounded-xl">
                      <i className="ri-lock-line" /> Add Note
                    </button>
                    <button onClick={() => setShowAddNote(false)} className="syngh-btn-secondary px-4 py-2 text-sm rounded-xl">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              {!showAddNote && (
                <button onClick={() => setShowAddNote(true)} className="syngh-btn-secondary px-4 py-2 text-sm rounded-xl mb-3">
                  <i className="ri-add-line" /> Add Internal Note
                </button>
              )}
              <div className="space-y-3">
                {ticket.internalNotes.map((note) => (
                  <div key={note.id} className="syngh-card p-4 border-l-4 border-l-red-400">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 text-xs font-bold">
                          {note.from.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-syngh-text">{note.from}</p>
                          <p className="text-xs text-syngh-textMuted">{note.role}</p>
                        </div>
                      </div>
                      <span className="text-xs text-syngh-textMuted">{note.date}</span>
                    </div>
                    <p className="text-sm text-syngh-textMuted leading-relaxed">{note.note}</p>
                  </div>
                ))}
                {ticket.internalNotes.length === 0 && (
                  <p className="text-sm text-syngh-textMuted text-center py-4">No internal notes yet.</p>
                )}
              </div>
            </>
          )}

          {detailTab === "activityLog" && (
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
        </div>
      </div>
    </div>
  );
}