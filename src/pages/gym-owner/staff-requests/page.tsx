import { useState, useMemo } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { useNotifications } from "@/contexts/NotificationContext";
import RequestDetailModal from "@/pages/gym-owner/staff-requests/components/RequestDetailModal";
import CreateRequestModal from "@/pages/gym-owner/staff-requests/components/CreateRequestModal";
import type { StaffRequest } from "@/contexts/NotificationContext";

const tabs = ["All", "Pending", "Approved", "Rejected"];

function formatPeso(amount: number) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);
}

function getStatusBadge(status: string) {
  switch (status) {
    case "Pending": return "badge-pending";
    case "Approved": return "badge-active";
    case "Rejected": return "badge-expired";
    default: return "badge-muted";
  }
}

function getPriorityBadge(priority: string) {
  switch (priority) {
    case "High": return "badge-expired";
    case "Medium": return "badge-expiring";
    case "Low": return "badge-muted";
    default: return "badge-muted";
  }
}

const typeIcons: Record<string, string> = {
  "Leave Request": "ri-calendar-line",
  "Equipment Purchase": "ri-shopping-bag-line",
  "Expense Reimbursement": "ri-wallet-line",
  "Inventory Restock": "ri-archive-line",
  "Shift Swap": "ri-swap-line",
};

