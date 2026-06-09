import { useState, useEffect } from "react";

interface FreebieItem {
  id: string;
  label: string;
  type: "service" | "addon" | "product";
  enabled: boolean;
  quantity: number;
  expiry: number;
  redeemByQR: boolean;
}

export interface PlanFormData {
  name: string;
  type: "Main" | "Add-on";
  category: string;
  description: string;
  status: "Active" | "Inactive";
  durationType: "Days" | "Months" | "Custom";
  durationValue: number;
  startRule: "Immediate" | "After current expiry";
  // Dual payment options
  enableMonthlyPayment: boolean;
  monthlyAmount: number;
  numberOfMonthlyPayments: number;
  enableOneTimePayment: boolean;
  oneTimeRegularPrice: number;
  oneTimeDiscountType: "Percent" | "Fixed";
  oneTimeDiscountValue: number;
  finalOneTimePrice: number;
  setupFee: number;
  tax: string;
  discountAllowed: boolean;
  showInAdmin: boolean;
  showInMemberApp: boolean;
  showInKiosk: boolean;
  showInWebsite: boolean;
  adminPaymentModes: string[];
  memberAppPayment: string[];
  kioskPayment: string[];
  enableRecurringCard: boolean;
  freezable: boolean;
  maxFreezeDays: number;
  maxFreezeRequests: number;
  transferable: boolean;
  transferFee: number;
  maxTransferCount: number;
  enableFreebies: boolean;
  freebies: FreebieItem[];
}

const defaultFreebies: FreebieItem[] = [
  { id: "bodyMeasurement", label: "Body Measurement", type: "service", enabled: false, quantity: 1, expiry: 30, redeemByQR: false },
  { id: "dietPlan", label: "Diet Plan", type: "service", enabled: false, quantity: 1, expiry: 90, redeemByQR: false },
  { id: "workoutPlan", label: "Workout Plan", type: "service", enabled: false, quantity: 1, expiry: 90, redeemByQR: false },
  { id: "shaker", label: "Shaker", type: "product", enabled: false, quantity: 1, expiry: 30, redeemByQR: true },
  { id: "gymBag", label: "Gym Bag", type: "product", enabled: false, quantity: 1, expiry: 30, redeemByQR: true },
  { id: "ptSessions", label: "PT Sessions", type: "addon", enabled: false, quantity: 2, expiry: 30, redeemByQR: false },
  { id: "groupxSessions", label: "GroupX Sessions", type: "addon", enabled: false, quantity: 4, expiry: 30, redeemByQR: false },
  { id: "lockerDays", label: "Locker Days", type: "addon", enabled: false, quantity: 30, expiry: 30, redeemByQR: false },
  { id: "productCoupon", label: "Product Coupon", type: "product", enabled: false, quantity: 1, expiry: 60, redeemByQR: true },
];

const defaultFormData: PlanFormData = {
  name: "",
  type: "Main",
  category: "",
  description: "",
  status: "Active",
  durationType: "Months",
  durationValue: 6,
  startRule: "Immediate",
  enableMonthlyPayment: true,
  monthlyAmount: 0,
  numberOfMonthlyPayments: 3,
  enableOneTimePayment: true,
  oneTimeRegularPrice: 0,
  oneTimeDiscountType: "Percent",
  oneTimeDiscountValue: 0,
  finalOneTimePrice: 0,
  setupFee: 0,
  tax: "12",
  discountAllowed: true,
  showInAdmin: true,
  showInMemberApp: true,
  showInKiosk: true,
  showInWebsite: true,
  adminPaymentModes: ["Cash", "GCash", "Maya", "Bank", "Card"],
  memberAppPayment: ["Credit Card"],
  kioskPayment: ["Credit Card"],
  enableRecurringCard: false,
  freezable: false,
  maxFreezeDays: 15,
  maxFreezeRequests: 1,
  transferable: false,
  transferFee: 0,
  maxTransferCount: 1,
  enableFreebies: false,
  freebies: JSON.parse(JSON.stringify(defaultFreebies)),
};

