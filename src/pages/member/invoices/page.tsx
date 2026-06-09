import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberInvoices, formatPeso } from "@/mocks/memberPortal";

export default function MemberInvoices() {
  const [activeTab, setActiveTab] = useState<"all" | "paid" | "due">("all");
  const [showReceipt, setShowReceipt] = useState<number | null>(null);

  const filtered = activeTab === "all" ? memberInvoices : memberInvoices.filter((i) => i.status.toLowerCase() === activeTab);

  return (
    <MemberLayout title="Invoices & Receipts" showBack>
      <div className="p-4 space-y-4">
        {/* Tabs */}
        <div className="flex gap-2">
          {(["all", "paid", "due"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${activeTab === tab ? "text-white" : ""}`}
              style={activeTab === tab ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Invoices List */}
        <div className="space-y-3">
          {filtered.map((inv) => (
            <div key={inv.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold" style={{ color: "var(--syngh-text)" }}>{inv.invoiceNo}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${inv.status === "Paid" ? "badge-paid" : "badge-due"}`}>
                  {inv.status}
                </span>
              </div>
              <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{inv.description}</p>
              <div className="flex items-center justify-between mt-2">
                <div>
                  <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{inv.date}</p>
                  {inv.status === "Paid" && <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{inv.paymentMethod}</p>}
                </div>
                <span className="text-base font-bold" style={{ color: inv.status === "Paid" ? "#16A34A" : "#DC2626" }}>
                  {formatPeso(inv.amount)}
                </span>
              </div>
              {inv.status === "Paid" && (
                <button
                  onClick={() => setShowReceipt(inv.id)}
                  className="w-full mt-3 py-2 rounded-xl text-xs font-semibold"
                  style={{ color: "#B8960B", border: "1px solid rgba(212, 175, 55, 0.3)", background: "rgba(212, 175, 55, 0.04)" }}
                >
                  <i className="ri-download-line mr-1" /> Download Receipt
                </button>
              )}
              {inv.status === "Due" && (
                <button
                  className="w-full mt-3 py-2.5 rounded-xl text-xs font-semibold text-white"
                  style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
                >
                  Pay Now
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-[430px] p-4 rounded-t-[24px]" style={{ background: "var(--syngh-card)", borderTop: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>Receipt</h3>
              <button onClick={() => setShowReceipt(null)} className="w-8 h-8 flex items-center justify-center">
                <i className="ri-close-line text-lg" style={{ color: "var(--syngh-text-muted)" }} />
              </button>
            </div>
            {(() => {
              const inv = memberInvoices.find((i) => i.id === showReceipt);
              if (!inv) return null;
              return (
                <div className="space-y-3">
                  <div className="text-center mb-4">
                    <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-xl mb-2" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
                      <i className="ri-check-double-line text-2xl" style={{ color: "#16A34A" }} />
                    </div>
                    <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Payment Successful</p>
                    <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{inv.paidDate}</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Invoice</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{inv.invoiceNo}</span></div>
                    <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Description</span><span className="text-sm font-medium text-right" style={{ color: "var(--syngh-text)" }}>{inv.description}</span></div>
                    <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Amount</span><span className="text-sm font-bold" style={{ color: "#B8960B" }}>{formatPeso(inv.amount)}</span></div>
                    <div className="flex justify-between"><span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Method</span><span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{inv.paymentMethod}</span></div>
                  </div>
                  <button className="w-full mt-4 py-3 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
                    <i className="ri-download-line mr-1" /> Download PDF
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </MemberLayout>
  );
}