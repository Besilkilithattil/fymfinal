import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/lib/supabase";

interface SidebarItem {
  label: string;
  icon: string;
  path: string;
}

interface SuperAdminLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
}

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", icon: "ri-dashboard-line", path: "/super-admin" },
  { label: "Gyms/Tenants", icon: "ri-building-line", path: "/super-admin/gyms" },
  { label: "Subscriptions", icon: "ri-refresh-line", path: "/super-admin/subscriptions" },
  { label: "Billing", icon: "ri-bill-line", path: "/super-admin/billing" },
  { label: "Plans", icon: "ri-vip-crown-line", path: "/super-admin/plans" },
  { label: "Users/Roles", icon: "ri-team-line", path: "/super-admin/users" },
  { label: "Support Tickets", icon: "ri-customer-service-line", path: "/super-admin/support" },
  { label: "Demo Requests", icon: "ri-slideshow-line", path: "/super-admin/demo-requests" },
  { label: "Modules Control", icon: "ri-apps-line", path: "/super-admin/modules" },
  { label: "Reports", icon: "ri-bar-chart-line", path: "/super-admin/reports" },
  { label: "Audit Logs", icon: "ri-shield-check-line", path: "/super-admin/audit-logs" },
  { label: "Settings", icon: "ri-settings-4-line", path: "/super-admin/settings" },
];