const paymentModes = ["Cash", "GCash", "Maya", "Bank", "Card"];

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

interface PlanFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: PlanFormData) => void;
  initialData?: PlanFormData;
  mode: "add" | "edit";
  planName?: string;
}

export default function PlanFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode,
  planName,
}: PlanFormModalProps) {
  const [form, setForm] = useState<PlanFormData>(defaultFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeSection, setActiveSection] = useState<string>("basic");

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        const base = {
          ...defaultFormData,
          ...initialData,
          freebies: initialData.freebies?.length
            ? initialData.freebies
            : JSON.parse(JSON.stringify(defaultFreebies)),
        };
        // Auto-sync one-time regular price to monthly total when monthly is enabled
        if (base.enableMonthlyPayment) {
          const monthlyTotal = base.monthlyAmount * base.numberOfMonthlyPayments;
          base.oneTimeRegularPrice = monthlyTotal;
          let final = monthlyTotal;
          if (base.oneTimeDiscountType === "Percent") {
            final = Math.max(0, monthlyTotal * (1 - base.oneTimeDiscountValue / 100));
          } else {
            final = Math.max(0, monthlyTotal - base.oneTimeDiscountValue);
          }
          base.finalOneTimePrice = Math.round(final);
        }
        setForm(base);
      } else {
        setForm(JSON.parse(JSON.stringify(defaultFormData)));
      }
      setErrors({});
      setActiveSection("basic");
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const updateField = <K extends keyof PlanFormData>(key: K, value: PlanFormData[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };

      // Auto-sync one-time regular price to monthly total when monthly payment is enabled
      if (key === "monthlyAmount" || key === "numberOfMonthlyPayments") {
        const monthly = key === "monthlyAmount" ? (value as number) : prev.monthlyAmount;
        const numPayments = key === "numberOfMonthlyPayments" ? (value as number) : prev.numberOfMonthlyPayments;
        const total = monthly * numPayments;
        next.oneTimeRegularPrice = total;
        // Recalculate final one-time price based on current discount
        let final = total;
        if (prev.oneTimeDiscountType === "Percent") {
          final = Math.max(0, total * (1 - prev.oneTimeDiscountValue / 100));
        } else {
          final = Math.max(0, total - prev.oneTimeDiscountValue);
        }
        next.finalOneTimePrice = Math.round(final);
      }

      // Auto-calculate final one-time price when discount changes
      if (key === "oneTimeDiscountType" || key === "oneTimeDiscountValue") {
        const regular = prev.oneTimeRegularPrice;
        const type = key === "oneTimeDiscountType" ? (value as "Percent" | "Fixed") : prev.oneTimeDiscountType;
        const val = key === "oneTimeDiscountValue" ? (value as number) : prev.oneTimeDiscountValue;
        let final = regular;
        if (type === "Percent") {
          final = Math.max(0, regular * (1 - val / 100));
        } else {
          final = Math.max(0, regular - val);
        }
        next.finalOneTimePrice = Math.round(final);
      }
      return next;
    });
    if (errors[key]) {
      setErrors((prev) => {
        const n = { ...prev };
        delete n[key];
        return n;
      });
    }
  };

  const updateFreebie = (id: string, field: keyof FreebieItem, value: any) => {
    setForm((prev) => ({
      ...prev,
      freebies: prev.freebies.map((f) => (f.id === id ? { ...f, [field]: value } : f)),
    }));
  };

  const toggleArrayValue = (field: "adminPaymentModes" | "memberAppPayment" | "kioskPayment", value: string) => {
    setForm((prev) => {
      const arr = prev[field];
      const exists = arr.includes(value);
      return {
        ...prev,
        [field]: exists ? arr.filter((v) => v !== value) : [...arr, value],
      };
    });
  };

  const toggleYesNo = (val: boolean, onChange: (v: boolean) => void) => (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`px-3 py-1.5 rounded-md text-xs border transition-all cursor-pointer whitespace-nowrap ${val ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-syngh-bg text-syngh-textMuted border-syngh-border hover:text-syngh-gold"}`}
      >Yes</button>
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`px-3 py-1.5 rounded-md text-xs border transition-all cursor-pointer whitespace-nowrap ${!val ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-syngh-bg text-syngh-textMuted border-syngh-border hover:text-syngh-gold"}`}
      >No</button>
    </div>
  );

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Plan name is required";
    if (!form.category.trim()) newErrors.category = "Category is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    if (form.durationValue <= 0) newErrors.durationValue = "Duration value must be greater than 0";
    if (form.enableOneTimePayment && form.oneTimeRegularPrice <= 0) newErrors.oneTimeRegularPrice = "Regular price is required for one-time payment";
    if (form.enableMonthlyPayment && form.monthlyAmount <= 0) newErrors.monthlyAmount = "Monthly amount is required for monthly payment";
    if (form.enableMonthlyPayment && form.numberOfMonthlyPayments <= 0) newErrors.numberOfMonthlyPayments = "Number of payments must be at least 1";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave(form);
  };

  const SectionHeader = ({ icon, label, id }: { icon: string; label: string; id: string }) => (
    <button
      type="button"
      onClick={() => setActiveSection(activeSection === id ? "" : id)}
      className="w-full flex items-center justify-between py-3 px-4 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border hover:border-syngh-gold/30 transition-all cursor-pointer"
    >
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 flex items-center justify-center rounded-md bg-syngh-gold/10 border border-syngh-gold/20">
          <i className={`${icon} text-syngh-gold text-sm`} />
        </div>
        <span className="text-sm font-semibold text-syngh-text">{label}</span>
      </div>
      <i className={`ri-arrow-down-s-line text-syngh-textMuted transition-transform ${activeSection === id ? "rotate-180" : ""}`} />
    </button>
  );

  const FieldLabel = ({ label, required }: { label: string; required?: boolean }) => (
    <label className="block text-xs text-syngh-textMuted mb-1.5 font-medium">
      {label}
      {required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  );

  const ErrorText = ({ field }: { field: string }) =>
    errors[field] ? <p className="text-xs text-red-400 mt-1">{errors[field]}</p> : null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-5xl my-4 max-h-[92vh] overflow-y-auto syngh-animate-scaleIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border sticky top-0 bg-syngh-card z-10">
          <div>
            <h2 className="text-lg font-semibold text-syngh-text">
              {mode === "add" ? "Add New Plan" : `Edit Plan — ${planName || ""}`}
            </h2>
            <p className="text-xs text-syngh-textMuted mt-1">
              {mode === "add" ? "Create a new membership or add-on plan" : "Update all plan details, rules, and availability"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Basic Details */}
          <div className="space-y-3">
            <SectionHeader icon="ri-file-list-line" label="Plan Basic Details" id="basic" />
            {activeSection === "basic" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-syngh-border rounded-lg">
                <div className="md:col-span-2">
                  <FieldLabel label="Plan Name" required />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="e.g. Elite Premium"
                    className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  />
                  <ErrorText field="name" />
                </div>
                <div>
                  <FieldLabel label="Plan Type" required />
                  <select
                    value={form.type}
                    onChange={(e) => updateField("type", e.target.value as "Main" | "Add-on")}
                    className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  >
                    <option value="Main">Main Plan</option>
                    <option value="Add-on">Add-on</option>
                  </select>
                </div>
                <div>
                  <FieldLabel label="Category" required />
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    placeholder="e.g. Membership, Wellness, Training"
                    className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  />
                  <ErrorText field="category" />
                </div>
                <div className="md:col-span-2">
                  <FieldLabel label="Description" required />
                  <textarea
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Describe what this plan includes..."
                    rows={3}
                    className="w-full px-3 py-2.5 syngh-input-3d text-sm resize-none"
                  />
                  <ErrorText field="description" />
                </div>
                <div className="md:col-span-2">
                  <FieldLabel label="Status" />
                  <div className="flex items-center gap-3">
                    {toggleYesNo(form.status === "Active", (v) => updateField("status", v ? "Active" : "Inactive"))}
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${form.status === "Active" ? "badge-success" : "badge-muted"}`}>
                      {form.status === "Active" ? "Active — Visible in all channels" : "Inactive — Hidden from renewals, kiosk, app, website"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Duration */}
          <div className="space-y-3">
            <SectionHeader icon="ri-time-line" label="Duration" id="duration" />
            {activeSection === "duration" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-syngh-border rounded-lg">
                <div>
                  <FieldLabel label="Duration Type" />
                  <select
                    value={form.durationType}
                    onChange={(e) => updateField("durationType", e.target.value as "Days" | "Months" | "Custom")}
                    className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  >
                    <option value="Days">Days</option>
                    <option value="Months">Months</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>
                <div>
                  <FieldLabel label="Duration Value" />
                  <input
                    type="number"
                    value={form.durationValue}
                    onChange={(e) => updateField("durationValue", Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  />
                  <ErrorText field="durationValue" />
                </div>
                <div>
                  <FieldLabel label="Start Rule" />
                  <select
                    value={form.startRule}
                    onChange={(e) => updateField("startRule", e.target.value as "Immediate" | "After current expiry")}
                    className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  >
                    <option value="Immediate">Immediate</option>
                    <option value="After current expiry">After current expiry</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Pricing - Dual Payment Options */}
          <div className="space-y-3">
            <SectionHeader icon="ri-coins-line" label="Pricing" id="pricing" />
            {activeSection === "pricing" && (
              <div className="space-y-4 p-4 border border-syngh-border rounded-lg">
                {/* Monthly Payment Option */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 flex items-center justify-center rounded-md bg-syngh-gold/10 border border-syngh-gold/20">
                        <i className="ri-calendar-line text-syngh-gold text-sm" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-syngh-text">Monthly Payment</p>
                        <p className="text-xs text-syngh-textMuted">Allow members to pay in monthly installments</p>
                      </div>
                    </div>
                    {toggleYesNo(form.enableMonthlyPayment, (v) => updateField("enableMonthlyPayment", v))}
                  </div>
                  {form.enableMonthlyPayment && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                      <div>
                        <FieldLabel label="Monthly Amount" required />
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted text-sm">₱</span>
                          <input
                            type="number"
                            value={form.monthlyAmount}
                            onChange={(e) => updateField("monthlyAmount", Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-full pl-8 pr-3 py-2.5 syngh-input-3d text-sm"
                          />
                        </div>
                        <ErrorText field="monthlyAmount" />
                      </div>
                      <div>
                        <FieldLabel label="Number of Payments" required />
                        <input
                          type="number"
                          value={form.numberOfMonthlyPayments}
                          onChange={(e) => updateField("numberOfMonthlyPayments", Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                        />
                        <ErrorText field="numberOfMonthlyPayments" />
                      </div>
                      <div className="flex items-center">
                        <div className="p-3 rounded-lg bg-syngh-bg border border-syngh-border w-full">
                          <p className="text-xs text-syngh-textMuted">Monthly Total</p>
                          <p className="text-sm font-semibold text-syngh-gold">
                            {formatPeso(form.monthlyAmount * form.numberOfMonthlyPayments)}
                          </p>
                          <p className="text-xs text-syngh-textMuted">
                            ₱{formatPeso(form.monthlyAmount)} / month × {form.numberOfMonthlyPayments} payments
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-syngh-border pt-4">
                  {/* One-Time Payment Option */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 flex items-center justify-center rounded-md bg-syngh-gold/10 border border-syngh-gold/20">
                          <i className="ri-money-cny-circle-line text-syngh-gold text-sm" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-syngh-text">One-Time Payment</p>
                          <p className="text-xs text-syngh-textMuted">Allow members to pay full amount upfront with discount</p>
                        </div>
                      </div>
                      {toggleYesNo(form.enableOneTimePayment, (v) => updateField("enableOneTimePayment", v))}
                    </div>
                    {form.enableOneTimePayment && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                          <div>
                            <FieldLabel label="Regular Price" required />
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted text-sm">₱</span>
                              <input
                                type="number"
                                value={form.oneTimeRegularPrice}
                                onChange={(e) => updateField("oneTimeRegularPrice", Math.max(0, parseInt(e.target.value) || 0))}
                                readOnly={form.enableMonthlyPayment}
                                className={`w-full pl-8 pr-3 py-2.5 syngh-input-3d text-sm ${form.enableMonthlyPayment ? "bg-syngh-accent-bg cursor-not-allowed opacity-70" : ""}`}
                              />
                            </div>
                            {form.enableMonthlyPayment && (
                              <p className="text-[10px] text-syngh-textMuted mt-1">
                                <i className="ri-lock-line mr-0.5" />Auto-calculated from Monthly Total
                              </p>
                            )}
                            <ErrorText field="oneTimeRegularPrice" />
                          </div>
                          <div>
                            <FieldLabel label="Discount Type" />
                            <select
                              value={form.oneTimeDiscountType}
                              onChange={(e) => updateField("oneTimeDiscountType", e.target.value as "Percent" | "Fixed")}
                              className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                            >
                              <option value="Percent">Percent (%)</option>
                              <option value="Fixed">Fixed Amount (₱)</option>
                            </select>
                          </div>
                          <div>
                            <FieldLabel label="Discount Value" />
                            <div className="relative">
                              {form.oneTimeDiscountType === "Percent" && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted text-sm">%</span>}
                              {form.oneTimeDiscountType === "Fixed" && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted text-sm">₱</span>}
                              <input
                                type="number"
                                value={form.oneTimeDiscountValue}
                                onChange={(e) => updateField("oneTimeDiscountValue", Math.max(0, parseInt(e.target.value) || 0))}
                                className="w-full pl-8 pr-3 py-2.5 syngh-input-3d text-sm"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="md:col-span-2 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
                            <p className="text-xs text-syngh-textMuted mb-1">Final One-Time Price</p>
                            <p className="text-lg font-bold text-syngh-gold">{formatPeso(form.finalOneTimePrice)}</p>
                            <p className="text-xs text-syngh-textMuted">
                              {form.oneTimeDiscountValue > 0 && (
                                <>
                                  Save {form.oneTimeDiscountType === "Percent" ? `${form.oneTimeDiscountValue}%` : formatPeso(form.oneTimeDiscountValue)}
                                  {" "}(was {formatPeso(form.oneTimeRegularPrice)})
                                </>
                              )}
                            </p>
                          </div>
                          <div className="p-3 rounded-lg bg-syngh-bg border border-syngh-border">
                            <p className="text-xs text-syngh-textMuted mb-1">Savings</p>
                            <p className="text-sm font-bold text-syngh-success">
                              {formatPeso(Math.max(0, form.oneTimeRegularPrice - form.finalOneTimePrice))}
                            </p>
                            <p className="text-xs text-syngh-textMuted">
                              vs monthly total {formatPeso(form.monthlyAmount * form.numberOfMonthlyPayments)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-syngh-border pt-4">
                  <div>
                    <FieldLabel label="Setup Fee" />
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted text-sm">₱</span>
                      <input
                        type="number"
                        value={form.setupFee}
                        onChange={(e) => updateField("setupFee", Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full pl-8 pr-3 py-2.5 syngh-input-3d text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel label="Tax" />
                    <select
                      value={form.tax}
                      onChange={(e) => updateField("tax", e.target.value)}
                      className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                    >
                      <option value="0">No Tax</option>
                      <option value="5">5% Service Tax</option>
                      <option value="12">12% VAT</option>
                      <option value="8">8% Food Tax</option>
                      <option value="2">2% Local Tax</option>
                    </select>
                  </div>
                  <div>
                    <FieldLabel label="Discount Allowed" />
                    {toggleYesNo(form.discountAllowed, (v) => updateField("discountAllowed", v))}
                  </div>
                </div>

                <div className="bg-syngh-accent-bg border border-syngh-accent-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">
                    <i className="ri-calculator-line mr-1" />
                    Payment summary: {" "}
                    {form.enableMonthlyPayment && (
                      <span className="text-syngh-text mr-2">Monthly: <span className="text-syngh-gold font-semibold">{formatPeso(form.monthlyAmount)}</span> × {form.numberOfMonthlyPayments} = {formatPeso(form.monthlyAmount * form.numberOfMonthlyPayments)}</span>
                    )}
                    {form.enableOneTimePayment && (
                      <span className="text-syngh-text">One-time: <span className="text-syngh-gold font-semibold">{formatPeso(form.finalOneTimePrice)}</span></span>
                    )}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Renewal Availability */}
          <div className="space-y-3">
            <SectionHeader icon="ri-eye-line" label="Renewal Availability" id="availability" />
            {activeSection === "availability" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-syngh-border rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-syngh-text font-medium">Gym Admin Renewal</p>
                    <p className="text-xs text-syngh-textMuted">Show in admin dashboard renewals</p>
                  </div>
                  {toggleYesNo(form.showInAdmin, (v) => updateField("showInAdmin", v))}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-syngh-text font-medium">Member App</p>
                    <p className="text-xs text-syngh-textMuted">Show in member mobile app</p>
                  </div>
                  {toggleYesNo(form.showInMemberApp, (v) => updateField("showInMemberApp", v))}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-syngh-text font-medium">Kiosk</p>
                    <p className="text-xs text-syngh-textMuted">Show in gym kiosk self-service</p>
                  </div>
                  {toggleYesNo(form.showInKiosk, (v) => updateField("showInKiosk", v))}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-syngh-text font-medium">Website</p>
                    <p className="text-xs text-syngh-textMuted">Show on gym website purchase</p>
                  </div>
                  {toggleYesNo(form.showInWebsite, (v) => updateField("showInWebsite", v))}
                </div>
                {form.status === "Inactive" && (
                  <div className="md:col-span-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                    <i className="ri-error-warning-line mr-1" />
                    This plan is Inactive. It will be hidden from all renewal and purchase channels regardless of these settings.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Payment Rules */}
          <div className="space-y-3">
            <SectionHeader icon="ri-bank-card-line" label="Payment Rules" id="payment" />
            {activeSection === "payment" && (
              <div className="space-y-4 p-4 border border-syngh-border rounded-lg">
                <div>
                  <p className="text-sm text-syngh-text font-medium mb-2">Gym Admin Allowed Payment Modes</p>
                  <div className="flex flex-wrap gap-2">
                    {paymentModes.map((mode) => (
                      <label
                        key={mode}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-all ${form.adminPaymentModes.includes(mode) ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-syngh-bg text-syngh-textMuted border-syngh-border hover:border-syngh-gold/20"}`}
                      >
                        <input
                          type="checkbox"
                          checked={form.adminPaymentModes.includes(mode)}
                          onChange={() => toggleArrayValue("adminPaymentModes", mode)}
                          className="w-4 h-4 rounded border-syngh-border bg-syngh-bg text-syngh-gold focus:ring-syngh-gold/20"
                        />
                        <span>{mode}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-syngh-text font-medium mb-2">Member App Allowed Payment</p>
                  <div className="flex flex-wrap gap-2">
                    <label className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-all ${form.memberAppPayment.includes("Credit Card") ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-syngh-bg text-syngh-textMuted border-syngh-border"}`}>
                      <input
                        type="checkbox"
                        checked={form.memberAppPayment.includes("Credit Card")}
                        onChange={() => toggleArrayValue("memberAppPayment", "Credit Card")}
                        className="w-4 h-4 rounded border-syngh-border bg-syngh-bg text-syngh-gold focus:ring-syngh-gold/20"
                      />
                      <span>Credit Card</span>
                    </label>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-syngh-text font-medium mb-2">Kiosk Allowed Payment</p>
                  <div className="flex flex-wrap gap-2">
                    <label className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-all ${form.kioskPayment.includes("Credit Card") ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-syngh-bg text-syngh-textMuted border-syngh-border"}`}>
                      <input
                        type="checkbox"
                        checked={form.kioskPayment.includes("Credit Card")}
                        onChange={() => toggleArrayValue("kioskPayment", "Credit Card")}
                        className="w-4 h-4 rounded border-syngh-border bg-syngh-bg text-syngh-gold focus:ring-syngh-gold/20"
                      />
                      <span>Credit Card</span>
                    </label>
                  </div>
                </div>
                {form.enableMonthlyPayment && (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-syngh-text font-medium">Enable Recurring Card Payment</p>
                      <p className="text-xs text-syngh-textMuted">Auto-charge card on monthly billing cycle</p>
                    </div>
                    {toggleYesNo(form.enableRecurringCard, (v) => updateField("enableRecurringCard", v))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Plan Rules */}
          <div className="space-y-3">
            <SectionHeader icon="ri-shield-check-line" label="Plan Rules" id="rules" />
            {activeSection === "rules" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-syngh-border rounded-lg">
                <div className="flex items-center justify-between md:col-span-3">
                  <div>
                    <p className="text-sm text-syngh-text font-medium">Freezable</p>
                    <p className="text-xs text-syngh-textMuted">Allow membership freeze</p>
                  </div>
                  {toggleYesNo(form.freezable, (v) => updateField("freezable", v))}
                </div>
                {form.freezable && (
                  <>
                    <div>
                      <FieldLabel label="Max Freeze Days" />
                      <input
                        type="number"
                        value={form.maxFreezeDays}
                        onChange={(e) => updateField("maxFreezeDays", Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                      />
                    </div>
                    <div>
                      <FieldLabel label="Max Freeze Requests" />
                      <input
                        type="number"
                        value={form.maxFreezeRequests}
                        onChange={(e) => updateField("maxFreezeRequests", Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                      />
                    </div>
                  </>
                )}
                <div className="flex items-center justify-between md:col-span-3">
                  <div>
                    <p className="text-sm text-syngh-text font-medium">Transferable</p>
                    <p className="text-xs text-syngh-textMuted">Allow membership transfer to another member</p>
                  </div>
                  {toggleYesNo(form.transferable, (v) => updateField("transferable", v))}
                </div>
                {form.transferable && (
                  <>
                    <div>
                      <FieldLabel label="Transfer Fee" />
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted text-sm">₱</span>
                        <input
                          type="number"
                          value={form.transferFee}
                          onChange={(e) => updateField("transferFee", Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full pl-8 pr-3 py-2.5 syngh-input-3d text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <FieldLabel label="Max Transfer Count" />
                      <input
                        type="number"
                        value={form.maxTransferCount}
                        onChange={(e) => updateField("maxTransferCount", Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Freebies */}
          <div className="space-y-3">
            <SectionHeader icon="ri-gift-line" label="Freebies" id="freebies" />
            {activeSection === "freebies" && (
              <div className="space-y-3 p-4 border border-syngh-border rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-syngh-text font-medium">Enable Freebies</p>
                    <p className="text-xs text-syngh-textMuted">Include free items with plan purchase</p>
                  </div>
                  {toggleYesNo(form.enableFreebies, (v) => updateField("enableFreebies", v))}
                </div>
                {form.enableFreebies && (
                  <div className="space-y-2">
                    {form.freebies.map((freebie) => (
                      <div
                        key={freebie.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${freebie.enabled ? "bg-syngh-accent-bg border-syngh-accent-border" : "bg-syngh-bg border-syngh-border"}`}
                      >
                        <input
                          type="checkbox"
                          checked={freebie.enabled}
                          onChange={(e) => updateFreebie(freebie.id, "enabled", e.target.checked)}
                          className="w-4 h-4 rounded border-syngh-border bg-syngh-bg text-syngh-gold focus:ring-syngh-gold/20 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-syngh-text font-medium">{freebie.label}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${freebie.type === "addon" ? "badge-info" : freebie.type === "product" ? "badge-warning" : "badge-gold"}`}>
                              {freebie.type === "addon" ? "Add-on" : freebie.type === "product" ? "Product" : "Service"}
                            </span>
                            {freebie.type === "addon" && (
                              <span className="text-[10px] text-syngh-textMuted">Adds to member Add-ons</span>
                            )}
                            {freebie.type === "product" && (
                              <span className="text-[10px] text-syngh-textMuted">Shows in Freebie Redemption</span>
                            )}
                          </div>
                        </div>
                        {freebie.enabled && (
                          <>
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-syngh-textMuted">Qty</span>
                              <input
                                type="number"
                                value={freebie.quantity}
                                onChange={(e) => updateFreebie(freebie.id, "quantity", Math.max(1, parseInt(e.target.value) || 1))}
                                className="w-14 px-2 py-1.5 syngh-input-3d text-xs text-center"
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-syngh-textMuted">Expiry</span>
                              <input
                                type="number"
                                value={freebie.expiry}
                                onChange={(e) => updateFreebie(freebie.id, "expiry", Math.max(1, parseInt(e.target.value) || 1))}
                                className="w-14 px-2 py-1.5 syngh-input-3d text-xs text-center"
                              />
                              <span className="text-xs text-syngh-textMuted">days</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-syngh-textMuted">QR</span>
                              {toggleYesNo(freebie.redeemByQR, (v) => updateFreebie(freebie.id, "redeemByQR", v))}
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                    <div className="p-3 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border text-xs text-syngh-textMuted">
                      <p className="mb-1"><i className="ri-information-line mr-1" /><strong>Redemption Rules:</strong></p>
                      <p className="mb-0.5">• PT/Add-on freebies are automatically added to the member&apos;s Add-ons tab after purchase.</p>
                      <p className="mb-0.5">• Product freebies appear in the Freebie Redemption tab for QR scan at the gym.</p>
                      <p>• Service freebies (Body Measurement, Diet Plan, Workout Plan) are auto-activated.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* After Purchase Actions */}
          <div className="space-y-3">
            <SectionHeader icon="ri-magic-line" label="After Purchase Actions" id="actions" />
            {activeSection === "actions" && (
              <div className="p-4 border border-syngh-border rounded-lg space-y-3">
                <p className="text-xs text-syngh-textMuted">The following actions will execute automatically when a member purchases this plan:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                    <i className="ri-user-settings-line text-syngh-gold" />
                    <span className="text-xs text-syngh-text">Update member profile</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                    <i className="ri-history-line text-syngh-gold" />
                    <span className="text-xs text-syngh-text">Update membership history</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                    <i className="ri-add-circle-line text-syngh-gold" />
                    <span className="text-xs text-syngh-text">Update add-ons (if any)</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                    <i className="ri-gift-line text-syngh-gold" />
                    <span className="text-xs text-syngh-text">Update freebies tab</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                    <i className="ri-bill-line text-syngh-gold" />
                    <span className="text-xs text-syngh-text">Create invoice</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-syngh-accent-bg border border-syngh-accent-border">
                    <i className="ri-notification-3-line text-syngh-gold" />
                    <span className="text-xs text-syngh-text">Send notification</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-syngh-border flex items-center justify-between sticky bottom-0 bg-syngh-card z-10">
          <div className="flex items-center gap-2">
            {Object.keys(errors).length > 0 && (
              <span className="text-xs text-red-400">
                <i className="ri-error-warning-line mr-1" />
                Please fix {Object.keys(errors).length} error(s)
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="syngh-btn-primary px-4 py-2 text-sm whitespace-nowrap"
            >
              {mode === "add" ? "Create Plan" : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}