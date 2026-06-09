import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberReferral } from "@/mocks/memberPortal";

export default function MemberReferral() {
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(memberReferral.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(memberReferral.referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <MemberLayout title="Refer & Earn" showBack>
      <div className="p-4 space-y-4">
        {/* Summary */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="text-center">
              <p className="text-xl font-bold" style={{ color: "#B8960B" }}>{memberReferral.totalReferrals}</p>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Total</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold" style={{ color: "#16A34A" }}>{memberReferral.converted}</p>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Converted</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold" style={{ color: "#D97706" }}>{memberReferral.pending}</p>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Pending</p>
            </div>
          </div>
          <div className="text-center p-3 rounded-xl" style={{ background: "rgba(212, 175, 55, 0.06)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Gift Days Earned</p>
            <p className="text-2xl font-bold" style={{ color: "#B8960B" }}>{memberReferral.giftDaysEarned}</p>
          </div>
        </div>

        {/* Referral Code */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Your Referral Code</h3>
          <div className="flex items-center gap-2">
            <div className="flex-1 px-4 py-3 rounded-xl text-center font-mono text-lg font-bold" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}>
              {memberReferral.referralCode}
            </div>
            <button
              onClick={handleCopyCode}
              className="w-12 h-12 flex items-center justify-center rounded-xl"
              style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}
            >
              <i className={`${copied ? "ri-check-line" : "ri-file-copy-line"} text-lg`} style={{ color: "#B8960B" }} />
            </button>
          </div>
        </div>

        {/* Referral Link */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Share Link</h3>
          <div className="flex items-center gap-2">
            <div className="flex-1 px-3 py-3 rounded-xl text-xs truncate" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}>
              {memberReferral.referralLink}
            </div>
            <button
              onClick={handleCopyLink}
              className="w-12 h-12 flex items-center justify-center rounded-xl"
              style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}
            >
              <i className={`${copiedLink ? "ri-check-line" : "ri-file-copy-line"} text-lg`} style={{ color: "#B8960B" }} />
            </button>
          </div>
          <button
            className="w-full mt-3 py-2.5 rounded-xl text-xs font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: "Join SYNGH Gym",
                  text: `Use my referral code ${memberReferral.referralCode} to join SYNGH Gym!`,
                  url: memberReferral.referralLink,
                });
              } else {
                handleCopyLink();
              }
            }}
          >
            <i className="ri-share-line mr-1" /> Share
          </button>
        </div>

        {/* Rewards Rules */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>How It Works</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 flex items-center justify-center rounded-full text-white text-xs font-bold flex-shrink-0" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>1</div>
              <div>
                <p className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>Share Your Code</p>
                <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Send your unique referral code to friends.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 flex items-center justify-center rounded-full text-white text-xs font-bold flex-shrink-0" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>2</div>
              <div>
                <p className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>Friend Joins</p>
                <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>They sign up and complete their first payment.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 flex items-center justify-center rounded-full text-white text-xs font-bold flex-shrink-0" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>3</div>
              <div>
                <p className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>Both Get Rewards</p>
                <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>You get 3 Gift Days. Your friend gets 2 Gift Days.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Referral History */}
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Referral History</h3>
          <div className="space-y-3">
            {memberReferral.rewards.map((ref) => (
              <div key={ref.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{ref.referredName}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ref.status === "Converted" ? "badge-success" : "badge-pending"}`}>
                    {ref.status}
                  </span>
                </div>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Joined: {ref.joinDate}</p>
                {ref.invoice && <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Invoice: {ref.invoice}</p>}
                {ref.giftDays > 0 && (
                  <p className="text-xs font-medium mt-1" style={{ color: "#B8960B" }}>You earned +{ref.giftDays} Gift Days</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </MemberLayout>
  );
}