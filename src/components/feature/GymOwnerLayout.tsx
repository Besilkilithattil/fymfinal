import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useTheme } from "@/contexts/ThemeContext";
import { gymRestrictedModules } from "@/mocks/tenantData";
import { useNotifications } from "@/contexts/NotificationContext";
import { supabase } from "@/lib/supabase";

interface SidebarItem {
  label: string;
  icon: string;
  path: string;
}

interface GymOwnerLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
}

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", icon: "ri-dashboard-line", path: "/gym-owner" },
  { label: "Members", icon: "ri-team-line", path: "/gym-owner/members" },
  { label: "Memberships", icon: "ri-vip-crown-line", path: "/gym-owner/memberships" },
  { label: "Enquiries/CRM", icon: "ri-customer-service-line", path: "/gym-owner/enquiries" },
  { label: "Attendance", icon: "ri-calendar-check-line", path: "/gym-owner/attendance" },
  { label: "Billing", icon: "ri-bill-line", path: "/gym-owner/billing" },
  { label: "Reports", icon: "ri-bar-chart-line", path: "/gym-owner/reports" },
  { label: "Class Booking", icon: "ri-calendar-line", path: "/gym-owner/classes" },
  { label: "Trainers/Staff", icon: "ri-user-star-line", path: "/gym-owner/trainers" },
  { label: "Staff Requests", icon: "ri-survey-line", path: "/gym-owner/staff-requests" },
  { label: "Salary", icon: "ri-money-cny-circle-line", path: "/gym-owner/salary" },
  { label: "Workout Plans", icon: "ri-heart-pulse-line", path: "/gym-owner/workout-plans" },
  { label: "Diet Plans", icon: "ri-restaurant-line", path: "/gym-owner/diet-plans" },
  { label: "Cafe POS", icon: "ri-cup-line", path: "/gym-owner/cafe-pos" },
  { label: "Inventory", icon: "ri-archive-line", path: "/gym-owner/inventory" },
  { label: "Expenses", icon: "ri-file-list-3-line", path: "/gym-owner/expenses" },
  { label: "Events", icon: "ri-calendar-event-line", path: "/gym-owner/events" },
  { label: "AI Assistant", icon: "ri-robot-2-line", path: "/gym-owner/ai-assistant" },
  { label: "Retention Center", icon: "ri-user-heart-line", path: "/gym-owner/retention-center" },
  { label: "Marketing", icon: "ri-megaphone-line", path: "/gym-owner/marketing" },
  { label: "Door Access", icon: "ri-door-lock-line", path: "/gym-owner/door-access" },
  { label: "Biometric", icon: "ri-fingerprint-line", path: "/gym-owner/biometric" },
  { label: "Renewal Kiosk", icon: "ri-refresh-line", path: "/gym-owner/renewal-kiosk" },
  { label: "Payment Verify", icon: "ri-shield-check-line", path: "/gym-owner/payment-verification" },
  { label: "Feedback", icon: "ri-feedback-line", path: "/gym-owner/feedback" },
  { label: "Master Data", icon: "ri-database-2-line", path: "/gym-owner/master-data" },
  { label: "Support Tickets", icon: "ri-customer-service-line", path: "/gym-owner/support-tickets" },
  { label: "Activity Log", icon: "ri-file-list-3-line", path: "/gym-owner/activity-log" },
  { label: "Settings", icon: "ri-settings-4-line", path: "/gym-owner/settings" },
];

const restrictedPaths = gymRestrictedModules.map((m) => m.path);

