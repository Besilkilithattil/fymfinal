import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { dataScopeRules, gymRestrictedModules } from "@/mocks/tenantData";
import { rolePermissionMatrix } from "@/mocks/auditActivity";

export default function PermissionsPage() {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [gymOwnerGym, setGymOwnerGym] = useState<any>(null);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("gymOwnerGym");
      if (stored) setGymOwnerGym(JSON.parse(stored));
    } catch { void 0; }
  }, []);

  const invoicePermissions = [
    { role: "Gym Owner", view: true, create: true, edit: true, delete: true, approve: true, export: true, color: "#D4AF37" },
    { role: "Manager", view: true, create: true, edit: true, delete: false, approve: true, export: true, color: "#16A34A" },
    { role: "Receptionist", view: true, create: true, edit: false, delete: false, approve: false, export: false, color: "#2563EB" },
    { role: "Trainer", view: false, create: false, edit: false, delete: false, approve: false, export: false, color: "#9333EA" },
    { role: "Accountant", view: true, create: true, edit: true, delete: false, approve: true, export: true, color: "#EA580C" },
    { role: "Cafe Staff", view: false, create: false, edit: false, delete: false, approve: false, export: false, color: "#0891B2" },
  ];

  return (
    <GymOwnerLayout
      title="Permissions & Data Scope"
      subtitle="Multi-tenant security rules and data access policies"
    >
      <div className="space-y-6">
        {/* Current Gym Info */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: "rgba(212, 175, 55, 0.06)", border: "1px solid rgba(212, 175, 55, 0.12)" }}>
          <div className="w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.2)" }}>
            <i className="ri-building-2-line text-lg" style={{ color: "#D4AF37" }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>
              Current Data Scope: <span style={{ color: "#D4AF37" }}>{gymOwnerGym?.name || "No Gym"}</span>
            </p>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>
              Gym ID: {gymOwnerGym?.id ? String(gymOwnerGym.id) : "N/A"} · All data you see is restricted to this gym only
            </p>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-md flex-shrink-0" style={{ background: "rgba(220, 38, 38, 0.08)", border: "1px solid rgba(220, 38, 38, 0.15)" }}>
            <i className="ri-lock-line text-xs" style={{ color: "#EF4444" }} />
            <span className="text-xs font-medium whitespace-nowrap" style={{ color: "#EF4444" }}>Locked</span>
          </div>
        </div>

        {/* Invoice Permissions */}
        <div className="syngh-card-elevated p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
              <i className="ri-bill-line text-lg" style={{ color: "#D4AF37" }} />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Invoice Permissions</h2>
              <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>Who can view, edit, create, delete, approve, or export invoices</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-syngh-border">
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Role</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-3 py-3">View</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-3 py-3">Create</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-3 py-3">Edit</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-3 py-3">Delete</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-3 py-3">Approve</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-3 py-3">Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {invoicePermissions.map((perm) => (
                  <tr key={perm.role} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: perm.color }} />
                        <span className="text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{perm.role}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      {perm.view ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-success/10"><i className="ri-check-line text-xs text-syngh-success" /></span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-textDark/10"><i className="ri-close-line text-xs text-syngh-textDark" /></span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {perm.create ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-success/10"><i className="ri-check-line text-xs text-syngh-success" /></span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-textDark/10"><i className="ri-close-line text-xs text-syngh-textDark" /></span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {perm.edit ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-success/10"><i className="ri-check-line text-xs text-syngh-success" /></span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-textDark/10"><i className="ri-close-line text-xs text-syngh-textDark" /></span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {perm.delete ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-success/10"><i className="ri-check-line text-xs text-syngh-success" /></span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-textDark/10"><i className="ri-close-line text-xs text-syngh-textDark" /></span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {perm.approve ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-success/10"><i className="ri-check-line text-xs text-syngh-success" /></span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-textDark/10"><i className="ri-close-line text-xs text-syngh-textDark" /></span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {perm.export ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-success/10"><i className="ri-check-line text-xs text-syngh-success" /></span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-syngh-textDark/10"><i className="ri-close-line text-xs text-syngh-textDark" /></span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 p-3 rounded-lg" style={{ background: "rgba(212, 175, 55, 0.04)", border: "1px solid rgba(212, 175, 55, 0.1)" }}>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>
              <i className="ri-information-line mr-1 text-syngh-gold" />
              <strong style={{ color: "var(--syngh-text)" }}>Edit History:</strong> Every invoice edit is automatically logged with the editor's name, role, timestamp, changed fields, old/new values, and reason. Gym Owner and Manager can view all edit history. Accountants can edit invoices but cannot delete them.
            </p>
          </div>
        </div>

        {/* Data Scope Rules */}
        <div className="syngh-card-elevated p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
              <i className="ri-shield-check-line text-lg" style={{ color: "#D4AF37" }} />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Data Scope Rules</h2>
              <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>Who can see what data across the platform</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dataScopeRules.map((rule) => {
              const isActive = activeRole === rule.role;
              return (
                <button
                  key={rule.role}
                  onClick={() => setActiveRole(isActive ? null : rule.role)}
                  className="text-left p-4 rounded-xl transition-all border"
                  style={{
                    background: isActive ? `${rule.color}08` : "var(--syngh-card)",
                    borderColor: isActive ? `${rule.color}40` : "var(--syngh-border)",
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0"
                      style={{ background: `${rule.color}10`, border: `1px solid ${rule.color}30` }}
                    >
                      <i className={`${rule.icon} text-lg`} style={{ color: rule.color }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>{rule.role}</p>
                      <p className="text-[11px]" style={{ color: rule.color }}>{rule.scope}</p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--syngh-text-muted)" }}>{rule.description}</p>
                  {isActive && (
                    <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--syngh-border)" }}>
                      <p className="text-[11px] font-medium" style={{ color: rule.color }}>
                        <i className="ri-information-line mr-1" /> This role cannot access data outside their scope
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Restricted Modules */}
        <div className="syngh-card-elevated p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: "rgba(220, 38, 38, 0.08)", border: "1px solid rgba(220, 38, 38, 0.15)" }}>
              <i className="ri-lock-line text-lg" style={{ color: "#EF4444" }} />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Gym-Restricted Modules</h2>
              <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>These modules filter data by gym_id automatically</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {gymRestrictedModules.map((mod) => (
              <div
                key={mod.module}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}
              >
                <div className="w-9 h-9 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
                  <i className={`${mod.icon} text-base`} style={{ color: "#D4AF37" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{mod.module}</p>
                  <p className="text-[11px]" style={{ color: "var(--syngh-text-muted)" }}>Restricted to {gymOwnerGym?.name || "current gym"}</p>
                </div>
                <i className="ri-lock-line text-sm flex-shrink-0" style={{ color: "#EF4444" }} />
              </div>
            ))}
          </div>
        </div>

        {/* Security Rules Summary */}
        <div className="syngh-card-elevated p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: "rgba(37, 99, 235, 0.08)", border: "1px solid rgba(37, 99, 235, 0.15)" }}>
              <i className="ri-file-list-3-line text-lg" style={{ color: "#2563EB" }} />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Security Rules Summary</h2>
              <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>Core multi-tenant security policies</p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { rule: "Super Admin can see all gyms", scope: "Global", icon: "ri-global-line", color: "#D4AF37" },
              { rule: "Gym Owner can see only own gym", scope: "Gym Only", icon: "ri-building-line", color: "#16A34A" },
              { rule: "Manager/Staff can see only assigned gym", scope: "Gym Only", icon: "ri-shield-user-line", color: "#2563EB" },
              { rule: "Trainer can see only assigned members in assigned gym", scope: "Members Only", icon: "ri-user-star-line", color: "#9333EA" },
              { rule: "Cafe Staff can see only POS data of assigned gym", scope: "POS Only", icon: "ri-cup-line", color: "#EA580C" },
              { rule: "Member can see only own data from enrolled gym", scope: "Self Only", icon: "ri-user-line", color: "#0891B2" },
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: `${item.color}10`, border: `1px solid ${item.color}30` }}>
                  <i className={`${item.icon} text-sm`} style={{ color: item.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{item.rule}</p>
                </div>
                <span className="px-2 py-1 rounded-md text-[10px] font-medium flex-shrink-0" style={{ background: `${item.color}10`, color: item.color, border: `1px solid ${item.color}30` }}>
                  {item.scope}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Developer Notes */}
        <div className="syngh-card-elevated p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: "rgba(220, 38, 38, 0.08)", border: "1px solid rgba(220, 38, 38, 0.15)" }}>
              <i className="ri-code-box-line text-lg" style={{ color: "#EF4444" }} />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Developer Notes — Multi-Tenant Security</h2>
              <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>Implementation guidelines for all pages, forms, reports, and APIs</p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { note: "Every page, form, report, table, search, chart, and dashboard card must filter data by logged-in gym_id.", priority: "Critical", color: "#EF4444" },
              { note: "All database queries must include WHERE gym_id = :current_gym_id clause.", priority: "Critical", color: "#EF4444" },
              { note: "API endpoints must validate gym_id against the user's allowed scope before returning data.", priority: "Critical", color: "#EF4444" },
              { note: "Super Admin views use JOIN with gyms table to filter by tenant when switching.", priority: "High", color: "#F59E0B" },
              { note: "Multi-branch owner can only switch between branches under the same company_id.", priority: "High", color: "#F59E0B" },
              { note: "Session tokens must include gym_id and user role scope.", priority: "High", color: "#F59E0B" },
              { note: "Cross-tenant data leakage must be tested on every new feature.", priority: "High", color: "#F59E0B" },
              { note: "Member portal must validate gym_id matches the member's enrolled gym.", priority: "Medium", color: "#2563EB" },
              { note: "Reports should never show data from multiple gyms unless explicitly scoped by Super Admin.", priority: "Medium", color: "#2563EB" },
              { note: "Export functions must include gym_id in the filename for auditability.", priority: "Medium", color: "#2563EB" },
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 mt-0.5" style={{ background: `${item.color}10`, border: `1px solid ${item.color}30` }}>
                  <i className="ri-error-warning-line text-sm" style={{ color: item.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm" style={{ color: "var(--syngh-text)" }}>{item.note}</p>
                </div>
                <span className="px-2 py-1 rounded-md text-[10px] font-medium flex-shrink-0" style={{ background: `${item.color}10`, color: item.color, border: `1px solid ${item.color}30` }}>
                  {item.priority}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Empty State Example */}
        <div className="syngh-card-elevated p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: "rgba(107, 114, 128, 0.08)", border: "1px solid rgba(107, 114, 128, 0.15)" }}>
              <i className="ri-inbox-line text-lg" style={{ color: "#6B7280" }} />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Empty State Example</h2>
              <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>How to show "No records found for this gym"</p>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3 py-8 rounded-xl" style={{ background: "var(--syngh-bg)", border: "1px dashed var(--syngh-border)" }}>
            <div className="w-14 h-14 flex items-center justify-center rounded-xl" style={{ background: "rgba(107, 114, 128, 0.08)", border: "1px solid rgba(107, 114, 128, 0.15)" }}>
              <i className="ri-inbox-line text-2xl" style={{ color: "#6B7280" }} />
            </div>
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>No records found for this gym</p>
            <p className="text-xs text-center max-w-xs" style={{ color: "var(--syngh-text-muted)" }}>
              Data is filtered by gym ID: {gymOwnerGym?.id ? String(gymOwnerGym.id) : "N/A"}. If you believe this is incorrect, contact your administrator.
            </p>
          </div>
        </div>
      </div>
    </GymOwnerLayout>
  );
}