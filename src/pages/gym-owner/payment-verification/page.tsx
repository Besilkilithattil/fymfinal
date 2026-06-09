import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";

const formatPeso = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);

type VerifStatus = "Pending" | "Approved" | "Rejected" | "More Info";

interface PendingPayment {
  id: number;
  member: string;
  memberId: string;
  mobile: string;
  plan: string;
  paymentType: "One-Time" | "Monthly";
  paymentMethod: "Cash" | "Bank Transfer";
  amount: number;
  referenceNo: string;
  proofUploaded: boolean;
  submittedDate: string;
  submittedTime: string;
  status: VerifStatus;
  notes: string;
  rejectionReason?: string;
  approvedBy?: string;
  channel: "Kiosk" | "Member App" | "Gym Admin" | "Website";
}

const MOCK_PENDING: PendingPayment[] = [
  {
    id: 1, member: "Angela Marie Lopez", memberId: "GFM-2024-004", mobile: "09204567890",
    plan: "Standard 3 Months", paymentType: "One-Time", paymentMethod: "Cash",
    amount: 6000, referenceNo: "", proofUploaded: false,
    submittedDate: "2026-05-30", submittedTime: "10:25 AM", status: "Pending", notes: "", channel: "Kiosk",
  },
  {
    id: 2, member: "Jennifer Tan", memberId: "GFM-2024-006", mobile: "09226789012",
    plan: "Basic 6 Months", paymentType: "One-Time", paymentMethod: "Bank Transfer",
    amount: 8500, referenceNo: "BDO-20260530-00123", proofUploaded: true,
    submittedDate: "2026-05-30", submittedTime: "09:10 AM", status: "Pending", notes: "", channel: "Member App",
  },
  {
    id: 3, member: "Marcus Lim", memberId: "GFM-2024-009", mobile: "09259012345",
    plan: "Premium 6 Months", paymentType: "One-Time", paymentMethod: "Cash",
    amount: 14800, referenceNo: "", proofUploaded: false,
    submittedDate: "2026-05-29", submittedTime: "04:45 PM", status: "Pending", notes: "", channel: "Kiosk",
  },
  {
    id: 4, member: "Kristine Garcia", memberId: "GFM-2024-008", mobile: "09248901234",
    plan: "Standard 3 Months", paymentType: "One-Time", paymentMethod: "Bank Transfer",
    amount: 6000, referenceNo: "METROBANK-20260529-88421", proofUploaded: true,
    submittedDate: "2026-05-29", submittedTime: "02:15 PM", status: "More Info", notes: "Please send clearer photo of receipt", channel: "Member App",
  },
  {
    id: 5, member: "Bryan Aquino", memberId: "GFM-2024-011", mobile: "09271234567",
    plan: "Basic 6 Months", paymentType: "One-Time", paymentMethod: "Cash",
    amount: 8500, referenceNo: "", proofUploaded: false,
    submittedDate: "2026-05-28", submittedTime: "11:30 AM", status: "Approved", notes: "", approvedBy: "Jenny Santos", channel: "Kiosk",
  },
  {
    id: 6, member: "Diana Santos", memberId: "GFM-2024-010", mobile: "09260123456",
    plan: "GroupX 1 Month", paymentType: "One-Time", paymentMethod: "Bank Transfer",
    amount: 3200, referenceNo: "BPI-20260528-55678", proofUploaded: true,
    submittedDate: "2026-05-28", submittedTime: "08:00 AM", status: "Rejected", notes: "Amount does not match plan price", rejectionReason: "Incorrect amount transferred. Expected ₱3,200 but received ₱3,000.", channel: "Member App",
  },
];

const STATUS_STYLE: Record<VerifStatus, { bg: string; text: string; icon: string }> = {
  Pending: { bg: "bg-amber-500/10 border-amber-500/20", text: "text-amber-500", icon: "ri-time-line" },
  Approved: { bg: "bg-emerald-500/10 border-emerald-500/20", text: "text-emerald-500", icon: "ri-check-line" },
  Rejected: { bg: "bg-red-500/10 border-red-500/20", text: "text-red-500", icon: "ri-close-line" },
  "More Info": { bg: "bg-sky-500/10 border-sky-500/20", text: "text-sky-400", icon: "ri-question-line" },
};

