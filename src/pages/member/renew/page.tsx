import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MemberLayout from "@/components/feature/MemberLayout";
import { renewalPlans, formatPeso } from "@/mocks/memberPortal";

type PaymentType = "monthly" | "onetime" | null;

interface PaymentMethod {
  id: string;
  label: string;
  icon: string;
  instant: boolean;
  description: string;
}

const ONE_TIME_METHODS: PaymentMethod[] = [
  { id: "gcash", label: "GCash", icon: "ri-wallet-3-line", instant: true, description: "Instant activation" },
  { id: "maya", label: "Maya", icon: "ri-bank-card-line", instant: true, description: "Instant activation" },
  { id: "card", label: "Credit / Debit Card", icon: "ri-mastercard-line", instant: true, description: "Instant activation" },
  { id: "cash", label: "Cash at Counter", icon: "ri-cash-line", instant: false, description: "Pending gym verification" },
  { id: "bank", label: "Bank Transfer", icon: "ri-bank-line", instant: false, description: "Pending gym verification" },
];

const RECURRING_METHODS: PaymentMethod[] = [
  { id: "card", label: "Credit / Debit Card", icon: "ri-mastercard-line", instant: true, description: "Required for recurring billing" },
];

function getNextBillingDate(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

export default function MemberRenew() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [selectedPaymentType, setSelectedPaymentType] = useState<PaymentType>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>("gcash");
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [referenceNo, setReferenceNo] = useState("");
  const [proofUploaded, setProofUploaded] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPending, setShowPending] = useState(false);

  const selectedPlanData = renewalPlans.find((p) => p.id === selectedPlan);
  const po = selectedPlanData?.paymentOptions;

  const couponDiscount = couponApplied ? 500 : 0;

  const getBaseAmount = (): number => {
    if (!po || !selectedPaymentType) return 0;
    if (selectedPaymentType === "monthly") return po.monthlyAmount;
    return Math.max(0, po.oneTimeFinal - couponDiscount);
  };
  const total = getBaseAmount();

  const availableMethods = selectedPaymentType === "monthly" ? RECURRING_METHODS : ONE_TIME_METHODS;
  const selectedMethodObj = availableMethods.find((m) => m.id === paymentMethod);
  const isInstantMethod = selectedMethodObj?.instant ?? false;

  const handleSelectPlan = (id: number) => {
    setSelectedPlan(id);
    setSelectedPaymentType(null);
    setCouponApplied(false);
    setCoupon("");
    setProofUploaded(false);
    setReferenceNo("");
  };

  const handlePaymentTypeChange = (type: PaymentType) => {
    setSelectedPaymentType(type);
    if (type === "monthly") {
      setPaymentMethod("card");
    } else {
      setPaymentMethod("gcash");
    }
  };

  const handleApplyCoupon = () => {
    if (coupon.toUpperCase() === "SYNGH10" || coupon.toUpperCase() === "WELCOME") {
      setCouponApplied(true);
    }
  };

  const handlePay = () => {
    if (!selectedPlan || !selectedPaymentType) return;
    if (isInstantMethod) {
      setShowSuccess(true);
    } else {
      setShowPending(true);
    }
  };

  // ── PENDING STATE ────────────────────────────────────────────────────────────
  if (showPending) {
    return (
      <MemberLayout title="Renew Membership" showBack>
        <div className="p-4 space-y-5">
          {/* Pending Icon */}
          <div className="flex flex-col items-center justify-center py-6">
            <div className="w-20 h-20 flex items-center justify-center rounded-full mb-4" style={{ background: "rgba(245, 158, 11, 0.12)", border: "2px solid rgba(245, 158, 11, 0.3)" }}>
              <i className="ri-time-line text-4xl text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-center mb-1" style={{ color: "var(--syngh-text)" }}>Payment Submitted</h2>
            <p className="text-sm font-semibold text-center text-amber-500">Pending Verification</p>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-3 p-4 rounded-2xl" style={{ background: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.25)" }}>
            <i className="ri-alarm-warning-line text-amber-500 text-lg flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-500">No Access Until Approved</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--syngh-text-muted)" }}>Membership will activate only after gym staff confirms your payment. Door access, QR, and biometric will not work until approved.</p>
            </div>
          </div>

          {/* Summary */}
          <div className="p-4 rounded-2xl space-y-3" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Submission Details</h3>
            {[
              { label: "Plan", value: selectedPlanData?.name },
              { label: "Duration", value: selectedPlanData?.duration },
              { label: "Amount", value: formatPeso(total) },
              { label: "Payment Method", value: selectedMethodObj?.label },
              { label: "Proof Uploaded", value: proofUploaded ? "Yes" : "No" },
              { label: "Membership Status", value: "Pending Payment Verification", valueColor: "text-amber-500" },
              { label: "Submitted", value: new Date().toLocaleDateString("en-PH") },
            ].map((row) => (
              <div key={row.label} className="flex justify-between">
                <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{row.label}</span>
                <span className={`text-sm font-medium ${row.valueColor || ""}`} style={!row.valueColor ? { color: "var(--syngh-text)" } : {}}>{row.value}</span>
              </div>
            ))}
          </div>

          {/* Payment Instructions */}
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-sm font-bold mb-2" style={{ color: "var(--syngh-text)" }}>
              <i className="ri-information-line mr-2" style={{ color: "#D4AF37" }} />
              Payment Instructions
            </h3>
            {paymentMethod === "cash" ? (
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Please go to the gym reception and pay in cash. Show your member ID for reference. Staff will verify and activate your membership.</p>
            ) : (
              <div className="space-y-1 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
                <p><strong style={{ color: "var(--syngh-text)" }}>Bank:</strong> BDO Savings</p>
                <p><strong style={{ color: "var(--syngh-text)" }}>Account Name:</strong> Gold Fitness Manila</p>
                <p><strong style={{ color: "var(--syngh-text)" }}>Account No:</strong> 1234 5678 9012</p>
                <p className="mt-2">Transfer the amount and upload your receipt. Gym staff will verify and activate your membership.</p>
              </div>
            )}
          </div>

          {/* Upload Proof */}
          <button
            onClick={() => setProofUploaded(true)}
            className={`w-full py-3 rounded-xl border-2 border-dashed transition-all cursor-pointer text-sm font-medium`}
            style={{
              background: proofUploaded ? "rgba(22, 163, 74, 0.06)" : "var(--syngh-card)",
              borderColor: proofUploaded ? "rgba(22, 163, 74, 0.3)" : "var(--syngh-border)",
              color: proofUploaded ? "#16A34A" : "var(--syngh-text-muted)",
            }}
          >
            {proofUploaded ? (
              <><i className="ri-check-line mr-2" />proof_payment.jpg uploaded</>
            ) : (
              <><i className="ri-upload-line mr-2" />Upload payment receipt / screenshot</>
            )}
          </button>

          <button
            onClick={() => navigate("/member/dashboard")}
            className="w-full py-3.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
          >
            <i className="ri-home-4-line mr-2" />Back to Dashboard
          </button>
        </div>
      </MemberLayout>
    );
  }

  // ── SUCCESS STATE ─────────────────────────────────────────────────────────────
  if (showSuccess) {
    return (
      <MemberLayout title="Renew Membership" showBack>
        <div className="flex flex-col items-center justify-center p-8 min-h-[60vh]">
          <div className="w-20 h-20 flex items-center justify-center rounded-full mb-4" style={{ background: "rgba(22, 163, 74, 0.1)", border: "2px solid rgba(22, 163, 74, 0.3)" }}>
            <i className="ri-check-double-line text-4xl text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-center mb-2" style={{ color: "var(--syngh-text)" }}>Payment Successful!</h2>
          <p className="text-sm text-center" style={{ color: "var(--syngh-text-muted)" }}>
            {selectedPaymentType === "monthly"
              ? "Monthly payment confirmed. Recurring billing is now active."
              : "One-time payment confirmed. Your membership is fully paid."}
          </p>
          <p className="text-xs text-center mt-1 text-emerald-600 font-semibold">Membership is now Active</p>

          {selectedPaymentType === "monthly" && po && (
            <div className="mt-4 p-4 rounded-xl border text-sm space-y-2 w-full max-w-xs" style={{ background: "var(--syngh-card)", borderColor: "var(--syngh-border)" }}>
              <div className="flex justify-between gap-8"><span style={{ color: "var(--syngh-text-muted)" }}>Monthly Amount</span><span style={{ color: "#B8960B" }} className="font-semibold">{formatPeso(po.monthlyAmount)}</span></div>
              <div className="flex justify-between gap-8"><span style={{ color: "var(--syngh-text-muted)" }}>Remaining Payments</span><span style={{ color: "var(--syngh-text)" }} className="font-semibold">{po.monthlyPayments - 1} more</span></div>
              <div className="flex justify-between gap-8"><span style={{ color: "var(--syngh-text-muted)" }}>Next Billing Date</span><span style={{ color: "var(--syngh-text)" }} className="font-semibold">{getNextBillingDate()}</span></div>
              <div className="flex justify-between gap-8"><span style={{ color: "var(--syngh-text-muted)" }}>Recurring Status</span><span className="font-semibold text-emerald-600">Active</span></div>
            </div>
          )}
          {selectedPaymentType === "onetime" && po && po.oneTimeDiscount > 0 && (
            <div className="mt-4 p-4 rounded-xl border text-sm space-y-2 w-full max-w-xs" style={{ background: "var(--syngh-card)", borderColor: "var(--syngh-border)" }}>
              <div className="flex justify-between gap-8"><span style={{ color: "var(--syngh-text-muted)" }}>Discount Applied</span><span className="font-semibold text-emerald-600">Save {po.oneTimeDiscount}%</span></div>
              <div className="flex justify-between gap-8"><span style={{ color: "var(--syngh-text-muted)" }}>Full Paid Period</span><span style={{ color: "var(--syngh-text)" }} className="font-semibold">{selectedPlanData?.duration}</span></div>
            </div>
          )}

          <button
            onClick={() => navigate("/member/dashboard")}
            className="mt-6 w-full max-w-xs py-3 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
          >
            <i className="ri-dashboard-line mr-2" />Go to Dashboard
          </button>
        </div>
      </MemberLayout>
    );
  }

  // ── MAIN FORM ─────────────────────────────────────────────────────────────────
  return (
    <MemberLayout title="Renew Membership" showBack>
      <div className="p-4 space-y-4">

        {/* Select Plan */}
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Select Plan</h3>
          <div className="space-y-3">
            {renewalPlans.map((plan) => (
              <div
                key={plan.id}
                onClick={() => handleSelectPlan(plan.id)}
                className="p-4 rounded-2xl cursor-pointer transition-all"
                style={{
                  background: selectedPlan === plan.id ? "rgba(212, 175, 55, 0.06)" : "var(--syngh-card)",
                  border: selectedPlan === plan.id ? "2px solid rgba(212, 175, 55, 0.4)" : "1px solid var(--syngh-border)",
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{plan.name}</h4>
                      {plan.recommended && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>Best Value</span>
                      )}
                    </div>
                    <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{plan.duration}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {plan.paymentOptions.enableMonthly && (
                    <div className="p-2 rounded-xl" style={{ background: "rgba(212, 175, 55, 0.05)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
                      <p className="text-[10px] font-medium mb-0.5" style={{ color: "var(--syngh-text-muted)" }}>Pay Monthly</p>
                      <p className="text-sm font-bold" style={{ color: "#B8960B" }}>{formatPeso(plan.paymentOptions.monthlyAmount)}<span className="text-[10px] font-normal">/mo</span></p>
                      <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{plan.paymentOptions.monthlyPayments} payments</p>
                      <p className="text-[10px] text-amber-500 mt-0.5"><i className="ri-bank-card-line" /> Card only</p>
                    </div>
                  )}
                  {plan.paymentOptions.enableOneTime && (
                    <div className="p-2 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-medium mb-0.5" style={{ color: "var(--syngh-text-muted)" }}>Pay One-Time</p>
                        {plan.paymentOptions.oneTimeDiscount > 0 && (
                          <span className="text-[9px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-1 py-0.5 rounded-full">-{plan.paymentOptions.oneTimeDiscount}%</span>
                        )}
                      </div>
                      <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{formatPeso(plan.paymentOptions.oneTimeFinal)}</p>
                      {plan.paymentOptions.oneTimeDiscount > 0 && (
                        <p className="text-[10px] line-through" style={{ color: "var(--syngh-text-muted)" }}>{formatPeso(plan.paymentOptions.oneTimeRegular)}</p>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {plan.features.map((f) => (
                    <span key={f} className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}>{f}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Type Selection */}
        {selectedPlanData && po && (
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Choose Payment Type</h3>
            <div className="grid grid-cols-1 gap-3">
              {po.enableMonthly && (
                <button
                  onClick={() => handlePaymentTypeChange("monthly")}
                  className="flex items-start gap-3 px-4 py-3 rounded-xl text-left transition-all cursor-pointer"
                  style={{
                    background: selectedPaymentType === "monthly" ? "rgba(212, 175, 55, 0.08)" : "var(--syngh-input-bg)",
                    border: selectedPaymentType === "monthly" ? "2px solid rgba(212, 175, 55, 0.4)" : "1px solid var(--syngh-border)",
                  }}
                >
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.2)" }}>
                    <i className="ri-calendar-line text-lg" style={{ color: "#B8960B" }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Pay Monthly</p>
                      {selectedPaymentType === "monthly" && <i className="ri-check-line" style={{ color: "#B8960B" }} />}
                    </div>
                    <p className="text-base font-bold" style={{ color: "#B8960B" }}>{formatPeso(po.monthlyAmount)} <span className="text-xs font-normal" style={{ color: "var(--syngh-text-muted)" }}>/ month</span></p>
                    <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{po.monthlyPayments} payments · Total {formatPeso(po.totalMonthly)}</p>
                    <p className="text-xs mt-1 text-amber-500 font-medium"><i className="ri-bank-card-line mr-1" />Credit Card only · Recurring billing schedule</p>
                  </div>
                </button>
              )}
              {po.enableOneTime && (
                <button
                  onClick={() => handlePaymentTypeChange("onetime")}
                  className="flex items-start gap-3 px-4 py-3 rounded-xl text-left transition-all cursor-pointer"
                  style={{
                    background: selectedPaymentType === "onetime" ? "rgba(212, 175, 55, 0.08)" : "var(--syngh-input-bg)",
                    border: selectedPaymentType === "onetime" ? "2px solid rgba(212, 175, 55, 0.4)" : "1px solid var(--syngh-border)",
                  }}
                >
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.2)" }}>
                    <i className="ri-money-cny-circle-line text-lg" style={{ color: "#B8960B" }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Pay One-Time</p>
                      {selectedPaymentType === "onetime" && <i className="ri-check-line" style={{ color: "#B8960B" }} />}
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>{formatPeso(po.oneTimeFinal)}</p>
                      {po.oneTimeDiscount > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-emerald-700 bg-emerald-50 border border-emerald-200">Save {po.oneTimeDiscount}%</span>
                      )}
                    </div>
                    {po.oneTimeDiscount > 0 && (
                      <p className="text-xs line-through" style={{ color: "var(--syngh-text-muted)" }}>{formatPeso(po.oneTimeRegular)}</p>
                    )}
                    <p className="text-xs mt-0.5" style={{ color: "var(--syngh-text-muted)" }}>GCash · Maya · Card · Cash · Bank Transfer</p>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Coupon — one-time only */}
        {selectedPaymentType === "onetime" && (
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-sm font-bold mb-2" style={{ color: "var(--syngh-text)" }}>Apply Coupon</h3>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                <i className="ri-coupon-line text-sm" style={{ color: "var(--syngh-text-muted)" }} />
                <input type="text" value={coupon} onChange={(e) => { setCoupon(e.target.value); setCouponApplied(false); }} placeholder="Enter coupon code" className="flex-1 bg-transparent text-sm outline-none" style={{ color: "var(--syngh-text)" }} />
              </div>
              <button onClick={handleApplyCoupon} className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>Apply</button>
            </div>
            {couponApplied && <p className="text-xs mt-2 text-emerald-600"><i className="ri-check-line mr-1" /> Coupon applied! Discount: {formatPeso(couponDiscount)}</p>}
            <p className="text-[10px] mt-2" style={{ color: "var(--syngh-text-muted)" }}>Try: SYNGH10, WELCOME</p>
          </div>
        )}

        {/* Payment Methods */}
        {selectedPaymentType && (
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Payment Method</h3>
              {selectedPaymentType === "monthly" && (
                <span className="text-[10px] px-2 py-1 rounded-lg text-amber-500" style={{ background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)" }}>
                  <i className="ri-lock-line mr-1" />Recurring requires Credit Card
                </span>
              )}
            </div>
            <div className="space-y-2">
              {availableMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all cursor-pointer"
                  style={{
                    background: paymentMethod === method.id ? "rgba(212, 175, 55, 0.06)" : "var(--syngh-input-bg)",
                    border: paymentMethod === method.id ? "2px solid rgba(212, 175, 55, 0.3)" : "1px solid var(--syngh-border)",
                  }}
                >
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
                    <i className={`${method.icon} text-lg`} style={{ color: "#B8960B" }} />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{method.label}</span>
                    <p className="text-[10px]" style={{ color: method.instant ? "var(--syngh-text-muted)" : "#F59E0B" }}>{method.description}</p>
                  </div>
                  {!method.instant && <span className="text-[10px] px-1.5 py-0.5 rounded text-amber-500" style={{ background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)" }}>Pending</span>}
                  <div className="w-5 h-5 rounded-full flex items-center justify-center ml-auto" style={{ border: paymentMethod === method.id ? "2px solid #D4AF37" : "2px solid var(--syngh-border)" }}>
                    {paymentMethod === method.id && <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#D4AF37" }} />}
                  </div>
                </button>
              ))}
            </div>

            {/* Cash / Bank warnings */}
            {(paymentMethod === "cash" || paymentMethod === "bank") && (
              <div className="mt-3 flex items-start gap-3 p-3 rounded-xl" style={{ background: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.25)" }}>
                <i className="ri-alarm-warning-line text-amber-500 text-lg flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-500">Membership will activate only after gym confirms payment. No door access, QR, or biometric until approved.</p>
              </div>
            )}

            {/* Bank Reference */}
            {paymentMethod === "bank" && (
              <div className="mt-3">
                <label className="block text-xs mb-1" style={{ color: "var(--syngh-text-muted)" }}>Bank Reference / Transaction Number</label>
                <input type="text" value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} placeholder="Enter reference number" className="w-full px-3 py-2.5 rounded-xl text-sm" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)", outline: "none" }} />
              </div>
            )}

            {/* Proof Upload for cash/bank */}
            {(paymentMethod === "cash" || paymentMethod === "bank") && (
              <div className="mt-3">
                <label className="block text-xs mb-1" style={{ color: "var(--syngh-text-muted)" }}>Upload Proof of Payment</label>
                <button
                  onClick={() => setProofUploaded(true)}
                  className="w-full py-3 rounded-xl border-2 border-dashed transition-all cursor-pointer text-sm"
                  style={{
                    background: proofUploaded ? "rgba(22, 163, 74, 0.06)" : "var(--syngh-input-bg)",
                    borderColor: proofUploaded ? "rgba(22, 163, 74, 0.3)" : "var(--syngh-border)",
                    color: proofUploaded ? "#16A34A" : "var(--syngh-text-muted)",
                  }}
                >
                  {proofUploaded ? <><i className="ri-check-line mr-1" />proof_payment.jpg uploaded</> : <><i className="ri-upload-line mr-1" />Tap to upload receipt</>}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Order Summary */}
        {selectedPaymentType && po && selectedPlanData && (
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Order Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Plan</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{selectedPlanData.name}</span></div>
              <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Duration</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{selectedPlanData.duration}</span></div>
              <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Payment Type</span><span className="text-sm font-semibold" style={{ color: "#B8960B" }}>{selectedPaymentType === "monthly" ? "Monthly Recurring" : "One-Time"}</span></div>
              <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Payment Method</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{selectedMethodObj?.label}</span></div>

              {selectedPaymentType === "monthly" && (
                <>
                  <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Monthly Amount</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{formatPeso(po.monthlyAmount)}</span></div>
                  <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Payments</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{po.monthlyPayments}</span></div>
                  <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Next Billing Date</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{getNextBillingDate()}</span></div>
                  <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Recurring Status</span><span className="text-sm font-medium text-emerald-600">Active after payment</span></div>
                </>
              )}
              {selectedPaymentType === "onetime" && (
                <>
                  {po.oneTimeDiscount > 0 && (
                    <>
                      <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Regular Price</span><span className="text-sm font-medium line-through" style={{ color: "var(--syngh-text-muted)" }}>{formatPeso(po.oneTimeRegular)}</span></div>
                      <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Discount</span><span className="text-sm font-medium text-emerald-600">Save {po.oneTimeDiscount}%</span></div>
                    </>
                  )}
                  {couponApplied && <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Coupon Discount</span><span className="text-sm font-medium text-emerald-600">-{formatPeso(couponDiscount)}</span></div>}
                  <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Full Paid Period</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{selectedPlanData.duration}</span></div>
                  <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Activation</span><span className={`text-sm font-medium ${isInstantMethod ? "text-emerald-600" : "text-amber-500"}`}>{isInstantMethod ? "Instant" : "After verification"}</span></div>
                </>
              )}
              <div className="border-t pt-2 mt-2" style={{ borderColor: "var(--syngh-border)" }}>
                <div className="flex justify-between">
                  <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{selectedPaymentType === "monthly" ? "Due Today" : "Total"}</span>
                  <span className="text-base font-bold" style={{ color: "#B8960B" }}>{formatPeso(total)}</span>
                </div>
                {selectedPaymentType === "monthly" && (
                  <p className="text-xs mt-0.5" style={{ color: "var(--syngh-text-muted)" }}>Remaining: {po.monthlyPayments - 1} more payments of {formatPeso(po.monthlyAmount)}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Pay Button */}
        <button
          onClick={handlePay}
          disabled={!selectedPlan || !selectedPaymentType}
          className="w-full py-3.5 rounded-xl text-sm font-semibold text-white transition-all cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #D4AF37, #B8960B)",
            opacity: (!selectedPlan || !selectedPaymentType) ? 0.5 : 1,
            cursor: (!selectedPlan || !selectedPaymentType) ? "not-allowed" : "pointer",
          }}
        >
          {!selectedPlan
            ? "Select a Plan"
            : !selectedPaymentType
            ? "Select Payment Type"
            : (paymentMethod === "cash" || paymentMethod === "bank")
            ? `Submit Payment Request`
            : `Pay ${formatPeso(total)}`
          }
        </button>
      </div>
    </MemberLayout>
  );
}