export default function SuperAdminLayout({ children, title, subtitle, headerActions }: SuperAdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showGymSwitcher, setShowGymSwitcher] = useState(false);
  const [selectedGym, setSelectedGym] = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [supabaseGyms, setSupabaseGyms] = useState<any[]>([]);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    async function loadGyms() {
      try {
        const { data } = await supabase.from("gyms").select("*").order("created_at", { ascending: false });
        setSupabaseGyms(data || []);
      } catch { /* ok */ }
    }
    loadGyms();
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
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
    if (path === "/super-admin") {
      return location.pathname === "/super-admin";
    }
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  return (
    <div className="min-h-screen bg-syngh-bg text-white">
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-card border border-syngh-border text-syngh-gold"
      >
        <i className={`ri-${mobileOpen ? "close" : "menu"}-line text-xl`} />
      </button>

      <div
        className={`fixed inset-y-0 left-0 z-40 bg-syngh-card border-r border-syngh-border flex flex-col transition-all duration-300
        ${collapsed ? "w-20" : "w-64"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <div className="flex items-center justify-between px-4 py-5 border-b border-syngh-border">
          <div className={`flex items-center gap-3 ${collapsed ? "justify-center w-full" : ""}`}>
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-apps-line text-syngh-gold text-lg" />
            </div>
            {!collapsed && (
              <div>
                <h1 className="text-white font-bold text-lg tracking-wider">SYNGH</h1>
                <p className="text-syngh-gold text-[10px] tracking-widest uppercase">OS</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex w-7 h-7 items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold transition-colors"
          >
            {collapsed ? (
              <i className="ri-arrow-right-s-line text-lg" />
            ) : (
              <i className="ri-arrow-left-s-line text-lg" />
            )}
          </button>
        </div>

        {/* Global Scope Badge */}
        {!collapsed && (
          <div className="px-4 py-3 border-b border-syngh-border">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex-shrink-0">
                <i className="ri-global-line text-sm text-syngh-gold" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-syngh-gold">Super Admin View</p>
                <p className="text-[10px] text-syngh-textMuted">All Gyms Access</p>
              </div>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="flex items-center justify-center py-3 border-b border-syngh-border">
            <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-global-line text-xs text-syngh-gold" />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-4">
          <div className={`px-4 mb-2 ${collapsed ? "text-center" : ""}`}>
            <p className="text-[10px] uppercase tracking-widest text-syngh-textDark font-semibold">
              {collapsed ? "..." : "Main Menu"}
            </p>
          </div>
          <nav className="space-y-1 px-3">
            {sidebarItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group
                  ${isActive(item.path)
                    ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20"
                    : "text-syngh-textMuted hover:text-syngh-text hover:bg-syngh-cardHover border border-transparent"
                  }
                  ${collapsed ? "justify-center" : ""}
                `}
              >
                <span className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  <i className={`${item.icon} text-lg`} />
                </span>
                {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                {isActive(item.path) && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-syngh-gold" />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="border-t border-syngh-border p-4">
          <div className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
            <div className="w-9 h-9 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
              <i className="ri-user-line text-syngh-gold text-sm" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">Carlos Reyes</p>
                <p className="text-xs text-syngh-gold truncate">Super Admin</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="md:ml-64 min-h-screen">
        <header className="sticky top-0 z-30 bg-syngh-bg/90 backdrop-blur-md border-b border-syngh-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-xl font-semibold text-white">{title}</h1>
                {subtitle && <p className="text-sm text-syngh-textMuted">{subtitle}</p>}
              </div>
              {/* Gym Switcher for Super Admin */}
              <div className="hidden lg:flex items-center gap-3 relative">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-syngh-gold/10 border border-syngh-gold/20">
                  <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex-shrink-0">
                    <i className="ri-building-2-line text-sm text-syngh-gold" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-syngh-gold">{selectedGym ? supabaseGyms.find((g) => String(g.id) === selectedGym)?.name : "All Gyms"}</p>
                    <p className="text-[10px] text-syngh-textMuted">{selectedGym ? selectedGym : "Viewing all tenants"}</p>
                  </div>
                  <button
                    onClick={() => setShowGymSwitcher(!showGymSwitcher)}
                    className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-syngh-cardHover transition-colors"
                  >
                    <i className={`ri-arrow-down-s-line text-syngh-gold text-sm ${showGymSwitcher ? "hidden" : ""}`} />
                    <i className={`ri-arrow-up-s-line text-syngh-gold text-sm ${showGymSwitcher ? "" : "hidden"}`} />
                  </button>
                </div>
                {/* Gym Switcher Dropdown */}
                {showGymSwitcher && (
                  <div className="absolute top-full left-0 mt-2 w-64 bg-syngh-card border border-syngh-border rounded-xl shadow-lg z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-syngh-border">
                      <p className="text-sm font-semibold text-white">Select Gym</p>
                      <p className="text-xs text-syngh-textMuted">Filter data by tenant</p>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      <button
                        onClick={() => { setSelectedGym(null); setShowGymSwitcher(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-syngh-cardHover transition-colors ${!selectedGym ? "bg-syngh-gold/10" : ""}`}
                      >
                        <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex-shrink-0">
                          <i className="ri-global-line text-sm text-syngh-gold" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm text-white font-medium">All Gyms</p>
                          <p className="text-xs text-syngh-textMuted">View all tenant data</p>
                        </div>
                        {!selectedGym && <i className="ri-check-line text-syngh-gold ml-auto" />}
                      </button>
                      {supabaseGyms.map((gym) => (
                        <button
                          key={gym.id}
                          onClick={() => { setSelectedGym(String(gym.id)); setShowGymSwitcher(false); }}
                          className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-syngh-cardHover transition-colors ${selectedGym === gym.id ? "bg-syngh-gold/10" : ""}`}
                        >
                          <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex-shrink-0">
                            <i className="ri-building-2-line text-sm text-syngh-gold" />
                          </div>
                          <div className="text-left flex-1 min-w-0">
                            <p className="text-sm text-white font-medium truncate">{gym.name}</p>
                            <p className="text-xs text-syngh-textMuted">{gym.id} · {gym.members_count || 0} members · {gym.status}</p>
                          </div>
                          {selectedGym === String(gym.id) && <i className="ri-check-line text-syngh-gold flex-shrink-0" />}
                        </button>
                      ))}
                    </div>
                    <div className="px-4 py-3 border-t border-syngh-border">
                      <button
                        onClick={() => { setShowGymSwitcher(false); navigate(`/gym-owner`); }}
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm text-syngh-gold border border-syngh-gold/20 hover:bg-syngh-gold/10 transition-colors"
                      >
                        <i className="ri-login-circle-line" /> Login As Gym
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {headerActions}
              <button className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-card border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-notification-3-line text-lg" />
              </button>
              <button className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-card border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-question-line text-lg" />
              </button>
              {/* User Menu */}
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="w-9 h-9 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center hover:bg-syngh-gold/20 transition-colors"
                >
                  <i className="ri-user-line text-syngh-gold text-sm" />
                </button>
                {showUserMenu && (
                  <div
                    className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden z-50"
                    style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", boxShadow: "var(--syngh-shadow-lift)" }}
                  >
                    <div className="px-4 py-3 border-b border-syngh-border">
                      <p className="text-sm font-semibold text-white">Carlos Reyes</p>
                      <p className="text-xs text-syngh-gold">Super Admin</p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          navigate("/super-admin/settings");
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-syngh-textMuted hover:bg-syngh-cardHover hover:text-syngh-text transition-colors"
                      >
                        <i className="ri-settings-4-line" />
                        Settings
                      </button>
                      <button
                        onClick={async () => {
                          setShowUserMenu(false);
                          try { await supabase.auth.signOut(); } catch { void 0; }
                          localStorage.clear();
                          navigate("/login");
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <i className="ri-logout-box-r-line" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}