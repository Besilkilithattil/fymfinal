import { useState } from "react";
import type { SupportTicket } from "@/mocks/supportTickets";
import { internalSupportStaff } from "@/mocks/supportTickets";

interface TicketAssignModalProps {
  ticket: SupportTicket;
  onClose: () => void;
  onAssign: (ticket: SupportTicket, assignTo: string) => void;
}

export default function TicketAssignModal({ ticket, onClose, onAssign }: TicketAssignModalProps) {
  const [assignTo, setAssignTo] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <h2 className="text-base font-semibold">Assign Ticket</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-syngh-cardHover transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted">Ticket</p>
            <p className="text-sm font-medium">{ticket.ticketId}</p>
            <p className="text-xs text-syngh-textMuted">{ticket.subject}</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Assign To</label>
            <select value={assignTo} onChange={(e) => setAssignTo(e.target.value)} className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl">
              <option value="">Select staff</option>
              {internalSupportStaff.filter((s) => s.name !== "Unassigned").map((s) => (
                <option key={s.name} value={s.name}>{s.name} — {s.role}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3">
            <button onClick={() => onAssign(ticket, assignTo)} disabled={!assignTo} className="syngh-btn-primary px-4 py-2 text-sm rounded-xl flex-1 disabled:opacity-50">
              Assign
            </button>
            <button onClick={onClose} className="syngh-btn-secondary px-4 py-2 text-sm rounded-xl">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}