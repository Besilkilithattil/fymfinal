import { useState } from "react";
import { useActivityLogStatic } from "@/hooks/useActivityLog";
import type { SupportTicket } from "@/mocks/supportTickets";

interface GymTicketActionMenuProps {
  ticket: SupportTicket;
  onView: (t: SupportTicket) => void;
  onCloseTicket: (t: SupportTicket) => void;
  onReopenTicket: (t: SupportTicket) => void;
  onShowToast: (msg: string) => void;
}

export default function GymTicketActionMenu({
  ticket,
  onView,
  onCloseTicket,
  onReopenTicket,
  onShowToast,
}: GymTicketActionMenuProps) {
  const [open, setOpen] = useState(false);
  const { logAction } = useActivityLogStatic();

  return (
    <div className="relative inline-block">
      <button
        className="members-action-btn"
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
      >
        <i className="ri-more-2-fill text-base" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="members-action-menu">
            <div className="members-action-menu-header">
              <p className="text-xs font-semibold text-syngh-gold truncate">{ticket.ticketId}</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onView(ticket); }}
              className="members-action-menu-item"
            >
              <i className="ri-eye-line text-syngh-textMuted" /> View
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onView(ticket); }}
              className="members-action-menu-item"
            >
              <i className="ri-reply-line text-syngh-textMuted" /> Reply
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onShowToast("File upload coming soon"); }}
              className="members-action-menu-item"
            >
              <i className="ri-attachment-line text-syngh-textMuted" /> Upload File
            </button>
            <div className="border-t border-syngh-border my-1" />
            {ticket.status !== "Closed" && ticket.status !== "Resolved" ? (
              <button
                onClick={(e) => { e.stopPropagation(); setOpen(false); onCloseTicket(ticket); }}
                className="members-action-menu-item"
              >
                <i className="ri-close-circle-line text-syngh-textMuted" /> Close Ticket
              </button>
            ) : (
              <button
                onClick={(e) => { e.stopPropagation(); setOpen(false); onReopenTicket(ticket); }}
                className="members-action-menu-item"
              >
                <i className="ri-restart-line text-syngh-textMuted" /> Reopen Ticket
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}