import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import {
  referralSettings,
  referralHistory,
  memberReferralCodes,
  referralNotifications,
} from "@/mocks/referrals";
import { membersData } from "@/mocks/gymOwnerExtended";

const formatPeso = (v: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(v);

interface ReferralSignupForm {
  name: string;
  mobile: string;
  email: string;
  referralCode: string;
}

export default function ReferEarnPage() {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState<"overview" | "signup" | "leaderboard">("overview");
  const [selectedMember, setSelectedMember] = useState<string>("GFM-2024-001");
  const [signupForm, setSignupForm] = useState<ReferralSignupForm>({
    name: "",
    mobile: "",
    email: "",
    referralCode: "",
  });
  const [signupErrors, setSignupErrors] = useState<Partial<ReferralSignupForm>>({});
  const [signupSubmitted, setSignupSubmitted] = useState(false);
  const [signupWarning, setSignupWarning] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const member = membersData.find((m) => m.id === selectedMember);
  const memberCode = memberReferralCodes.find((r) => r.memberId === selectedMember);
  const memberReferrals = referralHistory.filter((r) => r.referrerId === selectedMember);
  const convertedCount = memberReferrals.filter((r) => r.status === "Converted").length;
  const pendingCount = memberReferrals.filter((r) => r.status === "Pending").length;
  const giftDaysEarned = memberReferrals
    .filter((r) => r.status === "Converted")
    .reduce((sum, r) => sum + r.referrerGiftDaysEarned, 0);
  const memberNotifications = referralNotifications.filter((n) => n.recipientId === selectedMember);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCopyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    setToast("Referral link copied to clipboard!");
    setTimeout(() => setToast(null), 3000);
  };

  const validateSignup = () => {
    const errs: Partial<ReferralSignupForm> = {};
    if (!signupForm.name.trim()) errs.name = "Name is required";
    if (!signupForm.mobile.trim()) errs.mobile = "Mobile is required";
    if (!signupForm.email.trim()) errs.email = "Email is required";
    if (!signupForm.referralCode.trim()) errs.referralCode = "Referral code is required";
    setSignupErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSignup()) return;

    // Check if referral code exists
    const referrer = memberReferralCodes.find(
      (r) => r.referralCode === signupForm.referralCode.toUpperCase()
    );

    if (!referrer) {
      setSignupWarning("Referral code not found. Please check the code and try again.");
      return;
    }

    // Check if code is expired (simulate 30-day expiry)
    setSignupWarning(null);
    setSignupSubmitted(true);
    setToast("Referral signup submitted! Rewards will be applied after first payment.");
    setTimeout(() => setToast(null), 5000);
  };

  const referralStatusBadge = (status: string) => {
    switch (status) {
      case "Converted": return <span className="px-2 py-1 rounded-md text-xs bg-green-500/10 text-green-500 border border-green-500/20">Converted</span>;
      case "Pending": return <span className="px-2 py-1 rounded-md text-xs bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">Pending</span>;
      case "Not Eligible": return <span className="px-2 py-1 rounded-md text-xs bg-red-500/10 text-red-500 border border-red-500/20">Not Eligible</span>;
      default: return <span className="px-2 py-1 rounded-md text-xs bg-gray-100 text-gray-600 border border-gray-200">{status}</span>;
    }
  };

  return (
    <GymOwnerLayout
      title="Refer & Earn"
      subtitle="Manage referral rewards and track conversions"
      headerActions={
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors">
          <i className="ri-arrow-left-line" /> Back
        </button>
      }
    >
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900">
          <i className="ri-check-line text-green-500" /> {toast}
        </div>
      )}

      <div className="space-y-6">
        {!referralSettings.enabled && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
            <i className="ri-error-warning-line text-red-500 text-lg" />
            <div>
              <p className="text-sm font-medium text-red-700">Referral Rewards Disabled</p>
              <p className="text-xs text-red-600">The Referral Rewards module is currently disabled. Go to Settings &gt; Referral Rewards to enable it.</p>
            </div>
          </div>
        )}

        {/* Reward Info Banner */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "linear-gradient(135deg, #D4AF37 0%, #B8960B 100%)" }}>
          <div className="p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Refer a Friend, Earn Gift Days!</h2>
                <p className="text-white/80 text-sm">Share your referral code and both you and your friend get bonus days.</p>
              </div>
              <div className="flex gap-6">
                <div className="text-center">
                  <p className="text-3xl font-black text-white">{referralSettings.referrerGiftDays}</p>
                  <p className="text-xs text-white/80">Days for You</p>
                </div>
                <div className="w-px bg-white/30" />
                <div className="text-center">
                  <p className="text-3xl font-black text-white">{referralSettings.newMemberGiftDays}</p>
                  <p className="text-xs text-white/80">Days for Friend</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-2 flex-wrap">
          {(["overview", "signup", "leaderboard"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setActiveView(v)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all capitalize ${
                activeView === v
                  ? "bg-[#D4AF37] text-black border-[#D4AF37]"
                  : "bg-white text-gray-700 border-gray-200 hover:border-gray-400"
              }`}
            >
              {v === "overview" && <><i className="ri-home-line mr-1" />Overview</>}
              {v === "signup" && <><i className="ri-user-add-line mr-1" />Referral Signup</>}
              {v === "leaderboard" && <><i className="ri-trophy-line mr-1" />Leaderboard</>}
            </button>
          ))}
        </div>

        {/* Member Selector */}
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <label className="text-xs text-gray-500 mb-1 block">Viewing referrals for member:</label>
          <select
            className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900 focus:border-[#D4AF37] focus:outline-none"
            value={selectedMember}
            onChange={(e) => setSelectedMember(e.target.value)}
          >
            {membersData.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({m.id})</option>
            ))}
          </select>
        </div>

        {/* Overview */}
        {activeView === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Referrals", value: memberReferrals.length, color: "text-[#D4AF37]" },
                { label: "Converted", value: convertedCount, color: "text-green-600" },
                { label: "Pending", value: pendingCount, color: "text-yellow-600" },
                { label: "Gift Days Earned", value: giftDaysEarned, color: "text-gray-900" },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Referral Code Card */}
            {memberCode ? (
              <div className="bg-white rounded-xl p-5 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="ri-share-line text-[#D4AF37]" /> Your Referral Code
                </h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-1">
                    <div className="px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 font-mono text-xl font-bold text-[#D4AF37] tracking-widest">
                      {memberCode.referralCode}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{memberCode.referralLink}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopyCode(memberCode.referralCode)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <i className={copiedCode === memberCode.referralCode ? "ri-check-line text-green-500" : "ri-file-copy-line"} />
                      {copiedCode === memberCode.referralCode ? "Copied!" : "Copy Code"}
                    </button>
                    <button
                      onClick={() => handleCopyLink(memberCode.referralLink)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] text-black text-sm font-medium hover:bg-[#B8960B] transition-colors"
                    >
                      <i className="ri-share-forward-line" /> Share Link
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl p-5 border border-gray-200 text-center">
                <i className="ri-share-line text-gray-400 text-3xl mb-2" />
                <p className="text-sm text-gray-600">No referral code generated for this member yet.</p>
              </div>
            )}

            {/* Notifications */}
            {memberNotifications.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-900">Referral Notifications</h3>
                {memberNotifications.map((n) => (
                  <div key={n.id} className={`flex items-start gap-3 p-4 rounded-xl border ${n.read ? "bg-gray-50 border-gray-200 opacity-70" : "bg-white border-[#D4AF37]/30"}`}>
                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/20">
                      <i className="ri-gift-line text-[#D4AF37] text-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{n.message}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500">{n.date}</span>
                        {n.giftDaysEarned > 0 && (
                          <span className="text-xs font-medium text-[#D4AF37]">+{n.giftDaysEarned} Gift Days</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Referral History Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-900">Referral History</h3>
              </div>
              {memberReferrals.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="text-left text-xs text-gray-500 px-4 py-3">Referral Date</th>
                        <th className="text-left text-xs text-gray-500 px-4 py-3">Referred Member</th>
                        <th className="text-left text-xs text-gray-500 px-4 py-3">Join Date</th>
                        <th className="text-right text-xs text-gray-500 px-4 py-3">Amount Paid</th>
                        <th className="text-right text-xs text-gray-500 px-4 py-3">Gift Days</th>
                        <th className="text-left text-xs text-gray-500 px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {memberReferrals.map((r) => (
                        <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-gray-600">{r.referralDate}</td>
                          <td className="px-4 py-3 font-medium text-gray-900">{r.referredName}</td>
                          <td className="px-4 py-3 text-gray-600">{r.joinDate || "—"}</td>
                          <td className="px-4 py-3 text-right text-gray-900">{r.amountPaid > 0 ? formatPeso(r.amountPaid) : "—"}</td>
                          <td className="px-4 py-3 text-right font-medium text-[#D4AF37]">
                            {r.referrerGiftDaysEarned > 0 ? `+${r.referrerGiftDaysEarned}` : "—"}
                          </td>
                          <td className="px-4 py-3">{referralStatusBadge(r.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <i className="ri-share-line text-gray-300 text-4xl mb-2" />
                  <p className="text-sm text-gray-500">No referrals yet. Share your code to get started!</p>
                </div>
              )}
            </div>

            {/* Rules Box */}
            <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
              <div className="flex items-start gap-3">
                <i className="ri-information-line text-amber-600 text-lg mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-800 mb-2">How It Works</p>
                  <div className="space-y-1">
                    {referralSettings.rules.map((rule, i) => (
                      <p key={i} className="text-xs text-amber-700">
                        <span className="font-medium">{i + 1}.</span> {rule}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Referral Signup Form */}
        {activeView === "signup" && (
          <div className="max-w-lg mx-auto">
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200">
                <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                  <i className="ri-user-add-line text-[#D4AF37]" /> Referral Signup
                </h3>
                <p className="text-xs text-gray-500 mt-1">New member signup using a referral code</p>
              </div>

              {signupSubmitted ? (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 border border-green-200 flex items-center justify-center mx-auto mb-4">
                    <i className="ri-check-line text-green-500 text-2xl" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-900 mb-2">Signup Submitted!</h3>
                  <p className="text-sm text-gray-600 mb-1">Thank you, <strong>{signupForm.name}</strong>!</p>
                  <p className="text-sm text-gray-600 mb-6">Referral rewards will be applied after your first successful payment.</p>
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-700 mb-4">
                    <i className="ri-gift-line mr-1" /> You will receive <strong>{referralSettings.newMemberGiftDays} Gift Days</strong> after your first payment!
                  </div>
                  <button
                    onClick={() => {
                      setSignupSubmitted(false);
                      setSignupForm({ name: "", mobile: "", email: "", referralCode: "" });
                    }}
                    className="px-6 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Submit Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSignupSubmit} data-readdy-form className="p-6 space-y-4">
                  {signupWarning && (
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50 border border-red-200">
                      <i className="ri-error-warning-line text-red-500 mt-0.5" />
                      <p className="text-sm text-red-600">{signupWarning}</p>
                    </div>
                  )}
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Full Name *</label>
                    <input
                      name="name"
                      type="text"
                      className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D4AF37] ${signupErrors.name ? "border-red-400" : "border-gray-200"}`}
                      placeholder="Enter full name"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                      maxLength={100}
                    />
                    {signupErrors.name && <p className="text-xs text-red-500 mt-1">{signupErrors.name}</p>}
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Mobile Number *</label>
                    <input
                      name="mobile"
                      type="tel"
                      className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D4AF37] ${signupErrors.mobile ? "border-red-400" : "border-gray-200"}`}
                      placeholder="09XXXXXXXXX"
                      value={signupForm.mobile}
                      onChange={(e) => setSignupForm({ ...signupForm, mobile: e.target.value })}
                    />
                    {signupErrors.mobile && <p className="text-xs text-red-500 mt-1">{signupErrors.mobile}</p>}
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Email Address *</label>
                    <input
                      name="email"
                      type="email"
                      className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D4AF37] ${signupErrors.email ? "border-red-400" : "border-gray-200"}`}
                      placeholder="name@email.com"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    />
                    {signupErrors.email && <p className="text-xs text-red-500 mt-1">{signupErrors.email}</p>}
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Referral Code *</label>
                    <input
                      name="referralCode"
                      type="text"
                      className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D4AF37] uppercase ${signupErrors.referralCode ? "border-red-400" : "border-gray-200"}`}
                      placeholder="REF-XXXXX"
                      value={signupForm.referralCode}
                      onChange={(e) => setSignupForm({ ...signupForm, referralCode: e.target.value.toUpperCase() })}
                    />
                    {signupErrors.referralCode && <p className="text-xs text-red-500 mt-1">{signupErrors.referralCode}</p>}
                  </div>

                  {/* Warnings */}
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <i className="ri-information-line text-amber-500" /> Renewal not eligible for referral rewards
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <i className="ri-information-line text-amber-500" /> Reward applied only after first successful payment
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <i className="ri-information-line text-amber-500" /> Referral code can only be used once per new member
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#D4AF37] text-black text-sm font-semibold hover:bg-[#B8960B] transition-colors"
                  >
                    Submit Referral Signup
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Leaderboard */}
        {activeView === "leaderboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
                <p className="text-xs text-gray-500">Total Referrals This Month</p>
                <p className="text-2xl font-bold text-[#D4AF37] mt-1">28</p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
                <p className="text-xs text-gray-500">Top Referrer</p>
                <p className="text-base font-bold text-gray-900 mt-1">John Michael Santos</p>
                <p className="text-xs text-gray-500">5 referrals</p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
                <p className="text-xs text-gray-500">Total Gift Days Awarded</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">63</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-900">Top Referrers</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left text-xs text-gray-500 px-4 py-3">Rank</th>
                      <th className="text-left text-xs text-gray-500 px-4 py-3">Member</th>
                      <th className="text-right text-xs text-gray-500 px-4 py-3">Total</th>
                      <th className="text-right text-xs text-gray-500 px-4 py-3">Converted</th>
                      <th className="text-right text-xs text-gray-500 px-4 py-3">Pending</th>
                      <th className="text-right text-xs text-gray-500 px-4 py-3">Gift Days</th>
                      <th className="text-right text-xs text-gray-500 px-4 py-3">Revenue</th>
                      <th className="text-left text-xs text-gray-500 px-4 py-3">Last Referral</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {[
                      { rank: 1, name: "John Michael Santos", id: "GFM-2024-001", total: 5, converted: 4, pending: 1, giftDays: 15, revenue: 62000, lastDate: "2024-06-10" },
                      { rank: 2, name: "Carlos Antonio Cruz", id: "GFM-2024-003", total: 3, converted: 2, pending: 1, giftDays: 6, revenue: 27000, lastDate: "2024-06-15" },
                      { rank: 3, name: "Marcus Lim", id: "GFM-2024-009", total: 2, converted: 2, pending: 0, giftDays: 6, revenue: 17000, lastDate: "2024-06-10" },
                      { rank: 4, name: "Monica Fernandez", id: "GFM-2024-012", total: 2, converted: 2, pending: 0, giftDays: 6, revenue: 25000, lastDate: "2024-06-05" },
                      { rank: 5, name: "Patrick Dela Cruz", id: "GFM-2024-007", total: 2, converted: 1, pending: 1, giftDays: 3, revenue: 12500, lastDate: "2024-06-01" },
                      { rank: 6, name: "Rafaelito Mendoza", id: "GFM-2024-005", total: 1, converted: 1, pending: 0, giftDays: 3, revenue: 8500, lastDate: "2024-06-01" },
                      { rank: 7, name: "Diana Santos", id: "GFM-2024-010", total: 1, converted: 0, pending: 0, giftDays: 0, revenue: 0, lastDate: "2024-06-01" },
                    ].map((r) => (
                      <tr key={r.rank} className={`hover:bg-gray-50 transition-colors ${r.rank <= 3 ? "bg-amber-50/30" : ""}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {r.rank === 1 && <i className="ri-medal-line text-yellow-500" />}
                            {r.rank === 2 && <i className="ri-medal-line text-gray-400" />}
                            {r.rank === 3 && <i className="ri-medal-line text-amber-700" />}
                            {r.rank > 3 && <span className="text-gray-500 font-medium">#{r.rank}</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900">{r.name}</p>
                          <p className="text-xs text-gray-500">{r.id}</p>
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900 font-medium">{r.total}</td>
                        <td className="px-4 py-3 text-right text-green-600 font-medium">{r.converted}</td>
                        <td className="px-4 py-3 text-right text-yellow-600">{r.pending}</td>
                        <td className="px-4 py-3 text-right text-[#D4AF37] font-medium">{r.giftDays}</td>
                        <td className="px-4 py-3 text-right text-gray-900">{r.revenue > 0 ? formatPeso(r.revenue) : "—"}</td>
                        <td className="px-4 py-3 text-gray-600">{r.lastDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </GymOwnerLayout>
  );
}