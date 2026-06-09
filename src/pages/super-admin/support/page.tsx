import { useState, useEffect } from "react";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import { KpiCard } from "@/components/feature/DashboardComponents";
import {
  gymTickets,
  supportTicketCategories,
  supportTicketPriorities,
  supportTicketStatuses,
  internalSupportStaff,
  type SupportTicket,
} from "@/mocks/supportTickets";
import { useActivityLogStatic } from "@/hooks/useActivityLog";
import TicketActionMenu from "./components/TicketActionMenu";
import TicketDetailModal from "./components/TicketDetailModal";
import TicketAssignModal from "./components/TicketAssignModal";
import TicketReplyModal from "./components/TicketReplyModal";
import TicketInternalNoteModal from "./components/TicketInternalNoteModal";
import TicketReportsModal from "./components/TicketReportsModal";

const tabs = [
  { label: "All Tickets", key: "all" },
  { label: "Unassigned", key: "unassigned" },
  { label: "Open", key: "Open" },
  { label: "In Progress", key: "In Progress" },
  { label: "Waiting Gym Reply", key: "Waiting Gym Reply" },
  { label: "Resolved", key: "Resolved" },
  { label: "Closed", key: "Closed" },
  { label: "SLA Breached", key: "sla" },
];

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

function getSlaRemaining(ticket: SupportTicket): string {
  const now = new Date("2026-05-31T12:00:00");
  const deadline = new Date(ticket.slaDeadline.replace(" ", "T"));
  const diffMs = deadline.getTime() - now.getTime();
  if (diffMs <= 0) return "Breached";
  const h = Math.floor(diffMs / 3600000);
  const m = Math.floor((diffMs % 3600000) / 60000);
  return `${h}h ${m}m`;
}

