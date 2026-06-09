import { useState } from "react";
import type { InternalUser } from "@/mocks/internalUsers";
import { loginHistory, userActivityLogs, roleDefinitions, roleModuleAccess, modules, defaultPermissions } from "@/mocks/internalUsers";

interface UserDetailModalProps {
  open: boolean;
  onClose: () => void;
  user: InternalUser | null;
  onEdit: (user: InternalUser) => void;
  onResetPassword: (user: InternalUser) => void;
  onChangeRole: (user: InternalUser) => void;
  onActivate: (user: InternalUser) => void;
  onDeactivate: (user: InternalUser) => void;
}

export default function UserDetailModal({ open, onClose, user, onEdit, onResetPassword, onChangeRole, onActivate, onDeactivate }: UserDetailModalProps) {
  const [activeTab, setActiveTab] = useState("overview");

  if (!open || !user) return null;

  const userLogs = loginHistory.filter((l) => l.userId === user.id);
  const userActivities = userActivityLogs.filter((a) => a.user === user.fullName);
  const roleDef = roleDefinitions.find((r) => r.name === user.role);
  const allowedModules = roleModuleAccess[user.role] || [];
  const allowedActions = defaultPermissions[user.role] || [];

  const tabs = [
    { id: "overview", label: "Overview", icon: "ri-user-line" },
    { id: "permissions", label: "Permissions", icon: "ri-shield-check-line" },
    { id: "login-history", label: "Login History", icon: "ri-login-circle-line" },
    { id: "activity", label: "Activity Logs", icon: "ri-file-list-line" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
              <i className="ri-user-line text-syngh-gold text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{user.fullName}</h2>
              <p className="text-xs text-syngh-textMuted">{user.id} · {user.role}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`syngh-tab ${activeTab === tab.id ? "active" : ""}`}
              >
                <i className={`${tab.icon} mr-1.5`} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Full Name</p>
                  <p className="text-sm font-medium mt-1">{user.fullName}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Email</p>
                  <p className="text-sm font-medium mt-1">{user.email}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Mobile</p>
                  <p className="text-sm font-medium mt-1">{user.mobile}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Username</p>
                  <p className="text-sm font-medium mt-1">{user.username}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Role</p>
                  <p className="text-sm font-medium mt-1 text-syngh-gold">{user.role}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Access Scope</p>
                  <p className="text-sm font-medium mt-1">{user.accessScope}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Status</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${user.status === "active" ? "badge-success" : "badge-muted"}`}>
                    {user.status}
                  </span>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Last Login</p>
                  <p className="text-sm font-medium mt-1">{user.lastLogin}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Total Logins</p>
                  <p className="text-sm font-medium mt-1">{user.loginCount}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Created By</p>
                  <p className="text-sm font-medium mt-1">{user.createdBy}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Created Date</p>
                  <p className="text-sm font-medium mt-1">{user.createdAt}</p>
                </div>
                <div className="syngh-card p-4">
                  <p className="text-xs text-syngh-textMuted uppercase tracking-wider">2FA Enabled</p>
                  <p className="text-sm font-medium mt-1">{user.twoFactorEnabled ? "Yes" : "No"}</p>
                </div>
              </div>

              {roleDef && (
                <div className="syngh-card p-4">
                  <p className="text-sm font-medium mb-2">Role Description</p>
                  <p className="text-sm text-syngh-textMuted">{roleDef.description}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className={`text-xs px-2 py-1 rounded-full border ${roleDef.canDelete ? "badge-success" : "badge-muted"}`}>
                      Can Delete: {roleDef.canDelete ? "Yes" : "No"}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full border ${roleDef.canManageUsers ? "badge-success" : "badge-muted"}`}>
                      Can Manage Users: {roleDef.canManageUsers ? "Yes" : "No"}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full border ${roleDef.canChangeOwnership ? "badge-success" : "badge-muted"}`}>
                      Can Change Ownership: {roleDef.canChangeOwnership ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "permissions" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {allowedActions.map((action) => (
                  <span key={action} className="badge-gold text-xs px-2 py-1 rounded-full">
                    {action}
                  </span>
                ))}
              </div>
              <div className="syngh-table overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Module</th>
                        <th className="text-center">View</th>
                        <th className="text-center">Create</th>
                        <th className="text-center">Edit</th>
                        <th className="text-center">Delete</th>
                        <th className="text-center">Approve</th>
                        <th className="text-center">Export</th>
                      </tr>
                    </thead>
                    <tbody>
                      {modules.map((mod) => {
                        const hasAccess = allowedModules.includes(mod);
                        const perms = roleDef?.permissions[mod];
                        return (
                          <tr key={mod} className={!hasAccess ? "opacity-40" : ""}>
                            <td className="text-sm font-medium">{mod}</td>
                            <td className="text-center">{perms?.view ? <i className="ri-check-line text-syngh-success" /> : <i className="ri-close-line text-syngh-textDark" />}</td>
                            <td className="text-center">{perms?.create ? <i className="ri-check-line text-syngh-success" /> : <i className="ri-close-line text-syngh-textDark" />}</td>
                            <td className="text-center">{perms?.edit ? <i className="ri-check-line text-syngh-success" /> : <i className="ri-close-line text-syngh-textDark" />}</td>
                            <td className="text-center">{perms?.delete ? <i className="ri-check-line text-syngh-success" /> : <i className="ri-close-line text-syngh-textDark" />}</td>
                            <td className="text-center">{perms?.approve ? <i className="ri-check-line text-syngh-success" /> : <i className="ri-close-line text-syngh-textDark" />}</td>
                            <td className="text-center">{perms?.export ? <i className="ri-check-line text-syngh-success" /> : <i className="ri-close-line text-syngh-textDark" />}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "login-history" && (
            <div className="syngh-table overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th>Login Time</th>
                      <th>Logout Time</th>
                      <th>IP Address</th>
                      <th>Device</th>
                      <th>Browser</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userLogs.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-sm text-syngh-textMuted">
                          <i className="ri-inbox-line text-2xl mb-2 block" /> No login history found.
                        </td>
                      </tr>
                    )}
                    {userLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="text-sm whitespace-nowrap">{log.loginTime}</td>
                        <td className="text-sm whitespace-nowrap">{log.logoutTime || "—"}</td>
                        <td className="text-sm font-mono">{log.ipAddress}</td>
                        <td className="text-sm">{log.device}</td>
                        <td className="text-sm">{log.browser}</td>
                        <td>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            log.status === "success" ? "badge-success" : log.status === "failed" ? "badge-warning" : "badge-danger"
                          }`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="syngh-table overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th>Date/Time</th>
                      <th>Module</th>
                      <th>Action</th>
                      <th>Record</th>
                      <th>Old Value</th>
                      <th>New Value</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userActivities.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-sm text-syngh-textMuted">
                          <i className="ri-inbox-line text-2xl mb-2 block" /> No activity logs found.
                        </td>
                      </tr>
                    )}
                    {userActivities.map((log) => (
                      <tr key={log.id}>
                        <td className="text-sm whitespace-nowrap">{log.dateTime}</td>
                        <td className="text-sm text-syngh-gold">{log.module}</td>
                        <td className="text-sm">{log.action}</td>
                        <td className="text-sm font-medium">{log.record}</td>
                        <td className="text-sm text-syngh-textMuted">{log.oldValue}</td>
                        <td className="text-sm text-syngh-success">{log.newValue}</td>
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
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="px-6 py-4 border-t border-syngh-border flex flex-wrap gap-2">
          <button onClick={() => onEdit(user)} className="syngh-btn-secondary text-sm px-3 py-2">
            <i className="ri-edit-line mr-1" /> Edit
          </button>
          <button onClick={() => onResetPassword(user)} className="syngh-btn-secondary text-sm px-3 py-2">
            <i className="ri-lock-password-line mr-1" /> Reset Password
          </button>
          <button onClick={() => onChangeRole(user)} className="syngh-btn-secondary text-sm px-3 py-2">
            <i className="ri-shield-user-line mr-1" /> Change Role
          </button>
          {user.status === "active" ? (
            <button onClick={() => onDeactivate(user)} className="syngh-btn-secondary text-sm px-3 py-2">
              <i className="ri-pause-circle-line mr-1" /> Deactivate
            </button>
          ) : (
            <button onClick={() => onActivate(user)} className="syngh-btn-success text-sm px-3 py-2">
              <i className="ri-play-circle-line mr-1" /> Activate
            </button>
          )}
        </div>
      </div>
    </div>
  );
}