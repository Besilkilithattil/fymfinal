import { useState } from "react";
import type { SaasPlan } from "@/mocks/saasPlans";
import { moduleLabels, moduleIcons, planBillingHistory, planActivityLogs } from "@/mocks/saasPlans";

interface PlanDetailModalProps {
  open: boolean;
  onClose: () => void;
  plan: SaasPlan | null;
  onEdit: (plan: SaasPlan) => void;
  onClone: (plan: SaasPlan) => void;
  onAssign: (plan: SaasPlan) => void;
  onDeactivate: (plan: SaasPlan) => void;
}

const tabs = [
  { id: "overview", label: "Overview", icon: "ri-information-line" },
  { id: "modules", label: "Modules", icon: "ri-apps-line" },
  { id: "limits", label: "Limits", icon: "ri-settings-3-line" },
  { id: "gyms", label: "Assigned Gyms", icon: "ri-building-line" },
  { id: "billing", label: "Billing History", icon: "ri-bill-line" },
  { id: "activity", label: "Activity Logs", icon: "ri-shield-check-line" },
];

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);
};

export default function PlanDetailModal({ open, onClose, plan, onEdit, onClone, onAssign, onDeactivate }: PlanDetailModalProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [gymSearch, setGymSearch] = useState("");

  if (!open || !plan) return null;

  const billingHistory = planBillingHistory.filter((b) => b.planId === plan.id);
  const activityLogs = planActivityLogs.filter((a) => a.planId === plan.id);
  const filteredGyms = plan.gyms.filter((g) =>
    g.gymName.toLowerCase().includes(gymSearch.toLowerCase()) ||
    g.owner.toLowerCase().includes(gymSearch.toLowerCase())
  );

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      active: "badge-success",
      inactive: "badge-muted",
      trial: "badge-warning",
      expired: "badge-danger",
      suspended: "badge-danger",
      paid: "badge-success",
      pending: "badge-warning",
      overdue: "badge-danger",
    };
    return map[status] || "badge-muted";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-5xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-vip-crown-line text-syngh-gold text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{plan.name}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-syngh-textMuted">{plan.planCode}</span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(plan.status)}`}>
                  {plan.status}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium badge-gold">
                  {plan.planType}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onAssign(plan)} className="syngh-btn-secondary text-xs px-3 py-1.5">
              <i className="ri-building-line mr-1" /> Assign
            </button>
            <button onClick={() => onEdit(plan)} className="syngh-btn-secondary text-xs px-3 py-1.5">
              <i className="ri-edit-line mr-1" /> Edit
            </button>
            <button onClick={() => onClone(plan)} className="syngh-btn-secondary text-xs px-3 py-1.5">
              <i className="ri-file-copy-line mr-1" /> Clone
            </button>
            <button onClick={() => onDeactivate(plan)} className="syngh-btn-secondary text-xs px-3 py-1.5 text-syngh-warning border-syngh-warning/30">
              <i className="ri-pause-circle-line mr-1" /> {plan.status === "active" ? "Deactivate" : "Activate"}
            </button>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
              <i className="ri-close-line text-lg" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4 border-b border-syngh-border">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`syngh-tab ${activeTab === tab.id ? "active" : ""}`}
              >
                <span className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                  <i className={`${tab.icon} text-sm`} />
                </span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Monthly Price</p>
                  <p className="text-xl font-bold text-syngh-gold">{formatPeso(plan.monthlyPrice)}</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Annual Price</p>
                  <p className="text-xl font-bold text-syngh-gold">{formatPeso(plan.annualPrice)}</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Total Gyms</p>
                  <p className="text-xl font-bold text-white">{plan.totalGyms}</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Total Revenue</p>
                  <p className="text-xl font-bold text-syngh-success">{formatPeso(plan.totalRevenue)}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Setup Fee</p>
                  <p className="text-sm font-semibold text-white">{formatPeso(plan.setupFee)}</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Free Trial</p>
                  <p className="text-sm font-semibold text-white">{plan.freeTrialDays} days</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Grace Period</p>
                  <p className="text-sm font-semibold text-white">{plan.graceDays} days</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Billing Type</p>
                  <p className="text-sm font-semibold text-white capitalize">{plan.billingType}</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Created</p>
                  <p className="text-sm font-semibold text-white">{plan.createdAt}</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Last Updated</p>
                  <p className="text-sm font-semibold text-white">{plan.updatedAt}</p>
                </div>
              </div>

              <div className="syngh-card-3d p-4">
                <p className="text-xs text-syngh-textMuted mb-2">Description</p>
                <p className="text-sm text-white leading-relaxed">{plan.description}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-3">Quarterly Price</p>
                  <p className="text-sm font-semibold text-white">{formatPeso(plan.quarterlyPrice)}</p>
                  <p className="text-xs text-syngh-textDark mt-1">Save {formatPeso(plan.monthlyPrice * 3 - plan.quarterlyPrice)} vs monthly</p>
                </div>
                <div className="syngh-card-3d p-4">
                  <p className="text-xs text-syngh-textMuted mb-3">Semi-Annual Price</p>
                  <p className="text-sm font-semibold text-white">{formatPeso(plan.semiAnnualPrice)}</p>
                  <p className="text-xs text-syngh-textDark mt-1">Save {formatPeso(plan.monthlyPrice * 6 - plan.semiAnnualPrice)} vs monthly</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "modules" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {Object.entries(moduleLabels).map(([key, label]) => {
                const enabled = plan.modules[key];
                return (
                  <div
                    key={key}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all
                      ${enabled
                        ? "bg-syngh-gold/10 border-syngh-gold/25"
                        : "bg-syngh-bg/50 border-syngh-border opacity-50"
                      }
                    `}
                  >
                    <span className={`w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 ${enabled ? "bg-syngh-gold/10 text-syngh-gold" : "bg-syngh-border text-syngh-textDark"}`}>
                      <i className={`${moduleIcons[key]} text-sm`} />
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium truncate ${enabled ? "text-syngh-gold" : "text-syngh-textMuted"}`}>{label}</p>
                      <p className="text-[10px] text-syngh-textDark">{enabled ? "Enabled" : "Disabled"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "limits" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {Object.entries(plan.limits).map(([key, value]) => {
                const limitLabels: Record<string, string> = {
                  maxMembers: "Max Members",
                  maxStaff: "Max Staff",
                  maxUsers: "Max Users",
                  maxBranches: "Max Branches",
                  maxProducts: "Max Products",
                  storageGB: "Storage (GB)",
                  smsCredits: "SMS Credits",
                  emailCredits: "Email Credits",
                  whatsAppCredits: "WhatsApp Credits",
                  apiRequests: "API Requests",
                };
                const limitIcons: Record<string, string> = {
                  maxMembers: "ri-team-line",
                  maxStaff: "ri-user-settings-line",
                  maxUsers: "ri-group-line",
                  maxBranches: "ri-building-2-line",
                  maxProducts: "ri-archive-line",
                  storageGB: "ri-hard-drive-2-line",
                  smsCredits: "ri-message-3-line",
                  emailCredits: "ri-mail-line",
                  whatsAppCredits: "ri-whatsapp-line",
                  apiRequests: "ri-code-box-line",
                };
                return (
                  <div key={key} className="syngh-card-3d p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-gold/10 text-syngh-gold">
                        <i className={`${limitIcons[key]} text-sm`} />
                      </span>
                      <p className="text-xs text-syngh-textMuted">{limitLabels[key]}</p>
                    </div>
                    <p className="text-xl font-bold text-white">{value.toLocaleString()}</p>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "gyms" && (
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="relative flex-1 max-w-sm">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-search-line text-sm" />
                  </span>
                  <input
                    type="text"
                    value={gymSearch}
                    onChange={(e) => setGymSearch(e.target.value)}
                    placeholder="Search gyms..."
                    className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm"
                  />
                </div>
              </div>
              <div className="syngh-table overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th>Gym Name</th>
                      <th>Owner</th>
                      <th>Plan Status</th>
                      <th>Billing Status</th>
                      <th>Start Date</th>
                      <th>Renewal Date</th>
                      <th>Monthly Revenue</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGyms.length === 0 && (
                      <tr>
                        <td colSpan={8} className="text-center py-8 text-sm text-syngh-textMuted">
                          No gyms assigned to this plan.
                        </td>
                      </tr>
                    )}
                    {filteredGyms.map((gym) => (
                      <tr key={gym.gymId}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-gold/10 text-syngh-gold">
                              <i className="ri-building-line text-xs" />
                            </div>
                            <span className="text-sm font-medium">{gym.gymName}</span>
                          </div>
                        </td>
                        <td className="text-sm text-syngh-textMuted">{gym.owner}</td>
                        <td>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusBadge(gym.planStatus)}`}>
                            {gym.planStatus}
                          </span>
                        </td>
                        <td>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusBadge(gym.billingStatus)}`}>
                            {gym.billingStatus}
                          </span>
                        </td>
                        <td className="text-sm text-syngh-textMuted">{gym.startDate}</td>
                        <td className="text-sm text-syngh-textMuted">{gym.renewalDate}</td>
                        <td className="text-sm font-semibold text-syngh-gold">{formatPeso(gym.monthlyRevenue)}</td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button className="syngh-btn-icon view" title="View Gym">
                              <i className="ri-eye-line text-xs" />
                            </button>
                            <button className="syngh-btn-icon edit" title="Edit Assignment">
                              <i className="ri-edit-line text-xs" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "billing" && (
            <div className="syngh-table overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Gym</th>
                    <th>Amount</th>
                    <th>Cycle</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {billingHistory.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-sm text-syngh-textMuted">No billing history found.</td>
                    </tr>
                  )}
                  {billingHistory.map((bill) => (
                    <tr key={bill.id}>
                      <td className="text-sm text-syngh-textMuted">{bill.date}</td>
                      <td className="text-sm font-medium">{bill.gymName}</td>
                      <td className="text-sm font-semibold text-syngh-gold">{formatPeso(bill.amount)}</td>
                      <td className="text-sm text-syngh-textMuted">{bill.cycle}</td>
                      <td>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusBadge(bill.status)}`}>
                          {bill.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="syngh-table overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-sm text-syngh-textMuted">No activity logs found.</td>
                    </tr>
                  )}
                  {activityLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="text-sm text-syngh-textMuted">{log.date}</td>
                      <td className="text-sm font-medium">{log.user}</td>
                      <td>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium badge-gold">
                          {log.action}
                        </span>
                      </td>
                      <td className="text-sm text-syngh-textMuted">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}