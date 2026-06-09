import { useState } from "react";
import type { RoleDefinition } from "@/mocks/internalUsers";
import { roleDefinitions, modules, roleColors, roleIcons } from "@/mocks/internalUsers";

interface RolesTabProps {
  onEditRole?: (role: RoleDefinition) => void;
}

export default function RolesTab({ onEditRole }: RolesTabProps) {
  const [selectedRole, setSelectedRole] = useState<string>("Main Super Admin");
  const [subTab, setSubTab] = useState<"roles" | "permissions" | "access">("roles");
  const role = roleDefinitions.find((r) => r.name === selectedRole);

  return (
    <div className="space-y-4">
      {/* Sub Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(["roles", "permissions", "access"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setSubTab(t)}
            className={`syngh-tab ${subTab === t ? "active" : ""}`}
          >
            {t === "roles" && <i className="ri-team-line mr-1.5" />}
            {t === "permissions" && <i className="ri-shield-check-line mr-1.5" />}
            {t === "access" && <i className="ri-global-line mr-1.5" />}
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {subTab === "roles" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roleDefinitions.map((r) => (
            <div
              key={r.id}
              onClick={() => setSelectedRole(r.name)}
              className={`syngh-card p-4 cursor-pointer transition-all ${selectedRole === r.name ? "ring-2 ring-syngh-gold/40" : ""}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${roleColors[r.name] || "badge-muted"}`}>
                  <i className={`${roleIcons[r.name] || "ri-user-line"} text-lg`} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{r.name}</h3>
                  <p className="text-xs text-syngh-textMuted">{r.userCount} user{r.userCount > 1 ? "s" : ""}</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted leading-relaxed">{r.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${r.canDelete ? "badge-success" : "badge-muted"}`}>
                  Can Delete
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${r.canManageUsers ? "badge-success" : "badge-muted"}`}>
                  Manage Users
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${r.canChangeOwnership ? "badge-success" : "badge-muted"}`}>
                  Change Ownership
                </span>
              </div>
              {onEditRole && !r.isDefault && (
                <button
                  onClick={(e) => { e.stopPropagation(); onEditRole(r); }}
                  className="mt-3 text-xs text-syngh-gold hover:underline"
                >
                  <i className="ri-edit-line mr-1" /> Edit Role
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === "permissions" && role && (
        <div className="space-y-4">
          <div className="syngh-card p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${roleColors[role.name] || "badge-muted"}`}>
                <i className={`${roleIcons[role.name] || "ri-user-line"} text-lg`} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{role.name} — Permissions</h3>
                <p className="text-xs text-syngh-textMuted">{role.description}</p>
              </div>
            </div>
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
                    const perms = role.permissions[mod];
                    const hasAny = perms?.view || perms?.create || perms?.edit || perms?.delete || perms?.approve || perms?.export;
                    return (
                      <tr key={mod} className={!hasAny ? "opacity-40" : ""}>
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

      {subTab === "access" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roleDefinitions.map((r) => (
            <div key={r.id} className="syngh-card p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${roleColors[r.name] || "badge-muted"}`}>
                  <i className={`${roleIcons[r.name] || "ri-user-line"} text-lg`} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{r.name}</h3>
                  <p className="text-xs text-syngh-textMuted">{r.userCount} users</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-syngh-textMuted uppercase tracking-wider">Allowed Modules</p>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(r.permissions)
                    .filter(([, p]) => p.view)
                    .map(([mod]) => (
                      <span key={mod} className="badge-gold text-[10px] px-2 py-0.5 rounded-full">
                        {mod}
                      </span>
                    ))}
                </div>
                <p className="text-xs text-syngh-textMuted uppercase tracking-wider mt-3">Allowed Actions</p>
                <div className="flex flex-wrap gap-1">
                  {["view", "create", "edit", "delete", "approve", "export"].map((action) => {
                    const hasAction = Object.values(r.permissions).some((p) => p[action as keyof typeof p]);
                    return hasAction ? (
                      <span key={action} className="badge-success text-[10px] px-2 py-0.5 rounded-full capitalize">
                        {action}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}