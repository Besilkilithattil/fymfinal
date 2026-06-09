import { useState } from "react";
import { useActivityLogStatic } from "@/hooks/useActivityLog";
import type { SupportTicket } from "@/mocks/supportTickets";

interface TicketActionMenuProps {
  ticket: SupportTicket;
  onView: (t: SupportTicket) => void;
  onAssign: (t: SupportTicket) => void;
  onReply: (t: SupportTicket) => void;
  onInternalNote: (t: SupportTicket) => void;
  onChangeStatus: (t: SupportTicket, s: string) => void;
  onChangePriority: (t: SupportTicket, p: string) => void;
}

export default function TicketActionMenu({
  ticket,
  onView,
  onAssign,
  onReply,
  onInternalNote,
  onChangeStatus,
  onChangePriority,
}: TicketActionMenuProps) {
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
              onClick={(e) => { e.stopPropagation(); setOpen(false); onAssign(ticket); }}
              className="members-action-menu-item"
            >
              <i className="ri-user-add-line text-syngh-textMuted" /> Assign
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onReply(ticket); }}
              className="members-action-menu-item"
            >
              <i className="ri-reply-line text-syngh-textMuted" /> Reply
            </button>
            <div className="border-t border-syngh-border my-1" />
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onChangeStatus(ticket, "In Progress"); }}
              className="members-action-menu-item"
            >
              <i className="ri-loader-4-line text-syngh-textMuted" /> Set In Progress
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onChangeStatus(ticket, "Waiting Gym Reply"); }}
              className="members-action-menu-item"
            >
              <i className="ri-time-line text-syngh-textMuted" /> Set Waiting Gym
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onChangeStatus(ticket, "Resolved"); }}
              className="members-action-menu-item"
            >
              <i className="ri-check-line text-syngh-textMuted" /> Resolve
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onChangeStatus(ticket, "Closed"); }}
              className="members-action-menu-item"
            >
              <i className="ri-close-circle-line text-syngh-textMuted" /> Close
            </button>
            <div className="border-t border-syngh-border my-1" />
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onInternalNote(ticket); }}
              className="members-action-menu-item"
            >
              <i className="ri-lock-line text-syngh-textMuted" /> Internal Note
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onChangePriority(ticket, ticket.priority === "Urgent" ? "High" : "Urgent"); }}
              className="members-action-menu-item"
            >
              <i className="ri-arrow-up-down-line text-syngh-textMuted" /> Change Priority
            </button>
          </div>
        </>
      )}
    </div>
  );
}