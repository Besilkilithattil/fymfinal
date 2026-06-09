import { useState, useEffect, useCallback } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { KpiCard } from "@/components/feature/DashboardComponents";
import {
  gymTickets,
  supportTicketCategories,
  supportTicketPriorities,
  supportTicketStatuses,
  getGymTickets,
  type SupportTicket,
} from "@/mocks/supportTickets";
import { useActivityLogStatic } from "@/hooks/useActivityLog";
import GymTicketActionMenu from "./components/GymTicketActionMenu";
import GymTicketDetailModal from "./components/GymTicketDetailModal";

const currentGymId = "gym-001";

const tabs = [
  { label: "My Tickets", key: "all" },
  { label: "Create Ticket", key: "create" },
  { label: "Open", key: "Open" },
  { label: "In Progress", key: "In Progress" },
  { label: "Resolved", key: "Resolved" },
  { label: "Closed", key: "Closed" },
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

export default function GymOwnerSupportTickets() {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [tickets, setTickets] = useState<SupportTicket[]>(getGymTickets(currentGymId));
  const [toast, setToast] = useState<string | null>(null);
  const [activeKpi, setActiveKpi] = useState<string | null>(null);
  const [detailTicket, setDetailTicket] = useState<SupportTicket | null>(null);
  const { logAction } = useActivityLogStatic();

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const allTickets = getGymTickets(currentGymId);
  const openCount = allTickets.filter((t) => !["Resolved", "Closed"].includes(t.status)).length;
  const inProgressCount = allTickets.filter((t) => t.status === "In Progress").length;
  const resolvedCount = allTickets.filter((t) => t.status === "Resolved").length;
  const urgentCount = allTickets.filter((t) => t.priority === "Urgent" && !["Resolved", "Closed"].includes(t.status)).length;

  useEffect(() => {
    let filtered = getGymTickets(currentGymId);
    if (activeTab === "Open") filtered = filtered.filter((t) => t.status === "Open" || t.status === "New");
    else if (activeTab === "In Progress") filtered = filtered.filter((t) => t.status === "In Progress");
    else if (activeTab === "Resolved") filtered = filtered.filter((t) => t.status === "Resolved");
    else if (activeTab === "Closed") filtered = filtered.filter((t) => t.status === "Closed");

    if (activeKpi) {
      if (activeKpi === "open") filtered = filtered.filter((t) => !["Resolved", "Closed"].includes(t.status));
      else if (activeKpi === "inprogress") filtered = filtered.filter((t) => t.status === "In Progress");
      else if (activeKpi === "resolved") filtered = filtered.filter((t) => t.status === "Resolved");
      else if (activeKpi === "urgent") filtered = filtered.filter((t) => t.priority === "Urgent");
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.subject.toLowerCase().includes(q) ||
          t.ticketId.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }
    if (filterStatus) filtered = filtered.filter((t) => t.status === filterStatus);
    if (filterCategory) filtered = filtered.filter((t) => t.category === filterCategory);
    if (filterPriority) filtered = filtered.filter((t) => t.priority === filterPriority);
    setTickets(filtered);
  }, [activeTab, search, filterStatus, filterCategory, filterPriority, activeKpi]);

  const handleCreateTicket = (formData: FormData) => {
    const subject = formData.get("subject") as string;
    const category = formData.get("category") as string;
    const priority = formData.get("priority") as string;
    const module = formData.get("relatedModule") as string;
    const description = formData.get("description") as string;
    const contact = formData.get("contactPerson") as string;
    const phone = formData.get("contactNumber") as string;

    const newTicket: SupportTicket = {
      id: `t${Date.now()}`,
      ticketId: `SYN-2026-${String(gymTickets.length + 1).padStart(3, "0")}`,
      subject,
      category,
      priority: priority as SupportTicket["priority"],
      relatedModule: module,
      description,
      status: "New",
      gymId: currentGymId,
      gymName: "Gold Fitness Manila",
      ownerName: "Carlos Reyes",
      ownerEmail: "carlos@goldfitness.ph",
      contactPerson: contact,
      contactNumber: phone,
      createdBy: "Carlos Reyes",
      createdDate: new Date().toISOString().replace("T", " ").slice(0, 19),
      lastUpdate: new Date().toISOString().replace("T", " ").slice(0, 19),
      slaDeadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().replace("T", " ").slice(0, 19),
      slaBreached: false,
      attachments: [],
      conversation: [],
      internalNotes: [],
      activityLog: [
        {
          id: `a-${Date.now()}`,
          action: "Ticket Created",
          by: "Carlos Reyes",
          role: "Gym Owner",
          date: new Date().toISOString().replace("T", " ").slice(0, 19),
          details: `Ticket created with ${priority} priority`,
        },
      ],
      subscriptionPlan: "Premium",
      subscriptionStatus: "Active",
    };
    gymTickets.unshift(newTicket);
    logAction("Support Tickets", "Create", newTicket.ticketId, `Subject: ${subject}`);
    setActiveTab("all");
    showToast("Ticket created successfully!");
    setTickets(getGymTickets(currentGymId));
  };

  const handleReply = (ticket: SupportTicket, text: string) => {
    if (!text.trim()) return;
    const msg = {
      id: `m-${Date.now()}`,
      from: "Carlos Reyes",
      role: "Gym Owner",
      message: text,
      date: new Date().toISOString().replace("T", " ").slice(0, 19),
    };
    ticket.conversation.push(msg);
    ticket.lastUpdate = msg.date;
    ticket.status = "Waiting Internal Team";
    logAction("Support Tickets", "Reply", ticket.ticketId, "Gym owner replied");
    setTickets([...tickets]);
    showToast("Reply sent successfully!");
  };

  const handleCloseTicket = (ticket: SupportTicket) => {
    ticket.status = "Closed";
    ticket.closedDate = new Date().toISOString().replace("T", " ").slice(0, 19);
    ticket.lastUpdate = ticket.closedDate;
    logAction("Support Tickets", "Close", ticket.ticketId, "Gym owner closed ticket");
    setTickets([...tickets]);
    showToast("Ticket closed successfully!");
    if (detailTicket?.id === ticket.id) setDetailTicket(null);
  };

  const handleReopenTicket = (ticket: SupportTicket) => {
    ticket.status = "Reopened";
    ticket.lastUpdate = new Date().toISOString().replace("T", " ").slice(0, 19);
    logAction("Support Tickets", "Reopen", ticket.ticketId, "Gym owner reopened ticket");
    setTickets([...tickets]);
    showToast("Ticket reopened successfully!");
  };

  const resetFilters = () => {
    setSearch("");
    setFilterStatus("");
    setFilterCategory("");
    setFilterPriority("");
    setActiveKpi(null);
  };

  const tabCount = (key: string) => {
    if (key === "all") return allTickets.length;
    if (key === "create") return 0;
    return allTickets.filter((t) => t.status === key).length;
  };

  const createTicketForm = (
    <div className="syngh-card p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[var(--syngh-accent-bg)] border border-[var(--syngh-accent-border)]">
          <i className="ri-add-circle-line text-syngh-gold text-lg" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Create New Support Ticket</h2>
          <p className="text-sm text-syngh-textMuted">Describe your issue and we will get back to you.</p>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCreateTicket(new FormData(e.currentTarget));
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Subject <span className="text-red-500">*</span></label>
            <input name="subject" required placeholder="Brief description of the issue" className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Category <span className="text-red-500">*</span></label>
            <select name="category" required className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl">
              <option value="">Select category</option>
              {supportTicketCategories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Priority <span className="text-red-500">*</span></label>
            <select name="priority" required className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl">
              <option value="">Select priority</option>
              {supportTicketPriorities.map((p) => (
                <option key={p.label} value={p.label}>{p.label} ({p.hours}h SLA)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Related Module</label>
            <select name="relatedModule" className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl">
              <option value="">Select module</option>
              <option value="Dashboard">Dashboard</option>
              <option value="Members">Members</option>
              <option value="Memberships">Memberships</option>
              <option value="Billing">Billing</option>
              <option value="Reports">Reports</option>
              <option value="Attendance">Attendance</option>
              <option value="Cafe POS">Cafe POS</option>
              <option value="Inventory">Inventory</option>
              <option value="Door Access">Door Access</option>
              <option value="Biometric">Biometric</option>
              <option value="Kiosk">Kiosk</option>
              <option value="Member App">Member App</option>
              <option value="Workout Plans">Workout Plans</option>
              <option value="Diet Plans">Diet Plans</option>
              <option value="Events">Events</option>
              <option value="Marketing">Marketing</option>
              <option value="AI Assistant">AI Assistant</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Contact Person</label>
            <input name="contactPerson" defaultValue="Carlos Reyes" className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Contact Number</label>
            <input name="contactNumber" defaultValue="+63 912 345 6789" className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Description <span className="text-red-500">*</span></label>
          <textarea name="description" required rows={5} placeholder="Describe your issue in detail..." className="syngh-input-3d w-full px-3 py-2.5 text-sm rounded-xl resize-none" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Attach Screenshot / File</label>
          <div className="border-2 border-dashed border-syngh-border rounded-xl p-6 text-center hover:border-syngh-gold/50 transition-colors cursor-pointer">
            <i className="ri-upload-cloud-line text-3xl text-syngh-textMuted mb-2" />
            <p className="text-sm text-syngh-textMuted">Click to upload or drag and drop</p>
            <p className="text-xs text-syngh-textMuted mt-1">PNG, JPG, PDF up to 10MB</p>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" className="syngh-btn-primary px-5 py-2.5 text-sm rounded-xl whitespace-nowrap">
            <i className="ri-send-plane-line mr-1" /> Submit Ticket
          </button>
          <button type="button" onClick={() => setActiveTab("all")} className="syngh-btn-secondary px-5 py-2.5 text-sm rounded-xl whitespace-nowrap">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <GymOwnerLayout title="Support Tickets" subtitle="Create and manage your support requests">
      <div className="space-y-5">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <KpiCard title="Total Tickets" value={allTickets.length} icon="ri-customer-service-line" color="gold" onClick={() => setActiveKpi(null)} />
          <KpiCard title="Open" value={openCount} icon="ri-mail-open-line" color="warning" onClick={() => setActiveKpi("open")} />
          <KpiCard title="In Progress" value={inProgressCount} icon="ri-loader-4-line" color="info" onClick={() => setActiveKpi("inprogress")} />
          <KpiCard title="Resolved" value={resolvedCount} icon="ri-check-double-line" color="success" onClick={() => setActiveKpi("resolved")} />
          <KpiCard title="Urgent" value={urgentCount} icon="ri-alarm-warning-line" color="danger" onClick={() => setActiveKpi("urgent")} />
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
              {tab.key !== "create" && (
                <span className="ml-2 text-xs font-bold">{tabCount(tab.key)}</span>
              )}
            </button>
          ))}
        </div>

        {activeTab === "create" ? (
          createTicketForm
        ) : (
          <>
            {/* Filter Bar */}
            <div className="syngh-filter-bar mb-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <i className="ri-search-line text-syngh-textMuted" />
                <input
                  type="text"
                  placeholder="Search tickets..."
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
                    <th className="px-4 py-3 text-left">Subject</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Priority</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Assigned</th>
                    <th className="px-4 py-3 text-left">Created</th>
                    <th className="px-4 py-3 text-left">Last Update</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td className="px-4 py-3 font-mono text-sm">{ticket.ticketId}</td>
                      <td className="px-4 py-3 text-sm font-medium max-w-[260px] truncate">{ticket.subject}</td>
                      <td className="px-4 py-3">
                        <span className="badge-gold text-xs px-2 py-1 rounded-full">{ticket.category}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`${priorityBadge(ticket.priority)} text-xs px-2 py-1 rounded-full`}>{ticket.priority}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`${statusBadge(ticket.status)} text-xs px-2 py-1 rounded-full`}>{ticket.status}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-syngh-textMuted">{ticket.assignedTo}</td>
                      <td className="px-4 py-3 text-xs text-syngh-textMuted">{ticket.createdDate.split(" ")[0]}</td>
                      <td className="px-4 py-3 text-xs text-syngh-textMuted">{ticket.lastUpdate.split(" ")[0]}</td>
                      <td className="px-4 py-3 text-right">
                        <GymTicketActionMenu
                          ticket={ticket}
                          onView={setDetailTicket}
                          onCloseTicket={handleCloseTicket}
                          onReopenTicket={handleReopenTicket}
                          onShowToast={showToast}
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
          </>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-syngh-card border border-syngh-border rounded-xl px-4 py-3 shadow-lg flex items-center gap-2">
          <i className="ri-checkbox-circle-line text-green-500" />
          <span className="text-sm">{toast}</span>
        </div>
      )}

      {/* Detail Modal */}
      {detailTicket && (
        <GymTicketDetailModal
          ticket={detailTicket}
          onClose={() => setDetailTicket(null)}
          onReply={handleReply}
          onCloseTicket={handleCloseTicket}
          onReopenTicket={handleReopenTicket}
          onShowToast={showToast}
        />
      )}
    </GymOwnerLayout>
  );
}