import { useState } from "react";
import type { FeedbackItem } from "@/mocks/feedback";
import { staffForAssign } from "@/mocks/feedback";

interface FeedbackTableProps {
  data: FeedbackItem[];
  onView: (item: FeedbackItem) => void;
  onReply: (item: FeedbackItem) => void;
  onAssign: (item: FeedbackItem) => void;
  onResolve: (item: FeedbackItem) => void;
  onTicket: (item: FeedbackItem) => void;
}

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

export default function FeedbackTable({ data, onView, onReply, onAssign, onResolve, onTicket }: FeedbackTableProps) {
  return (
    <div className="syngh-table overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Member</th>
              <th>Category</th>
              <th>Rating</th>
              <th>Message</th>
              <th>Date</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Assigned</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            {data.map((f) => (
              <tr key={f.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-syngh-gold/8 border border-syngh-gold/20 flex items-center justify-center">
                      <i className="ri-user-line text-syngh-gold text-xs" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-syngh-text whitespace-nowrap">{f.member}</p>
                      <p className="text-xs text-syngh-text-dark">{f.source}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${categoryStyles[f.category] || categoryStyles["Gym Experience"]}`}>
                    {f.category}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <i
                        key={i}
                        className={`text-xs ${i < f.rating ? "ri-star-fill text-syngh-gold" : "ri-star-line text-syngh-text-dark"}`}
                      />
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-syngh-text-muted max-w-[200px] truncate block">{f.message}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-syngh-text-muted whitespace-nowrap">{f.date}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[f.status] || statusStyles.New}`}>
                    {f.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${priorityStyles[f.priority] || priorityStyles.Low}`}>
                    {f.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-syngh-text-muted whitespace-nowrap">{f.assignedTo}</span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={() => onView(f)} title="View" className="syngh-btn-icon view">
                      <i className="ri-eye-line text-sm" />
                    </button>
                    <button onClick={() => onReply(f)} title="Reply" className="syngh-btn-icon edit">
                      <i className="ri-reply-line text-sm" />
                    </button>
                    <button onClick={() => onAssign(f)} title="Assign" className="syngh-btn-icon invoice">
                      <i className="ri-user-add-line text-sm" />
                    </button>
                    <button onClick={() => onResolve(f)} title="Mark Resolved" className="syngh-btn-icon renew">
                      <i className="ri-check-line text-sm" />
                    </button>
                    <button onClick={() => onTicket(f)} title="Create Ticket" className="syngh-btn-icon print">
                      <i className="ri-ticket-line text-sm" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      {data.length === 0 && (
        <div className="p-8 text-center text-syngh-text-muted text-sm">No feedback found for this filter.</div>
      )}
    </div>
  );
}