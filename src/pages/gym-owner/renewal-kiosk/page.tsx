import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { kioskMembers, kioskPlans } from "@/mocks/doorAccess";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

// Payment method rules
const ONE_TIME_METHODS = [
  { id: "GCash", label: "GCash", icon: "ri-wallet-3-line", instant: true },
  { id: "Maya", label: "Maya", icon: "ri-bank-card-line", instant: true },
  { id: "Card", label: "Credit Card", icon: "ri-visa-line", instant: true },
  { id: "Cash", label: "Cash", icon: "ri-money-cny-circle-line", instant: false },
  { id: "Bank Transfer", label: "Bank Transfer", icon: "ri-bank-line", instant: false },
];

const RECURRING_METHODS = [
  { id: "Card", label: "Credit Card", icon: "ri-visa-line", instant: true },
];

function getNextBillingDate(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

export default function RenewalKioskPage() {
  const [screen, setScreen] = useState<"home" | "lookup" | "member" | "plans" | "payment" | "success" | "pending">("home");
  const [lookupMethod, setLookupMethod] = useState<"qr" | "mobile" | "rfid" | "daypass">("qr");
  const [inputValue, setInputValue] = useState("");
  const [selectedMember, setSelectedMember] = useState<typeof kioskMembers[0] | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<typeof kioskPlans[0] | null>(null);
  const [selectedPaymentType, setSelectedPaymentType] = useState<"monthly" | "onetime" | null>(null);
  const [selectedPayment, setSelectedPayment] = useState("GCash");
  const [receiptNo, setReceiptNo] = useState("");
  const [proofUploaded, setProofUploaded] = useState(false);
  const [referenceNo, setReferenceNo] = useState("");
  const [showBackConfirm, setShowBackConfirm] = useState(false);
  const navigate = useNavigate();

  const handleHome = () => {
    setScreen("home");
    setSelectedMember(null);
    setSelectedPlan(null);
    setInputValue("");
    setShowBackConfirm(false);
    setSelectedPaymentType(null);
    setSelectedPayment("GCash");
    setProofUploaded(false);
    setReferenceNo("");
  };

  const handleLookup = () => {
    if (lookupMethod === "daypass") {
      setScreen("plans");
      return;
    }
    const member = kioskMembers.find((m) => {
      if (lookupMethod === "mobile") return m.mobile === inputValue;
      return m.id === inputValue || m.mobile === inputValue;
    });
    if (member) {
      setSelectedMember(member);
      setScreen("member");
    } else {
      setSelectedMember(kioskMembers[0]);
      setScreen("member");
    }
  };

  const handlePlanSelect = (plan: typeof kioskPlans[0]) => {
    setSelectedPlan(plan);
    const po = plan.paymentOptions;
    if (po.enableMonthly && !po.enableOneTime) {
      setSelectedPaymentType("monthly");
    } else if (!po.enableMonthly && po.enableOneTime) {
      setSelectedPaymentType("onetime");
    } else {
      setSelectedPaymentType(null);
    }
    // Default payment method reset
    setSelectedPayment(po.enableMonthly ? "Card" : "GCash");
    setScreen("payment");
  };

  const availablePaymentMethods = selectedPaymentType === "monthly" ? RECURRING_METHODS : ONE_TIME_METHODS;

  const isInstantMethod = () => {
    if (selectedPaymentType === "monthly") return true; // card = instant for recurring
    return ONE_TIME_METHODS.find((m) => m.id === selectedPayment)?.instant ?? false;
  };

  const handlePay = () => {
    if (!selectedPaymentType) return;
    const rc = `KSK-${String(Math.floor(Math.random() * 900000) + 100000)}`;
    setReceiptNo(rc);
    if (isInstantMethod()) {
      setScreen("success");
    } else {
      setScreen("pending");
    }
  };

  const getPaymentAmount = () => {
    if (!selectedPlan) return 0;
    const po = selectedPlan.paymentOptions;
    if (selectedPaymentType === "monthly") return po.monthlyAmount;
    if (selectedPaymentType === "onetime") return po.oneTimeFinal;
    return selectedPlan.price;
  };

  const handleBack = () => {
    if (screen === "home") return;
    setShowBackConfirm(true);
  };

  const handleConfirmBack = () => {
    setShowBackConfirm(false);
    if (screen === "member" || screen === "plans") {
      setScreen("home");
      setSelectedMember(null);
      setSelectedPlan(null);
      setInputValue("");
    } else if (screen === "payment") {
      setScreen("plans");
      setSelectedPlan(null);
    } else if (screen === "success" || screen === "pending") {
      setScreen("home");
      setSelectedMember(null);
      setSelectedPlan(null);
      setInputValue("");
    } else {
      setScreen("home");
    }
  };

  // Auto-set valid payment method when payment type changes
  const handlePaymentTypeChange = (type: "monthly" | "onetime") => {
    setSelectedPaymentType(type);
    if (type === "monthly") {
      setSelectedPayment("Card");
    } else {
      setSelectedPayment("GCash");
    }
  };

  return (
    <div className="min-h-screen bg-syngh-bg text-white flex flex-col">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-syngh-border bg-syngh-card/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
            <i className="ri-apps-line text-syngh-gold text-sm" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wider">SYNGH</h1>
            <p className="text-[8px] text-syngh-gold tracking-widest uppercase">RENEWAL KIOSK</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-syngh-textMuted">{new Date().toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" })}</span>
          <span className="text-xs text-syngh-gold font-medium">{new Date().toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" })}</span>
          {screen !== "home" && (
            <button onClick={handleBack} className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold cursor-pointer">
              <i className="ri-arrow-left-line text-sm" />
            </button>
          )}
          <button onClick={() => navigate("/gym-owner")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold cursor-pointer">
            <i className="ri-dashboard-line text-sm" />
          </button>
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col items-center justify-center">

        {/* HOME */}
        {screen === "home" && (
          <div className="w-full max-w-2xl space-y-6">
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Gold Fitness Manila</h1>
              <p className="text-lg text-syngh-gold">Renewal &amp; Payment Kiosk</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { method: "qr" as const, icon: "ri-qr-scan-line", label: "Scan QR", sub: "Scan your member QR code" },
                { method: "mobile" as const, icon: "ri-smartphone-line", label: "Enter Mobile", sub: "Enter your mobile number" },
                { method: "rfid" as const, icon: "ri-signal-tower-line", label: "Scan RFID", sub: "Tap your RFID card" },
              ].map((item) => (
                <button key={item.method} onClick={() => { setLookupMethod(item.method); setScreen("lookup"); }} className="flex flex-col items-center gap-3 p-6 bg-syngh-card border border-syngh-border rounded-2xl hover:border-syngh-gold/30 transition-all cursor-pointer">
                  <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-syngh-gold/10 border border-syngh-gold/20">
                    <i className={`${item.icon} text-syngh-gold text-3xl`} />
                  </div>
                  <span className="text-lg font-semibold text-white">{item.label}</span>
                  <span className="text-xs text-syngh-textMuted">{item.sub}</span>
                </button>
              ))}
              <button onClick={() => { setLookupMethod("daypass"); setScreen("plans"); }} className="flex flex-col items-center gap-3 p-6 bg-syngh-card border border-syngh-border rounded-2xl hover:border-syngh-gold/30 transition-all cursor-pointer">
                <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-syngh-success/10 border border-syngh-success/20">
                  <i className="ri-ticket-line text-syngh-success text-3xl" />
                </div>
                <span className="text-lg font-semibold text-white">Day Pass</span>
                <span className="text-xs text-syngh-textMuted">Buy a one-day pass</span>
              </button>
            </div>
          </div>
        )}

        {/* LOOKUP */}
        {screen === "lookup" && (
          <div className="w-full max-w-md space-y-6">
            <div className="text-center">
              <div className="w-20 h-20 flex items-center justify-center rounded-2xl bg-syngh-gold/10 border border-syngh-gold/20 mx-auto mb-4">
                <i className={`${lookupMethod === "qr" ? "ri-qr-scan-line" : lookupMethod === "mobile" ? "ri-smartphone-line" : "ri-signal-tower-line"} text-syngh-gold text-4xl`} />
              </div>
              <h2 className="text-xl font-semibold text-white mb-1">
                {lookupMethod === "qr" ? "Scan QR Code" : lookupMethod === "mobile" ? "Enter Mobile Number" : "Tap RFID Card"}
              </h2>
              <p className="text-sm text-syngh-textMuted">
                {lookupMethod === "qr" ? "Position your QR code in the scanner area" : lookupMethod === "mobile" ? "Enter your registered mobile number" : "Tap your RFID card on the reader"}
              </p>
            </div>
            {lookupMethod === "mobile" && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <span className="px-3 py-3 bg-syngh-card border border-syngh-border rounded-lg text-sm text-syngh-textMuted">+63</span>
                  <input type="tel" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="9XX XXX XXXX" className="flex-1 px-4 py-3 syngh-input-3d text-lg placeholder-syngh-textDark text-center tracking-wider" />
                </div>
                <button onClick={handleLookup} className="w-full py-4 bg-syngh-gold text-syngh-bg font-semibold rounded-lg text-lg hover:bg-syngh-goldDark transition-colors cursor-pointer">
                  <i className="ri-search-line mr-2" /> Look Up
                </button>
              </div>
            )}
            {(lookupMethod === "qr" || lookupMethod === "rfid") && (
              <div className="text-center space-y-4">
                <div className="w-48 h-48 border-2 border-syngh-gold/30 rounded-lg mx-auto flex items-center justify-center relative">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-syngh-gold" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-syngh-gold" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-syngh-gold" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-syngh-gold" />
                  <i className={`${lookupMethod === "qr" ? "ri-qr-scan-line" : "ri-signal-tower-line"} text-5xl text-syngh-gold/50 animate-pulse`} />
                </div>
                <button onClick={handleLookup} className="px-8 py-3 bg-syngh-gold text-syngh-bg font-semibold rounded-lg text-sm hover:bg-syngh-goldDark transition-colors cursor-pointer">
                  <i className="ri-search-line mr-2" /> Simulate Scan
                </button>
              </div>
            )}
          </div>
        )}

        {/* MEMBER */}
        {screen === "member" && selectedMember && (
          <div className="w-full max-w-md space-y-4">
            <div className="text-center mb-4">
              <div className="w-24 h-24 rounded-full bg-syngh-gold/10 border-2 border-syngh-gold/20 flex items-center justify-center mx-auto mb-3">
                <i className="ri-user-line text-syngh-gold text-4xl" />
              </div>
              <h2 className="text-xl font-semibold text-white">{selectedMember.name}</h2>
              <p className="text-sm text-syngh-textMuted">{selectedMember.mobile}</p>
            </div>
            <div className="bg-syngh-card border border-syngh-border rounded-lg p-4 space-y-3">
              {[
                { label: "Current Plan", value: selectedMember.plan, color: "text-syngh-gold" },
                { label: "Status", value: selectedMember.status, color: selectedMember.status === "Active" ? "text-syngh-success" : selectedMember.status === "Expiring" ? "text-syngh-warning" : "text-syngh-danger" },
                { label: "Expiry", value: selectedMember.expiryDate, color: "text-white" },
                { label: "Days Left", value: `${selectedMember.daysLeft} days`, color: selectedMember.daysLeft > 7 ? "text-syngh-success" : selectedMember.daysLeft > 0 ? "text-syngh-warning" : "text-syngh-danger" },
                { label: "Due Amount", value: selectedMember.due > 0 ? formatPeso(selectedMember.due) : "None", color: selectedMember.due > 0 ? "text-syngh-danger" : "text-syngh-success" },
                { label: "Last Visit", value: selectedMember.lastVisit, color: "text-white" },
                { label: "Attendance", value: `${selectedMember.attendance} visits`, color: "text-white" },
              ].map((row) => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-sm text-syngh-textMuted">{row.label}</span>
                  <span className={`text-sm font-medium ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setScreen("plans")} className="w-full py-4 bg-syngh-gold text-syngh-bg font-semibold rounded-lg text-lg hover:bg-syngh-goldDark transition-colors cursor-pointer">
              <i className="ri-refresh-line mr-2" /> Renew Membership
            </button>
          </div>
        )}

        {/* PLANS */}
        {screen === "plans" && (
          <div className="w-full max-w-4xl space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-white mb-1">{selectedMember ? "Select Plan" : "Buy Day Pass"}</h2>
              <p className="text-sm text-syngh-textMuted">Choose a plan to continue</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {kioskPlans.map((plan) => {
                const po = plan.paymentOptions;
                const iconMap: Record<string, string> = { daypass: "ri-ticket-line", pt: "ri-user-star-line", groupx: "ri-group-line", basic: "ri-star-line", standard: "ri-star-line", premium: "ri-star-fill", vip: "ri-vip-crown-line" };
                const colorMap: Record<string, string> = { daypass: "text-syngh-success", pt: "text-syngh-gold", groupx: "text-syngh-info", basic: "text-syngh-textDark", standard: "text-syngh-gold", premium: "text-syngh-gold", vip: "text-syngh-gold" };
                return (
                  <button key={plan.id} onClick={() => handlePlanSelect(plan)} className="flex flex-col text-left p-5 bg-syngh-card border border-syngh-border rounded-xl hover:border-syngh-gold/30 transition-all cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                      <i className={`${iconMap[plan.id] || "ri-star-line"} ${colorMap[plan.id] || "text-syngh-gold"} text-lg`} />
                    </div>
                    <p className="text-xs text-syngh-textMuted mb-2">{plan.duration}</p>
                    <div className="space-y-2 mb-3">
                      {po.enableMonthly && (
                        <div className="p-2 rounded-lg bg-syngh-gold/5 border border-syngh-gold/15">
                          <p className="text-xs text-syngh-textMuted">Pay Monthly</p>
                          <p className="text-sm font-bold text-syngh-gold">{formatPeso(po.monthlyAmount)}<span className="text-xs font-normal text-syngh-textMuted">/month</span></p>
                          <p className="text-xs text-syngh-textMuted">{po.monthlyPayments} payments · Total {formatPeso(po.monthlyAmount * po.monthlyPayments)}</p>
                          <p className="text-[10px] text-amber-400 mt-0.5"><i className="ri-bank-card-line mr-0.5" />Credit Card only</p>
                        </div>
                      )}
                      {po.enableOneTime && (
                        <div className="p-2 rounded-lg bg-syngh-bg border border-syngh-border">
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-syngh-textMuted">Pay One-Time</p>
                            {po.oneTimeDiscount > 0 && (
                              <span className="text-[10px] text-syngh-success bg-syngh-success/10 border border-syngh-success/20 px-1.5 py-0.5 rounded-full">Save {po.oneTimeDiscount}%</span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-white">{formatPeso(po.oneTimeFinal)}</p>
                          {po.oneTimeDiscount > 0 && (
                            <p className="text-xs text-syngh-textMuted line-through">{formatPeso(po.oneTimeRegular)}</p>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1 mb-3">
                      {plan.features.map((f, i) => (
                        <p key={i} className="text-xs text-syngh-textMuted flex items-center gap-1">
                          <i className="ri-check-line text-syngh-success text-xs" /> {f}
                        </p>
                      ))}
                    </div>
                    <span className="mt-auto text-center text-sm font-medium text-syngh-gold border border-syngh-gold/20 bg-syngh-gold/5 py-2 rounded-lg">Select Plan</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PAYMENT */}
        {screen === "payment" && selectedPlan && (
          <div className="w-full max-w-lg space-y-5">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-white mb-1">Payment</h2>
              <p className="text-sm text-syngh-textMuted">Select payment type &amp; method</p>
            </div>

            {/* Payment Type Selection */}
            {selectedPlan.paymentOptions.enableMonthly && selectedPlan.paymentOptions.enableOneTime && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-white">Choose Payment Type</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handlePaymentTypeChange("monthly")}
                    className={`flex flex-col items-start p-4 rounded-xl border transition-all cursor-pointer ${selectedPaymentType === "monthly" ? "bg-syngh-gold/10 border-syngh-gold/30" : "bg-syngh-card border-syngh-border hover:border-syngh-gold/20"}`}
                  >
                    <div className="flex items-center gap-2 mb-2 w-full">
                      <i className="ri-calendar-line text-syngh-gold" />
                      <span className="text-sm font-semibold text-white">Pay Monthly</span>
                      {selectedPaymentType === "monthly" && <i className="ri-check-line text-syngh-gold ml-auto" />}
                    </div>
                    <p className="text-lg font-bold text-syngh-gold">{formatPeso(selectedPlan.paymentOptions.monthlyAmount)}<span className="text-xs font-normal text-syngh-textMuted"> /month</span></p>
                    <p className="text-xs text-syngh-textMuted">{selectedPlan.paymentOptions.monthlyPayments} payments</p>
                    <p className="text-xs text-amber-400 mt-1"><i className="ri-bank-card-line mr-1" />Credit Card only</p>
                  </button>
                  <button
                    onClick={() => handlePaymentTypeChange("onetime")}
                    className={`flex flex-col items-start p-4 rounded-xl border transition-all cursor-pointer ${selectedPaymentType === "onetime" ? "bg-syngh-gold/10 border-syngh-gold/30" : "bg-syngh-card border-syngh-border hover:border-syngh-gold/20"}`}
                  >
                    <div className="flex items-center gap-2 mb-2 w-full">
                      <i className="ri-money-cny-circle-line text-syngh-gold" />
                      <span className="text-sm font-semibold text-white">Pay One-Time</span>
                      {selectedPaymentType === "onetime" && <i className="ri-check-line text-syngh-gold ml-auto" />}
                    </div>
                    <p className="text-lg font-bold text-white">{formatPeso(selectedPlan.paymentOptions.oneTimeFinal)}</p>
                    {selectedPlan.paymentOptions.oneTimeDiscount > 0 && (
                      <>
                        <p className="text-xs text-syngh-textMuted line-through">{formatPeso(selectedPlan.paymentOptions.oneTimeRegular)}</p>
                        <p className="text-xs text-syngh-success">Save {selectedPlan.paymentOptions.oneTimeDiscount}%</p>
                      </>
                    )}
                    <p className="text-xs text-syngh-textMuted mt-1">Multiple payment options</p>
                  </button>
                </div>
              </div>
            )}

            {/* Payment Method */}
            {selectedPaymentType && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">Payment Method</p>
                  {selectedPaymentType === "monthly" && (
                    <span className="text-xs px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
                      <i className="ri-lock-line mr-1" />Recurring requires Credit Card
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  {availablePaymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setSelectedPayment(method.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left cursor-pointer ${selectedPayment === method.id ? "bg-syngh-gold/10 border-syngh-gold/30" : "bg-syngh-card border-syngh-border hover:border-syngh-gold/20"}`}
                    >
                      <div className={`w-12 h-12 flex items-center justify-center rounded-lg border ${selectedPayment === method.id ? "bg-syngh-gold/10 border-syngh-gold/20" : "bg-syngh-bg border-syngh-border"}`}>
                        <i className={`${method.icon} text-lg ${selectedPayment === method.id ? "text-syngh-gold" : "text-syngh-textMuted"}`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">{method.label}</p>
                        <p className="text-xs text-syngh-textMuted">
                          {method.instant ? "Instant activation" : "Pending verification by gym staff"}
                        </p>
                      </div>
                      {!method.instant && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400">Pending</span>
                      )}
                      {selectedPayment === method.id && <i className="ri-check-line text-syngh-gold" />}
                    </button>
                  ))}
                </div>

                {/* Warning for cash/bank transfer */}
                {selectedPaymentType === "onetime" && (selectedPayment === "Cash" || selectedPayment === "Bank Transfer") && (
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <i className="ri-alarm-warning-line text-amber-400 text-lg flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-amber-400">Pending Verification Required</p>
                      <p className="text-xs text-amber-400/80 mt-0.5">Membership will activate only after gym confirms payment. No door access, QR access, or biometric access until approved.</p>
                    </div>
                  </div>
                )}

                {/* Reference No for Bank Transfer */}
                {selectedPaymentType === "onetime" && selectedPayment === "Bank Transfer" && (
                  <div>
                    <label className="block text-xs text-syngh-textMuted mb-1.5">Reference / Transaction Number</label>
                    <input
                      type="text"
                      value={referenceNo}
                      onChange={(e) => setReferenceNo(e.target.value)}
                      placeholder="Enter bank reference number"
                      className="w-full px-4 py-3 syngh-input-3d text-sm"
                    />
                  </div>
                )}

                {/* Proof Upload for cash/bank */}
                {selectedPaymentType === "onetime" && (selectedPayment === "Cash" || selectedPayment === "Bank Transfer") && (
                  <div>
                    <label className="block text-xs text-syngh-textMuted mb-1.5">Upload Payment Proof (optional)</label>
                    <button
                      onClick={() => setProofUploaded(true)}
                      className={`w-full py-3 rounded-xl border-2 border-dashed transition-all cursor-pointer text-sm ${proofUploaded ? "border-syngh-success/30 bg-syngh-success/5 text-syngh-success" : "border-syngh-border text-syngh-textMuted hover:border-syngh-gold/30"}`}
                    >
                      {proofUploaded ? (
                        <><i className="ri-check-line mr-2" />proof_payment.jpg uploaded</>
                      ) : (
                        <><i className="ri-upload-line mr-2" />Tap to upload receipt / screenshot</>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Order Summary */}
            {selectedPaymentType && (
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-syngh-textMuted">Plan</span>
                  <span className="text-sm font-medium text-white">{selectedPlan.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-syngh-textMuted">Duration</span>
                  <span className="text-sm font-medium text-white">{selectedPlan.duration}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-syngh-textMuted">Payment Type</span>
                  <span className={`text-sm font-semibold px-2 py-0.5 rounded-full border ${selectedPaymentType === "monthly" ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-white/10 text-white border-white/20"}`}>
                    {selectedPaymentType === "monthly" ? "Monthly Recurring" : "One-Time"}
                  </span>
                </div>
                {selectedPaymentType === "monthly" && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-syngh-textMuted">Monthly Amount</span>
                      <span className="text-sm font-medium text-syngh-gold">{formatPeso(selectedPlan.paymentOptions.monthlyAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-syngh-textMuted">Payments</span>
                      <span className="text-sm font-medium text-white">{selectedPlan.paymentOptions.monthlyPayments}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-syngh-textMuted">Next Billing</span>
                      <span className="text-sm font-medium text-white">{getNextBillingDate()}</span>
                    </div>
                  </>
                )}
                {selectedPaymentType === "onetime" && selectedPlan.paymentOptions.oneTimeDiscount > 0 && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-syngh-textMuted">Regular Price</span>
                      <span className="text-sm text-syngh-textMuted line-through">{formatPeso(selectedPlan.paymentOptions.oneTimeRegular)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-syngh-textMuted">Discount</span>
                      <span className="text-sm font-medium text-syngh-success">Save {selectedPlan.paymentOptions.oneTimeDiscount}%</span>
                    </div>
                  </>
                )}
                <div className="flex items-center justify-between border-t border-syngh-border pt-3">
                  <span className="text-lg font-semibold text-white">{selectedPaymentType === "monthly" ? "Due Today" : "Total"}</span>
                  <span className="text-2xl font-bold text-syngh-gold">{formatPeso(getPaymentAmount())}</span>
                </div>
              </div>
            )}

            <button
              onClick={handlePay}
              disabled={!selectedPaymentType}
              className={`w-full py-4 font-semibold rounded-lg text-lg transition-colors cursor-pointer ${selectedPaymentType ? "bg-syngh-gold text-syngh-bg hover:bg-syngh-goldDark" : "bg-syngh-border text-syngh-textMuted cursor-not-allowed"}`}
            >
              <i className="ri-shield-check-line mr-2" />
              {!selectedPaymentType
                ? "Select a payment type above"
                : (selectedPayment === "Cash" || selectedPayment === "Bank Transfer")
                ? `Submit Payment Request`
                : `Pay ${formatPeso(getPaymentAmount())}`
              }
            </button>
          </div>
        )}

        {/* SUCCESS */}
        {screen === "success" && (
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="w-24 h-24 rounded-full bg-syngh-success/10 border-2 border-syngh-success/20 flex items-center justify-center mx-auto">
              <i className="ri-check-line text-syngh-success text-5xl" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-white mb-1">Payment Successful</h2>
              <p className="text-sm text-syngh-textMuted">Your membership is now active</p>
            </div>
            <div className="bg-syngh-card border border-syngh-border rounded-lg p-5 space-y-3 text-left">
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Receipt</span><span className="text-sm font-mono text-syngh-gold">{receiptNo}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Plan</span><span className="text-sm font-medium text-white">{selectedPlan?.name}</span></div>
              <div className="flex justify-between">
                <span className="text-sm text-syngh-textMuted">Payment Type</span>
                <span className={`text-sm font-semibold px-2 py-0.5 rounded-full border ${selectedPaymentType === "monthly" ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-white/10 text-white border-white/20"}`}>
                  {selectedPaymentType === "monthly" ? "Monthly Recurring" : "One-Time"}
                </span>
              </div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Amount Paid</span><span className="text-sm font-medium text-syngh-gold">{formatPeso(getPaymentAmount())}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Payment Method</span><span className="text-sm font-medium text-white">{selectedPayment}</span></div>
              {selectedPaymentType === "monthly" && selectedPlan && (
                <>
                  <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Remaining Payments</span><span className="text-sm font-medium text-white">{selectedPlan.paymentOptions.monthlyPayments - 1} more</span></div>
                  <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Next Billing Date</span><span className="text-sm font-medium text-white">{getNextBillingDate()}</span></div>
                  <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Recurring Status</span><span className="text-sm font-medium text-syngh-success">Active</span></div>
                </>
              )}
              {selectedPaymentType === "onetime" && selectedPlan && selectedPlan.paymentOptions.oneTimeDiscount > 0 && (
                <>
                  <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Discount Applied</span><span className="text-sm font-medium text-syngh-success">Save {selectedPlan.paymentOptions.oneTimeDiscount}%</span></div>
                  <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Full Paid Period</span><span className="text-sm font-medium text-white">{selectedPlan.duration}</span></div>
                </>
              )}
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Date</span><span className="text-sm font-medium text-white">{new Date().toLocaleDateString("en-PH")}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Member</span><span className="text-sm font-medium text-white">{selectedMember?.name || "Walk-in"}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Membership Status</span><span className="text-sm font-medium text-syngh-success">Active</span></div>
            </div>
            <div className="space-y-3">
              <button className="w-full py-3 bg-syngh-gold text-syngh-bg font-semibold rounded-lg text-sm hover:bg-syngh-goldDark transition-colors cursor-pointer">
                <i className="ri-printer-line mr-2" /> Print Receipt
              </button>
              <div className="flex gap-3">
                <button onClick={handleHome} className="flex-1 py-3 bg-syngh-card border border-syngh-border text-white font-medium rounded-lg text-sm hover:border-syngh-gold/30 transition-colors cursor-pointer">
                  <i className="ri-home-4-line mr-2" /> Home
                </button>
                <button onClick={handleHome} className="flex-1 py-3 bg-syngh-success/10 border border-syngh-success/30 text-syngh-success font-medium rounded-lg text-sm hover:bg-syngh-success/20 transition-colors cursor-pointer">
                  <i className="ri-door-open-line mr-2" /> Open Door
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PENDING (Cash / Bank Transfer) */}
        {screen === "pending" && (
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="w-24 h-24 rounded-full bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center mx-auto">
              <i className="ri-time-line text-amber-400 text-5xl" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-white mb-1">Payment Submitted</h2>
              <p className="text-sm text-amber-400 font-medium">Pending Verification</p>
              <p className="text-xs text-syngh-textMuted mt-2">Your membership will activate once gym staff confirms your payment.</p>
            </div>

            {/* Warning Banner */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-left">
              <i className="ri-alarm-warning-line text-amber-400 text-lg flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-400">No Access Until Approved</p>
                <p className="text-xs text-amber-400/80 mt-0.5">Door access, QR access, and biometric access will not be activated until gym staff verifies and approves your payment.</p>
              </div>
            </div>

            <div className="bg-syngh-card border border-syngh-border rounded-lg p-5 space-y-3 text-left">
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Reference</span><span className="text-sm font-mono text-amber-400">{receiptNo}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Plan</span><span className="text-sm font-medium text-white">{selectedPlan?.name}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Amount</span><span className="text-sm font-medium text-syngh-gold">{formatPeso(getPaymentAmount())}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Payment Method</span><span className="text-sm font-medium text-white">{selectedPayment}</span></div>
              {referenceNo && <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Bank Ref No.</span><span className="text-sm font-mono text-white">{referenceNo}</span></div>}
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Proof Uploaded</span><span className={`text-sm font-medium ${proofUploaded ? "text-syngh-success" : "text-syngh-textMuted"}`}>{proofUploaded ? "Yes" : "No"}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Member</span><span className="text-sm font-medium text-white">{selectedMember?.name || "Walk-in"}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Membership Status</span><span className="text-sm font-semibold text-amber-400 flex items-center gap-1"><i className="ri-time-line text-xs" />Pending Payment Verification</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Submitted</span><span className="text-sm font-medium text-white">{new Date().toLocaleDateString("en-PH")}</span></div>
            </div>

            {/* Instructions */}
            <div className="bg-syngh-card border border-syngh-border rounded-lg p-4 text-left space-y-2">
              <p className="text-sm font-semibold text-white"><i className="ri-information-line text-syngh-gold mr-2" />Payment Instructions</p>
              {selectedPayment === "Cash" ? (
                <p className="text-xs text-syngh-textMuted">Please proceed to the gym reception and pay in cash. Show this reference number: <span className="font-mono text-syngh-gold">{receiptNo}</span></p>
              ) : (
                <p className="text-xs text-syngh-textMuted">Transfer to: <strong className="text-white">Gold Fitness Manila</strong><br />Bank: BDO | Account: 1234 5678 9012<br />Show your reference: <span className="font-mono text-syngh-gold">{receiptNo}</span></p>
              )}
            </div>

            <button className="w-full py-3 bg-syngh-gold text-syngh-bg font-semibold rounded-lg text-sm hover:bg-syngh-goldDark transition-colors cursor-pointer">
              <i className="ri-printer-line mr-2" /> Print Payment Instructions
            </button>
            <button onClick={handleHome} className="w-full py-3 bg-syngh-card border border-syngh-border text-white font-medium rounded-lg text-sm hover:border-syngh-gold/30 transition-colors cursor-pointer">
              <i className="ri-home-4-line mr-2" /> Back to Home
            </button>
          </div>
        )}
      </div>

      {/* Back Confirm Modal */}
      {showBackConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowBackConfirm(false)}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-4">
              <i className="ri-question-line text-3xl text-syngh-warning mb-2" />
              <h3 className="text-lg font-semibold text-white">Go Back?</h3>
              <p className="text-sm text-syngh-textMuted">Any unsaved progress will be lost.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowBackConfirm(false)} className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold cursor-pointer">Stay</button>
              <button onClick={handleConfirmBack} className="flex-1 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark cursor-pointer">Go Back</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}