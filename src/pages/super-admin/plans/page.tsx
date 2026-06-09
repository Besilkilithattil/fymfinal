import { useState, useMemo, useCallback } from "react";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import { KpiCard } from "@/components/feature/DashboardComponents";
import { saasPlans } from "@/mocks/saasPlans";
import type { SaasPlan } from "@/mocks/saasPlans";
import { useActivityLogStatic } from "@/hooks/useActivityLog";
import PlanFormModal from "./components/PlanFormModal";
import PlanDetailModal from "./components/PlanDetailModal";
import AssignPlanModal from "./components/AssignPlanModal";
import type { GymPlanAssignment } from "./components/AssignPlanModal";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);
};

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    active: "badge-success",
    inactive: "badge-muted",
    basic: "badge-muted",
    standard: "badge-info",
    premium: "badge-gold",
    enterprise: "badge-vip",
  };
  return map[status] || "badge-muted";
};

export default function PlansPage() {
  const { logAction } = useActivityLogStatic();
  const [plans, setPlans] = useState<SaasPlan[]>(saasPlans);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [billingFilter, setBillingFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [kpiFilter, setKpiFilter] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SaasPlan | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteBlockMsg, setDeleteBlockMsg] = useState("");
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const activePlans = plans.filter((p) => p.status === "active");
  const totalPlans = plans.length;
  const activeCount = activePlans.length;
  const subscribedGyms = plans.reduce((sum, p) => sum + p.totalGyms, 0);
  const monthlyRevenue = plans.reduce((sum, p) => sum + p.totalRevenue, 0);
  const trialGyms = plans.reduce((sum, p) => sum + p.gyms.filter((g) => g.planStatus === "trial").length, 0);
  const expiringThisMonth = plans.reduce(
    (sum, p) =>
      sum +
      p.gyms.filter((g) => {
        const renewal = new Date(g.renewalDate);
        const now = new Date();
        return renewal.getMonth() === now.getMonth() && renewal.getFullYear() === now.getFullYear();
      }).length,
    0
  );

  const filteredPlans = useMemo(() => {
    let filtered = plans.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.planCode.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      const matchesType = typeFilter === "all" || p.planType === typeFilter;
      const matchesBilling = billingFilter === "all" || p.billingType === billingFilter;
      return matchesSearch && matchesStatus && matchesType && matchesBilling;
    });

    if (kpiFilter) {
      switch (kpiFilter) {
        case "active":
          filtered = filtered.filter((p) => p.status === "active");
          break;
        case "inactive":
          filtered = filtered.filter((p) => p.status === "inactive");
          break;
        case "basic":
          filtered = filtered.filter((p) => p.planType === "basic");
          break;
        case "standard":
          filtered = filtered.filter((p) => p.planType === "standard");
          break;
        case "premium":
          filtered = filtered.filter((p) => p.planType === "premium");
          break;
        case "enterprise":
          filtered = filtered.filter((p) => p.planType === "enterprise");
          break;
        default:
          break;
      }
    }

    if (dateFilter !== "all") {
      const now = new Date();
      filtered = filtered.filter((p) => {
        const created = new Date(p.createdAt);
        const diff = now.getTime() - created.getTime();
        const days = diff / (1000 * 60 * 60 * 24);
        switch (dateFilter) {
          case "today":
            return days <= 1;
          case "7days":
            return days <= 7;
          case "month":
            return now.getMonth() === created.getMonth() && now.getFullYear() === created.getFullYear();
          case "custom":
            return true;
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [plans, search, statusFilter, typeFilter, billingFilter, dateFilter, kpiFilter]);

  const handleKpiClick = (filter: string | null) => {
    setKpiFilter((prev) => (prev === filter ? null : filter));
  };

  const handleView = (plan: SaasPlan) => {
    setSelectedPlan(plan);
    setShowDetailModal(true);
    setOpenDropdown(null);
  };

  const handleEdit = (plan: SaasPlan) => {
    setSelectedPlan(plan);
    setShowFormModal(true);
    setOpenDropdown(null);
  };

  const handleClone = (plan: SaasPlan) => {
    const cloned: SaasPlan = {
      ...plan,
      id: `PLAN-${Date.now().toString(36).toUpperCase()}`,
      planCode: `${plan.planCode}-COPY`,
      name: `${plan.name} (Copy)`,
      status: "inactive",
      totalGyms: 0,
      totalRevenue: 0,
      gyms: [],
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };
    setPlans((prev) => [...prev, cloned]);
    logAction("Plans", "Clone", plan.name, `Cloned as ${cloned.name}`);
    showToast(`Plan "${plan.name}" cloned successfully`, "success");
    setOpenDropdown(null);
  };

  const handleAssign = (plan: SaasPlan) => {
    setSelectedPlan(plan);
    setShowAssignModal(true);
    setOpenDropdown(null);
  };

  const handleDeactivate = (plan: SaasPlan) => {
    const newStatus = plan.status === "active" ? "inactive" : "active";
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? { ...p, status: newStatus as "active" | "inactive" } : p)));
    logAction("Plans", newStatus === "active" ? "Activate" : "Deactivate", plan.name, `Status changed to ${newStatus}`);
    showToast(`Plan "${plan.name}" ${newStatus === "active" ? "activated" : "deactivated"}`, newStatus === "active" ? "success" : "warning");
    setOpenDropdown(null);
  };

  const handleDelete = (plan: SaasPlan) => {
    if (plan.totalGyms > 0) {
      setDeleteBlockMsg(`This plan is assigned to ${plan.totalGyms} active gym${plan.totalGyms > 1 ? "s" : ""}. Deactivate instead.`);
      setShowDeleteConfirm(true);
      setOpenDropdown(null);
      return;
    }
    setPlans((prev) => prev.filter((p) => p.id !== plan.id));
    logAction("Plans", "Delete", plan.name, "Plan deleted permanently");
    showToast(`Plan "${plan.name}" deleted`, "success");
    setOpenDropdown(null);
  };

  const handleSavePlan = (plan: SaasPlan) => {
    setPlans((prev) => {
      const exists = prev.find((p) => p.id === plan.id);
      if (exists) {
        return prev.map((p) => (p.id === plan.id ? plan : p));
      }
      return [...prev, plan];
    });
    showToast(`Plan "${plan.name}" ${exists ? "updated" : "created"}`, "success");
  };

  const exists = selectedPlan ? plans.find((p) => p.id === selectedPlan.id) : undefined;

  const handleAssignConfirm = (assignment: GymPlanAssignment) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id !== selectedPlan?.id) return p;
        const newGym = {
          gymId: assignment.gymId,
          gymName: assignment.gymName,
          owner: "",
          planStatus: "active" as const,
          billingStatus: "pending" as const,
          startDate: assignment.effectiveDate,
          renewalDate: assignment.effectiveDate,
          monthlyRevenue: assignment.priceOverride || selectedPlan?.monthlyPrice || 0,
          billingCycle: assignment.billingCycle as "monthly" | "quarterly" | "semi-annual" | "annual",
          priceOverride: assignment.priceOverride,
          discount: assignment.discount,
        };
        const gymExists = p.gyms.find((g) => g.gymId === assignment.gymId);
        const updatedGyms = gymExists
          ? p.gyms.map((g) => (g.gymId === assignment.gymId ? newGym : g))
          : [...p.gyms, newGym];
        return {
          ...p,
          gyms: updatedGyms,
          totalGyms: updatedGyms.length,
          totalRevenue: updatedGyms.reduce((sum, g) => sum + g.monthlyRevenue, 0),
        };
      })
    );
    showToast(`Plan assigned to ${assignment.gymName}`, "success");
  };

  const exportData = (format: string) => {
    const data = filteredPlans.map((p) => ({
      "Plan Name": p.name,
      "Plan Code": p.planCode,
      "Type": p.planType,
      "Status": p.status,
      "Billing": p.billingType,
      "Monthly": p.monthlyPrice,
      "Annual": p.annualPrice,
      "Gyms": p.totalGyms,
      "Revenue": p.totalRevenue,
      "Created": p.createdAt,
    }));
    if (format === "excel") {
      const csv = [
        Object.keys(data[0]).join(","),
        ...data.map((row) => Object.values(row).join(",")),
      ].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "plans-export.csv";
      a.click();
      URL.revokeObjectURL(url);
    } else {
      showToast("PDF export coming soon", "warning");
    }
    logAction("Plans", "Export", "Plans", `Exported ${filteredPlans.length} plans as ${format}`);
  };

  const headerActions = (
    <button
      onClick={() => { setSelectedPlan(null); setShowFormModal(true); }}
      className="syngh-btn-primary text-sm px-4 py-2"
    >
      <i className="ri-add-line mr-1" /> Create Plan
    </button>
  );

  return (
    <SuperAdminLayout title="Plans Management" subtitle="Create, manage, and assign SaaS plans to gyms" headerActions={headerActions}>
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <KpiCard title="Total Plans" value={totalPlans} icon="ri-vip-crown-line" color="gold" onClick={() => handleKpiClick(null)} />
          <KpiCard title="Active Plans" value={activeCount} icon="ri-checkbox-circle-line" color="success" onClick={() => handleKpiClick("active")} />
          <KpiCard title="Subscribed Gyms" value={subscribedGyms} icon="ri-building-line" color="gold" onClick={() => handleKpiClick(null)} />
          <KpiCard title="Monthly Revenue" value={formatPeso(monthlyRevenue)} icon="ri-wallet-line" color="success" onClick={() => handleKpiClick(null)} />
          <KpiCard title="Trial Gyms" value={trialGyms} icon="ri-time-line" color="warning" onClick={() => handleKpiClick(null)} />
          <KpiCard title="Expiring This Month" value={expiringThisMonth} icon="ri-error-warning-line" color="danger" onClick={() => handleKpiClick(null)} />
        </div>

        {/* Filter Bar */}
        <div className="syngh-filter-bar">
          <div className="flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                  <i className="ri-search-line text-sm" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search plan, code, description..."
                  className="pl-9 pr-4 py-2 syngh-input-3d text-sm w-full sm:w-72"
                />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
                <option value="all">All Types</option>
                <option value="basic">Basic</option>
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="enterprise">Enterprise</option>
              </select>
              <select value={billingFilter} onChange={(e) => setBillingFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
                <option value="all">All Billing</option>
                <option value="recurring">Recurring</option>
                <option value="one-time">One Time</option>
                <option value="freemium">Freemium</option>
              </select>
              <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="7days">Last 7 Days</option>
                <option value="month">This Month</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={() => exportData("excel")} className="syngh-btn-sm">
                <i className="ri-file-excel-line text-sm" /> Excel
              </button>
              <button onClick={() => exportData("pdf")} className="syngh-btn-sm">
                <i className="ri-file-pdf-line text-sm" /> PDF
              </button>
            </div>
          </div>
        </div>

        {/* Plans Table */}
        <div className="syngh-table overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th>Plan Name</th>
                  <th>Plan Type</th>
                  <th>Monthly</th>
                  <th>Annual</th>
                  <th>Total Gyms</th>
                  <th>Total Revenue</th>
                  <th>Modules</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlans.length === 0 && (
                  <tr>
                    <td colSpan={10} className="text-center py-12 text-sm text-syngh-textMuted">
                      <div className="flex flex-col items-center gap-2">
                        <i className="ri-inbox-line text-3xl text-syngh-textDark" />
                        <p>No plans found matching your filters.</p>
                      </div>
                    </td>
                  </tr>
                )}
                {filteredPlans.map((plan) => {
                  const moduleCount = Object.values(plan.modules).filter(Boolean).length;
                  return (
                    <tr key={plan.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex-shrink-0">
                            <i className="ri-vip-crown-line text-syngh-gold text-xs" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{plan.name}</p>
                            <p className="text-xs text-syngh-textDark">{plan.planCode}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusBadge(plan.planType)}`}>
                          {plan.planType}
                        </span>
                      </td>
                      <td className="text-sm font-semibold text-syngh-gold">{formatPeso(plan.monthlyPrice)}</td>
                      <td className="text-sm text-syngh-textMuted">{formatPeso(plan.annualPrice)}</td>
                      <td className="text-sm font-medium">{plan.totalGyms}</td>
                      <td className="text-sm font-semibold text-syngh-success">{formatPeso(plan.totalRevenue)}</td>
                      <td>
                        <span className="text-xs text-syngh-textMuted">{moduleCount} / 22</span>
                      </td>
                      <td>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusBadge(plan.status)}`}>
                          {plan.status}
                        </span>
                      </td>
                      <td className="text-sm text-syngh-textMuted">{plan.createdAt}</td>
                      <td className="text-center relative">
                        <button
                          onClick={() => setOpenDropdown(openDropdown === plan.id ? null : plan.id)}
                          className="members-action-btn"
                        >
                          <i className="ri-more-2-fill text-sm" />
                        </button>
                        {openDropdown === plan.id && (
                          <>
                            <div className="fixed inset-0 z-20" onClick={() => setOpenDropdown(null)} />
                            <div className="members-action-menu right-0 top-full mt-1">
                              <div className="members-action-menu-header">
                                <p className="text-xs font-semibold text-white">{plan.name}</p>
                              </div>
                              <button onClick={() => handleView(plan)} className="members-action-menu-item">
                                <i className="ri-eye-line text-syngh-gold" /> View
                              </button>
                              <button onClick={() => handleEdit(plan)} className="members-action-menu-item">
                                <i className="ri-edit-line text-syngh-gold" /> Edit
                              </button>
                              <button onClick={() => handleClone(plan)} className="members-action-menu-item">
                                <i className="ri-file-copy-line text-syngh-gold" /> Clone
                              </button>
                              <button onClick={() => handleAssign(plan)} className="members-action-menu-item">
                                <i className="ri-building-line text-syngh-gold" /> Assign to Gym
                              </button>
                              <button onClick={() => handleDeactivate(plan)} className="members-action-menu-item">
                                <i className={`${plan.status === "active" ? "ri-pause-circle-line" : "ri-play-circle-line"} text-syngh-warning`} />
                                {plan.status === "active" ? "Deactivate" : "Activate"}
                              </button>
                              <div className="border-t border-syngh-border my-1" />
                              <button onClick={() => handleDelete(plan)} className="members-action-menu-item danger">
                                <i className="ri-delete-bin-line text-syngh-danger" /> Delete
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
            <p className="text-xs text-syngh-textMuted">Showing {filteredPlans.length} of {plans.length} plans</p>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Previous</button>
              <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Next</button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PlanFormModal
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSave={handleSavePlan}
        plan={selectedPlan}
      />

      <PlanDetailModal
        open={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        plan={selectedPlan}
        onEdit={handleEdit}
        onClone={handleClone}
        onAssign={handleAssign}
        onDeactivate={handleDeactivate}
      />

      <AssignPlanModal
        open={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        onAssign={handleAssignConfirm}
        plan={selectedPlan}
      />

      {/* Delete Block Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowDeleteConfirm(false)}>
          <div className="syngh-modal w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-6 py-4 border-b border-syngh-border">
              <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-danger/10 border border-syngh-danger/20">
                <i className="ri-error-warning-line text-syngh-danger text-lg" />
              </div>
              <h2 className="text-lg font-semibold text-white">Cannot Delete</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-syngh-textMuted">{deleteBlockMsg}</p>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end">
              <button onClick={() => setShowDeleteConfirm(false)} className="px-4 py-2 text-sm syngh-btn-primary">
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg syngh-animate-slideInRight"
          style={{
            background: toast.type === "success" ? "rgba(22,163,74,0.08)" : toast.type === "error" ? "rgba(220,38,38,0.08)" : "rgba(245,158,11,0.08)",
            borderColor: toast.type === "success" ? "rgba(22,163,74,0.2)" : toast.type === "error" ? "rgba(220,38,38,0.2)" : "rgba(245,158,11,0.2)",
            color: toast.type === "success" ? "#16A34A" : toast.type === "error" ? "#DC2626" : "#D97706",
          }}
        >
          <i className={`${toast.type === "success" ? "ri-checkbox-circle-line" : toast.type === "error" ? "ri-close-circle-line" : "ri-alert-line"} text-lg`} />
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}
    </SuperAdminLayout>
  );
}