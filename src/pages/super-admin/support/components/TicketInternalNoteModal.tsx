import { useState } from "react";
import type { SupportTicket } from "@/mocks/supportTickets";

interface TicketInternalNoteModalProps {
  ticket: SupportTicket;
  onClose: () => void;
  onAddNote: (ticket: SupportTicket, text: string) => void;
}

export default function TicketInternalNoteModal({ ticket, onClose, onAddNote }: TicketInternalNoteModalProps) {
  const [noteText, setNoteText] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-2">
            <i className="ri-lock-line text-syngh-gold" />
            <h2 className="text-base font-semibold">Add Internal Note</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-syngh-cardHover transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="syngh-card p-3 border-red-500/20">
            <p className="text-xs text-red-500"><i className="ri-eye-off-line" /> This note is only visible to SYNGH internal team.</p>
          </div>
          <div className="syngh-card p-3">
            <p className="text-xs text-syngh-textMuted">{ticket.ticketId}</p>
            <p className="text-sm font-medium">{ticket.subject}</p>
          </div>
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            rows={4}
            placeholder="Write internal note..."
            className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl resize-none"
          />
          <div className="flex gap-3">
            <button onClick={() => onAddNote(ticket, noteText)} className="syngh-btn-primary px-4 py-2 text-sm rounded-xl flex-1">
              <i className="ri-lock-line" /> Add Internal Note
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