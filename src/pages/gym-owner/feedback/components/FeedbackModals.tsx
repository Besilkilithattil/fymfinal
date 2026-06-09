import { useState } from "react";
import type { FeedbackItem } from "@/mocks/feedback";
import { staffForAssign } from "@/mocks/feedback";

const categoryStyles: Record<string, string> = {
  "Gym Experience": "bg-syngh-info/8 text-syngh-info",
  Trainer: "bg-purple-500/8 text-purple-500",
  Class: "bg-pink-500/8 text-pink-500",
  Cleanliness: "bg-cyan-500/8 text-cyan-500",
  Equipment: "bg-syngh-warning/8 text-syngh-warning",
  "Cafe / Products": "bg-orange-500/8 text-orange-500",
  Billing: "bg-red-500/8 text-red-500",
  "App / System": "bg-indigo-500/8 text-indigo-500",
  Complaint: "bg-syngh-danger/8 text-syngh-danger",
  Suggestion: "bg-syngh-success/8 text-syngh-success",
};

const statusStyles: Record<string, string> = {
  New: "bg-syngh-info/8 text-syngh-info",
  "In Review": "bg-syngh-warning/8 text-syngh-warning",
  Resolved: "bg-syngh-success/8 text-syngh-success",
  Closed: "bg-syngh-text-dark/15 text-syngh-text-dark",
};

const priorityStyles: Record<string, string> = {
  High: "bg-syngh-danger/8 text-syngh-danger",
  Medium: "bg-syngh-warning/8 text-syngh-warning",
  Low: "bg-syngh-success/8 text-syngh-success",
};

interface ModalsProps {
  selected: FeedbackItem | null;
  showView: boolean;
  showReply: boolean;
  showAssign: boolean;
  showResolve: boolean;
  showTicket: boolean;
  showAdd: boolean;
  onCloseView: () => void;
  onCloseReply: () => void;
  onCloseAssign: () => void;
  onCloseResolve: () => void;
  onCloseTicket: () => void;
  onCloseAdd: () => void;
  onSendReply: () => void;
  onAssign: () => void;
  onResolve: () => void;
  onCreateTicket: () => void;
  onAddFeedback: () => void;
}

