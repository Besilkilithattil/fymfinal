import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/feature/Sidebar";
import { DashboardCard, QuickActionButton, SectionHeader, GlassPanel } from "@/components/feature/DashboardComponents";
import { supabase } from "@/lib/supabase";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const REFRESH_INTERVAL_MS = 30000;

const sidebarItems = [
  { label: "Dashboard", icon: "ri-dashboard-line", path: "/super-admin", active: true },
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

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function generateLast6Months(): { month: string; monthStart: string }[] {
  const result: { month: string; monthStart: string }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
    const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
    result.push({ month: label, monthStart: start });
  }
  return result;
}

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const CHART_TOOLTIP_STYLE = { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "8px", padding: "8px 12px", boxShadow: "0 4px 12px rgba(0,0,0,0.3)" };

const ChartTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name?: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div style={CHART_TOOLTIP_STYLE}>
        <p className="text-xs text-syngh-textMuted mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-semibold text-white">
            {entry.name && entry.name !== "value" ? `${entry.name}: ` : ""}{entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

interface GymRecord {
  id: string;
  name: string;
  owner_name: string;
  status: string;
  plan: string;
  members_count: number;
  created_at: string;
  payment_status: string;
}

interface DashboardSnapshot {
  gyms: GymRecord[];
  totalGyms: number;
  activeGyms: number;
  trialGyms: number;
  suspendedGyms: number;
  totalMembers: number;
  revenueGrowthData: { month: string; revenue: number }[];
  gymSignupsData: { month: string; signups: number }[];
  subscriptionStatusData: { name: string; value: number; color: string }[];
  churnRiskData: { name: string; value: number; color: string }[];
  topGymsData: { name: string; revenue: number; members: number }[];
  pendingPayments: number;
  lastUpdated: Date;
}

function computeDashboardSnapshot(gyms: GymRecord[]): DashboardSnapshot {
  const totalGyms = gyms.length;
  const activeGyms = gyms.filter((g) => g.status === "active").length;
  const trialGyms = gyms.filter((g) => g.status === "trial").length;
  const suspendedGyms = gyms.filter((g) => g.status === "suspended").length;
  const totalMembers = gyms.reduce((sum, g) => sum + (g.members_count || 0), 0);
  const pendingPayments = gyms.filter((g) => g.payment_status === "pending").length;

  const months = generateLast6Months();
  const signupsByMonth: Record<string, number> = {};
  months.forEach((m) => { signupsByMonth[m.month] = 0; });
  gyms.forEach((g) => {
    const d = new Date(g.created_at);
    const label = `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
    if (signupsByMonth[label] !== undefined) {
      signupsByMonth[label] += 1;
    }
  });

  const gymSignupsData = months.map((m) => ({
    month: m.month,
    signups: signupsByMonth[m.month] || 0,
  }));

  const revenueGrowthData = months.map((m) => ({
    month: m.month,
    revenue: 0,
  }));

  const subscriptionStatusData = [
    { name: "Active", value: activeGyms, color: "#16A34A" },
    { name: "Trial", value: trialGyms, color: "#F59E0B" },
    { name: "Suspended", value: suspendedGyms, color: "#EF4444" },
  ];

  const churnRiskData = [
    { name: "Low Risk", value: activeGyms, color: "#16A34A" },
    { name: "Medium Risk", value: trialGyms, color: "#F59E0B" },
    { name: "High Risk", value: suspendedGyms, color: "#EF4444" },
  ];

  const topGymsData = [...gyms]
    .sort((a, b) => (b.members_count || 0) - (a.members_count || 0))
    .slice(0, 6)
    .map((g) => ({
      name: g.name,
      revenue: 0,
      members: g.members_count || 0,
    }));

  return {
    gyms,
    totalGyms,
    activeGyms,
    trialGyms,
    suspendedGyms,
    totalMembers,
    revenueGrowthData,
    gymSignupsData,
    subscriptionStatusData,
    churnRiskData,
    topGymsData,
    pendingPayments,
    lastUpdated: new Date(),
  };
}

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("gyms").select("*").order("created_at", { ascending: false });
      if (error) {
        console.error("Dashboard fetch error:", error.message);
        return;
      }
      const gyms = (data || []) as GymRecord[];
      const snap = computeDashboardSnapshot(gyms);
      setSnapshot(snap);
    } catch (err) {
      console.error("Dashboard fetch failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    refreshTimerRef.current = setInterval(fetchDashboard, REFRESH_INTERVAL_MS);
    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    };
  }, [fetchDashboard]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (loading && !snapshot) {
    return (
      <div className="min-h-screen bg-syngh-bg text-white">
        <Sidebar items={sidebarItems} userType="Super Admin" userName="Carlos Reyes" />
        <div className="md:ml-64 min-h-screen flex items-center justify-center">
          <div className="flex items-center gap-3 text-syngh-textMuted">
            <div className="w-5 h-5 border-2 border-syngh-gold/40 border-t-syngh-gold rounded-full animate-spin" />
            <span className="text-sm">Loading dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  const s = snapshot!;

  return (
    <div className="min-h-screen bg-syngh-bg text-white">
      <Sidebar items={sidebarItems} userType="Super Admin" userName="Carlos Reyes" />

      <div className="md:ml-64 min-h-screen">
        <header className="sticky top-0 z-30 bg-syngh-bg/90 backdrop-blur-md border-b border-syngh-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-white">Super Admin Dashboard</h1>
              <p className="text-sm text-syngh-textMuted">
                Overview of all gyms and platform performance
                <span className="ml-2 text-xs text-syngh-textMuted/60">
                  · Auto-refreshes · Last updated: {s.lastUpdated.toLocaleTimeString()}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchDashboard}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-colors border border-syngh-border"
                title="Refresh now"
              >
                <i className="ri-refresh-line text-sm" />
                Refresh
              </button>
              <button className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-card border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-notification-3-line text-lg" />
              </button>
              <button className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-card border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-question-line text-lg" />
              </button>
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

        <main className="p-6 space-y-6">
          <div className="flex flex-wrap gap-3">
            <QuickActionButton icon="ri-building-line" label="Add Gym" color="gold" onClick={() => navigate("/super-admin/gyms")} />
            <QuickActionButton icon="ri-vip-crown-line" label="Create Plan" color="success" onClick={() => {}} />
            <QuickActionButton icon="ri-bill-line" label="Generate Invoice" color="warning" onClick={() => navigate("/super-admin/subscriptions")} />
            <QuickActionButton icon="ri-slideshow-line" label="Schedule Demo" color="info" onClick={() => {}} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <DashboardCard title="Total Gyms" value={s.totalGyms} icon="ri-building-line" color="gold" />
            <DashboardCard title="Active Gyms" value={s.activeGyms} icon="ri-checkbox-circle-line" color="success" />
            <DashboardCard title="Trial Gyms" value={s.trialGyms} icon="ri-time-line" color="warning" />
            <DashboardCard title="Suspended" value={s.suspendedGyms} icon="ri-close-circle-line" color="danger" />
            <DashboardCard title="Monthly Revenue" value="₱0" icon="ri-wallet-line" color="gold" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <DashboardCard title="Pending Payments" value={s.pendingPayments} icon="ri-error-warning-line" color="warning" />
            <DashboardCard title="Demo Requests" value={0} icon="ri-slideshow-line" color="info" />
            <DashboardCard title="Support Tickets" value={0} icon="ri-customer-service-line" color="danger" />
            <DashboardCard title="Total Members" value={s.totalMembers} icon="ri-team-line" color="gold" />
            <DashboardCard title="Today Attendance" value={0} icon="ri-user-follow-line" color="success" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassPanel title="Revenue Growth" className="p-5">
              {s.revenueGrowthData.length === 0 ? (
                <div className="h-72 flex items-center justify-center">
                  <p className="text-sm text-syngh-textMuted">No revenue data yet</p>
                </div>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={s.revenueGrowthData}>
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                      <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
                      <YAxis stroke="#6B7280" fontSize={12} tickFormatter={(val) => `₱${val / 1000}K`} domain={[0, "auto"]} allowDecimals={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="revenue" stroke="#D4AF37" fill="url(#revGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </GlassPanel>

            <GlassPanel title="Gym Signups" className="p-5">
              {s.gymSignupsData.length === 0 ? (
                <div className="h-72 flex items-center justify-center">
                  <p className="text-sm text-syngh-textMuted">No signup data yet</p>
                </div>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={s.gymSignupsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                      <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
                      <YAxis stroke="#6B7280" fontSize={12} domain={[0, "auto"]} allowDecimals={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="signups" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </GlassPanel>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassPanel title="Subscription Status" className="p-5">
              {s.subscriptionStatusData.every((d) => d.value === 0) ? (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-sm text-syngh-textMuted">No subscription data yet</p>
                </div>
              ) : (
                <>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={s.subscriptionStatusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          dataKey="value"
                          strokeWidth={0}
                        >
                          {s.subscriptionStatusData.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-2">
                    {s.subscriptionStatusData.map((entry) => (
                      <div key={entry.name} className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-xs text-syngh-textMuted">{entry.name} ({entry.value})</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </GlassPanel>

            <GlassPanel title="Churn Risk" className="p-5">
              {s.churnRiskData.every((d) => d.value === 0) ? (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-sm text-syngh-textMuted">No churn data yet</p>
                </div>
              ) : (
                <>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={s.churnRiskData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          dataKey="value"
                          strokeWidth={0}
                        >
                          {s.churnRiskData.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-2">
                    {s.churnRiskData.map((entry) => (
                      <div key={entry.name} className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-xs text-syngh-textMuted">{entry.name} ({entry.value})</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </GlassPanel>

            <GlassPanel title="Top Performing Gyms" className="p-5">
              {s.topGymsData.length === 0 ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-sm text-syngh-textMuted">No gyms yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {s.topGymsData.map((gym, idx) => (
                    <div key={gym.name} className="flex items-center gap-3">
                      <span className="w-6 h-6 flex items-center justify-center rounded-full bg-syngh-gold/10 text-syngh-gold text-xs font-bold">
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{gym.name}</p>
                        <p className="text-xs text-syngh-textMuted">{gym.members.toLocaleString()} members</p>
                      </div>
                      <span className="text-sm font-semibold text-syngh-gold">{formatPeso(gym.revenue)}</span>
                    </div>
                  ))}
                </div>
              )}
            </GlassPanel>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <SectionHeader title="Recent Gyms" action={{ label: "View All", onClick: () => navigate("/super-admin/gyms") }} />
              <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                    <tr>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Gym</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Plan</th>
                      <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Members</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-syngh-border">
                    {s.gyms.slice(0, 8).map((gym) => (
                      <tr key={gym.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-white">{gym.name}</p>
                            <p className="text-xs text-syngh-textMuted">{gym.owner_name}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                            ${gym.status === "active" ? "bg-syngh-success/10 text-syngh-success" : ""}
                            ${gym.status === "trial" ? "bg-syngh-warning/10 text-syngh-warning" : ""}
                            ${gym.status === "suspended" ? "bg-syngh-danger/10 text-syngh-danger" : ""}
                          `}>
                            {gym.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-syngh-textMuted">{gym.plan}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-medium text-white">{(gym.members_count || 0).toLocaleString()}</span>
                        </td>
                      </tr>
                    ))}
                    {s.gyms.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-sm text-syngh-textMuted">
                          No gyms yet. Click "Add Gym" to get started.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <SectionHeader title="Recent Payments" action={{ label: "View All", onClick: () => navigate("/super-admin/subscriptions") }} />
              <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                    <tr>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Gym</th>
                      <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Amount</th>
                      <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-syngh-border">
                    {s.gyms.filter((g) => g.payment_status).length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-4 py-8 text-center text-sm text-syngh-textMuted">
                          No payments recorded yet
                        </td>
                      </tr>
                    ) : (
                      s.gyms.filter((g) => g.payment_status).map((gym) => (
                        <tr key={gym.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-white">{gym.name}</p>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="text-sm font-medium text-syngh-gold">{formatPeso(0)}</span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                              ${gym.payment_status === "paid" ? "bg-syngh-success/10 text-syngh-success" : ""}
                              ${gym.payment_status === "pending" ? "bg-syngh-warning/10 text-syngh-warning" : ""}
                            `}>
                              {gym.payment_status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <SectionHeader title="Support Tickets" action={{ label: "View All", onClick: () => navigate("/super-admin/support") }} />
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-8 text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-syngh-cardHover flex items-center justify-center">
                  <i className="ri-customer-service-line text-syngh-textMuted text-xl" />
                </div>
                <p className="text-sm text-syngh-textMuted">No support tickets yet</p>
              </div>
            </div>

            <div>
              <SectionHeader title="Demo Requests" action={{ label: "View All", onClick: () => navigate("/super-admin/demo-requests") }} />
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-8 text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-syngh-cardHover flex items-center justify-center">
                  <i className="ri-slideshow-line text-syngh-textMuted text-xl" />
                </div>
                <p className="text-sm text-syngh-textMuted">No demo requests yet</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}