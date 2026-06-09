import { useMemo, useState } from "react";
import { useNotifications } from "@/contexts/NotificationContext";
import type { StaffRequest } from "@/contexts/NotificationContext";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);
};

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

export default function InventoryReportsTab() {
  const { requests, approveRequest, rejectRequest } = useNotifications();
  const [search, setSearch] = useState("");
  const [showToast, setShowToast] = useState("");
  const [toastType, setToastType] = useState<"success" | "danger">("success");

  const inventoryRequests = useMemo(() => {
    return requests
      .filter((r) => r.type === "Inventory Purchase Request")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [requests]);

  const filtered = useMemo(() => {
    if (!search) return inventoryRequests;
    const q = search.toLowerCase();
    return inventoryRequests.filter(
      (r) => r.staffName.toLowerCase().includes(q) || r.subject.toLowerCase().includes(q) || r.requestId.toLowerCase().includes(q)
    );
  }, [inventoryRequests, search]);

  const stats = useMemo(() => {
    return {
      total: inventoryRequests.length,
      pending: inventoryRequests.filter((r) => r.status === "Pending").length,
      approved: inventoryRequests.filter((r) => r.status === "Approved").length,
      rejected: inventoryRequests.filter((r) => r.status === "Rejected").length,
      totalAmount: inventoryRequests.reduce((sum, r) => sum + r.amount, 0),
      approvedAmount: inventoryRequests.filter((r) => r.status === "Approved").reduce((sum, r) => sum + r.amount, 0),
    };
  }, [inventoryRequests]);

  const handleApproveQuick = (r: StaffRequest) => {
    approveRequest(r.id, "Carlos Reyes");
    setToastType("success");
    setShowToast(`Request ${r.requestId} approved`);
    setTimeout(() => setShowToast(""), 3000);
  };

  const handleRejectQuick = (r: StaffRequest) => {
    rejectRequest(r.id, "Carlos Reyes", "Rejected from Inventory Reports");
    setToastType("danger");
    setShowToast(`Request ${r.requestId} rejected`);
    setTimeout(() => setShowToast(""), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="syngh-card-elevated p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-file-list-3-line text-syngh-gold text-sm" />
            </div>
          </div>
          <p className="text-xl font-bold" style={{ color: "var(--syngh-text)" }}>{stats.total}</p>
          <p className="text-xs text-syngh-textDark">Total</p>
        </div>
        <div className="syngh-card-elevated p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-warning/10 border border-syngh-warning/20">
              <i className="ri-time-line text-syngh-warning text-sm" />
            </div>
          </div>
          <p className="text-xl font-bold text-syngh-warning">{stats.pending}</p>
          <p className="text-xs text-syngh-textDark">Pending</p>
        </div>
        <div className="syngh-card-elevated p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-success/10 border border-syngh-success/20">
              <i className="ri-check-line text-syngh-success text-sm" />
            </div>
          </div>
          <p className="text-xl font-bold text-syngh-success">{stats.approved}</p>
          <p className="text-xs text-syngh-textDark">Approved</p>
        </div>
        <div className="syngh-card-elevated p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-danger/10 border border-syngh-danger/20">
              <i className="ri-close-line text-syngh-danger text-sm" />
            </div>
          </div>
          <p className="text-xl font-bold text-syngh-danger">{stats.rejected}</p>
          <p className="text-xs text-syngh-textDark">Rejected</p>
        </div>
        <div className="syngh-card-elevated p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-money-cny-circle-line text-syngh-gold text-sm" />
            </div>
          </div>
          <p className="text-lg font-bold text-syngh-gold">{formatPeso(stats.totalAmount)}</p>
          <p className="text-xs text-syngh-textDark">Total Requested</p>
        </div>
        <div className="syngh-card-elevated p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-success/10 border border-syngh-success/20">
              <i className="ri-wallet-line text-syngh-success text-sm" />
            </div>
          </div>
          <p className="text-lg font-bold text-syngh-success">{formatPeso(stats.approvedAmount)}</p>
          <p className="text-xs text-syngh-textDark">Approved Amount</p>
        </div>
      </div>

      {/* Search */}
      <div className="syngh-card-elevated p-4 flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Inventory Purchase Requests</h3>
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
                <tr key={r.id} className="hover:bg-syngh-cardHover/50 transition-colors">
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
                    <p className="text-sm max-w-[280px] truncate" style={{ color: "var(--syngh-text)" }}>{r.subject}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={getPriorityBadge(r.priority)}>{r.priority}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm font-medium text-syngh-gold whitespace-nowrap">{formatPeso(r.amount)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-syngh-textDark whitespace-nowrap">{r.createdAt}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={getStatusBadge(r.status)}>{r.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {r.status === "Pending" ? (
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleApproveQuick(r)}
                          className="syngh-btn-icon renew"
                          title="Approve"
                        >
                          <i className="ri-check-line text-sm" />
                        </button>
                        <button
                          onClick={() => handleRejectQuick(r)}
                          className="syngh-btn-icon delete"
                          title="Reject"
                        >
                          <i className="ri-close-line text-sm" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-syngh-textDark">
                        {r.status === "Approved" ? `By ${r.approvedBy}` : `By ${r.rejectedBy}`}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 flex items-center justify-center rounded-full bg-syngh-bg border border-syngh-border">
                        <i className="ri-archive-line text-syngh-textDark text-xl" />
                      </div>
                      <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>No inventory requests</p>
                      <p className="text-xs text-syngh-textDark">Inventory purchase requests from staff will appear here.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 syngh-animate-slideInRight">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
              toastType === "success" ? "bg-syngh-success/95 text-white" : "bg-syngh-danger/95 text-white"
            }`}
            style={{ boxShadow: "var(--syngh-shadow-lift)" }}
          >
            <i className={`${toastType === "success" ? "ri-check-line" : "ri-close-line"} text-lg`} />
            <span className="text-sm font-medium whitespace-nowrap">{showToast}</span>
          </div>
        </div>
      )}
    </div>
  );
}