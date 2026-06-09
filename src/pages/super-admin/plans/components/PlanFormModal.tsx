import { useState, useEffect } from "react";
import type { SaasPlan } from "@/mocks/saasPlans";
import { defaultModules, moduleLabels, moduleIcons, defaultLimits } from "@/mocks/saasPlans";
import { useActivityLogStatic } from "@/hooks/useActivityLog";

interface PlanFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (plan: SaasPlan) => void;
  plan?: SaasPlan | null;
  applyToExisting?: boolean;
}

const planTypeOptions = [
  { value: "basic", label: "Basic" },
  { value: "standard", label: "Standard" },
  { value: "premium", label: "Premium" },
  { value: "enterprise", label: "Enterprise" },
];

const billingTypeOptions = [
  { value: "recurring", label: "Recurring" },
  { value: "one-time", label: "One Time" },
  { value: "freemium", label: "Freemium" },
];

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export default function PlanFormModal({ open, onClose, onSave, plan }: PlanFormModalProps) {
  const { logAction } = useActivityLogStatic();
  const isEdit = !!plan;
  const [applyToExisting, setApplyToExisting] = useState(false);
  const [form, setForm] = useState<Partial<SaasPlan>>({
    name: "",
    planCode: "",
    description: "",
    status: "active",
    planType: "standard",
    billingType: "recurring",
    monthlyPrice: 0,
    quarterlyPrice: 0,
    semiAnnualPrice: 0,
    annualPrice: 0,
    setupFee: 0,
    freeTrialDays: 14,
    graceDays: 7,
    modules: { ...defaultModules },
    limits: { ...defaultLimits },
  });

  useEffect(() => {
    if (plan) {
      setForm({ ...plan });
      setApplyToExisting(false);
    } else {
      setForm({
        name: "",
        planCode: "",
        description: "",
        status: "active",
        planType: "standard",
        billingType: "recurring",
        monthlyPrice: 0,
        quarterlyPrice: 0,
        semiAnnualPrice: 0,
        annualPrice: 0,
        setupFee: 0,
        freeTrialDays: 14,
        graceDays: 7,
        modules: { ...defaultModules },
        limits: { ...defaultLimits },
      });
      setApplyToExisting(false);
    }
  }, [plan, open]);

  if (!open) return null;

  const handleChange = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleLimitChange = (field: keyof typeof defaultLimits, value: number) => {
    setForm((prev) => ({
      ...prev,
      limits: { ...(prev.limits || defaultLimits), [field]: value },
    }));
  };

  const handleModuleToggle = (key: string) => {
    setForm((prev) => ({
      ...prev,
      modules: {
        ...(prev.modules || defaultModules),
        [key]: !(prev.modules || defaultModules)[key],
      },
    }));
  };

  const handleSave = () => {
    if (!form.name || !form.planCode) return;
    const savedPlan: SaasPlan = {
      ...(plan || {}),
      ...form,
      id: plan?.id || `PLAN-${Date.now().toString(36).toUpperCase()}`,
      createdAt: plan?.createdAt || new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
      totalGyms: plan?.totalGyms || 0,
      totalRevenue: plan?.totalRevenue || 0,
      gyms: plan?.gyms || [],
      modules: form.modules || defaultModules,
      limits: form.limits || defaultLimits,
    } as SaasPlan;
    onSave(savedPlan);
    logAction("Plans", isEdit ? "Update" : "Create", savedPlan.name, applyToExisting ? "Applied to existing gyms" : "New plan only");
    onClose();
  };

  const currentModules = form.modules || defaultModules;
  const currentLimits = form.limits || defaultLimits;

  const activeModuleCount = Object.values(currentModules).filter(Boolean).length;
  const totalModules = Object.keys(currentModules).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className={`${isEdit ? "ri-edit-line" : "ri-add-line"} text-syngh-gold text-lg`} />
            </div>
            <h2 className="text-lg font-semibold text-white">{isEdit ? "Edit Plan" : "Create New Plan"}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <i className="ri-information-line text-syngh-gold" /> Plan Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Plan Name <span className="text-syngh-danger">*</span></label>
                <input
                  type="text"
                  value={form.name || ""}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. Pro"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Plan Code <span className="text-syngh-danger">*</span></label>
                <input
                  type="text"
                  value={form.planCode || ""}
                  onChange={(e) => handleChange("planCode", e.target.value.toUpperCase())}
                  placeholder="e.g. PRO"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Status</label>
                <select
                  value={form.status || "active"}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                >
                  {statusOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Description</label>
                <textarea
                  value={form.description || ""}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Describe this plan..."
                  rows={2}
                  maxLength={500}
                  className="w-full px-3 py-2 syngh-input-3d text-sm resize-none"
                />
                <p className="text-xs text-syngh-textMuted text-right mt-1">{(form.description || "").length}/500</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Plan Type</label>
                <select
                  value={form.planType || "standard"}
                  onChange={(e) => handleChange("planType", e.target.value)}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                >
                  {planTypeOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Billing Type</label>
                <select
                  value={form.billingType || "recurring"}
                  onChange={(e) => handleChange("billingType", e.target.value)}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                >
                  {billingTypeOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Setup Fee</label>
                <input
                  type="number"
                  value={form.setupFee || 0}
                  onChange={(e) => handleChange("setupFee", Number(e.target.value))}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <i className="ri-money-dollar-circle-line text-syngh-gold" /> Pricing
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Monthly Price</label>
                <input
                  type="number"
                  value={form.monthlyPrice || 0}
                  onChange={(e) => handleChange("monthlyPrice", Number(e.target.value))}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Quarterly Price</label>
                <input
                  type="number"
                  value={form.quarterlyPrice || 0}
                  onChange={(e) => handleChange("quarterlyPrice", Number(e.target.value))}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Semi-Annual Price</label>
                <input
                  type="number"
                  value={form.semiAnnualPrice || 0}
                  onChange={(e) => handleChange("semiAnnualPrice", Number(e.target.value))}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Annual Price</label>
                <input
                  type="number"
                  value={form.annualPrice || 0}
                  onChange={(e) => handleChange("annualPrice", Number(e.target.value))}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Free Trial Days</label>
                <input
                  type="number"
                  value={form.freeTrialDays || 0}
                  onChange={(e) => handleChange("freeTrialDays", Number(e.target.value))}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Grace Days</label>
                <input
                  type="number"
                  value={form.graceDays || 0}
                  onChange={(e) => handleChange("graceDays", Number(e.target.value))}
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                />
              </div>
            </div>
          </div>

          {/* Modules */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <i className="ri-apps-line text-syngh-gold" /> Module Access
              </h3>
              <span className="text-xs text-syngh-textMuted">{activeModuleCount} of {totalModules} enabled</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {Object.entries(moduleLabels).map(([key, label]) => {
                const enabled = currentModules[key];
                return (
                  <button
                    key={key}
                    onClick={() => handleModuleToggle(key)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border text-sm transition-all duration-200 text-left
                      ${enabled
                        ? "bg-syngh-gold/10 border-syngh-gold/30 text-syngh-gold"
                        : "bg-syngh-bg border-syngh-border text-syngh-textMuted hover:border-syngh-border-light"
                      }
                    `}
                  >
                    <span className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                      <i className={`${moduleIcons[key]} text-sm`} />
                    </span>
                    <span className="truncate">{label}</span>
                    <span className={`ml-auto w-4 h-4 flex items-center justify-center rounded-full flex-shrink-0 ${enabled ? "bg-syngh-gold text-white" : "bg-syngh-border text-syngh-textDark"}`}>
                      <i className={`${enabled ? "ri-check-line" : "ri-close-line"} text-xs`} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Limits */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <i className="ri-settings-3-line text-syngh-gold" /> Usage Limits
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {Object.entries(currentLimits).map(([key, value]) => {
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
                return (
                  <div key={key}>
                    <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">{limitLabels[key]}</label>
                    <input
                      type="number"
                      value={value}
                      onChange={(e) => handleLimitChange(key as keyof typeof defaultLimits, Number(e.target.value))}
                      className="w-full px-3 py-2 syngh-input-3d text-sm"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Apply to existing */}
          {isEdit && (plan?.totalGyms || 0) > 0 && (
            <div className="rounded-xl p-4 border border-syngh-warning/20 bg-syngh-warning/5">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={applyToExisting}
                  onChange={(e) => setApplyToExisting(e.target.checked)}
                  className="w-4 h-4 rounded border-syngh-border accent-syngh-gold"
                />
                <div>
                  <p className="text-sm font-medium text-white">Apply changes to existing gyms</p>
                  <p className="text-xs text-syngh-textMuted">This plan is assigned to {plan?.totalGyms} active gyms. Check to apply all edits to existing subscriptions.</p>
                </div>
              </label>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!form.name || !form.planCode}
            className="px-4 py-2 text-sm syngh-btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <i className="ri-save-line mr-1" /> {isEdit ? "Update Plan" : "Create Plan"}
          </button>
        </div>
      </div>
    </div>
  );
}