const CHANNEL_STYLE: Record<string, string> = {
  Kiosk: "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20",
  "Member App": "bg-sky-500/10 text-sky-400 border-sky-500/20",
  "Gym Admin": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Website: "bg-violet-500/10 text-violet-400 border-violet-500/20",
};

interface ActionModalData {
  payment: PendingPayment;
  action: "approve" | "reject" | "info";
}

export default function PaymentVerificationPage() {
  const [payments, setPayments] = useState<PendingPayment[]>(MOCK_PENDING);
  const [filter, setFilter] = useState<"All" | VerifStatus>("All");
  const [search, setSearch] = useState("");
  const [actionModal, setActionModal] = useState<ActionModalData | null>(null);
  const [actionNote, setActionNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [viewModal, setViewModal] = useState<PendingPayment | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = payments.filter((p) => {
    const matchesFilter = filter === "All" || p.status === filter;
    const matchesSearch = p.member.toLowerCase().includes(search.toLowerCase()) ||
      p.memberId.toLowerCase().includes(search.toLowerCase()) ||
      p.referenceNo.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const pendingCount = payments.filter((p) => p.status === "Pending" || p.status === "More Info").length;
  const approvedCount = payments.filter((p) => p.status === "Approved").length;
  const rejectedCount = payments.filter((p) => p.status === "Rejected").length;
  const totalPendingAmount = payments.filter((p) => p.status === "Pending" || p.status === "More Info").reduce((s, p) => s + p.amount, 0);

  const handleApprove = (p: PendingPayment) => {
    setActionModal({ payment: p, action: "approve" });
    setActionNote("");
  };
  const handleReject = (p: PendingPayment) => {
    setActionModal({ payment: p, action: "reject" });
    setActionNote("");
  };
  const handleRequestInfo = (p: PendingPayment) => {
    setActionModal({ payment: p, action: "info" });
    setActionNote("");
  };

  const confirmAction = () => {
    if (!actionModal) return;
    const { payment, action } = actionModal;

    setPayments((prev) => prev.map((p) => {
      if (p.id !== payment.id) return p;
      if (action === "approve") return { ...p, status: "Approved" as VerifStatus, approvedBy: "Admin", notes: actionNote };
      if (action === "reject") return { ...p, status: "Rejected" as VerifStatus, rejectionReason: actionNote };
      if (action === "info") return { ...p, status: "More Info" as VerifStatus, notes: actionNote };
      return p;
    }));

    if (action === "approve") showToast(`✓ Payment approved for ${payment.member}. Membership activated.`);
    if (action === "reject") showToast(`Payment rejected for ${payment.member}.`);
    if (action === "info") showToast(`More info requested from ${payment.member}.`);

    setActionModal(null);
    setActionNote("");
  };

  return (
    <GymOwnerLayout
      title="Payment Verification"
      subtitle="Review and approve pending cash / bank transfer payments"
    >
      {toast && (
        <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900 animate-in slide-in-from-right duration-300">
          <i className="ri-check-line text-green-500" />
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Pending Verification", value: pendingCount, icon: "ri-time-line", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
            { label: "Approved", value: approvedCount, icon: "ri-checkbox-circle-line", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
            { label: "Rejected", value: rejectedCount, icon: "ri-close-circle-line", color: "text-red-500", bg: "bg-red-500/10 border-red-500/20" },
            { label: "Pending Amount", value: formatPeso(totalPendingAmount), icon: "ri-money-cny-circle-line", color: "text-syngh-gold", bg: "bg-syngh-gold/10 border-syngh-gold/20" },
          ].map((s) => (
            <div key={s.label} className={`syngh-card-elevated p-4 border ${s.bg}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${s.bg} border`}>
                  <i className={`${s.icon} text-lg ${s.color}`} />
                </div>
                <div>
                  <p className="text-xs text-syngh-text-muted">{s.label}</p>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Info Banner */}
        <div className="flex items-start gap-3 p-4 rounded-xl syngh-card-elevated" style={{ border: "1px solid rgba(245, 158, 11, 0.25)", background: "rgba(245, 158, 11, 0.05)" }}>
          <i className="ri-shield-check-line text-amber-500 text-lg flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Payment Verification Rules</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--syngh-text-muted)" }}>
              Cash and Bank Transfer payments require manual verification before membership is activated. No door access, QR access, or biometric access is granted until an admin approves the payment. Approved payments immediately activate membership, update expiry, and create a receipt.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="syngh-card-elevated p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {(["All", "Pending", "More Info", "Approved", "Rejected"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-lg text-sm transition-all whitespace-nowrap cursor-pointer ${filter === f ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "bg-syngh-bg text-syngh-text-muted border border-syngh-border hover:text-syngh-text"}`}
              >
                {f}
                {f !== "All" && (
                  <span className="ml-1.5 text-xs">({payments.filter((p) => p.status === f).length})</span>
                )}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-text-muted">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member or ref..."
              className="syngh-input-3d pl-9 pr-4 py-2 w-full text-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="syngh-card-elevated overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b" style={{ borderColor: "var(--syngh-border)", background: "var(--syngh-input-bg)" }}>
                <tr>
                  {["Member", "Plan", "Payment Type", "Payment Method", "Amount", "Reference No", "Proof", "Submitted", "Channel", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold px-4 py-3 whitespace-nowrap" style={{ color: "var(--syngh-text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--syngh-border)" }}>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="text-center py-12 text-sm" style={{ color: "var(--syngh-text-muted)" }}>
                      <i className="ri-inbox-line text-2xl mb-2 block" />
                      No payments found
                    </td>
                  </tr>
                ) : filtered.map((p) => {
                  const st = STATUS_STYLE[p.status];
                  return (
                    <tr key={p.id} className="hover:bg-syngh-cardHover/30 transition-colors">
                      {/* Member */}
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{p.member}</p>
                        <p className="text-xs whitespace-nowrap" style={{ color: "var(--syngh-text-muted)" }}>{p.memberId} · {p.mobile}</p>
                      </td>
                      {/* Plan */}
                      <td className="px-4 py-3">
                        <p className="text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{p.plan}</p>
                      </td>
                      {/* Payment Type */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap border ${p.paymentType === "Monthly" ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20" : "bg-white/10 text-white border-white/20"}`}>
                          {p.paymentType}
                        </span>
                      </td>
                      {/* Payment Method */}
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>
                          <i className={`${p.paymentMethod === "Cash" ? "ri-money-cny-circle-line" : "ri-bank-line"} text-syngh-gold text-xs`} />
                          {p.paymentMethod}
                        </span>
                      </td>
                      {/* Amount */}
                      <td className="px-4 py-3">
                        <span className="text-sm font-bold whitespace-nowrap text-syngh-gold">{formatPeso(p.amount)}</span>
                      </td>
                      {/* Reference No */}
                      <td className="px-4 py-3">
                        {p.referenceNo ? (
                          <span className="text-xs font-mono" style={{ color: "var(--syngh-text)" }}>{p.referenceNo}</span>
                        ) : (
                          <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>—</span>
                        )}
                      </td>
                      {/* Proof */}
                      <td className="px-4 py-3">
                        {p.proofUploaded ? (
                          <button className="flex items-center gap-1 text-xs text-emerald-500 hover:text-emerald-400 cursor-pointer whitespace-nowrap">
                            <i className="ri-image-line" /> View Proof
                          </button>
                        ) : (
                          <span className="text-xs text-amber-500 whitespace-nowrap"><i className="ri-image-2-line mr-1" />No proof</span>
                        )}
                      </td>
                      {/* Submitted */}
                      <td className="px-4 py-3">
                        <p className="text-xs whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{p.submittedDate}</p>
                        <p className="text-xs whitespace-nowrap" style={{ color: "var(--syngh-text-muted)" }}>{p.submittedTime}</p>
                      </td>
                      {/* Channel */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap border ${CHANNEL_STYLE[p.channel]}`}>
                          {p.channel}
                        </span>
                      </td>
                      {/* Status */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap border ${st.bg} ${st.text}`}>
                          <i className={`${st.icon} text-xs`} />
                          {p.status}
                        </span>
                        {p.status === "Approved" && p.approvedBy && (
                          <p className="text-[10px] mt-0.5 whitespace-nowrap" style={{ color: "var(--syngh-text-muted)" }}>by {p.approvedBy}</p>
                        )}
                        {p.status === "Rejected" && p.rejectionReason && (
                          <p className="text-[10px] mt-0.5 max-w-[120px] truncate text-red-400" title={p.rejectionReason}>{p.rejectionReason}</p>
                        )}
                        {p.status === "More Info" && p.notes && (
                          <p className="text-[10px] mt-0.5 max-w-[120px] truncate" style={{ color: "var(--syngh-text-muted)" }} title={p.notes}>{p.notes}</p>
                        )}
                      </td>
                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 whitespace-nowrap">
                          <button
                            onClick={() => setViewModal(p)}
                            title="View Details"
                            className="syngh-btn-icon view cursor-pointer"
                          >
                            <i className="ri-eye-line text-sm" />
                          </button>
                          {(p.status === "Pending" || p.status === "More Info") && (
                            <>
                              <button
                                onClick={() => handleApprove(p)}
                                title="Approve Payment"
                                className="w-8 h-8 flex items-center justify-center rounded-lg text-emerald-500 border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                              >
                                <i className="ri-check-line text-sm" />
                              </button>
                              <button
                                onClick={() => handleReject(p)}
                                title="Reject Payment"
                                className="w-8 h-8 flex items-center justify-center rounded-lg text-red-500 border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 transition-colors cursor-pointer"
                              >
                                <i className="ri-close-line text-sm" />
                              </button>
                              <button
                                onClick={() => handleRequestInfo(p)}
                                title="Request More Info"
                                className="w-8 h-8 flex items-center justify-center rounded-lg text-sky-400 border border-sky-400/20 bg-sky-400/10 hover:bg-sky-400/20 transition-colors cursor-pointer"
                              >
                                <i className="ri-question-line text-sm" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* View Modal */}
      {viewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto" onClick={() => setViewModal(null)}>
          <div className="syngh-modal w-full max-w-lg my-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--syngh-border)" }}>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Payment Details</h2>
              <button onClick={() => setViewModal(null)} className="syngh-btn-icon cursor-pointer"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 space-y-4">
              {/* Status Banner */}
              <div className={`flex items-center gap-3 p-3 rounded-xl border ${STATUS_STYLE[viewModal.status].bg}`}>
                <i className={`${STATUS_STYLE[viewModal.status].icon} text-xl ${STATUS_STYLE[viewModal.status].text}`} />
                <div>
                  <p className={`text-sm font-bold ${STATUS_STYLE[viewModal.status].text}`}>{viewModal.status}</p>
                  {viewModal.rejectionReason && <p className="text-xs text-red-400">{viewModal.rejectionReason}</p>}
                  {viewModal.notes && viewModal.status === "More Info" && <p className="text-xs text-sky-400">{viewModal.notes}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "Member", value: viewModal.member },
                  { label: "Member ID", value: viewModal.memberId },
                  { label: "Mobile", value: viewModal.mobile },
                  { label: "Plan", value: viewModal.plan },
                  { label: "Payment Type", value: viewModal.paymentType },
                  { label: "Payment Method", value: viewModal.paymentMethod },
                  { label: "Amount", value: formatPeso(viewModal.amount) },
                  { label: "Reference No", value: viewModal.referenceNo || "—" },
                  { label: "Proof Uploaded", value: viewModal.proofUploaded ? "Yes" : "No" },
                  { label: "Channel", value: viewModal.channel },
                  { label: "Submitted Date", value: viewModal.submittedDate },
                  { label: "Submitted Time", value: viewModal.submittedTime },
                ].map((row) => (
                  <div key={row.label} className="rounded-lg p-3" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                    <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{row.label}</p>
                    <p className="font-semibold text-sm mt-0.5" style={{ color: "var(--syngh-text)" }}>{row.value}</p>
                  </div>
                ))}
              </div>

              {/* Fraud Warning */}
              {!viewModal.proofUploaded && viewModal.paymentMethod === "Bank Transfer" && (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <i className="ri-alarm-warning-line text-red-400 text-lg flex-shrink-0" />
                  <p className="text-xs text-red-400">No proof of payment uploaded. Verify via bank records before approving to prevent fraud.</p>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3" style={{ borderColor: "var(--syngh-border)" }}>
              <button onClick={() => setViewModal(null)} className="syngh-pill px-4 py-2 text-sm cursor-pointer">Close</button>
              {(viewModal.status === "Pending" || viewModal.status === "More Info") && (
                <>
                  <button onClick={() => { setViewModal(null); handleApprove(viewModal); }} className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-check-line mr-1" /> Approve
                  </button>
                  <button onClick={() => { setViewModal(null); handleReject(viewModal); }} className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-close-line mr-1" /> Reject
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setActionModal(null)}>
          <div className="syngh-modal w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b" style={{ borderColor: "var(--syngh-border)" }}>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>
                {actionModal.action === "approve" && "Approve Payment"}
                {actionModal.action === "reject" && "Reject Payment"}
                {actionModal.action === "info" && "Request More Information"}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
                  {actionModal.payment.member.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>{actionModal.payment.member}</p>
                  <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{actionModal.payment.plan} · {formatPeso(actionModal.payment.amount)} via {actionModal.payment.paymentMethod}</p>
                </div>
              </div>

              {actionModal.action === "approve" && (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <i className="ri-checkbox-circle-line text-emerald-500 text-lg flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-500">Approval Actions</p>
                    <p className="text-xs text-emerald-500/80 mt-0.5">This will: Activate membership immediately · Update expiry date · Create receipt · Update member profile · Update dashboard</p>
                  </div>
                </div>
              )}

              {actionModal.action === "reject" && (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <i className="ri-close-circle-line text-red-500 text-lg flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-red-500">Rejection Actions</p>
                    <p className="text-xs text-red-500/80 mt-0.5">This will: Keep membership inactive · Notify member with rejection reason</p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--syngh-text)" }}>
                  {actionModal.action === "approve" ? "Admin Note (optional)" : actionModal.action === "reject" ? "Rejection Reason *" : "Information Requested *"}
                </label>
                <textarea
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  rows={3}
                  maxLength={300}
                  placeholder={
                    actionModal.action === "approve"
                      ? "Any notes for this approval..."
                      : actionModal.action === "reject"
                      ? "Reason for rejection (member will be notified)..."
                      : "What information do you need from the member?"
                  }
                  className="syngh-input-3d w-full px-4 py-2.5 text-sm"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3" style={{ borderColor: "var(--syngh-border)" }}>
              <button onClick={() => setActionModal(null)} className="syngh-pill px-4 py-2 text-sm cursor-pointer">Cancel</button>
              <button
                onClick={confirmAction}
                disabled={actionModal.action !== "approve" && !actionNote.trim()}
                className={`px-5 py-2 text-sm font-semibold rounded-lg text-white transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                  actionModal.action === "approve" ? "bg-emerald-600 hover:bg-emerald-700" :
                  actionModal.action === "reject" ? "bg-red-600 hover:bg-red-700" :
                  "bg-sky-600 hover:bg-sky-700"
                }`}
              >
                {actionModal.action === "approve" && <><i className="ri-check-line mr-1" />Approve & Activate</>}
                {actionModal.action === "reject" && <><i className="ri-close-line mr-1" />Reject Payment</>}
                {actionModal.action === "info" && <><i className="ri-send-plane-line mr-1" />Send Request</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}