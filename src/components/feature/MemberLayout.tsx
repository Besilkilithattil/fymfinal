import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useMember } from "@/contexts/MemberContext";
import { currentGym, memberEnrolledGyms } from "@/mocks/tenantData";
import { supabase } from "@/lib/supabase";

interface MemberLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  backTo?: string;
  hideNav?: boolean;
  hideHeader?: boolean;
  rightAction?: React.ReactNode;
}

const bottomNavItems = [
  { label: "Home", icon: "ri-home-5-line", activeIcon: "ri-home-5-fill", path: "/member/dashboard" },
  { label: "QR", icon: "ri-qr-scan-line", activeIcon: "ri-qr-scan-fill", path: "/member/qr-access" },
  { label: "Workout", icon: "ri-heart-pulse-line", activeIcon: "ri-heart-pulse-fill", path: "/member/workout" },
  { label: "Classes", icon: "ri-calendar-line", activeIcon: "ri-calendar-fill", path: "/member/classes" },
  { label: "More", icon: "ri-apps-line", activeIcon: "ri-apps-fill", path: "/member/menu" },
];

export default function MemberLayout({
  children,
  title,
  showBack,
  backTo,
  hideNav,
  hideHeader,
  rightAction,
}: MemberLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, unreadNotifications } = useMember();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showGymSelector, setShowGymSelector] = useState(false);

  const isActive = (path: string) => {
    if (path === "/member/menu") return location.pathname === "/member/menu";
    return location.pathname === path || location.pathname.startsWith(path);
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const menuItems = [
    { label: "My Membership", icon: "ri-vip-crown-line", path: "/member/membership" },
    { label: "Renew Membership", icon: "ri-refresh-line", path: "/member/renew" },
    { label: "Diet Plan", icon: "ri-restaurant-line", path: "/member/diet" },
    { label: "PT Sessions", icon: "ri-user-star-line", path: "/member/pt" },
    { label: "Measurements", icon: "ri-ruler-line", path: "/member/measurements" },
    { label: "Rewards", icon: "ri-gift-line", path: "/member/rewards" },
    { label: "Refer & Earn", icon: "ri-share-line", path: "/member/referral" },
    { label: "Invoices", icon: "ri-bill-line", path: "/member/invoices" },
    { label: "Cafe & Products", icon: "ri-cup-line", path: "/member/cafe" },
    { label: "Inventory Request", icon: "ri-archive-line", path: "/member/inventory-request" },
    { label: "Cafe POS Request", icon: "ri-store-line", path: "/member/cafe-request" },
    { label: "Notifications", icon: "ri-notification-3-line", path: "/member/notifications", badge: unreadNotifications },
    { label: "Feedback", icon: "ri-feedback-line", path: "/member/feedback" },
    { label: "My Profile", icon: "ri-user-line", path: "/member/profile" },
  ];

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  const hasMultipleGyms = memberEnrolledGyms.length > 1;
  const activeGym = memberEnrolledGyms.find((g) => g.isActive) || memberEnrolledGyms[0];

  return (
    <div className="min-h-screen flex justify-center" style={{ background: "#E8E8ED" }}>
      {/* Phone frame for desktop preview */}
      <div className="w-full max-w-[430px] min-h-screen flex flex-col relative bg-white md:shadow-2xl md:my-4 md:rounded-[32px] md:overflow-hidden md:border-[8px] md:border-gray-800" style={{ background: "var(--syngh-bg)" }}>
        {/* Status bar area for desktop phone frame */}
        <div className="hidden md:flex items-center justify-center py-2 bg-gray-800">
          <div className="w-20 h-5 bg-gray-700 rounded-full" />
        </div>

        {/* Enrolled Gym Banner */}
        <div className="px-4 pt-2 pb-1 flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg flex-1" style={{ background: "rgba(212, 175, 55, 0.06)", border: "1px solid rgba(212, 175, 55, 0.12)" }}>
            <i className="ri-building-2-line text-[10px]" style={{ color: "#D4AF37" }} />
            <span className="text-[10px] font-medium truncate" style={{ color: "var(--syngh-text-muted)" }}>
              Enrolled Gym: {activeGym?.name || currentGym.name}
            </span>
            {hasMultipleGyms && (
              <button
                onClick={() => setShowGymSelector(!showGymSelector)}
                className="ml-auto flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium whitespace-nowrap"
                style={{ background: "rgba(212, 175, 55, 0.1)", color: "#D4AF37" }}
              >
                <i className="ri-arrow-down-s-line text-[10px]" />
                Switch
              </button>
            )}
          </div>
        </div>

        {/* Gym Selector Dropdown */}
        {showGymSelector && hasMultipleGyms && (
          <div className="mx-4 mb-2 rounded-xl overflow-hidden" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <div className="px-3 py-2 border-b border-[var(--syngh-border)]">
              <p className="text-[10px] font-semibold" style={{ color: "var(--syngh-text-muted)" }}>Select Active Gym</p>
            </div>
            {memberEnrolledGyms.map((gym) => (
              <button
                key={gym.id}
                onClick={() => setShowGymSelector(false)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-left"
                style={{ borderBottom: "1px solid var(--syngh-border)" }}
              >
                <div className="w-6 h-6 flex items-center justify-center rounded-md flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
                  <i className="ri-building-2-line text-[10px]" style={{ color: "#D4AF37" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: "var(--syngh-text)" }}>{gym.name}</p>
                  <p className="text-[10px] truncate" style={{ color: "var(--syngh-text-muted)" }}>{gym.plan} · {gym.branch}</p>
                </div>
                {gym.isActive && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ background: "rgba(22, 163, 74, 0.1)", color: "#16A34A", border: "1px solid rgba(22, 163, 74, 0.15)" }}>Active</span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Header */}
        {!hideHeader && (
          <header className="sticky top-0 z-30 px-4 py-3 flex items-center justify-between" style={{ background: "var(--syngh-card)", borderBottom: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center gap-3">
              {showBack && (
                <button
                  onClick={handleBack}
                  className="w-9 h-9 flex items-center justify-center rounded-xl"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}
                >
                  <i className="ri-arrow-left-s-line text-lg" style={{ color: "var(--syngh-text)" }} />
                </button>
              )}
              <div>
                {title && (
                  <h1 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>{title}</h1>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {rightAction}
              {!menuOpen && (
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="w-9 h-9 flex items-center justify-center rounded-xl"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}
                >
                  <i className="ri-apps-line text-lg" style={{ color: "var(--syngh-text)" }} />
                </button>
              )}
            </div>
          </header>
        )}

        {/* Full Menu Overlay */}
        {menuOpen && (
          <div className="fixed inset-0 z-40 flex flex-col" style={{ background: "var(--syngh-bg)" }}>
            <div className="px-4 py-3 flex items-center justify-between" style={{ background: "var(--syngh-card)", borderBottom: "1px solid var(--syngh-border)" }}>
              <h1 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>Menu</h1>
              <button
                onClick={() => setMenuOpen(false)}
                className="w-9 h-9 flex items-center justify-center rounded-xl"
                style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}
              >
                <i className="ri-close-line text-lg" style={{ color: "var(--syngh-text)" }} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {/* User mini profile */}
              <div className="flex items-center gap-3 mb-6 p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
                  {user?.name?.charAt(0) || "J"}
                </div>
                <div>
                  <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{user?.name || "John Michael Santos"}</p>
                  <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{user?.memberId || "M-2024-0847"}</p>
                </div>
              </div>

              {/* Enrolled Gym in Menu */}
              <div className="mb-4 p-3 rounded-xl flex items-center gap-2" style={{ background: "rgba(212, 175, 55, 0.06)", border: "1px solid rgba(212, 175, 55, 0.12)" }}>
                <i className="ri-building-2-line text-xs" style={{ color: "#D4AF37" }} />
                <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>
                  Enrolled Gym: <span className="font-medium" style={{ color: "#D4AF37" }}>{activeGym?.name || currentGym.name}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {menuItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      navigate(item.path);
                      setMenuOpen(false);
                    }}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all"
                    style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
                  >
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl relative" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
                      <i className={`${item.icon} text-lg`} style={{ color: "#B8960B" }} />
                      {item.badge ? (
                        <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center rounded-full text-[10px] font-bold text-white bg-red-500">{item.badge}</span>
                      ) : null}
                    </div>
                    <span className="text-[11px] font-medium text-center leading-tight" style={{ color: "var(--syngh-text)" }}>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <button
                  onClick={async () => {
                    try { await supabase.auth.signOut(); } catch { void 0; }
                    localStorage.clear();
                    navigate("/login");
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 py-3"
                >
                  <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: "rgba(220, 38, 38, 0.08)", border: "1px solid rgba(220, 38, 38, 0.15)" }}>
                    <i className="ri-logout-box-r-line text-lg" style={{ color: "#DC2626" }} />
                  </div>
                  <span className="text-sm font-medium" style={{ color: "#DC2626" }}>Logout</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>

        {/* Bottom Navigation */}
        {!hideNav && (
          <nav
            className="sticky bottom-0 z-30 px-2 py-2 flex items-center justify-around"
            style={{ background: "var(--syngh-card)", borderTop: "1px solid var(--syngh-border)" }}
          >
            {bottomNavItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.label}
                  onClick={() => {
                    if (item.path === "/member/menu") {
                      setMenuOpen(true);
                    } else {
                      navigate(item.path);
                    }
                  }}
                  className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all"
                >
                  <span className="w-6 h-6 flex items-center justify-center relative">
                    <i className={`${active ? item.activeIcon : item.icon} text-xl`} style={{ color: active ? "#B8960B" : "var(--syngh-text-muted)" }} />
                    {item.label === "Notifications" && unreadNotifications > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center rounded-full text-[9px] font-bold text-white bg-red-500">{unreadNotifications}</span>
                    )}
                  </span>
                  <span className="text-[10px] font-medium" style={{ color: active ? "#B8960B" : "var(--syngh-text-muted)" }}>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}