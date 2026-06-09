import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberQR, memberMembership } from "@/mocks/memberPortal";

export default function MemberQRAccess() {
  const [showCode, setShowCode] = useState(true);
  const accessAllowed = memberQR.accessStatus === "Allowed" && memberMembership.status === "Active";

  return (
    <MemberLayout title="QR Access" showBack>
      <div className="p-4 space-y-4">
        {/* Access Status */}
        <div className={`p-4 rounded-2xl text-center ${accessAllowed ? "" : ""}`} style={{ background: accessAllowed ? "rgba(22, 163, 74, 0.06)" : "rgba(220, 38, 38, 0.06)", border: `1px solid ${accessAllowed ? "rgba(22, 163, 74, 0.15)" : "rgba(220, 38, 38, 0.15)"}` }}>
          <div className={`w-12 h-12 flex items-center justify-center rounded-full mx-auto mb-2`} style={{ background: accessAllowed ? "rgba(22, 163, 74, 0.1)" : "rgba(220, 38, 38, 0.1)" }}>
            <i className={`${accessAllowed ? "ri-door-open-line" : "ri-door-closed-line"} text-2xl`} style={{ color: accessAllowed ? "#16A34A" : "#DC2626" }} />
          </div>
          <p className={`text-lg font-bold ${accessAllowed ? "text-emerald-600" : "text-red-600"}`}>{accessAllowed ? "Access Allowed" : "Access Denied"}</p>
          <p className="text-xs mt-1" style={{ color: "var(--syngh-text-muted)" }}>{accessAllowed ? "Scan at the entrance gate" : "Membership expired or inactive"}</p>
        </div>

        {/* QR Code Card */}
        <div className="p-6 rounded-2xl text-center" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="mb-4">
            <p className="text-xs font-mono mb-2" style={{ color: "var(--syngh-text-muted)" }}>{memberQR.memberId}</p>
            <div className="w-48 h-48 mx-auto rounded-xl flex items-center justify-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              {showCode ? (
                <i className="ri-qr-code-line text-8xl" style={{ color: "var(--syngh-text)" }} />
              ) : (
                <i className="ri-eye-off-line text-4xl" style={{ color: "var(--syngh-text-muted)" }} />
              )}
            </div>
          </div>
          <button
            onClick={() => setShowCode(!showCode)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg"
            style={{ color: "#B8960B", border: "1px solid rgba(212, 175, 55, 0.3)", background: "rgba(212, 175, 55, 0.04)" }}
          >
            <i className={`${showCode ? "ri-eye-off-line" : "ri-eye-line"} mr-1`} />
            {showCode ? "Hide QR" : "Show QR"}
          </button>
        </div>

        {/* Access Details */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Access Details</h3>
          <div className="space-y-2.5">
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Member ID</span>
              <span className="text-sm font-medium font-mono" style={{ color: "var(--syngh-text)" }}>{memberQR.memberId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Valid Until</span>
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberQR.validUntil}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Last Access</span>
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberQR.lastAccess}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Total Visits</span>
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberQR.accessCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Location</span>
              <span className="text-sm font-medium text-right" style={{ color: "var(--syngh-text)" }}>{memberQR.gymLocation}</span>
            </div>
          </div>
        </div>

        {/* Rules */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-2" style={{ color: "var(--syngh-text)" }}>Access Rules</h3>
          <ul className="space-y-2">
            <li className="flex items-start gap-2 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
              <i className="ri-check-line text-emerald-500 mt-0.5" />
              QR code is valid during active membership period only.
            </li>
            <li className="flex items-start gap-2 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
              <i className="ri-check-line text-emerald-500 mt-0.5" />
              One scan per entry. Do not share your QR code.
            </li>
            <li className="flex items-start gap-2 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
              <i className="ri-check-line text-emerald-500 mt-0.5" />
              Access is logged for security purposes.
            </li>
            <li className="flex items-start gap-2 text-xs" style={{ color: "var(--syngh-text-muted)" }}>
              <i className="ri-check-line text-emerald-500 mt-0.5" />
              Report lost or stolen access immediately.
            </li>
          </ul>
        </div>
      </div>
    </MemberLayout>
  );
}