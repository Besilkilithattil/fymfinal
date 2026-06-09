import { useState, useMemo } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import ExportActions from "@/components/feature/ExportActions";
import { activityLogData, actionTypes, moduleTypes } from "@/mocks/auditActivity";
import type { ActivityLogEntry } from "@/mocks/auditActivity";

const formatDate = (dt: string) => dt;

const actionColors: Record<string, string> = {
  "Member Created": "bg-green-500/10 text-green-400 border-green-500/20",
  "Member Edited": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "Renewal Done": "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20",
  "Freeze Requested": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  "Freeze Approved": "bg-teal-500/10 text-teal-400 border-teal-500/20",
  "Transfer Requested": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "Transfer Approved": "bg-lime-500/10 text-lime-400 border-lime-500/20",
  "Invoice Created": "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20",
  "Payment Received": "bg-green-500/10 text-green-400 border-green-500/20",
  "Expense Entered": "bg-red-500/10 text-red-400 border-red-500/20",
  "Expense Approved": "bg-red-500/10 text-red-400 border-red-500/20",
  "POS Sale Completed": "bg-pink-500/10 text-pink-400 border-pink-500/20",
  "Inventory Updated": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "Workout Assigned": "bg-green-500/10 text-green-400 border-green-500/20",
  "Diet Assigned": "bg-green-500/10 text-green-400 border-green-500/20",
  "Note Added": "bg-syngh-textMuted/10 text-syngh-textMuted border-syngh-border",
  "Document Uploaded": "bg-syngh-textMuted/10 text-syngh-textMuted border-syngh-border",
  "Login": "bg-green-500/10 text-green-400 border-green-500/20",
  "Logout": "bg-syngh-textMuted/10 text-syngh-textMuted border-syngh-border",
  "Attendance Marked": "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20",
  "Booking Created": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  "Feedback Resolved": "bg-green-500/10 text-green-400 border-green-500/20",
  "Event Created": "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

const actionIcons: Record<string, string> = {
  "Member Created": "ri-user-add-line",
  "Member Edited": "ri-user-settings-line",
  "Renewal Done": "ri-refresh-line",
  "Freeze Requested": "ri-snowflake-line",
  "Freeze Approved": "ri-checkbox-circle-line",
  "Transfer Requested": "ri-exchange-line",
  "Transfer Approved": "ri-checkbox-circle-line",
  "Invoice Created": "ri-file-list-line",
  "Payment Received": "ri-wallet-line",
  "Expense Entered": "ri-file-list-3-line",
  "Expense Approved": "ri-checkbox-circle-line",
  "POS Sale Completed": "ri-shopping-cart-line",
  "Inventory Updated": "ri-archive-line",
  "Workout Assigned": "ri-heart-pulse-line",
  "Diet Assigned": "ri-restaurant-line",
  "Note Added": "ri-sticky-note-line",
  "Document Uploaded": "ri-file-upload-line",
  "Login": "ri-login-circle-line",
  "Logout": "ri-logout-circle-line",
  "Attendance Marked": "ri-calendar-check-line",
  "Booking Created": "ri-bookmark-line",
  "Feedback Resolved": "ri-feedback-line",
  "Event Created": "ri-calendar-event-line",
};

const statusStyle = {
  Success: "bg-green-500/10 text-green-400 border-green-500/20",
  Failed: "bg-red-500/10 text-red-400 border-red-500/20",
  Pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export default function ActivityLogPage() {
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedLog, setSelectedLog] = useState<ActivityLogEntry | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const filtered = useMemo(() => {
    return activityLogData.filter((log) => {
      const matchSearch =
        log.userName.toLowerCase().includes(search.toLowerCase()) ||
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.recordName.toLowerCase().includes(search.toLowerCase()) ||
        log.module.toLowerCase().includes(search.toLowerCase()) ||
        log.ipAddress.includes(search);
      const matchModule = moduleFilter === "all" || log.module === moduleFilter;
      const matchAction = actionFilter === "all" || log.action === actionFilter;
      const matchRole = roleFilter === "all" || log.role === roleFilter;
      const matchStatus = statusFilter === "all" || log.status === statusFilter;
      const matchDate = (() => {
        if (!dateFrom && !dateTo) return true;
        const logDate = log.dateTime.split(" ")[0];
        if (dateFrom && logDate < dateFrom) return false;
        if (dateTo && logDate > dateTo) return false;
        return true;
      })();
      return matchSearch && matchModule && matchAction && matchRole && matchStatus && matchDate;
    });
  }, [search, moduleFilter, actionFilter, roleFilter, statusFilter, dateFrom, dateTo]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const uniqueRoles = [...new Set(activityLogData.map((l) => l.role))];

  const stats = useMemo(() => ({
    total: activityLogData.length,
    today: activityLogData.filter((l) => l.dateTime.startsWith("2026-05-30")).length,
    users: new Set(activityLogData.map((l) => l.userName)).size,
    modules: new Set(activityLogData.map((l) => l.module)).size,
    success: activityLogData.filter((l) => l.status === "Success").length,
    failed: activityLogData.filter((l) => l.status === "Failed").length,
  }), []);

  const resetFilters = () => {
    setSearch("");
    setModuleFilter("all");
    setActionFilter("all");
    setRoleFilter("all");
    setStatusFilter("all");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  return (
    <GymOwnerLayout
      title="Activity Log"
      subtitle="Complete audit trail of all system actions"
      headerActions={
        <ExportActions
          moduleName="Activity Log"
          recordName="Activity Log Export"
          data={paginated as unknown as Record<string, unknown>[]}
          fileName="activity_log"
          variant="btn"
        />
      }
    >
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: "Total Logs", value: stats.total, icon: "ri-file-list-3-line", color: "#D4AF37" },
            { label: "Today", value: stats.today, icon: "ri-calendar-line", color: "#D4AF37" },
            { label: "Users Active", value: stats.users, icon: "ri-team-line", color: "#22C55E" },
            { label: "Modules", value: stats.modules, icon: "ri-apps-line", color: "#F59E0B" },
            { label: "Success", value: stats.success, icon: "ri-check-double-line", color: "#22C55E" },
            { label: "Failed", value: stats.failed, icon: "ri-close-circle-line", color: "#EF4444" },
          ].map((s) => (
            <div key={s.label} className="syngh-card-elevated p-4 flex items-center gap-3">
              <div className="w-9 h-9 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: `${s.color}12`, border: `1px solid ${s.color}25` }}>
                <i className={`${s.icon} text-base`} style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-xs text-syngh-textMuted">{s.label}</p>
                <p className="text-lg font-bold text-white">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="syngh-card-elevated p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted text-sm" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search user, action, record, IP..."
                className="pl-9 pr-4 py-2 w-full syngh-input-3d text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <button onClick={resetFilters} className="syngh-pill flex items-center gap-2 text-sm">
                <i className="ri-refresh-line" /> Reset
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={moduleFilter}
              onChange={(e) => { setModuleFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-lg text-sm syngh-input-3d"
              style={{ background: "var(--syngh-bg)", color: "var(--syngh-text)" }}
            >
              <option value="all">All Modules</option>
              {moduleTypes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select
              value={actionFilter}
              onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-lg text-sm syngh-input-3d"
              style={{ background: "var(--syngh-bg)", color: "var(--syngh-text)" }}
            >
              <option value="all">All Actions</option>
              {actionTypes.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <select
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-lg text-sm syngh-input-3d"
              style={{ background: "var(--syngh-bg)", color: "var(--syngh-text)" }}
            >
              <option value="all">All Roles</option>
              {uniqueRoles.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-lg text-sm syngh-input-3d"
              style={{ background: "var(--syngh-bg)", color: "var(--syngh-text)" }}
            >
              <option value="all">All Status</option>
              <option value="Success">Success</option>
              <option value="Failed">Failed</option>
              <option value="Pending">Pending</option>
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-lg text-sm syngh-input-3d"
              style={{ background: "var(--syngh-bg)", color: "var(--syngh-text)" }}
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-lg text-sm syngh-input-3d"
              style={{ background: "var(--syngh-bg)", color: "var(--syngh-text)" }}
            />
          </div>
        </div>

        {/* Table */}
        <div className="syngh-card-elevated overflow-hidden">
          <div className="px-4 py-3 border-b border-syngh-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Showing {paginated.length} of {filtered.length} logs
            </h3>
            <span className="text-xs text-syngh-textMuted">Page {page}/{totalPages}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-syngh-textMuted border-b border-syngh-border bg-syngh-bg/50">
                  <th className="text-left px-4 py-3 whitespace-nowrap">Date / Time</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">User</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">Role</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">Module</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">Action</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">Record</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">Old Value</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">New Value</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">IP Address</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">Device</th>
                  <th className="text-left px-4 py-3 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-syngh-border/50 hover:bg-syngh-cardHover/50 transition-colors cursor-pointer"
                    onClick={() => { setSelectedLog(log); setShowDetail(true); }}
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-xs font-mono" style={{ color: "var(--syngh-text-muted)" }}>{log.dateTime}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.2)", color: "#D4AF37" }}>
                          {log.userName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </div>
                        <span className="text-sm font-medium text-white whitespace-nowrap">{log.userName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textMuted whitespace-nowrap">{log.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-gold whitespace-nowrap">{log.module}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs border whitespace-nowrap ${actionColors[log.action] || "bg-syngh-border/10 text-syngh-textMuted border-syngh-border"}`}>
                        <i className={`${actionIcons[log.action] || "ri-information-line"} text-[11px]`} />
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-white max-w-[180px] truncate block" title={log.recordName}>{log.recordName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textMuted max-w-[120px] truncate block" title={log.oldValue}>{log.oldValue || "—"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs max-w-[150px] truncate block" style={{ color: "#D4AF37" }} title={log.newValue}>{log.newValue}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-syngh-textMuted whitespace-nowrap">{log.ipAddress}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textMuted whitespace-nowrap">{log.device}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs border whitespace-nowrap ${statusStyle[log.status]}`}>{log.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="py-12 text-center">
              <i className="ri-file-list-3-line text-3xl text-syngh-textMuted mb-2" />
              <p className="text-sm text-syngh-textMuted">No logs match your filters</p>
            </div>
          )}
          {/* Pagination */}
          <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
            <p className="text-xs text-syngh-textMuted">{filtered.length} total records</p>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg text-xs border border-syngh-border disabled:opacity-40 disabled:cursor-not-allowed hover:border-syngh-gold/30 transition-colors"
                style={{ background: "var(--syngh-bg)", color: "var(--syngh-text-muted)" }}
              >
                Previous
              </button>
              <span className="text-xs text-syngh-textMuted px-2">Page {page} / {totalPages}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg text-xs border border-syngh-border disabled:opacity-40 disabled:cursor-not-allowed hover:border-syngh-gold/30 transition-colors"
                style={{ background: "var(--syngh-bg)", color: "var(--syngh-text-muted)" }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetail && selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.2)" }}>
                  <i className={`${actionIcons[selectedLog.action] || "ri-information-line"} text-lg`} style={{ color: "#D4AF37" }} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">{selectedLog.action}</h2>
                  <p className="text-xs text-syngh-textMuted">{selectedLog.dateTime}</p>
                </div>
              </div>
              <button onClick={() => setShowDetail(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "Date / Time", value: selectedLog.dateTime, mono: true },
                { label: "User Name", value: selectedLog.userName },
                { label: "Role", value: selectedLog.role },
                { label: "Gym", value: selectedLog.gym },
                { label: "Module", value: selectedLog.module },
                { label: "Action", value: selectedLog.action },
                { label: "Record", value: selectedLog.recordName },
                { label: "Status", value: selectedLog.status },
                { label: "IP Address", value: selectedLog.ipAddress, mono: true },
                { label: "Device", value: selectedLog.device },
              ].map((f) => (
                <div key={f.label} className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                  <p className="text-xs text-syngh-textMuted mb-1">{f.label}</p>
                  <p className={`text-sm font-medium text-white ${f.mono ? "font-mono" : ""}`}>{f.value}</p>
                </div>
              ))}
              <div className="sm:col-span-2 rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Old Value</p>
                <p className="text-sm text-syngh-textMuted">{selectedLog.oldValue || "—"}</p>
              </div>
              <div className="sm:col-span-2 rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid rgba(212,175,55,0.2)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">New Value</p>
                <p className="text-sm" style={{ color: "#D4AF37" }}>{selectedLog.newValue}</p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end">
              <button onClick={() => setShowDetail(false)} className="syngh-btn-primary px-4 py-2 text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}