export default function GymOwnerLayout({ children, title, subtitle, headerActions }: GymOwnerLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showTenantTooltip, setShowTenantTooltip] = useState<string | null>(null);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [gymOwnerGym, setGymOwnerGym] = useState<any>(null);
  const [impersonating, setImpersonating] = useState(false);
  const [impersonationLogId, setImpersonationLogId] = useState<string | null>(null);
  const [impersonationError, setImpersonationError] = useState("");
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const { requests, unreadCount, pendingCount, markAsRead, approveRequest, rejectRequest } = useNotifications();

  const pendingRequests = requests.filter((r) => r.status === "Pending").slice(0, 5);

  const handleNotifApprove = (id: number) => {
    approveRequest(id, "Carlos Reyes");
  };

  const handleNotifReject = (id: number) => {
    rejectRequest(id, gymOwnerGym?.owner_name || "Gym Owner", "Rejected from notification");
  };

  // Handle impersonation exit
  const handleExitImpersonation = async () => {
    if (impersonationLogId) {
      try {
        await supabase.functions.invoke("exit-impersonation", {
          body: { logId: impersonationLogId },
        });
      } catch { void 0; }
    }
    // Clear gym data from session storage
    sessionStorage.removeItem("gymOwnerGym");
    sessionStorage.removeItem("userRole");
    window.close();
  };

  useEffect(() => {
    const impersonateGymId = searchParams.get("impersonateGymId");
    const logId = searchParams.get("impersonationLogId");

    if (impersonateGymId && logId) {
      setImpersonationLogId(logId);

      // Load gym data for impersonation
      const loadImpersonationGym = async () => {
        try {
          const { data: gym, error: gymError } = await supabase
            .from("gyms")
            .select("*")
            .eq("id", impersonateGymId)
            .maybeSingle();

          if (gymError || !gym) {
            setImpersonationError("Gym not found or no longer exists.");
            return;
          }

          const gymData = {
            id: gym.id,
            name: gym.name,
            owner_name: gym.owner_name,
            email: gym.email,
            location: gym.location,
            city: gym.city,
            gym_type: gym.gym_type,
            plan: gym.plan,
            status: gym.status,
            modules: gym.modules || [],
            members_count: gym.members_count || 0,
          };

          sessionStorage.setItem("gymOwnerGym", JSON.stringify(gymData));
          sessionStorage.setItem("userRole", "gym-owner");
          setGymOwnerGym(gymData);
          setImpersonating(true);
        } catch (err) {
          setImpersonationError("Failed to load gym data. Please try again.");
          console.error("Impersonation load error:", err);
        }
      };

      loadImpersonationGym();
      return;
    }

    // Normal login flow (not impersonating)
    try {
      const stored = sessionStorage.getItem("gymOwnerGym");
      if (stored) {
        setGymOwnerGym(JSON.parse(stored));
      }
    } catch { void 0; }

    async function checkAuthAndPassword() {
      const { data } = await supabase.auth.getSession();
      const user = data?.session?.user;
      if (!user) {
        navigate("/login");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("password_changed, role")
        .eq("id", user.id)
        .maybeSingle();
      if (!profile || (profile.role !== "gym_owner" && profile.role !== "staff")) {
        navigate("/login");
        return;
      }
      // Don't redirect away from change-password or force-change-password pages
      const isPasswordPage = location.pathname === "/gym-owner/change-password" || location.pathname === "/force-change-password";
      if (!isPasswordPage && profile.password_changed === false) {
        navigate("/force-change-password");
        return;
      }
    }
    checkAuthAndPassword();
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifPanel(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavigate = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const isActive = (path: string) => {
    if (path === "/gym-owner") return location.pathname === "/gym-owner";
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const isRestricted = (path: string) => restrictedPaths.includes(path);

  // If impersonation failed, show error
  const impersonateGymIdParam = searchParams.get("impersonateGymId");
  if (impersonateGymIdParam && impersonationError) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--syngh-bg)" }}>
        <div className="text-center p-8">
          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-xl bg-red-500/10 border border-red-500/20">
            <i className="ri-error-warning-line text-3xl text-red-400" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">Impersonation Failed</h2>
          <p className="text-sm text-syngh-textMuted mb-6">{impersonationError}</p>
          <button
            onClick={() => window.close()}
            className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors"
          >
            Close Window
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--syngh-bg)", color: "var(--syngh-text)" }}>
      {/* ===== IMPERSONATION BANNER ===== */}
      {impersonating && (
        <div className="sticky top-0 z-50 w-full" style={{ background: "linear-gradient(135deg, rgba(212,175,55,0.15) 0%, rgba(212,175,55,0.08) 100%)", borderBottom: "1px solid rgba(212,175,55,0.25)" }}>
          <div className="max-w-full px-4 md:px-6 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                <i className="ri-eye-line text-syngh-gold text-sm" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-syngh-gold whitespace-nowrap">
                  Super Admin viewing as{" "}
                  <span className="text-white">{gymOwnerGym?.name || "Gym"}</span>
                </p>
                <p className="text-xs text-syngh-textMuted truncate">
                  {gymOwnerGym?.owner_name} · {gymOwnerGym?.plan} Plan · {gymOwnerGym?.status}
                </p>
              </div>
            </div>
            <button
              onClick={handleExitImpersonation}
              className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-lg bg-syngh-gold text-syngh-bg hover:bg-syngh-goldDark transition-colors whitespace-nowrap cursor-pointer flex-shrink-0"
            >
              <i className="ri-logout-box-r-line text-sm" />
              Exit Gym View
            </button>
          </div>
        </div>
      )}

      {/* Mobile Hamburger */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 md:hidden w-10 h-10 flex items-center justify-center rounded-xl border"
        style={{
          background: "var(--syngh-card)",
          borderColor: "var(--syngh-border)",
          color: "#D4AF37",
          boxShadow: "var(--syngh-shadow-card)",
        }}
      >
        <i className={`ri-${mobileOpen ? "close" : "menu"}-line text-xl`} />
      </button>

      {/* ===================== SIDEBAR ===================== */}
      <div
        className={`fixed inset-y-0 left-0 z-40 flex flex-col transition-all duration-300
          ${collapsed ? "w-[72px]" : "w-[260px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
        style={{
          background: "var(--syngh-sidebar)",
          borderRight: "1px solid var(--syngh-sidebar-border)",
          boxShadow: isDark ? "none" : "2px 0 16px rgba(0,0,0,0.06)",
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center justify-between px-4 py-5 flex-shrink-0"
          style={{ borderBottom: "1px solid var(--syngh-sidebar-border)" }}
        >
          <div className={`flex items-center gap-3 ${collapsed ? "justify-center w-full" : ""}`}>
            <div
              className="w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0"
              style={{
                background: "rgba(212, 175, 55, 0.1)",
                border: "1px solid rgba(212, 175, 55, 0.25)",
              }}
            >
              <i className="ri-apps-line text-lg" style={{ color: "#D4AF37" }} />
            </div>
            {!collapsed && (
              <div>
                <span className="text-lg font-bold tracking-wider" style={{ color: "var(--syngh-text)" }}>SYNGH</span>
                <span className="text-[10px] tracking-widest uppercase ml-1" style={{ color: "#D4AF37" }}>OS</span>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex w-7 h-7 items-center justify-center rounded-lg transition-colors"
            style={{ color: "var(--syngh-text-dark)" }}
          >
            <i className={`${collapsed ? "ri-arrow-right-s-line" : "ri-arrow-left-s-line"} text-lg`} />
          </button>
        </div>

        {/* Nav Items */}
        <div className="flex-1 overflow-y-auto py-3">
          {!collapsed && (
            <div className="px-4 mb-2">
              <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--syngh-text-dark)" }}>
                Navigation
              </p>
            </div>
          )}
          <nav className="space-y-1 px-2">
            {sidebarItems.map((item) => {
              const active = isActive(item.path);
              const restricted = isRestricted(item.path);
              return (
                <button
                  key={item.label}
                  onClick={() => handleNavigate(item.path)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm relative
                    ${collapsed ? "justify-center" : ""}
                    ${active ? "syngh-sidebar-item active" : "syngh-sidebar-item"}
                  `}
                  onMouseEnter={() => restricted && setShowTenantTooltip(item.label)}
                  onMouseLeave={() => setShowTenantTooltip(null)}
                >
                  {/* Active indicator bar */}
                  {active && !collapsed && (
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full"
                      style={{ background: "#D4AF37" }}
                    />
                  )}
                  <span className="w-5 h-5 flex items-center justify-center flex-shrink-0 relative">
                    <i className={`${item.icon} text-base`} />
                    {restricted && (
                      <i className="ri-lock-fill absolute -top-0.5 -right-0.5 text-[8px]" style={{ color: "#D4AF37" }} />
                    )}
                  </span>
                  {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                  {active && !collapsed && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#D4AF37" }} />
                  )}
                  {/* Tooltip */}
                  {!collapsed && showTenantTooltip === item.label && restricted && (
                    <span className="absolute left-full ml-2 z-50 px-3 py-2 rounded-lg text-xs whitespace-nowrap" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}>
                      <i className="ri-lock-line mr-1" /> Data is restricted to current gym only
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div
          className="flex-shrink-0 p-3 space-y-2"
          style={{ borderTop: "1px solid var(--syngh-sidebar-border)" }}
        >
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${collapsed ? "justify-center" : ""}`}
            style={{ color: "var(--syngh-sidebar-text)" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "var(--syngh-card-hover)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--syngh-sidebar-text-hover)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--syngh-sidebar-text)";
            }}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            <span className="w-5 h-5 flex items-center justify-center flex-shrink-0">
              <i className={`${isDark ? "ri-sun-line" : "ri-moon-line"} text-base`} />
            </span>
            {!collapsed && (
              <span className="whitespace-nowrap">{isDark ? "Light Mode" : "Dark Mode"}</span>
            )}
          </button>

          {/* User Profile */}
          <div className={`flex items-center gap-3 px-3 py-2 ${collapsed ? "justify-center" : ""}`}>
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: impersonating ? "rgba(212, 175, 55, 0.2)" : "rgba(212, 175, 55, 0.1)",
                border: impersonating ? "1px solid rgba(212, 175, 55, 0.4)" : "1px solid rgba(212, 175, 55, 0.2)",
              }}
            >
              <i className={impersonating ? "ri-eye-line text-sm" : "ri-user-line text-sm"} style={{ color: "#D4AF37" }} />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate" style={{ color: "var(--syngh-text)" }}>
                  {impersonating ? (gymOwnerGym?.name || "Gym") : (gymOwnerGym?.owner_name || "Gym Owner")}
                </p>
                <p className="text-xs truncate" style={{ color: "#D4AF37" }}>
                  {impersonating ? "Super Admin View" : (gymOwnerGym?.name || "No Gym Assigned")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ===================== MAIN CONTENT ===================== */}
      <div
        className="md:ml-[260px] min-h-screen flex flex-col transition-all duration-300"
        style={{ minWidth: 0 }}
      >
        {/* Top Bar */}
        <header
          className="sticky top-0 z-30 px-6 py-4"
          style={{
            background: "var(--syngh-topbar)",
            borderBottom: "1px solid var(--syngh-border)",
            boxShadow: isDark ? "0 1px 8px rgba(0,0,0,0.2)" : "0 1px 8px rgba(0,0,0,0.04)",
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex items-center gap-4">
              <div>
                <h1 className="text-xl font-semibold truncate" style={{ color: "var(--syngh-text)" }}>{title}</h1>
                {subtitle && (
                  <p className="text-sm truncate" style={{ color: "var(--syngh-text-muted)" }}>{subtitle}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {headerActions}
              {/* Notification Bell */}
              <div ref={notifRef} className="relative">
                <button
                  className="syngh-topbar-icon relative"
                  onClick={() => setShowNotifPanel(!showNotifPanel)}
                >
                  <i className="ri-notification-3-line text-base" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4.5 h-4.5 flex items-center justify-center rounded-full text-[10px] font-bold text-white bg-red-500" style={{ minWidth: "18px", height: "18px", padding: "0 3px" }}>
                      {unreadCount}
                    </span>
                  )}
                </button>
                {/* Notification Dropdown */}
                {showNotifPanel && (
                  <div
                    className="absolute right-0 top-full mt-2 w-80 z-50 rounded-xl overflow-hidden syngh-animate-scaleIn"
                    style={{
                      background: "var(--syngh-card)",
                      border: "1px solid var(--syngh-border)",
                      boxShadow: "var(--syngh-shadow-lift)",
                    }}
                  >
                    <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid var(--syngh-border)" }}>
                      <div className="flex items-center gap-2">
                        <i className="ri-notification-3-line text-syngh-gold text-sm" />
                        <h4 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Notifications</h4>
                      </div>
                      {pendingCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-syngh-warning/15 text-syngh-warning border border-syngh-warning/20">
                          {pendingCount} pending
                        </span>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {pendingRequests.length > 0 ? (
                        pendingRequests.map((r) => {
                          const isInventoryOrCafe = r.type === "Inventory Purchase Request" || r.type === "Cafe POS Stock/Purchase Request";
                          return (
                            <div
                              key={r.id}
                              className={`px-4 py-3 flex items-start gap-3 transition-colors ${!r.read ? "bg-syngh-warning/3" : ""}`}
                              style={{ borderBottom: "1px solid var(--syngh-border)" }}
                            >
                              <button
                                onClick={() => {
                                  markAsRead(r.id);
                                  setShowNotifPanel(false);
                                  navigate("/gym-owner/staff-requests");
                                }}
                                className="flex items-start gap-3 flex-1 min-w-0 text-left"
                              >
                                <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-[10px] font-medium flex-shrink-0 mt-0.5">
                                  {r.staffPhoto}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 mb-0.5">
                                    <span className="text-xs font-semibold truncate" style={{ color: "var(--syngh-text)" }}>
                                      {r.staffName}
                                    </span>
                                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold whitespace-nowrap ${
                                      r.priority === "High" ? "bg-syngh-danger/10 text-syngh-danger"
                                      : r.priority === "Medium" ? "bg-syngh-warning/10 text-syngh-warning"
                                      : "bg-syngh-textDark/10 text-syngh-textDark"
                                    }`}>
                                      {r.priority}
                                    </span>
                                  </div>
                                  <p className="text-xs truncate" style={{ color: "var(--syngh-text-muted)" }}>
                                    {r.subject}
                                  </p>
                                  <p className="text-[10px] text-syngh-textDark mt-0.5">{r.type} · {r.createdAt}</p>
                                </div>
                                {!r.read && (
                                  <span className="w-2 h-2 rounded-full bg-syngh-warning flex-shrink-0 mt-1.5" />
                                )}
                              </button>
                              {isInventoryOrCafe && (
                                <div className="flex items-center gap-1 flex-shrink-0 mt-0.5" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    onClick={() => { handleNotifApprove(r.id); }}
                                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-success/10 border border-syngh-success/20 text-syngh-success hover:bg-syngh-success/20 transition-colors"
                                    title="Approve"
                                  >
                                    <i className="ri-check-line text-xs" />
                                  </button>
                                  <button
                                    onClick={() => { handleNotifReject(r.id); }}
                                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-danger/10 border border-syngh-danger/20 text-syngh-danger hover:bg-syngh-danger/20 transition-colors"
                                    title="Reject"
                                  >
                                    <i className="ri-close-line text-xs" />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <div className="px-4 py-8 text-center">
                          <div className="w-10 h-10 mx-auto flex items-center justify-center rounded-full bg-syngh-bg border border-syngh-border mb-2">
                            <i className="ri-check-double-line text-syngh-textDark text-lg" />
                          </div>
                          <p className="text-xs text-syngh-textDark">No pending requests</p>
                        </div>
                      )}
                    </div>
                    <div
                      className="px-4 py-2.5 text-center cursor-pointer hover:bg-syngh-cardHover transition-colors"
                      style={{ borderTop: "1px solid var(--syngh-border)" }}
                      onClick={() => { setShowNotifPanel(false); navigate("/gym-owner/staff-requests"); }}
                    >
                      <span className="text-xs font-semibold text-syngh-gold">View All Requests <i className="ri-arrow-right-s-line ml-0.5" /></span>
                    </div>
                  </div>
                )}
              </div>
              {/* User Avatar */}
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-colors"
                  style={{
                    background: "rgba(212, 175, 55, 0.1)",
                    border: "1px solid rgba(212, 175, 55, 0.25)",
                  }}
                >
                  <i className="ri-user-line text-sm" style={{ color: "#D4AF37" }} />
                </button>
                {showUserMenu && (
                  <div
                    className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden z-50"
                    style={{
                      background: "var(--syngh-card)",
                      border: "1px solid var(--syngh-border)",
                      boxShadow: "var(--syngh-shadow-lift)",
                    }}
                  >
                    <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--syngh-border)" }}>
                      <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>
                        {impersonating ? (gymOwnerGym?.name || "Gym") : (gymOwnerGym?.owner_name || "Gym Owner")}
                      </p>
                      <p className="text-xs" style={{ color: "#D4AF37" }}>
                        {impersonating ? "Super Admin View" : (gymOwnerGym?.name || "No Gym Assigned")}
                      </p>
                    </div>
                    <div className="py-1">
                      {!impersonating && (
                        <>
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              navigate("/gym-owner/change-password");
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-syngh-cardHover"
                            style={{ color: "var(--syngh-text-muted)" }}
                          >
                            <i className="ri-lock-password-line" />
                            Change Password
                          </button>
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              navigate("/gym-owner/settings");
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-syngh-cardHover"
                            style={{ color: "var(--syngh-text-muted)" }}
                          >
                            <i className="ri-settings-4-line" />
                            Settings
                          </button>
                        </>
                      )}
                      <button
                        onClick={async () => {
                          setShowUserMenu(false);
                          if (impersonating) {
                            await handleExitImpersonation();
                          } else {
                            try { await supabase.auth.signOut(); } catch { void 0; }
                            localStorage.clear();
                            navigate("/login");
                          }
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <i className="ri-logout-box-r-line" />
                        {impersonating ? "Exit Gym View" : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto min-h-0 flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
}