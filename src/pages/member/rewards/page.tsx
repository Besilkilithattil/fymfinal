import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberRewards } from "@/mocks/memberPortal";

export default function MemberRewards() {
  const [activeTab, setActiveTab] = useState<"overview" | "history">("overview");

  return (
    <MemberLayout title="Rewards & Gift Days" showBack>
      <div className="p-4 space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <div className="w-10 h-10 flex items-center justify-center rounded-xl mb-2" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
              <i className="ri-gift-line text-lg" style={{ color: "#B8960B" }} />
            </div>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Total Earned</p>
            <p className="text-xl font-bold" style={{ color: "#B8960B" }}>{memberRewards.totalEarned}</p>
          </div>
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <div className="w-10 h-10 flex items-center justify-center rounded-xl mb-2" style={{ background: "rgba(22, 163, 74, 0.08)", border: "1px solid rgba(22, 163, 74, 0.15)" }}>
              <i className="ri-check-double-line text-lg" style={{ color: "#16A34A" }} />
            </div>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Used</p>
            <p className="text-xl font-bold" style={{ color: "#16A34A" }}>{memberRewards.totalUsed}</p>
          </div>
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <div className="w-10 h-10 flex items-center justify-center rounded-xl mb-2" style={{ background: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.15)" }}>
              <i className="ri-time-line text-lg" style={{ color: "#D97706" }} />
            </div>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Pending</p>
            <p className="text-xl font-bold" style={{ color: "#D97706" }}>{memberRewards.pending}</p>
          </div>
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <div className="w-10 h-10 flex items-center justify-center rounded-xl mb-2" style={{ background: "rgba(37, 99, 235, 0.08)", border: "1px solid rgba(37, 99, 235, 0.15)" }}>
              <i className="ri-coins-line text-lg" style={{ color: "#2563EB" }} />
            </div>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Balance</p>
            <p className="text-xl font-bold" style={{ color: "#2563EB" }}>{memberRewards.currentBalance}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${activeTab === "overview" ? "text-white" : ""}`}
            style={activeTab === "overview" ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${activeTab === "history" ? "text-white" : ""}`}
            style={activeTab === "history" ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
          >
            History
          </button>
        </div>

        {activeTab === "overview" && (
          <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>How Gift Days Work</h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
                <i className="ri-check-line text-emerald-500 mt-0.5" />
                Every P1,000 spent on eligible transactions earns 1 Gift Day.
              </li>
              <li className="flex items-start gap-2 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
                <i className="ri-check-line text-emerald-500 mt-0.5" />
                Gift Days are automatically added to your membership expiry.
              </li>
              <li className="flex items-start gap-2 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
                <i className="ri-check-line text-emerald-500 mt-0.5" />
                Eligible transactions: Membership, PT, Classes, Products, Cafe.
              </li>
              <li className="flex items-start gap-2 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
                <i className="ri-check-line text-emerald-500 mt-0.5" />
                Referrals also earn bonus Gift Days for both members.
              </li>
            </ul>
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-3">
            {memberRewards.history.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold" style={{ color: "#B8960B" }}>+{item.giftDays}</span>
                    <span className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>Gift Days</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.status === "Applied" ? "badge-success" : item.status === "Pending" ? "badge-pending" : item.status === "Used" ? "badge-muted" : "badge-danger"}`}>
                    {item.status}
                  </span>
                </div>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{item.type} · {item.date}</p>
                <p className="text-xs mt-1" style={{ color: "var(--syngh-text-muted)" }}>Invoice: {item.invoice}</p>
                {item.status === "Applied" && (
                  <p className="text-[10px] mt-2" style={{ color: "var(--syngh-text-muted)" }}>
                    Expiry: {item.oldExpiry} → {item.newExpiry}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </MemberLayout>
  );
}