export default function SuperAdminSupportTickets() {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterGym, setFilterGym] = useState("");
  const [tickets, setTickets] = useState<SupportTicket[]>(gymTickets);
  const [toast, setToast] = useState<string | null>(null);
  const [activeKpi, setActiveKpi] = useState<string | null>(null);
  const [modal, setModal] = useState<{ type: string; ticket: SupportTicket | null }>({ type: "", ticket: null });
  const { logAction } = useActivityLogStatic();

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const allTickets = gymTickets;
  const openCount = allTickets.filter((t) => !["Resolved", "Closed"].includes(t.status)).length;
  const urgentCount = allTickets.filter((t) => t.priority === "Urgent" && !["Resolved", "Closed"].includes(t.status)).length;
  const unassignedCount = allTickets.filter((t) => !t.assignedTo || t.assignedTo === "Unassigned").length;
  const slaBreachedCount = allTickets.filter((t) => t.slaBreached).length;
  const resolvedToday = allTickets.filter((t) => t.status === "Resolved" && t.resolvedDate?.startsWith("2026-05-31")).length;

  useEffect(() => {
    let filtered = [...gymTickets];
    if (activeTab === "unassigned") filtered = filtered.filter((t) => !t.assignedTo || t.assignedTo === "Unassigned");
    else if (activeTab === "Open") filtered = filtered.filter((t) => t.status === "Open" || t.status === "New");
    else if (activeTab === "In Progress") filtered = filtered.filter((t) => t.status === "In Progress");
    else if (activeTab === "Waiting Gym Reply") filtered = filtered.filter((t) => t.status === "Waiting Gym Reply");
    else if (activeTab === "Resolved") filtered = filtered.filter((t) => t.status === "Resolved");
    else if (activeTab === "Closed") filtered = filtered.filter((t) => t.status === "Closed");
    else if (activeTab === "sla") filtered = filtered.filter((t) => t.slaBreached);

    if (activeKpi) {
      if (activeKpi === "open") filtered = filtered.filter((t) => !["Resolved", "Closed"].includes(t.status));
      else if (activeKpi === "urgent") filtered = filtered.filter((t) => t.priority === "Urgent");
      else if (activeKpi === "unassigned") filtered = filtered.filter((t) => !t.assignedTo || t.assignedTo === "Unassigned");
      else if (activeKpi === "sla") filtered = filtered.filter((t) => t.slaBreached);
      else if (activeKpi === "resolved") filtered = filtered.filter((t) => t.status === "Resolved");
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.subject.toLowerCase().includes(q) ||
          t.ticketId.toLowerCase().includes(q) ||
          t.gymName.toLowerCase().includes(q) ||
          t.ownerName.toLowerCase().includes(q)
      );
    }
    if (filterStatus) filtered = filtered.filter((t) => t.status === filterStatus);
    if (filterCategory) filtered = filtered.filter((t) => t.category === filterCategory);
    if (filterPriority) filtered = filtered.filter((t) => t.priority === filterPriority);
    if (filterGym) filtered = filtered.filter((t) => t.gymName === filterGym);
    setTickets(filtered);
  }, [activeTab, search, filterStatus, filterCategory, filterPriority, filterGym, activeKpi]);

  const handleAssign = (ticket: SupportTicket, assignTo: string) => {
    if (!assignTo) return;
    const staff = internalSupportStaff.find((s) => s.name === assignTo);
    ticket.assignedTo = assignTo;
    ticket.assignedRole = staff?.role || "Support";
    ticket.lastUpdate = new Date().toISOString().replace("T", " ").slice(0, 19);
    ticket.activityLog.unshift({
      id: `a-${Date.now()}`,
      action: "Assigned",
      by: "Carlos Reyes",
      role: "Super Admin",
      date: ticket.lastUpdate,
      details: `Assigned to ${assignTo} (${ticket.assignedRole})`,
    });
    logAction("Support Tickets", "Assign", ticket.ticketId, `Assigned to ${assignTo}`);
    setModal({ type: "", ticket: null });
    setTickets([...tickets]);
    showToast(`Ticket assigned to ${assignTo}`);
  };

  const handleReply = (ticket: SupportTicket, replyText: string) => {
    if (!replyText.trim()) return;
    const msg = {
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
      details: "Support team replied to ticket",
    });
    logAction("Support Tickets", "Reply", ticket.ticketId, "Super Admin replied");
    setModal({ type: "", ticket: null });
    setTickets([...tickets]);
    showToast("Reply sent successfully!");
  };

  const handleAddInternalNote = (ticket: SupportTicket, noteText: string) => {
    if (!noteText.trim()) return;
    const note = {
      id: `n-${Date.now()}`,
      from: "Carlos Reyes",
      role: "Super Admin",
      note: noteText,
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
    logAction("Support Tickets", "Internal Note", ticket.ticketId, "Note added by Super Admin");
    setModal({ type: "", ticket: null });
    setTickets([...tickets]);
    showToast("Internal note added!");
  };

  const handleChangeStatus = (ticket: SupportTicket, newStatus: string) => {
    const oldStatus = ticket.status;
    ticket.status = newStatus as SupportTicket["status"];
    if (newStatus === "Resolved") ticket.resolvedDate = new Date().toISOString().replace("T", " ").slice(0, 19);
    if (newStatus === "Closed") ticket.closedDate = new Date().toISOString().replace("T", " ").slice(0, 19);
    ticket.lastUpdate = new Date().toISOString().replace("T", " ").slice(0, 19);
    ticket.activityLog.unshift({
      id: `a-${Date.now()}`,
      action: "Status Changed",
      by: "Carlos Reyes",
      role: "Super Admin",
      date: ticket.lastUpdate,
      details: `Changed from ${oldStatus} to ${newStatus}`,
    });
    logAction("Support Tickets", "Change Status", ticket.ticketId, `${oldStatus} -> ${newStatus}`);
    setTickets([...tickets]);
    showToast(`Status changed to ${newStatus}`);
  };

  const handleChangePriority = (ticket: SupportTicket, newPriority: string) => {
    ticket.priority = newPriority as SupportTicket["priority"];
    ticket.lastUpdate = new Date().toISOString().replace("T", " ").slice(0, 19);
    ticket.activityLog.unshift({
      id: `a-${Date.now()}`,
      action: "Priority Changed",
      by: "Carlos Reyes",
      role: "Super Admin",
      date: ticket.lastUpdate,
      details: `Priority changed to ${newPriority}`,
    });
    logAction("Support Tickets", "Change Priority", ticket.ticketId, `Priority -> ${newPriority}`);
    setTickets([...tickets]);
    showToast(`Priority changed to ${newPriority}`);
  };

  const gyms = [...new Set(gymTickets.map((t) => t.gymName))];

  const resetFilters = () => {
    setSearch("");
    setFilterStatus("");
    setFilterCategory("");
    setFilterPriority("");
    setFilterGym("");
    setActiveKpi(null);
  };

  const tabCount = (key: string) => {
    if (key === "all") return allTickets.length;
    if (key === "unassigned") return allTickets.filter((t) => !t.assignedTo || t.assignedTo === "Unassigned").length;
    if (key === "sla") return allTickets.filter((t) => t.slaBreached).length;
    return allTickets.filter((t) => t.status === key).length;
  };

  return (
    <SuperAdminLayout title="Support Tickets" subtitle="Manage all gym support requests">
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
          <KpiCard title="Total Tickets" value={allTickets.length} icon="ri-customer-service-line" color="gold" onClick={() => setActiveKpi(null)} />
          <KpiCard title="Open" value={openCount} icon="ri-mail-open-line" color="warning" onClick={() => setActiveKpi("open")} />
          <KpiCard title="Urgent" value={urgentCount} icon="ri-alarm-warning-line" color="danger" onClick={() => setActiveKpi("urgent")} />
          <KpiCard title="Unassigned" value={unassignedCount} icon="ri-user-unfollow-line" color="info" onClick={() => setActiveKpi("unassigned")} />
          <KpiCard title="SLA Breached" value={slaBreachedCount} icon="ri-time-line" color="danger" onClick={() => setActiveKpi("sla")} />
          <KpiCard title="Resolved Today" value={resolvedToday} icon="ri-check-double-line" color="success" onClick={() => setActiveKpi("resolved")} />
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`syngh-tab px-4 py-2.5 ${activeTab === tab.key ? "active" : ""}`}
            >
              {tab.label}
              <span className="ml-2 text-xs font-bold">{tabCount(tab.key)}</span>
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="syngh-filter-bar mb-5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <i className="ri-search-line text-syngh-textMuted" />
            <input
              type="text"
              placeholder="Search tickets, gyms, owners..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="syngh-input-3d px-3 py-2 text-sm w-full rounded-xl"
            />
          </div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="syngh-input-3d px-3 py-2 text-sm rounded-xl">
            <option value="">All Status</option>
            {supportTicketStatuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="syngh-input-3d px-3 py-2 text-sm rounded-xl">
            <option value="">All Categories</option>
            {supportTicketCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="syngh-input-3d px-3 py-2 text-sm rounded-xl">
            <option value="">All Priority</option>
            {supportTicketPriorities.map((p) => (
              <option key={p.label} value={p.label}>{p.label}</option>
            ))}
          </select>
          <select value={filterGym} onChange={(e) => setFilterGym(e.target.value)} className="syngh-input-3d px-3 py-2 text-sm rounded-xl">
            <option value="">All Gyms</option>
            {gyms.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <button onClick={() => setModal({ type: "reports", ticket: null })} className="syngh-btn-secondary px-3 py-2 text-sm rounded-xl">
            <i className="ri-bar-chart-line" /> Reports
          </button>
          <button onClick={resetFilters} className="syngh-btn-secondary px-3 py-2 text-sm rounded-xl">
            <i className="ri-refresh-line" /> Reset
          </button>
        </div>

        {/* Table */}
        <div className="syngh-table overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left">Ticket ID</th>
                <th className="px-4 py-3 text-left">Gym</th>
                <th className="px-4 py-3 text-left">Subject</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Priority</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Assigned</th>
                <th className="px-4 py-3 text-left">SLA</th>
                <th className="px-4 py-3 text-left">Created</th>
                <th className="px-4 py-3 text-left">Last Reply</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td className="px-4 py-3 font-mono text-sm">{ticket.ticketId}</td>
                  <td className="px-4 py-3 text-sm">
                    <p className="font-medium">{ticket.gymName}</p>
                    <p className="text-xs text-syngh-textMuted">{ticket.ownerName}</p>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium max-w-[200px] truncate">{ticket.subject}</td>
                  <td className="px-4 py-3">
                    <span className="badge-gold text-xs px-2 py-1 rounded-full">{ticket.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`${priorityBadge(ticket.priority)} text-xs px-2 py-1 rounded-full`}>{ticket.priority}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`${statusBadge(ticket.status)} text-xs px-2 py-1 rounded-full`}>{ticket.status}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-syngh-textMuted">{ticket.assignedTo || "—"}</td>
                  <td className="px-4 py-3">
                    {ticket.slaBreached ? (
                      <span className="badge-danger text-xs px-2 py-1 rounded-full"><i className="ri-error-warning-line" /> Breached</span>
                    ) : (
                      <span className="text-xs text-syngh-textMuted">{getSlaRemaining(ticket)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-syngh-textMuted">{ticket.createdDate.split(" ")[0]}</td>
                  <td className="px-4 py-3 text-xs text-syngh-textMuted">{ticket.lastUpdate.split(" ")[0]}</td>
                  <td className="px-4 py-3 text-right">
                    <TicketActionMenu
                      ticket={ticket}
                      onView={(t) => setModal({ type: "detail", ticket: t })}
                      onAssign={(t) => setModal({ type: "assign", ticket: t })}
                      onReply={(t) => setModal({ type: "reply", ticket: t })}
                      onInternalNote={(t) => setModal({ type: "internalNote", ticket: t })}
                      onChangeStatus={handleChangeStatus}
                      onChangePriority={handleChangePriority}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tickets.length === 0 && (
            <div className="text-center py-12 text-syngh-textMuted">
              <i className="ri-inbox-line text-4xl mb-3" />
              <p className="text-sm">No tickets found for this filter.</p>
            </div>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-syngh-card border border-syngh-border rounded-xl px-4 py-3 shadow-lg flex items-center gap-2">
          <i className="ri-checkbox-circle-line text-green-500" />
          <span className="text-sm">{toast}</span>
        </div>
      )}

      {/* Modals */}
      {modal.type === "detail" && modal.ticket && (
        <TicketDetailModal
          ticket={modal.ticket}
          onClose={() => setModal({ type: "", ticket: null })}
          onChangeStatus={handleChangeStatus}
          onChangePriority={handleChangePriority}
          onShowToast={showToast}
        />
      )}
      {modal.type === "assign" && modal.ticket && (
        <TicketAssignModal
          ticket={modal.ticket}
          onClose={() => setModal({ type: "", ticket: null })}
          onAssign={handleAssign}
        />
      )}
      {modal.type === "reply" && modal.ticket && (
        <TicketReplyModal
          ticket={modal.ticket}
          onClose={() => setModal({ type: "", ticket: null })}
          onReply={handleReply}
        />
      )}
      {modal.type === "internalNote" && modal.ticket && (
        <TicketInternalNoteModal
          ticket={modal.ticket}
          onClose={() => setModal({ type: "", ticket: null })}
          onAddNote={handleAddInternalNote}
        />
      )}
      {modal.type === "reports" && (
        <TicketReportsModal
          onClose={() => setModal({ type: "", ticket: null })}
          allTickets={allTickets}
        />
      )}
    </SuperAdminLayout>
  );
}
