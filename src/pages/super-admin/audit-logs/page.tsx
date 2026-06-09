import { useState } from "react";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import { auditLogsData } from "@/mocks/superAdminExtended";
import { activityLogData } from "@/mocks/auditActivity";

export default function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [gymFilter, setGymFilter] = useState("all");

  // Combine both data sources for super admin view
  const combinedLogs = [
    ...activityLogData.map((l) => ({ id: l.id + 1000, user: l.userName, role: l.role, gym: l.gym, action: l.action, module: l.module, oldValue: l.oldValue, newValue: l.newValue, ipAddress: l.ipAddress, device: l.device, dateTime: l.dateTime, recordName: l.recordName, status: l.status })),
    ...auditLogsData.map((l) => ({ ...l, device: "Chrome / Windows", recordName: l.newValue, status: "Success" as const })),
  ].sort((a, b) => b.dateTime.localeCompare(a.dateTime));

  const filtered = combinedLogs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.gym.toLowerCase().includes(search.toLowerCase()) ||
      log.ipAddress.includes(search) ||
      (log.recordName || "").toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || log.role === roleFilter;
    const matchesModule = moduleFilter === "all" || log.module === moduleFilter;
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    const matchesGym = gymFilter === "all" || log.gym === gymFilter;
    return matchesSearch && matchesRole && matchesModule && matchesAction && matchesGym;
  });

  const uniqueRoles = [...new Set(combinedLogs.map((l) => l.role))];
  const uniqueModules = [...new Set(combinedLogs.map((l) => l.module))];
  const uniqueActions = [...new Set(combinedLogs.map((l) => l.action))];
  const uniqueGyms = [...new Set(combinedLogs.map((l) => l.gym))];

  return (
    <SuperAdminLayout
      title="Audit Logs"
      subtitle="Track all system changes and user actions"
    >
      <div className="space-y-6">
        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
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
                  placeholder="Search user, action, gym, IP..."
                  className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Roles</option>
                {uniqueRoles.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Modules</option>
                {uniqueModules.map((mod) => (
                  <option key={mod} value={mod}>{mod}</option>
                ))}
              </select>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Actions</option>
                {uniqueActions.map((action) => (
                  <option key={action} value={action}>{action}</option>
                ))}
              </select>
              <select
                value={gymFilter}
                onChange={(e) => setGymFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Gyms</option>
                {uniqueGyms.map((gym) => (
                  <option key={gym} value={gym}>{gym}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setSearch("");
                  setRoleFilter("all");
                  setModuleFilter("all");
                  setActionFilter("all");
                }}
                className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors"
              >
                <i className="ri-refresh-line" />
                Reset
              </button>
              <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors">
                <i className="ri-download-line" />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                <tr>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Date / Time</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Gym</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">User Name</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Role</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Module</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Action</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Record Name</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Old Value</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">New Value</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">IP Address</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Device</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {filtered.map((log, idx) => (
                  <tr key={`${log.id}-${idx}`} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-syngh-textMuted whitespace-nowrap">{log.dateTime}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-white whitespace-nowrap">{log.gym}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                          <i className="ri-user-line text-syngh-gold text-xs" />
                        </div>
                        <p className="text-sm font-medium text-white whitespace-nowrap">{log.user}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textMuted whitespace-nowrap">{log.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-gold whitespace-nowrap">{log.module}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textMuted whitespace-nowrap">{log.action}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-white max-w-[160px] truncate">{(log as any).recordName || log.newValue}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-syngh-textMuted max-w-[120px] truncate">{log.oldValue || "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-syngh-gold max-w-[150px] truncate">{log.newValue}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textMuted whitespace-nowrap font-mono">{log.ipAddress}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textMuted whitespace-nowrap">{(log as any).device || "Chrome / Windows"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs border whitespace-nowrap ${
                        (log as any).status === "Failed" ? "bg-red-500/10 text-red-400 border-red-500/20" :
                        "bg-green-500/10 text-green-400 border-green-500/20"
                      }`}>{(log as any).status || "Success"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-sm text-syngh-textMuted">No audit logs found matching your filters.</p>
            </div>
          )}
          <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
            <p className="text-xs text-syngh-textMuted">Showing {filtered.length} of {combinedLogs.length} logs</p>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Previous</button>
              <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Next</button>
            </div>
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
}