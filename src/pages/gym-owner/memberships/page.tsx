import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import PlanFormModal, { PlanFormData } from "./components/PlanFormModal";
import {
  planSalesPerformance,
  addonSalesPerformance,
  revenueByPlan,
  addonRevenueByPlan,
  mainPlanDetails,
  addOnPlanDetails,
  planInsights,
  planColors,
} from "@/mocks/planAnalytics";
import { planMaster, auditTrail } from "@/mocks/settings";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from "recharts";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatNumber = (num: number) => {
  return new Intl.NumberFormat("en-PH").format(num);
};

const warningMessages: Record<string, string> = {
  notFreezable: "This plan is not eligible for membership freeze.",
  freezeDaysExceeded: "Freeze days exceed the maximum allowed for this plan.",
  freezeCountExceeded: "Maximum freeze requests already used.",
  missingDoc: "Please upload required supporting document.",
  roleNotAllowed: "You do not have permission to request or approve this action.",
  notTransferable: "This plan is not eligible for membership transfer.",
  transferCountExceeded: "Maximum transfer limit already used.",
  transferFeeUnpaid: "Transfer fee must be paid before completion.",
  missingIdProof: "Please upload ID proof for both members.",
};

const confirmationMessages: Record<string, string> = {
  freezeEligible: "This plan is eligible for membership freeze.",
  transferEligible: "This plan is eligible for membership transfer.",
  freezeApproved: "Freeze request meets all plan rules.",
  transferApproved: "Transfer request meets all plan rules.",
};

interface WarningBoxProps {
  message: string;
}

const WarningBox = ({ message }: WarningBoxProps) => (
  <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
    <i className="ri-error-warning-line mt-0.5 flex-shrink-0" />
    <span>{message}</span>
  </div>
);

