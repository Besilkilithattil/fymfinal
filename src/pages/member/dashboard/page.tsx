import { useNavigate } from "react-router-dom";
import MemberLayout from "@/components/feature/MemberLayout";
import { useMember } from "@/contexts/MemberContext";
import {
  memberProfile,
  memberMembership,
  memberQR,
  memberPT,
  memberRewards,
  memberNotifications,
  getDaysLeftColor,
  getDaysLeftBg,
} from "@/mocks/memberPortal";

const menuGrid = [
  { label: "Membership", icon: "ri-vip-crown-line", path: "/member/membership", color: "#D4AF37" },
  { label: "QR Access", icon: "ri-qr-scan-line", path: "/member/qr-access", color: "#16A34A" },
  { label: "Renew", icon: "ri-refresh-line", path: "/member/renew", color: "#D4AF37" },
  { label: "Workout", icon: "ri-heart-pulse-line", path: "/member/workout", color: "#DC2626" },
  { label: "Diet", icon: "ri-restaurant-line", path: "/member/diet", color: "#2563EB" },
  { label: "PT Sessions", icon: "ri-user-star-line", path: "/member/pt", color: "#D4AF37" },
  { label: "Classes", icon: "ri-calendar-line", path: "/member/classes", color: "#7C3AED" },
  { label: "Measurements", icon: "ri-ruler-line", path: "/member/measurements", color: "#D4AF37" },
  { label: "Rewards", icon: "ri-gift-line", path: "/member/rewards", color: "#D4AF37" },
  { label: "Referral", icon: "ri-share-line", path: "/member/referral", color: "#16A34A" },
  { label: "Invoices", icon: "ri-bill-line", path: "/member/invoices", color: "#D4AF37" },
  { label: "Cafe", icon: "ri-cup-line", path: "/member/cafe", color: "#D4AF37" },
  { label: "Notifications", icon: "ri-notification-3-line", path: "/member/notifications", color: "#DC2626" },
  { label: "Feedback", icon: "ri-feedback-line", path: "/member/feedback", color: "#D4AF37" },
  { label: "Profile", icon: "ri-user-line", path: "/member/profile", color: "#D4AF37" },
  { label: "Settings", icon: "ri-settings-4-line", path: "#", color: "#6B7280" },
];

export default function MemberDashboard() {
  const navigate = useNavigate();
  const { user } = useMember();
  const unreadCount = memberNotifications.filter((n) => !n.read).length;
  const daysLeft = memberMembership.daysLeft;
  const daysColor = getDaysLeftColor(daysLeft);
  const daysBg = getDaysLeftBg(daysLeft);

  return (
    <MemberLayout hideHeader>
      <div className="p-4 space-y-4">
        {/* Profile Card */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
              {user?.name?.charAt(0) || "J"}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-bold truncate" style={{ color: "var(--syngh-text)" }}>{user?.name || memberProfile.name}</h2>
              <p className="text-xs truncate" style={{ color: "var(--syngh-text-muted)" }}>{memberProfile.id} · {memberMembership.planName}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="badge-active text-[10px] px-2 py-0.5">{memberMembership.status}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${daysBg} ${daysColor}`}>
                  {daysLeft} days left
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="p-3 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Expiry</p>
              <p className="text-sm font-bold mt-0.5" style={{ color: "var(--syngh-text)" }}>{memberMembership.expiryDate}</p>
            </div>
            <div className="p-3 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>PT Left</p>
              <p className="text-sm font-bold mt-0.5" style={{ color: "var(--syngh-text)" }}>{memberPT.activePackage.remainingSessions}</p>
            </div>
            <div className="p-3 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Rewards</p>
              <p className="text-sm font-bold mt-0.5" style={{ color: "var(--syngh-text)" }}>{memberRewards.currentBalance}</p>
            </div>
          </div>
        </div>

        {/* QR Quick Access */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Gym Entry QR</h3>
            <button onClick={() => navigate("/member/qr-access")} className="text-xs font-semibold" style={{ color: "#B8960B" }}>
              View Full <i className="ri-arrow-right-s-line" />
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <i className="ri-qr-code-line text-4xl" style={{ color: "var(--syngh-text)" }} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-mono" style={{ color: "var(--syngh-text-muted)" }}>{memberQR.code}</p>
              <p className="text-xs mt-1" style={{ color: "var(--syngh-text-muted)" }}>Last access: {memberQR.lastAccess}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="badge-active text-[10px] px-2 py-0.5">Access Allowed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications Banner */}
        {unreadCount > 0 && (
          <div
            onClick={() => navigate("/member/notifications")}
            className="flex items-center gap-3 p-3 rounded-xl cursor-pointer"
            style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.2)" }}
          >
            <div className="w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.12)" }}>
              <i className="ri-notification-3-line text-lg" style={{ color: "#B8960B" }} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{unreadCount} new notifications</p>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Tap to view</p>
            </div>
            <i className="ri-arrow-right-s-line" style={{ color: "var(--syngh-text-muted)" }} />
          </div>
        )}

        {/* Expiry Warning */}
        {daysLeft <= 7 && (
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "rgba(220, 38, 38, 0.06)", border: "1px solid rgba(220, 38, 38, 0.15)" }}>
            <div className="w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0" style={{ background: "rgba(220, 38, 38, 0.1)" }}>
              <i className="ri-time-line text-lg" style={{ color: "#DC2626" }} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium" style={{ color: "#DC2626" }}>Membership expiring soon</p>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{daysLeft} days remaining. Renew now.</p>
            </div>
            <button
              onClick={() => navigate("/member/renew")}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
            >
              Renew
            </button>
          </div>
        )}

        {/* Menu Grid */}
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>All Services</h3>
          <div className="grid grid-cols-4 gap-3">
            {menuGrid.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  if (item.path !== "#") navigate(item.path);
                }}
                className="flex flex-col items-center gap-2 py-3 px-1 rounded-xl transition-all"
                style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
              >
                <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: `${item.color}10`, border: `1px solid ${item.color}25` }}>
                  <i className={`${item.icon} text-lg`} style={{ color: item.color }} />
                </div>
                <span className="text-[10px] font-medium text-center leading-tight" style={{ color: "var(--syngh-text)" }}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Recent Activity</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0" style={{ background: "rgba(22, 163, 74, 0.08)", border: "1px solid rgba(22, 163, 74, 0.15)" }}>
                <i className="ri-check-line text-lg" style={{ color: "#16A34A" }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>PT Session Completed</p>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Session #5 with Coach Mark · Yesterday</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
                <i className="ri-gift-line text-lg" style={{ color: "#B8960B" }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>3 Gift Days Earned</p>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>From June renewal · Jun 28</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0" style={{ background: "rgba(37, 99, 235, 0.08)", border: "1px solid rgba(37, 99, 235, 0.15)" }}>
                <i className="ri-calendar-check-line text-lg" style={{ color: "#2563EB" }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Class Booked</p>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>HIIT Blast · Jun 30, 7:00 AM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MemberLayout>
  );
}