export default function StaffRequestsPage() {
  const { requests, approveRequest, rejectRequest, addRequest, unreadCount, pendingCount } = useNotifications();
  const [activeTab, setActiveTab] = useState("Pending");
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<StaffRequest | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showToast, setShowToast] = useState("");
  const [toastType, setToastType] = useState<"success" | "danger">("success");

  const filtered = useMemo(() => {
    let list = requests;
    if (activeTab !== "All") list = list.filter((r) => r.status === activeTab);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.staffName.toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q) ||
          r.requestId.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [requests, activeTab, search]);

  const stats = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === "Pending").length,
      approved: requests.filter((r) => r.status === "Approved").length,
      rejected: requests.filter((r) => r.status === "Rejected").length,
    };
  }, [requests]);

  const handleApprove = (request: StaffRequest) => {
    approveRequest(request.id, "Carlos Reyes");
    setShowDetail(false);
    setSelectedRequest(null);
    setToastType("success");
    setShowToast(`Request ${request.requestId} approved successfully`);
    setTimeout(() => setShowToast(""), 3000);
  };

  const handleReject = (reason: string) => {
    if (!selectedRequest) return;
    rejectRequest(selectedRequest.id, "Carlos Reyes", reason);
    setShowDetail(false);
    setSelectedRequest(null);
    setToastType("danger");
    setShowToast(`Request ${selectedRequest.requestId} rejected`);
    setTimeout(() => setShowToast(""), 3000);
  };

  const handleCreateSubmit = (data: Omit<StaffRequest, "id" | "requestId" | "createdAt" | "updatedAt" | "read" | "approvedBy" | "approvedAt" | "rejectedBy" | "rejectedAt" | "rejectionReason" | "comments">) => {
    addRequest(data);
    setShowCreate(false);
    setToastType("success");
    setShowToast("Request created! Notification sent to Gym Owner.");
    setTimeout(() => setShowToast(""), 3000);
  };

  const headerActions = (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setShowCreate(true)}
        className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm whitespace-nowrap"
      >
        <i className="ri-add-line" /> Create Request
      </button>
    </div>
  );

  return (
    <GymOwnerLayout
      title="Staff Requests"
      subtitle="Review, approve, and manage requests from your staff"
      headerActions={headerActions}
    >
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 syngh-stagger">
          <div
            className="syngh-card-elevated p-4 cursor-pointer hover:border-syngh-gold/30"
            onClick={() => setActiveTab("All")}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-syngh-gold/8 border border-syngh-gold/20">
                <i className="ri-file-list-3-line text-syngh-gold text-sm" />
              </div>
            </div>
            <p className="text-xl font-bold" style={{ color: "var(--syngh-text)" }}>{stats.total}</p>
            <p className="text-xs text-syngh-textDark">Total Requests</p>
          </div>
          <div
            className="syngh-card-elevated p-4 cursor-pointer border-syngh-warning/20 hover:border-syngh-warning/40"
            style={activeTab === "Pending" ? { borderColor: "rgba(245, 158, 11, 0.4)", background: "rgba(245, 158, 11, 0.04)" } : {}}
            onClick={() => setActiveTab("Pending")}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-syngh-warning/8 border border-syngh-warning/20">
                <i className="ri-time-line text-syngh-warning text-sm" />
              </div>
            </div>
            <p className="text-xl font-bold text-syngh-warning">{stats.pending}</p>
            <p className="text-xs text-syngh-textDark">Pending</p>
          </div>
          <div
            className="syngh-card-elevated p-4 cursor-pointer hover:border-syngh-success/30"
            onClick={() => setActiveTab("Approved")}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-syngh-success/8 border border-syngh-success/20">
                <i className="ri-check-line text-syngh-success text-sm" />
              </div>
            </div>
            <p className="text-xl font-bold text-syngh-success">{stats.approved}</p>
            <p className="text-xs text-syngh-textDark">Approved</p>
          </div>
          <div
            className="syngh-card-elevated p-4 cursor-pointer hover:border-syngh-danger/30"
            onClick={() => setActiveTab("Rejected")}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-syngh-danger/8 border border-syngh-danger/20">
                <i className="ri-close-line text-syngh-danger text-sm" />
              </div>
            </div>
            <p className="text-xl font-bold text-syngh-danger">{stats.rejected}</p>
            <p className="text-xs text-syngh-textDark">Rejected</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`syngh-tab px-3 py-2 whitespace-nowrap ${activeTab === tab ? "active" : ""}`}
              >
                {tab}
                {tab === "Pending" && pendingCount > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-syngh-warning/15 text-syngh-warning">
                    {pendingCount}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search requests..."
              className="syngh-input-3d pl-9 pr-4 py-2 w-56 text-sm placeholder-syngh-textDark"
            />
          </div>
        </div>

        {/* Table */}
        <div className="syngh-card-elevated overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" style={{ minWidth: "900px" }}>
              <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                <tr>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Request ID</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Staff</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Type</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Subject</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Priority</th>
                  <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Amount</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    className={`hover:bg-syngh-cardHover/50 transition-colors cursor-pointer ${r.status === "Pending" && !r.read ? "bg-syngh-warning/3" : ""}`}
                    onClick={() => { setSelectedRequest(r); setShowDetail(true); }}
                  >
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-syngh-gold font-medium whitespace-nowrap">{r.requestId}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-[10px] font-medium flex-shrink-0">
                          {r.staffPhoto}
                        </div>
                        <div>
                          <p className="text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{r.staffName}</p>
                          <p className="text-[10px] text-syngh-textDark">{r.staffRole}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <i className={`${typeIcons[r.type] || "ri-file-line"} text-syngh-textDark text-xs`} />
                        <span className="text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{r.type}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm max-w-[220px] truncate" style={{ color: "var(--syngh-text)" }}>{r.subject}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={getPriorityBadge(r.priority)}>{r.priority}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`text-sm font-medium whitespace-nowrap ${r.amount > 0 ? "text-syngh-gold" : "text-syngh-textDark"}`}>
                        {r.amount > 0 ? formatPeso(r.amount) : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textDark whitespace-nowrap">{r.createdAt}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={getStatusBadge(r.status)}>{r.status}</span>
                    </td>
                    <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                      {r.status === "Pending" ? (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedRequest(r); setShowDetail(true); }}
                            className="syngh-btn-icon view"
                            title="View Details"
                          >
                            <i className="ri-eye-line text-sm" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleApprove(r); }}
                            className="syngh-btn-icon renew"
                            title="Approve"
                          >
                            <i className="ri-check-line text-sm" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedRequest(r); setShowDetail(true); }}
                            className="syngh-btn-icon delete"
                            title="Reject"
                          >
                            <i className="ri-close-line text-sm" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedRequest(r); setShowDetail(true); }}
                          className="syngh-btn-icon view"
                          title="View Details"
                        >
                          <i className="ri-eye-line text-sm" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-syngh-bg border border-syngh-border">
                          <i className="ri-inbox-line text-syngh-textDark text-xl" />
                        </div>
                        <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>No requests found</p>
                        <p className="text-xs text-syngh-textDark">
                          {activeTab === "Pending" ? "All requests have been processed!" : "No requests match the current filters."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      <RequestDetailModal
        open={showDetail}
        request={selectedRequest}
        onClose={() => { setShowDetail(false); setSelectedRequest(null); }}
        onApprove={() => selectedRequest && handleApprove(selectedRequest)}
        onReject={(reason) => handleReject(reason)}
      />

      {/* Create Modal */}
      <CreateRequestModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreateSubmit}
      />

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 syngh-animate-slideInRight">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
              toastType === "success"
                ? "bg-syngh-success/95 text-white"
                : "bg-syngh-danger/95 text-white"
            }`}
            style={{ boxShadow: "var(--syngh-shadow-lift)" }}
          >
            <i className={`${toastType === "success" ? "ri-check-line" : "ri-close-line"} text-lg`} />
            <span className="text-sm font-medium whitespace-nowrap">{showToast}</span>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}