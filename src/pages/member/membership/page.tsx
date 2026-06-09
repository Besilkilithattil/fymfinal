import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberMembership, memberProfile, formatPeso } from "@/mocks/memberPortal";

export default function MemberMembership() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"overview" | "freeze" | "transfer" | "renewal">("overview");
  const daysLeft = memberMembership.daysLeft;

  return (
    <MemberLayout title="My Membership" showBack>
      <div className="p-4 space-y-4">
        {/* Membership Card */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--syngh-text)" }}>{memberMembership.planName}</h2>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{memberMembership.planType}</p>
            </div>
            <span className="badge-active text-sm px-3 py-1">{memberMembership.status}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Start Date</p>
              <p className="text-sm font-bold mt-1" style={{ color: "var(--syngh-text)" }}>{memberMembership.startDate}</p>
            </div>
            <div className="p-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Expiry Date</p>
              <p className="text-sm font-bold mt-1" style={{ color: "var(--syngh-text)" }}>{memberMembership.expiryDate}</p>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl text-center" style={{ background: daysLeft <= 7 ? "rgba(220, 38, 38, 0.06)" : "rgba(22, 163, 74, 0.06)", border: `1px solid ${daysLeft <= 7 ? "rgba(220, 38, 38, 0.15)" : "rgba(22, 163, 74, 0.15)"}` }}>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Days Remaining</p>
            <p className={`text-2xl font-bold mt-1 ${daysLeft <= 7 ? "text-red-600" : "text-emerald-600"}`}>{daysLeft}</p>
            {daysLeft <= 7 && (
              <button
                onClick={() => navigate("/member/renew")}
                className="mt-2 px-4 py-2 rounded-lg text-xs font-semibold text-white"
                style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
              >
                Renew Now
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {(["overview", "freeze", "transfer", "renewal"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${activeTab === tab ? "text-white" : ""}`}
              style={activeTab === tab ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
            >
              {tab === "overview" ? "Overview" : tab === "freeze" ? "Freeze History" : tab === "transfer" ? "Transfer History" : "Renewal History"}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Membership Details</h3>
              <div className="space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Member Name</span>
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberProfile.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Member ID</span>
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberProfile.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Plan</span>
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberMembership.planName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Type</span>
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberMembership.planType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Status</span>
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberMembership.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Joined Date</span>
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberProfile.joinedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Start Date</span>
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberMembership.startDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Expiry Date</span>
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberMembership.expiryDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Days Left</span>
                  <span className={`text-sm font-bold ${daysLeft <= 7 ? "text-red-600" : "text-emerald-600"}`}>{daysLeft}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "freeze" && (
          <div className="space-y-3">
            {memberMembership.freezeHistory.length === 0 ? (
              <div className="p-8 text-center rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <i className="ri-snowflake-line text-3xl mb-2" style={{ color: "var(--syngh-text-muted)" }} />
                <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>No freeze history found</p>
              </div>
            ) : (
              memberMembership.freezeHistory.map((f) => (
                <div key={f.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Freeze Period</span>
                    <span className="badge-success text-[10px] px-2 py-0.5">{f.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div>
                      <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>From</p>
                      <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{f.startDate}</p>
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>To</p>
                      <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{f.endDate}</p>
                    </div>
                  </div>
                  <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Reason: {f.reason}</p>
                  <p className="text-xs font-medium mt-1" style={{ color: "var(--syngh-text)" }}>Days: {f.days}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "transfer" && (
          <div className="space-y-3">
            {memberMembership.transferHistory.length === 0 ? (
              <div className="p-8 text-center rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <i className="ri-arrow-left-right-line text-3xl mb-2" style={{ color: "var(--syngh-text-muted)" }} />
                <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>No transfer history found</p>
              </div>
            ) : (
              memberMembership.transferHistory.map((t) => (
                <div key={t.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Plan Transfer</span>
                    <span className="badge-success text-[10px] px-2 py-0.5">{t.status}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium" style={{ color: "var(--syngh-text-muted)" }}>{t.fromPlan}</span>
                    <i className="ri-arrow-right-line" style={{ color: "#B8960B" }} />
                    <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{t.toPlan}</span>
                  </div>
                  <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Date: {t.date}</p>
                  <p className="text-xs mt-1" style={{ color: "var(--syngh-text-muted)" }}>Reason: {t.reason}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "renewal" && (
          <div className="space-y-3">
            {memberMembership.renewalHistory.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{r.plan}</span>
                  <span className="badge-paid text-[10px] px-2 py-0.5">Paid</span>
                </div>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Date: {r.date}</p>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Invoice: {r.invoiceNo}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-bold" style={{ color: "#B8960B" }}>{formatPeso(r.amount)}</span>
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{r.paymentMethod}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MemberLayout>
  );
}