const ConfirmBox = ({ message }: { message: string }) => (
  <div className="flex items-start gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
    <i className="ri-check-double-line mt-0.5 flex-shrink-0" />
    <span>{message}</span>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-3 shadow-lg">
        <p className="text-sm font-semibold text-white mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-xs mb-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-syngh-textMuted">{entry.name}:</span>
            <span className="text-white font-medium">
              {entry.name?.includes("Revenue") || typeof entry.value === "number" && entry.value > 10000
                ? formatPeso(entry.value)
                : formatNumber(entry.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// Convert existing plan data to PlanFormData
const convertToPlanFormData = (plan: any): PlanFormData => {
  const durationMatch = plan.duration?.match(/^(\d+)\s*(Day|Days|Month|Months)$/);
  const durationValue = durationMatch ? parseInt(durationMatch[1]) : 6;
  const durationType: "Days" | "Months" | "Custom" =
    plan.duration?.includes("Day") ? "Days" :
    plan.duration?.includes("Month") ? "Months" : "Custom";

  const fs = plan.freezeSettings || {};
  const ts = plan.transferSettings || {};
  const payment = plan.paymentOptions || {};

  // Derive monthly amount from payment options or plan
  const monthlyAmount = payment.monthlyAmount || 0;
  const numberOfMonthlyPayments = payment.numberOfMonthlyPayments || 3;
  const enableMonthlyPayment = payment.enableMonthlyPayment ?? monthlyAmount > 0;
  const enableOneTimePayment = payment.enableOneTimePayment ?? true;

  // Calculate one-time prices
  const oneTimeRegularPrice = payment.oneTimeRegularPrice || payment.finalOneTimePrice || plan.price || 0;
  const finalOneTimePrice = payment.finalOneTimePrice || plan.price || 0;
  let oneTimeDiscountType: "Percent" | "Fixed" = "Percent";
  let oneTimeDiscountValue = 0;
  if (oneTimeRegularPrice > 0 && finalOneTimePrice < oneTimeRegularPrice) {
    const saved = oneTimeRegularPrice - finalOneTimePrice;
    const pct = Math.round((saved / oneTimeRegularPrice) * 100);
    if (pct > 0 && Math.abs(saved - Math.round(oneTimeRegularPrice * pct / 100)) < 2) {
      oneTimeDiscountType = "Percent";
      oneTimeDiscountValue = pct;
    } else {
      oneTimeDiscountType = "Fixed";
      oneTimeDiscountValue = saved;
    }
  }

  return {
    name: plan.name || "",
    type: plan.type === "Add-on" ? "Add-on" : "Main",
    category: plan.category || "Membership",
    description: plan.description || "",
    status: plan.status === "Inactive" ? "Inactive" : "Active",
    durationType,
    durationValue,
    startRule: "Immediate",
    // Dual payment options
    enableMonthlyPayment,
    monthlyAmount,
    numberOfMonthlyPayments,
    enableOneTimePayment,
    oneTimeRegularPrice,
    oneTimeDiscountType,
    oneTimeDiscountValue,
    finalOneTimePrice,
    setupFee: plan.setupFee || 0,
    tax: plan.tax?.toString() || "12",
    discountAllowed: true,
    showInAdmin: plan.status !== "Inactive",
    showInMemberApp: plan.status !== "Inactive",
    showInKiosk: plan.status !== "Inactive",
    showInWebsite: plan.status !== "Inactive",
    adminPaymentModes: ["Cash", "GCash", "Maya", "Bank", "Card"],
    memberAppPayment: ["Credit Card"],
    kioskPayment: ["Credit Card"],
    enableRecurringCard: false,
    freezable: fs.freezable || false,
    maxFreezeDays: fs.maxFreezeDaysPerRequest || 15,
    maxFreezeRequests: fs.maxFreezeRequests || 1,
    transferable: ts.transferable || false,
    transferFee: ts.transferFee || 0,
    maxTransferCount: ts.maxTransferCount || 1,
    enableFreebies: false,
    freebies: [
      { id: "bodyMeasurement", label: "Body Measurement", type: "service", enabled: false, quantity: 1, expiry: 30, redeemByQR: false },
      { id: "dietPlan", label: "Diet Plan", type: "service", enabled: false, quantity: 1, expiry: 90, redeemByQR: false },
      { id: "workoutPlan", label: "Workout Plan", type: "service", enabled: false, quantity: 1, expiry: 90, redeemByQR: false },
      { id: "shaker", label: "Shaker", type: "product", enabled: false, quantity: 1, expiry: 30, redeemByQR: true },
      { id: "gymBag", label: "Gym Bag", type: "product", enabled: false, quantity: 1, expiry: 30, redeemByQR: true },
      { id: "ptSessions", label: "PT Sessions", type: "addon", enabled: false, quantity: 2, expiry: 30, redeemByQR: false },
      { id: "groupxSessions", label: "GroupX Sessions", type: "addon", enabled: false, quantity: 4, expiry: 30, redeemByQR: false },
      { id: "lockerDays", label: "Locker Days", type: "addon", enabled: false, quantity: 30, expiry: 30, redeemByQR: false },
      { id: "productCoupon", label: "Product Coupon", type: "product", enabled: false, quantity: 1, expiry: 60, redeemByQR: true },
    ],
  };
};

export default function MembershipsPage() {
  const { openModal } = useSharedModals();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);
  const [editFormData, setEditFormData] = useState<PlanFormData | undefined>(undefined);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [confirmations, setConfirmations] = useState<string[]>([]);
  const [auditLog, setAuditLog] = useState<any[]>([...auditTrail]);
  const [mainPlans, setMainPlans] = useState([...mainPlanDetails]);
  const [addonPlans, setAddonPlans] = useState([...addOnPlanDetails]);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const openEdit = (plan: any) => {
    const master = planMaster.find((p) => p.name === plan.name);
    const fullPlan = { ...plan, ...master };
    setEditingPlan(fullPlan);
    setEditFormData(convertToPlanFormData(fullPlan));
    setWarnings([]);
    setConfirmations([]);
    setShowEditModal(true);
  };

  const validateRules = (form: PlanFormData) => {
    const newWarnings: string[] = [];
    const newConfs: string[] = [];

    if (!form.freezable) newWarnings.push(warningMessages.notFreezable);
    else newConfs.push(confirmationMessages.freezeEligible);

    if (form.freezable && form.maxFreezeDays > 60) {
      newWarnings.push(warningMessages.freezeDaysExceeded);
    }

    if (form.freezable && form.maxFreezeRequests === 0) {
      newWarnings.push(warningMessages.freezeCountExceeded);
    }

    if (!form.transferable) newWarnings.push(warningMessages.notTransferable);
    else newConfs.push(confirmationMessages.transferEligible);

    if (form.transferable && form.maxTransferCount === 0) {
      newWarnings.push(warningMessages.transferCountExceeded);
    }

    if (form.transferable && form.transferFee > 0) {
      newWarnings.push(warningMessages.transferFeeUnpaid);
    }

    if (form.freezable && form.maxFreezeDays <= 60 && form.maxFreezeRequests > 0) {
      newConfs.push(confirmationMessages.freezeApproved);
    }

    if (form.transferable && form.maxTransferCount > 0) {
      newConfs.push(confirmationMessages.transferApproved);
    }

    setWarnings(newWarnings);
    setConfirmations(newConfs);
  };

  const addAuditLog = (action: string, module: string, oldValue: string, newValue: string) => {
    const entry = {
      id: auditLog.length + 1,
      user: "Carlos Reyes",
      role: "Owner",
      action,
      module,
      oldValue,
      newValue,
      ip: "203.177.12.45",
      dateTime: new Date().toISOString().replace("T", " ").slice(0, 19),
    };
    setAuditLog((prev) => [entry, ...prev]);
  };

  const handleAddPlan = (data: PlanFormData) => {
    const durationStr = data.durationType === "Custom" ? "Custom" : `${data.durationValue} ${data.durationType}`;
    const newPlan = {
      id: Math.max(...mainPlans.map((p) => p.id), ...addonPlans.map((p) => p.id)) + 1,
      name: data.name,
      type: data.type,
      duration: durationStr,
      price: data.finalOneTimePrice,
      salesThisMonth: 0,
      salesLast6Months: 0,
      revenue: 0,
      activeMembers: 0,
      renewalRate: 0,
      status: data.status,
      color: "#D4AF37",
      paymentOptions: {
        enableMonthlyPayment: data.enableMonthlyPayment,
        monthlyAmount: data.monthlyAmount,
        numberOfMonthlyPayments: data.numberOfMonthlyPayments,
        enableOneTimePayment: data.enableOneTimePayment,
        oneTimeRegularPrice: data.oneTimeRegularPrice,
        finalOneTimePrice: data.finalOneTimePrice,
        oneTimeDiscountValue: data.oneTimeDiscountValue,
      },
    };

    if (data.type === "Add-on") {
      setAddonPlans((prev) => [...prev, newPlan]);
    } else {
      setMainPlans((prev) => [...prev, newPlan]);
    }

    addAuditLog("Created", "Plan Master", "-", `${data.name} (${data.type})`);
    setShowAddModal(false);
    showToast(`Plan "${data.name}" created successfully`);
  };

  const handleEditPlan = (data: PlanFormData) => {
    const durationStr = data.durationType === "Custom" ? "Custom" : `${data.durationValue} ${data.durationType}`;
    const updatePlan = (plans: typeof mainPlans) =>
      plans.map((p) =>
        p.name === editingPlan?.name
          ? {
              ...p,
              name: data.name,
              type: data.type,
              duration: durationStr,
              price: data.finalOneTimePrice,
              status: data.status,
              paymentOptions: {
                enableMonthlyPayment: data.enableMonthlyPayment,
                monthlyAmount: data.monthlyAmount,
                numberOfMonthlyPayments: data.numberOfMonthlyPayments,
                enableOneTimePayment: data.enableOneTimePayment,
                oneTimeRegularPrice: data.oneTimeRegularPrice,
                finalOneTimePrice: data.finalOneTimePrice,
                oneTimeDiscountValue: data.oneTimeDiscountValue,
              },
            }
          : p
      );

    setMainPlans((prev) => updatePlan(prev));
    setAddonPlans((prev) => updatePlan(prev));

    validateRules(data);
    addAuditLog("Updated", "Plan Master", editingPlan?.name || "", `${data.name} details updated`);
    setShowEditModal(false);
    setEditingPlan(null);
    setEditFormData(undefined);
    setWarnings([]);
    setConfirmations([]);
    showToast(`Plan "${data.name}" updated successfully`);
  };

  const activeMainPlans = mainPlans.filter((p) => p.status === "Active");
  const activeAddonPlans = addonPlans.filter((p) => p.status === "Active");

  return (
    <GymOwnerLayout
      title="Memberships"
      subtitle="Manage membership plans and pricing"
      headerActions={
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all whitespace-nowrap"
        >
          <i className="ri-add-line" />
          Add Plan
        </button>
      }
    >
      <div className="space-y-6">
        {/* Toast */}
        {toast && (
          <div className={`fixed top-4 right-4 z-[60] px-4 py-3 rounded-lg border text-sm font-medium shadow-lg transition-all ${toast.type === "success" ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"}`}>
            <div className="flex items-center gap-2">
              <i className={toast.type === "success" ? "ri-check-line" : "ri-error-warning-line"} />
              {toast.message}
            </div>
          </div>
        )}

        {/* Top Insights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="syngh-kpi-premium gold">
            <div className="flex items-start justify-between mb-3">
              <div className="icon-box gold">
                <i className="ri-trophy-line text-base" />
              </div>
              <span className="badge-success text-xs px-2 py-0.5 rounded-full">
                +{planInsights.bestSellingPlan.trend}%
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{planInsights.bestSellingPlan.name}</h3>
            <p className="text-sm text-syngh-textMuted">Best Selling Plan This Month</p>
            <p className="text-xs text-syngh-textDark mt-1">{planInsights.bestSellingPlan.sales} new sales</p>
          </div>

          <div className="syngh-kpi-premium danger">
            <div className="flex items-start justify-between mb-3">
              <div className="icon-box danger">
                <i className="ri-arrow-down-line text-base" />
              </div>
              <span className="badge-danger text-xs px-2 py-0.5 rounded-full">
                {planInsights.lowestSellingPlan.trend}%
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{planInsights.lowestSellingPlan.name}</h3>
            <p className="text-sm text-syngh-textMuted">Lowest Selling Plan This Month</p>
            <p className="text-xs text-syngh-textDark mt-1">{planInsights.lowestSellingPlan.sales} new sales</p>
          </div>

          <div className="syngh-kpi-premium gold">
            <div className="flex items-start justify-between mb-3">
              <div className="icon-box gold">
                <i className="ri-coins-line text-base" />
              </div>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{planInsights.highestRevenuePlan.name}</h3>
            <p className="text-sm text-syngh-textMuted">Highest Revenue Plan</p>
            <p className="text-xs text-syngh-textDark mt-1">{formatPeso(planInsights.highestRevenuePlan.revenue)} this month</p>
          </div>

          <div className="syngh-kpi-premium success">
            <div className="flex items-start justify-between mb-3">
              <div className="icon-box success">
                <i className="ri-refresh-line text-base" />
              </div>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{planInsights.renewalRate}%</h3>
            <p className="text-sm text-syngh-textMuted">Plan Renewal Rate</p>
            <p className="text-xs text-syngh-textDark mt-1">Across all active plans</p>
          </div>

          <div className="syngh-kpi-premium info">
            <div className="flex items-start justify-between mb-3">
              <div className="icon-box info">
                <i className="ri-add-circle-line text-base" />
              </div>
              <span className="badge-success text-xs px-2 py-0.5 rounded-full">
                +{planInsights.addonSalesTrend}%
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{planInsights.addonSalesThisMonth}</h3>
            <p className="text-sm text-syngh-textMuted">Addon Sales This Month</p>
            <p className="text-xs text-syngh-textDark mt-1">All add-on plans combined</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Plan Sales Performance */}
          <div className="syngh-card-elevated p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                <i className="ri-bar-chart-grouped-line text-syngh-gold" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Plan Sales Performance</h3>
                <p className="text-xs text-syngh-textMuted">Last 6 Months</p>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={planSalesPerformance} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                  <XAxis dataKey="month" tick={{ fill: "var(--syngh-text-muted)", fontSize: 12 }} axisLine={{ stroke: "var(--syngh-border)" }} />
                  <YAxis tick={{ fill: "var(--syngh-text-muted)", fontSize: 12 }} axisLine={{ stroke: "var(--syngh-border)" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "var(--syngh-text-muted)" }} />
                  <Bar dataKey="Basic" fill={planColors.Basic} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Standard" fill={planColors.Standard} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Premium" fill={planColors.Premium} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="VIP" fill={planColors.VIP} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revenue by Plan */}
          <div className="syngh-card-elevated p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                <i className="ri-line-chart-line text-syngh-gold" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Revenue by Plan</h3>
                <p className="text-xs text-syngh-textMuted">Last 6 Months</p>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueByPlan} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                  <XAxis dataKey="month" tick={{ fill: "var(--syngh-text-muted)", fontSize: 12 }} axisLine={{ stroke: "var(--syngh-border)" }} />
                  <YAxis tick={{ fill: "var(--syngh-text-muted)", fontSize: 12 }} axisLine={{ stroke: "var(--syngh-border)" }} tickFormatter={(v) => `\u20b1${(v / 1000000).toFixed(1)}M`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "var(--syngh-text-muted)" }} />
                  <Area type="monotone" dataKey="Basic" stackId="1" stroke={planColors.Basic} fill={planColors.Basic} fillOpacity={0.3} strokeWidth={2} />
                  <Area type="monotone" dataKey="Standard" stackId="1" stroke={planColors.Standard} fill={planColors.Standard} fillOpacity={0.3} strokeWidth={2} />
                  <Area type="monotone" dataKey="Premium" stackId="1" stroke={planColors.Premium} fill={planColors.Premium} fillOpacity={0.3} strokeWidth={2} />
                  <Area type="monotone" dataKey="VIP" stackId="1" stroke={planColors.VIP} fill={planColors.VIP} fillOpacity={0.3} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Addon Sales Performance */}
          <div className="syngh-card-elevated p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                <i className="ri-bar-chart-grouped-line text-syngh-gold" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Addon Sales Performance</h3>
                <p className="text-xs text-syngh-textMuted">Last 6 Months</p>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={addonSalesPerformance} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                  <XAxis dataKey="month" tick={{ fill: "var(--syngh-text-muted)", fontSize: 12 }} axisLine={{ stroke: "var(--syngh-border)" }} />
                  <YAxis tick={{ fill: "var(--syngh-text-muted)", fontSize: 12 }} axisLine={{ stroke: "var(--syngh-border)" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "var(--syngh-text-muted)" }} />
                  <Bar dataKey="Personal Training" fill={planColors["Personal Training"]} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="GroupX" fill={planColors.GroupX} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Locker" fill={planColors.Locker} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Towel Service" fill={planColors["Towel Service"]} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Nutrition Coaching" fill={planColors["Nutrition Coaching"]} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Premium Coaching" fill={planColors["Premium Coaching"]} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Addon Revenue */}
          <div className="syngh-card-elevated p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                <i className="ri-line-chart-line text-syngh-gold" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Addon Revenue</h3>
                <p className="text-xs text-syngh-textMuted">Last 6 Months</p>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={addonRevenueByPlan} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                  <XAxis dataKey="month" tick={{ fill: "var(--syngh-text-muted)", fontSize: 12 }} axisLine={{ stroke: "var(--syngh-border)" }} />
                  <YAxis tick={{ fill: "var(--syngh-text-muted)", fontSize: 12 }} axisLine={{ stroke: "var(--syngh-border)" }} tickFormatter={(v) => `\u20b1${(v / 1000000).toFixed(1)}M`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "var(--syngh-text-muted)" }} />
                  <Area type="monotone" dataKey="Personal Training" stackId="1" stroke={planColors["Personal Training"]} fill={planColors["Personal Training"]} fillOpacity={0.3} strokeWidth={2} />
                  <Area type="monotone" dataKey="GroupX" stackId="1" stroke={planColors.GroupX} fill={planColors.GroupX} fillOpacity={0.3} strokeWidth={2} />
                  <Area type="monotone" dataKey="Locker" stackId="1" stroke={planColors.Locker} fill={planColors.Locker} fillOpacity={0.3} strokeWidth={2} />
                  <Area type="monotone" dataKey="Towel Service" stackId="1" stroke={planColors["Towel Service"]} fill={planColors["Towel Service"]} fillOpacity={0.3} strokeWidth={2} />
                  <Area type="monotone" dataKey="Nutrition Coaching" stackId="1" stroke={planColors["Nutrition Coaching"]} fill={planColors["Nutrition Coaching"]} fillOpacity={0.3} strokeWidth={2} />
                  <Area type="monotone" dataKey="Premium Coaching" stackId="1" stroke={planColors["Premium Coaching"]} fill={planColors["Premium Coaching"]} fillOpacity={0.3} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Main Membership Plans Table */}
        <div className="syngh-card-elevated overflow-hidden">
          <div className="px-5 py-4 border-b border-syngh-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                <i className="ri-vip-crown-line text-syngh-gold" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Main Membership Plans</h3>
                <p className="text-xs text-syngh-textMuted">{activeMainPlans.length} active plans</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
                  <th className="text-left px-4 py-3 font-semibold">Plan Name</th>
                  <th className="text-left px-4 py-3 font-semibold">Type</th>
                  <th className="text-left px-4 py-3 font-semibold">Duration</th>
                  <th className="text-left px-4 py-3 font-semibold">Sales This Month</th>
                  <th className="text-left px-4 py-3 font-semibold">Sales Last 6 Months</th>
                  <th className="text-left px-4 py-3 font-semibold">Revenue</th>
                  <th className="text-left px-4 py-3 font-semibold">Active Members</th>
                  <th className="text-left px-4 py-3 font-semibold">Renewal Rate</th>
                  <th className="text-left px-4 py-3 font-semibold">Status</th>
                  <th className="text-left px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mainPlans.map((plan) => {
                  const master = planMaster.find((p) => p.name === plan.name);
                  const isInactive = plan.status === "Inactive";
                  return (
                    <tr key={plan.id} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center rounded-lg border" style={{ backgroundColor: `${plan.color}15`, borderColor: `${plan.color}30`, color: plan.color }}>
                            <i className="ri-vip-crown-line text-sm" />
                          </div>
                          <span className="text-white font-medium">{plan.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-syngh-textMuted">{plan.type}</td>
                      <td className="px-4 py-3 text-syngh-textMuted">{plan.duration}</td>
                      <td className="px-4 py-3 text-white font-medium">{plan.salesThisMonth}</td>
                      <td className="px-4 py-3 text-syngh-textMuted">{plan.salesLast6Months}</td>
                      <td className="px-4 py-3 text-syngh-gold font-medium">{formatPeso(plan.revenue)}</td>
                      <td className="px-4 py-3 text-white font-medium">{plan.activeMembers}</td>
                      <td className="px-4 py-3">
                        <span className="text-white font-medium">{plan.renewalRate}%</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-md text-xs border ${plan.status === "Active" ? "badge-success" : "badge-muted"}`}>
                          {plan.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(plan)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer"
                          >
                            <i className="ri-edit-line text-sm" />
                          </button>
                          <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-red-400 transition-colors cursor-pointer">
                            <i className="ri-delete-bin-line text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add-on Plans Table */}
        <div className="syngh-card-elevated overflow-hidden">
          <div className="px-5 py-4 border-b border-syngh-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                <i className="ri-add-circle-line text-syngh-gold" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Add-on Plans</h3>
                <p className="text-xs text-syngh-textMuted">{activeAddonPlans.length} active add-ons</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
                  <th className="text-left px-4 py-3 font-semibold">Plan Name</th>
                  <th className="text-left px-4 py-3 font-semibold">Type</th>
                  <th className="text-left px-4 py-3 font-semibold">Duration</th>
                  <th className="text-left px-4 py-3 font-semibold">Sales This Month</th>
                  <th className="text-left px-4 py-3 font-semibold">Sales Last 6 Months</th>
                  <th className="text-left px-4 py-3 font-semibold">Revenue</th>
                  <th className="text-left px-4 py-3 font-semibold">Active Members</th>
                  <th className="text-left px-4 py-3 font-semibold">Renewal Rate</th>
                  <th className="text-left px-4 py-3 font-semibold">Status</th>
                  <th className="text-left px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {addonPlans.map((plan) => {
                  const isInactive = plan.status === "Inactive";
                  return (
                    <tr key={plan.id} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center rounded-lg border" style={{ backgroundColor: `${plan.color}15`, borderColor: `${plan.color}30`, color: plan.color }}>
                            <i className="ri-add-circle-line text-sm" />
                          </div>
                          <span className="text-white font-medium">{plan.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-syngh-textMuted">{plan.type}</td>
                      <td className="px-4 py-3 text-syngh-textMuted">{plan.duration}</td>
                      <td className="px-4 py-3 text-white font-medium">{plan.salesThisMonth}</td>
                      <td className="px-4 py-3 text-syngh-textMuted">{plan.salesLast6Months}</td>
                      <td className="px-4 py-3 text-syngh-gold font-medium">{formatPeso(plan.revenue)}</td>
                      <td className="px-4 py-3 text-white font-medium">{plan.activeMembers}</td>
                      <td className="px-4 py-3">
                        <span className="text-white font-medium">{plan.renewalRate}%</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-md text-xs border ${plan.status === "Active" ? "badge-success" : "badge-muted"}`}>
                          {plan.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(plan)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer"
                          >
                            <i className="ri-edit-line text-sm" />
                          </button>
                          <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-red-400 transition-colors cursor-pointer">
                            <i className="ri-delete-bin-line text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Log Section */}
        <div className="syngh-card-elevated overflow-hidden">
          <div className="px-4 py-3 border-b border-syngh-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Plan Master Audit Log</h3>
            <span className="text-xs text-syngh-textMuted">{auditLog.filter((a) => a.module === "Plan Master").length} entries</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
                  <th className="text-left px-4 py-3">User</th>
                  <th className="text-left px-4 py-3">Action</th>
                  <th className="text-left px-4 py-3">Old Value</th>
                  <th className="text-left px-4 py-3">New Value</th>
                  <th className="text-left px-4 py-3">Date Time</th>
                </tr>
              </thead>
              <tbody>
                {auditLog.filter((a) => a.module === "Plan Master").slice(0, 5).map((a) => (
                  <tr key={a.id} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                    <td className="px-4 py-3 text-white font-medium">{a.user}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs border ${a.action === "Created" ? "bg-green-500/10 text-green-400 border-green-500/20" : a.action === "Deleted" ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"}`}>{a.action}</span>
                    </td>
                    <td className="px-4 py-3 text-syngh-textMuted text-xs max-w-[120px] truncate">{a.oldValue}</td>
                    <td className="px-4 py-3 text-syngh-gold text-xs max-w-[120px] truncate">{a.newValue}</td>
                    <td className="px-4 py-3 text-syngh-textMuted text-xs">{a.dateTime}</td>
                  </tr>
                ))}
                {auditLog.filter((a) => a.module === "Plan Master").length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-sm text-syngh-textMuted">No plan master audit entries yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Plan Modal */}
      <PlanFormModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddPlan}
        mode="add"
      />

      {/* Edit Plan Modal */}
      <PlanFormModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingPlan(null);
          setEditFormData(undefined);
          setWarnings([]);
          setConfirmations([]);
        }}
        onSave={handleEditPlan}
        initialData={editFormData}
        mode="edit"
        planName={editingPlan?.name}
      />
    </GymOwnerLayout>
  );
}