export default function FeedbackModals({
  selected,
  showView,
  showReply,
  showAssign,
  showResolve,
  showTicket,
  showAdd,
  onCloseView,
  onCloseReply,
  onCloseAssign,
  onCloseResolve,
  onCloseTicket,
  onCloseAdd,
  onSendReply,
  onAssign,
  onResolve,
  onCreateTicket,
  onAddFeedback,
}: ModalsProps) {
  const [replyText, setReplyText] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [assignee, setAssignee] = useState("");
  const [statusUpdate, setStatusUpdate] = useState("");
  const [addMember, setAddMember] = useState("");
  const [addCategory, setAddCategory] = useState("Gym Experience");
  const [addRating, setAddRating] = useState(5);
  const [addMessage, setAddMessage] = useState("");
  const [addPriority, setAddPriority] = useState("Low");
  const [addAssignee, setAddAssignee] = useState("Admin");

  const ModalOverlay = ({ children, onClose }: { children: React.ReactNode; onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 syngh-modal-overlay overflow-y-auto">
      <div className="rounded-[18px] w-full max-w-lg my-8" style={{ background: 'var(--syngh-card)', border: '1px solid var(--syngh-border)', boxShadow: 'var(--syngh-shadow-lift)' }} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
      <div className="fixed inset-0 -z-10" onClick={onClose} />
    </div>
  );

  const ModalHeader = ({ title, onClose }: { title: string; onClose: () => void }) => (
    <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
      <h2 className="text-lg font-semibold text-syngh-text">{title}</h2>
      <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-text-muted hover:text-syngh-gold transition-colors">
        <i className="ri-close-line text-lg" />
      </button>
    </div>
  );

  const ModalFooter = ({ onCancel, onConfirm, confirmLabel, confirmColor = "gold" }: { onCancel: () => void; onConfirm: () => void; confirmLabel: string; confirmColor?: string }) => {
    const colorMap: Record<string, string> = {
      gold: "bg-syngh-gold text-syngh-bg hover:bg-syngh-goldDark",
      success: "bg-syngh-success text-white hover:bg-syngh-success/80",
      info: "bg-syngh-info text-white hover:bg-syngh-info/80",
      warning: "bg-syngh-warning text-syngh-bg hover:bg-syngh-warning/80",
    };
    return (
      <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
        <button onClick={onCancel} className="px-4 py-2 text-sm text-syngh-text-muted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Cancel</button>
        <button onClick={onConfirm} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${colorMap[confirmColor] || colorMap.gold}`}>{confirmLabel}</button>
      </div>
    );
  };

  if (!selected && (showView || showReply || showAssign || showResolve || showTicket)) return null;

  return (
    <>
      {/* View Modal */}
      {showView && selected && (
        <ModalOverlay onClose={onCloseView}>
          <div>
            <ModalHeader title="Feedback Details" onClose={onCloseView} />
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-syngh-gold/8 border border-syngh-gold/20 flex items-center justify-center">
                  <i className="ri-user-line text-syngh-gold" />
                </div>
                <div>
                  <p className="text-sm font-medium text-syngh-text">{selected.member}</p>
                  <p className="text-xs text-syngh-text-dark">{selected.source}</p>
                </div>
                {selected.ticketId && (
                  <span className="ml-auto px-2 py-1 rounded-full bg-syngh-warning/8 text-syngh-warning text-xs font-medium">{selected.ticketId}</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-text-muted">Category</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${categoryStyles[selected.category]}`}>{selected.category}</span>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-text-muted">Priority</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${priorityStyles[selected.priority]}`}>{selected.priority}</span>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-text-muted">Status</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${statusStyles[selected.status]}`}>{selected.status}</span>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-text-muted">Assigned To</p>
                  <p className="text-sm font-medium text-syngh-text mt-1">{selected.assignedTo}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-text-muted">Date</p>
                  <p className="text-sm font-medium text-syngh-text mt-1">{selected.date}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-text-muted">Rating</p>
                  <div className="flex items-center gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <i key={i} className={`text-xs ${i < selected.rating ? "ri-star-fill text-syngh-gold" : "ri-star-line text-syngh-text-dark"}`} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                <p className="text-xs text-syngh-text-muted mb-2">Message</p>
                <p className="text-sm text-syngh-text">{selected.message}</p>
              </div>
              {selected.reply && (
                <div className="bg-syngh-gold/5 border border-syngh-gold/20 rounded-lg p-4">
                  <p className="text-xs text-syngh-gold mb-2">Reply</p>
                  <p className="text-sm text-syngh-text">{selected.reply}</p>
                </div>
              )}
              {selected.internalNote && (
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                  <p className="text-xs text-syngh-text-muted mb-2">Internal Note</p>
                  <p className="text-sm text-syngh-text-muted">{selected.internalNote}</p>
                </div>
              )}
            </div>
            <ModalFooter onCancel={onCloseView} onConfirm={() => { onCloseView(); onCloseReply(); }} confirmLabel="Reply" confirmColor="gold" />
          </div>
        </ModalOverlay>
      )}

      {/* Reply Modal */}
      {showReply && selected && (
        <ModalOverlay onClose={onCloseReply}>
          <div>
            <ModalHeader title={`Reply to ${selected.member}`} onClose={onCloseReply} />
            <div className="p-6 space-y-4">
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                <p className="text-xs text-syngh-text-muted mb-1">Original Message</p>
                <p className="text-sm text-syngh-text">{selected.message}</p>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Reply Message</label>
                <textarea rows={4} value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Type your response..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-text-dark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Internal Note</label>
                <textarea rows={2} value={internalNote} onChange={(e) => setInternalNote(e.target.value)} placeholder="Add internal note (not visible to member)..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-text-dark" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-syngh-text-muted mb-2">Assign To</label>
                  <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                    <option value="">Keep Current</option>
                    {staffForAssign.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-syngh-text-muted mb-2">Update Status</label>
                  <select value={statusUpdate} onChange={(e) => setStatusUpdate(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                    <option value="">Keep Current</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
            </div>
            <ModalFooter onCancel={onCloseReply} onConfirm={() => { setReplyText(""); setInternalNote(""); setAssignee(""); setStatusUpdate(""); onSendReply(); }} confirmLabel="Send Reply" confirmColor="gold" />
          </div>
        </ModalOverlay>
      )}

      {/* Assign Modal */}
      {showAssign && selected && (
        <ModalOverlay onClose={onCloseAssign}>
          <div>
            <ModalHeader title="Assign Feedback" onClose={onCloseAssign} />
            <div className="p-6 space-y-4">
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                <p className="text-xs text-syngh-text-muted mb-1">Feedback</p>
                <p className="text-sm text-syngh-text">{selected.message}</p>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Assign To</label>
                <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option value="">Select Staff</option>
                  {staffForAssign.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Internal Note</label>
                <textarea rows={3} value={internalNote} onChange={(e) => setInternalNote(e.target.value)} placeholder="Add note about this assignment..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-text-dark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Update Status</label>
                <select value={statusUpdate} onChange={(e) => setStatusUpdate(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option value="">Keep Current</option>
                  <option value="In Review">In Review</option>
                  <option value="New">New</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>
            <ModalFooter onCancel={onCloseAssign} onConfirm={() => { setAssignee(""); setInternalNote(""); setStatusUpdate(""); onAssign(); }} confirmLabel="Assign" confirmColor="info" />
          </div>
        </ModalOverlay>
      )}

      {/* Resolve Modal */}
      {showResolve && selected && (
        <ModalOverlay onClose={onCloseResolve}>
          <div>
            <ModalHeader title="Mark as Resolved" onClose={onCloseResolve} />
            <div className="p-6 space-y-4">
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                <p className="text-xs text-syngh-text-muted mb-1">Feedback</p>
                <p className="text-sm text-syngh-text">{selected.message}</p>
              </div>
              <div className="bg-syngh-success/5 border border-syngh-success/20 rounded-lg p-4">
                <p className="text-sm text-syngh-success">Are you sure you want to mark this feedback as resolved?</p>
                <p className="text-xs text-syngh-text-muted mt-1">This will update the status to &quot;Resolved&quot; and notify the member if a reply exists.</p>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Resolution Note</label>
                <textarea rows={3} value={internalNote} onChange={(e) => setInternalNote(e.target.value)} placeholder="Describe how this was resolved..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-text-dark" />
              </div>
            </div>
            <ModalFooter onCancel={onCloseResolve} onConfirm={() => { setInternalNote(""); onResolve(); }} confirmLabel="Mark Resolved" confirmColor="success" />
          </div>
        </ModalOverlay>
      )}

      {/* Create Ticket Modal */}
      {showTicket && selected && (
        <ModalOverlay onClose={onCloseTicket}>
          <div>
            <ModalHeader title="Create Support Ticket" onClose={onCloseTicket} />
            <div className="p-6 space-y-4">
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                <p className="text-xs text-syngh-text-muted mb-1">Feedback</p>
                <p className="text-sm text-syngh-text">{selected.message}</p>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Ticket ID</label>
                <input type="text" value={selected.ticketId || "Auto-generated"} readOnly className="w-full px-4 py-2.5 bg-syngh-bg border border-syngh-border rounded-lg text-sm text-syngh-text-muted" />
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Priority</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>{selected.priority}</option>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Assign To</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>{selected.assignedTo}</option>
                  {staffForAssign.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Ticket Note</label>
                <textarea rows={3} placeholder="Add ticket details..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-text-dark" />
              </div>
            </div>
            <ModalFooter onCancel={onCloseTicket} onConfirm={onCreateTicket} confirmLabel="Create Ticket" confirmColor="warning" />
          </div>
        </ModalOverlay>
      )}

      {/* Add Feedback Modal */}
      {showAdd && (
        <ModalOverlay onClose={onCloseAdd}>
          <div>
            <ModalHeader title="Add Feedback" onClose={onCloseAdd} />
            <div className="p-6 grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Member</label>
                <input type="text" value={addMember} onChange={(e) => setAddMember(e.target.value)} placeholder="Enter member name" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-text-dark" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-syngh-text-muted mb-2">Category</label>
                  <select value={addCategory} onChange={(e) => setAddCategory(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                    <option>Gym Experience</option>
                    <option>Trainer</option>
                    <option>Class</option>
                    <option>Cleanliness</option>
                    <option>Equipment</option>
                    <option>Cafe / Products</option>
                    <option>Billing</option>
                    <option>App / System</option>
                    <option>Complaint</option>
                    <option>Suggestion</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-syngh-text-muted mb-2">Priority</label>
                  <select value={addPriority} onChange={(e) => setAddPriority(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => setAddRating(star)} className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors ${star <= addRating ? "text-syngh-gold bg-syngh-gold/10" : "text-syngh-text-dark hover:text-syngh-gold"}`}>
                      <i className="ri-star-fill" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Message</label>
                <textarea rows={4} value={addMessage} onChange={(e) => setAddMessage(e.target.value)} placeholder="Enter feedback message..." maxLength={500} className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-text-dark" />
                <p className="text-xs text-syngh-text-dark mt-1 text-right">{addMessage.length}/500</p>
              </div>
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Assign To</label>
                <select value={addAssignee} onChange={(e) => setAddAssignee(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {staffForAssign.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <ModalFooter onCancel={onCloseAdd} onConfirm={() => { setAddMember(""); setAddCategory("Gym Experience"); setAddRating(5); setAddMessage(""); setAddPriority("Low"); setAddAssignee("Admin"); onAddFeedback(); }} confirmLabel="Add Feedback" confirmColor="gold" />
          </div>
        </ModalOverlay>
      )}
    </>
  );
}