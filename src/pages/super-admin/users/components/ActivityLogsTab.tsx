import { useState, useMemo } from "react";
import { userActivityLogs } from "@/mocks/internalUsers";

export default function ActivityLogsTab() {
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");

  const uniqueModules = [...new Set(userActivityLogs.map((l) => l.module))];
  const uniqueActions = [...new Set(userActivityLogs.map((l) => l.action))];

  const filtered = useMemo(() => {
    return userActivityLogs.filter((l) => {
      const matchesSearch =
        l.user.toLowerCase().includes(search.toLowerCase()) ||
        l.action.toLowerCase().includes(search.toLowerCase()) ||
        l.record.toLowerCase().includes(search.toLowerCase()) ||
        l.module.toLowerCase().includes(search.toLowerCase());
      const matchesModule = moduleFilter === "all" || l.module === moduleFilter;
      const matchesAction = actionFilter === "all" || l.action === actionFilter;
      return matchesSearch && matchesModule && matchesAction;
    });
  }, [search, moduleFilter, actionFilter]);

  const exportData = () => {
    const data = filtered.map((l) => ({
      "Date/Time": l.dateTime,
      User: l.user,
      Role: l.role,
      Module: l.module,
      Action: l.action,
      Record: l.record,
      "Old Value": l.oldValue,
      "New Value": l.newValue,
      "IP Address": l.ipAddress,
      Device: l.device,
      Status: l.status,
    }));
    const csv = [Object.keys(data[0]).join(","), ...data.map((row) => Object.values(row).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "activity-logs.csv";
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
                placeholder="Search user, action, record..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm w-full sm:w-64"
              />
            </div>
            <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="all">All Modules</option>
              {uniqueModules.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="all">All Actions</option>
              {uniqueActions.map((a) => (
                <option key={a} value={a}>{a}</option>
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
                <th>Date/Time</th>
                <th>User</th>
                <th>Role</th>
                <th>Module</th>
                <th>Action</th>
                <th>Record</th>
                <th>Old Value</th>
                <th>New Value</th>
                <th>IP Address</th>
                <th>Device</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center py-12 text-sm text-syngh-textMuted">
                    <div className="flex flex-col items-center gap-2">
                      <i className="ri-inbox-line text-3xl text-syngh-textDark" />
                      <p>No activity logs found.</p>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td className="text-sm whitespace-nowrap">{log.dateTime}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                        <i className="ri-user-line text-syngh-gold text-xs" />
                      </div>
                      <p className="text-sm font-medium">{log.user}</p>
                    </div>
                  </td>
                  <td className="text-sm text-syngh-textMuted">{log.role}</td>
                  <td className="text-sm text-syngh-gold">{log.module}</td>
                  <td className="text-sm">{log.action}</td>
                  <td className="text-sm font-medium">{log.record}</td>
                  <td className="text-sm text-syngh-textMuted">{log.oldValue}</td>
                  <td className="text-sm text-syngh-success">{log.newValue}</td>
                  <td className="text-sm font-mono">{log.ipAddress}</td>
                  <td className="text-sm">{log.device}</td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${log.status === "Success" ? "badge-success" : "badge-danger"}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
          <p className="text-xs text-syngh-textMuted">Showing {filtered.length} of {userActivityLogs.length} entries</p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Previous</button>
            <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}