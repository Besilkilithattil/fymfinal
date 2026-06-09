import { useState } from "react";
import type { SaasPlan } from "@/mocks/saasPlans";
import { gymsData } from "@/mocks/superAdminExtended";
import { useActivityLogStatic } from "@/hooks/useActivityLog";

interface AssignPlanModalProps {
  open: boolean;
  onClose: () => void;
  onAssign: (assignment: GymPlanAssignment) => void;
  plan: SaasPlan | null;
}

export interface GymPlanAssignment {
  gymId: string;
  gymName: string;
  currentPlan: string;
  newPlan: string;
  effectiveDate: string;
  billingCycle: string;
  priceOverride: number | null;
  discount: number;
  remarks: string;
}

const cycleOptions = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "semi-annual", label: "Semi-Annual" },
  { value: "annual", label: "Annual" },
];

export default function AssignPlanModal({ open, onClose, onAssign, plan }: AssignPlanModalProps) {
  const { logAction } = useActivityLogStatic();
  const [gymId, setGymId] = useState("");
  const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().split("T")[0]);
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [priceOverride, setPriceOverride] = useState<string>("");
  const [discount, setDiscount] = useState<number>(0);
  const [remarks, setRemarks] = useState("");

  if (!open || !plan) return null;

  const selectedGym = gymsData.find((g) => g.id.toString() === gymId);
  const currentPlanName = selectedGym?.plan || "None";

  const cyclePrice = () => {
    switch (billingCycle) {
      case "quarterly": return plan.quarterlyPrice;
      case "semi-annual": return plan.semiAnnualPrice;
      case "annual": return plan.annualPrice;
      default: return plan.monthlyPrice;
    }
  };

  const finalPrice = () => {
    const base = priceOverride ? Number(priceOverride) : cyclePrice();
    return Math.max(0, base - discount);
  };

  const handleAssign = () => {
    if (!gymId) return;
    const assignment: GymPlanAssignment = {
      gymId,
      gymName: selectedGym?.name || "",
      currentPlan: currentPlanName,
      newPlan: plan.name,
      effectiveDate,
      billingCycle,
      priceOverride: priceOverride ? Number(priceOverride) : null,
      discount,
      remarks,
    };
    onAssign(assignment);
    logAction("Plans", "Assign", plan.name, `Assigned to ${selectedGym?.name || gymId}. Cycle: ${billingCycle}. Final: ${finalPrice()}`);
    onClose();
  };

  const handleClose = () => {
    setGymId("");
    setEffectiveDate(new Date().toISOString().split("T")[0]);
    setBillingCycle("monthly");
    setPriceOverride("");
    setDiscount(0);
    setRemarks("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={handleClose}>
      <div className="syngh-modal w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-building-line text-syngh-gold text-lg" />
            </div>
            <h2 className="text-lg font-semibold text-white">Assign Plan to Gym</h2>
          </div>
          <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-xl p-4 bg-syngh-gold/5 border border-syngh-gold/15">
            <div className="flex items-center gap-2 mb-1">
              <i className="ri-vip-crown-line text-syngh-gold text-sm" />
              <span className="text-sm font-semibold text-syngh-gold">{plan.name}</span>
            </div>
            <p className="text-xs text-syngh-textMuted">{plan.description}</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Select Gym <span className="text-syngh-danger">*</span></label>
            <select
              value={gymId}
              onChange={(e) => setGymId(e.target.value)}
              className="w-full px-3 py-2.5 syngh-input-3d text-sm"
            >
              <option value="">Choose a gym...</option>
              {gymsData.map((gym) => (
                <option key={gym.id} value={gym.id.toString()}>
                  {gym.name} ({gym.plan} · {gym.membersCount} members)
                </option>
              ))}
            </select>
          </div>

          {selectedGym && (
            <div className="rounded-xl p-3 bg-syngh-bg border border-syngh-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-syngh-textMuted">Current Plan</span>
                <span className="text-xs font-semibold text-syngh-gold">{currentPlanName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-syngh-textMuted">Owner</span>
                <span className="text-xs text-white">{selectedGym.owner}</span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">New Plan</label>
            <input
              type="text"
              value={plan.name}
              disabled
              className="w-full px-3 py-2.5 syngh-input-3d text-sm opacity-60"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Effective Date</label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full px-3 py-2.5 syngh-input-3d text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Billing Cycle</label>
              <select
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value)}
                className="w-full px-3 py-2.5 syngh-input-3d text-sm"
              >
                {cycleOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Price Override (optional)</label>
              <input
                type="number"
                value={priceOverride}
                onChange={(e) => setPriceOverride(e.target.value)}
                placeholder={`Default: ${cyclePrice()}`}
                className="w-full px-3 py-2.5 syngh-input-3d text-sm"
              />
              <p className="text-[10px] text-syngh-textMuted mt-1">Default: {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(cyclePrice())}</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Discount</label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                placeholder="0"
                className="w-full px-3 py-2.5 syngh-input-3d text-sm"
              />
              <p className="text-[10px] text-syngh-textMuted mt-1">Flat amount deducted from price</p>
            </div>
          </div>

          <div className="rounded-xl p-3 bg-syngh-success/5 border border-syngh-success/15">
            <div className="flex items-center justify-between">
              <span className="text-xs text-syngh-textMuted">Final Price</span>
              <span className="text-lg font-bold text-syngh-success">
                {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(finalPrice())}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Remarks</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add any notes about this assignment..."
              rows={2}
              maxLength={500}
              className="w-full px-3 py-2 syngh-input-3d text-sm resize-none"
            />
            <p className="text-xs text-syngh-textMuted text-right mt-1">{remarks.length}/500</p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={handleClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={!gymId}
            className="px-4 py-2 text-sm syngh-btn-success disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <i className="ri-check-line mr-1" /> Assign Plan
          </button>
        </div>
      </div>
    </div>
  );
}