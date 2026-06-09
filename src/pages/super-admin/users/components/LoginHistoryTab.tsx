import { useState, useMemo } from "react";
import { loginHistory } from "@/mocks/internalUsers";

export default function LoginHistoryTab() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  const uniqueRoles = [...new Set(loginHistory.map((l) => l.role))];

  const filtered = useMemo(() => {
    return loginHistory.filter((l) => {
      const matchesSearch =
        l.userName.toLowerCase().includes(search.toLowerCase()) ||
        l.ipAddress.includes(search) ||
        l.device.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || l.status === statusFilter;
      const matchesRole = roleFilter === "all" || l.role === roleFilter;
      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [search, statusFilter, roleFilter]);

  const exportData = () => {
    const data = filtered.map((l) => ({
      User: l.userName,
      Role: l.role,
      "Login Time": l.loginTime,
      "Logout Time": l.logoutTime || "—",
      "IP Address": l.ipAddress,
      Device: l.device,
      Browser: l.browser,
      Status: l.status,
    }));
    const csv = [Object.keys(data[0]).join(","), ...data.map((row) => Object.values(row).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "login-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="syngh-filter-bar">
        <div className="flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto flex-wrap">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search user, IP, device..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm w-full sm:w-64"
              />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="blocked">Blocked</option>
            </select>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="all">All Roles</option>
              {uniqueRoles.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={exportData} className="syngh-btn-sm">
              <i className="ri-file-excel-line text-sm" /> Excel
            </button>
            <button onClick={() => window.print()} className="syngh-btn-sm">
              <i className="ri-printer-line text-sm" /> Print
            </button>
          </div>
        </div>
      </div>

      <div className="syngh-table overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Login Time</th>
                <th>Logout Time</th>
                <th>IP Address</th>
                <th>Device</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-sm text-syngh-textMuted">
                    <div className="flex flex-col items-center gap-2">
                      <i className="ri-inbox-line text-3xl text-syngh-textDark" />
                      <p>No login history found.</p>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                        <i className="ri-user-line text-syngh-gold text-xs" />
                      </div>
                      <p className="text-sm font-medium">{log.userName}</p>
                    </div>
                  </td>
                  <td className="text-sm text-syngh-textMuted">{log.role}</td>
                  <td className="text-sm whitespace-nowrap">{log.loginTime}</td>
                  <td className="text-sm whitespace-nowrap">{log.logoutTime || "—"}</td>
                  <td className="text-sm font-mono">{log.ipAddress}</td>
                  <td className="text-sm">{log.device}</td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      log.status === "success" ? "badge-success" : log.status === "failed" ? "badge-warning" : "badge-danger"
                    }`}>
                      {log.status}
                    </span>
                    {log.reason && <p className="text-[10px] text-syngh-textMuted mt-0.5">{log.reason}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
          <p className="text-xs text-syngh-textMuted">Showing {filtered.length} of {loginHistory.length} entries</p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Previous</button>
            <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}