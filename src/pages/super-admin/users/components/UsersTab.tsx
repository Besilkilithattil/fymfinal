import { useState, useMemo } from "react";
import type { InternalUser } from "@/mocks/internalUsers";
import { roleColors, userRoles, accessScopes } from "@/mocks/internalUsers";

interface UsersTabProps {
  users: InternalUser[];
  onView: (user: InternalUser) => void;
  onEdit: (user: InternalUser) => void;
  onResetPassword: (user: InternalUser) => void;
  onChangeRole: (user: InternalUser) => void;
  onActivate: (user: InternalUser) => void;
  onDeactivate: (user: InternalUser) => void;
  onDelete: (user: InternalUser) => void;
  currentUserRole: string;
}

export default function UsersTab({
  users,
  onView,
  onEdit,
  onResetPassword,
  onChangeRole,
  onActivate,
  onDeactivate,
  onDelete,
  currentUserRole,
}: UsersTabProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [scopeFilter, setScopeFilter] = useState("all");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.fullName.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.mobile.includes(search) ||
        u.username.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesStatus = statusFilter === "all" || u.status === statusFilter;
      const matchesScope = scopeFilter === "all" || u.accessScope === scopeFilter;
      return matchesSearch && matchesRole && matchesStatus && matchesScope;
    });
  }, [users, search, roleFilter, statusFilter, scopeFilter]);

  const exportData = (format: string) => {
    const data = filtered.map((u) => ({
      Name: u.fullName,
      Email: u.email,
      Mobile: u.mobile,
      Role: u.role,
      "Access Scope": u.accessScope,
      Status: u.status,
      "Last Login": u.lastLogin,
      "Created By": u.createdBy,
    }));
    if (format === "excel") {
      const csv = [Object.keys(data[0]).join(","), ...data.map((row) => Object.values(row).join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "users-export.csv";
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const canDelete = (user: InternalUser) => {
    if (currentUserRole !== "Main Super Admin") return false;
    if (user.role === "Main Super Admin") return false;
    return true;
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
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
                placeholder="Search name, email, mobile..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm w-full sm:w-64"
              />
            </div>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="all">All Roles</option>
              {userRoles.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select value={scopeFilter} onChange={(e) => setScopeFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="all">All Scopes</option>
              {accessScopes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={() => exportData("excel")} className="syngh-btn-sm">
              <i className="ri-file-excel-line text-sm" /> Excel
            </button>
            <button onClick={() => window.print()} className="syngh-btn-sm">
              <i className="ri-printer-line text-sm" /> Print
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="syngh-table overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Role</th>
                <th>Access Scope</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Created By</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-sm text-syngh-textMuted">
                    <div className="flex flex-col items-center gap-2">
                      <i className="ri-inbox-line text-3xl text-syngh-textDark" />
                      <p>No users found matching your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                        <i className="ri-user-line text-syngh-gold text-xs" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{user.fullName}</p>
                        <p className="text-xs text-syngh-textDark">{user.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-sm">{user.email}</td>
                  <td className="text-sm">{user.mobile}</td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${roleColors[user.role] || "badge-muted"}`}>
                      <i className={`${user.role === "Main Super Admin" ? "ri-vip-crown-line" : "ri-shield-user-line"} mr-1 text-[10px]`} />
                      {user.role}
                    </span>
                  </td>
                  <td className="text-sm text-syngh-textMuted">{user.accessScope}</td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${user.status === "active" ? "badge-success" : "badge-muted"}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="text-sm text-syngh-textMuted">{user.lastLogin}</td>
                  <td className="text-sm text-syngh-textMuted">{user.createdBy}</td>
                  <td className="text-center relative">
                    <button
                      onClick={() => setOpenDropdown(openDropdown === user.id ? null : user.id)}
                      className="members-action-btn"
                    >
                      <i className="ri-more-2-fill text-sm" />
                    </button>
                    {openDropdown === user.id && (
                      <>
                        <div className="fixed inset-0 z-20" onClick={() => setOpenDropdown(null)} />
                        <div className="members-action-menu right-0 top-full mt-1">
                          <div className="members-action-menu-header">
                            <p className="text-xs font-semibold text-white">{user.fullName}</p>
                          </div>
                          <button onClick={() => { onView(user); setOpenDropdown(null); }} className="members-action-menu-item">
                            <i className="ri-eye-line text-syngh-gold" /> View
                          </button>
                          <button onClick={() => { onEdit(user); setOpenDropdown(null); }} className="members-action-menu-item">
                            <i className="ri-edit-line text-syngh-gold" /> Edit
                          </button>
                          <button onClick={() => { onResetPassword(user); setOpenDropdown(null); }} className="members-action-menu-item">
                            <i className="ri-lock-password-line text-syngh-gold" /> Reset Password
                          </button>
                          <button onClick={() => { onChangeRole(user); setOpenDropdown(null); }} className="members-action-menu-item">
                            <i className="ri-shield-user-line text-syngh-gold" /> Change Role
                          </button>
                          {user.status === "active" ? (
                            <button onClick={() => { onDeactivate(user); setOpenDropdown(null); }} className="members-action-menu-item">
                              <i className="ri-pause-circle-line text-syngh-warning" /> Deactivate
                            </button>
                          ) : (
                            <button onClick={() => { onActivate(user); setOpenDropdown(null); }} className="members-action-menu-item">
                              <i className="ri-play-circle-line text-syngh-success" /> Activate
                            </button>
                          )}
                          <div className="border-t border-syngh-border my-1" />
                          <button
                            onClick={() => { onDelete(user); setOpenDropdown(null); }}
                            className={`members-action-menu-item ${canDelete(user) ? "danger" : "opacity-50 cursor-not-allowed"}`}
                            disabled={!canDelete(user)}
                          >
                            <i className="ri-delete-bin-line text-syngh-danger" /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
          <p className="text-xs text-syngh-textMuted">Showing {filtered.length} of {users.length} users</p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Previous</button>
            <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}