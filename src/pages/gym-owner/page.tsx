import { useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import { KpiCard, QuickActionButton, SectionHeader } from "@/components/feature/DashboardComponents";
import { supabase } from "@/lib/supabase";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";
import { useTheme } from "@/contexts/ThemeContext";

const formatPeso = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name?: string }>; label?: string }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-syngh-card border border-syngh-border rounded-xl px-3 py-2 shadow-elevated">
        <p className="text-xs text-syngh-text-muted mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-semibold text-syngh-text">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

const getPlanBadgeClass = (plan: string) => {
  const map: Record<string, string> = { Basic: "plan-badge plan-badge-basic", Standard: "plan-badge plan-badge-standard", Premium: "plan-badge plan-badge-premium", VIP: "plan-badge plan-badge-vip", "PT Subscription": "plan-badge plan-badge-pt", GroupX: "plan-badge plan-badge-groupx" };
  return map[plan] || "plan-badge plan-badge-basic";
};

const getStatusBadgeClass = (status: string) => {
  const map: Record<string, string> = { active: "badge-active", expiring: "badge-expiring", expired: "badge-expired", converted: "badge-info", pending: "badge-pending", paid: "badge-paid", due: "badge-due", cancelled: "badge-cancelled" };
  return map[status] || "badge-muted";
};

export default function GymOwnerDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { openModal, stats } = useSharedModals();
  const isDark = theme === "dark";
  const [loading, setLoading] = useState(true);
  const [gymOwnerGym, setGymOwnerGym] = useState<any>(null);
  const [dashStats, setDashStats] = useState({ totalMembers: 0, liveMembers: 0, expiredMembers: 0, expiringSoon: 0, todayAttendance: 0, totalCollection: 0, dueAmount: 0, cafeSales: 0, activeEnquiries: 0, followUpsToday: 0, monthlyExpenses: 0, estimatedProfit: 0 });
  const [recentMembers, setRecentMembers] = useState<Array<{ id: number; name: string; mobile: string; type: string; expiry: string; status: string }>>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<Array<{ id: number; name: string; mobile: string; interest: string; status: string }>>([]);
  const [revenueData, setRevenueData] = useState<Array<{ month: string; revenue: number; expenses: number }>>([]);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("gymOwnerGym");
      if (stored) {
        setGymOwnerGym(JSON.parse(stored));
      }
    } catch { void 0; }
  }, []);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        let gymId: string | null = null;
        try {
          const stored = sessionStorage.getItem("gymOwnerGym");
          if (stored) {
            const parsed = JSON.parse(stored);
            gymId = parsed?.id != null ? String(parsed.id) : null;
          }
        } catch { void 0; }

        if (!gymId) {
          setLoading(false);
          return;
        }

        const [salesRes, enquiryRes, expenseRes, membersRes, attendanceRes] = await Promise.all([
          supabase.from("sales_transactions").select("amount, paid, due, status, sale_type, sold_by, member, mobile, plan_type, payment_mode, date").eq("gym_id", gymId),
          supabase.from("enquiries").select("*").eq("gym_id", gymId).order("created_at", { ascending: false }).limit(4),
          supabase.from("expenses").select("amount, category, date").eq("gym_id", gymId),
          supabase.from("members").select("*").eq("gym_id", gymId),
          supabase.from("attendance_records").select("*").eq("gym_id", gymId).eq("date", new Date().toISOString().split("T")[0]),
        ]);

        const sales = salesRes.data || [];
        const enquiries = enquiryRes.data || [];
        const expenses = expenseRes.data || [];
        const members = membersRes.data || [];
        const todayAttendance = attendanceRes.data || [];

        const totalCollection = sales.filter((s: Record<string,unknown>) => s.status === "Paid").reduce((sum: number, s: Record<string,unknown>) => sum + ((s.paid as number) || 0), 0);
        const totalDue = sales.filter((s: Record<string,unknown>) => s.status === "Due" || s.status === "Partial").reduce((sum: number, s: Record<string,unknown>) => sum + ((s.due as number) || 0), 0);
        const posSales = sales.filter((s: Record<string,unknown>) => s.sale_type === "POS / Cafe").reduce((sum: number, s: Record<string,unknown>) => sum + ((s.paid as number) || 0), 0);
        const totalExpenses = expenses.reduce((sum: number, e: Record<string,unknown>) => sum + ((e.amount as number) || 0), 0);
        const activeEnquiries = enquiries.filter((e: Record<string,unknown>) => e.status === "active").length;

        const totalMembers = members.length;
        const liveMembers = members.filter((m: Record<string,unknown>) => m.membership_status === "active").length;
        const expiredMembers = members.filter((m: Record<string,unknown>) => m.membership_status === "expired").length;
        const expiringSoon = members.filter((m: Record<string,unknown>) => {
          const dl = (m.days_left as number) || 0;
          return dl > 0 && dl <= 30;
        }).length;

        const monthlySales = sales.reduce((acc: Record<string, number>, s: Record<string,unknown>) => {
          const m = ((s.date as string) || "").slice(0, 7);
          if (m) acc[m] = (acc[m] || 0) + ((s.paid as number) || 0);
          return acc;
        }, {});
        const monthlyExpenses = expenses.reduce((acc: Record<string, number>, e: Record<string,unknown>) => {
          const m = ((e.date as string) || "").slice(0, 7);
          if (m) acc[m] = (acc[m] || 0) + ((e.amount as number) || 0);
          return acc;
        }, {});
        const allMonths = [...new Set([...Object.keys(monthlySales), ...Object.keys(monthlyExpenses)])].sort();
        const revData = allMonths.slice(-6).map((m) => ({
          month: m.slice(5),
          revenue: monthlySales[m] || 0,
          expenses: monthlyExpenses[m] || 0,
        }));
        if (revData.length === 0) {
          revData.push(
            { month: "Jan", revenue: 0, expenses: 0 },
          );
        }

        setRevenueData(revData);
        setDashStats({
          totalMembers,
          liveMembers,
          expiredMembers,
          expiringSoon,
          todayAttendance: todayAttendance.length,
          totalCollection,
          dueAmount: totalDue,
          cafeSales: posSales,
          activeEnquiries,
          followUpsToday: 0,
          monthlyExpenses: totalExpenses,
          estimatedProfit: totalCollection - totalExpenses,
        });

        const memberRows = members
          .sort((a: Record<string,unknown>, b: Record<string,unknown>) => new Date((b.created_at as string) || 0).getTime() - new Date((a.created_at as string) || 0).getTime())
          .slice(0, 6)
          .map((m: Record<string,unknown>) => ({
            id: (m.id as number) || 0,
            name: (m.name as string) || "",
            mobile: (m.mobile as string) || "",
            type: (m.plan as string) || "Standard",
            expiry: (m.expiry_date as string) || "N/A",
            status: (m.membership_status as string) || "active",
          }));
        setRecentMembers(memberRows);

        setRecentEnquiries(enquiries.slice(0, 4).map((e: Record<string,unknown>, i: number) => ({
          id: i + 1,
          name: (e.name as string) || "",
          mobile: (e.mobile as string) || "",
          interest: (e.interest as string) || "",
          status: (e.status as string) || "active",
        })));
      } catch {
        // fallback to defaults - already set in state
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  // Merge context stats (in-memory updates from current session) with DB stats
  const mergedStats = useMemo(() => ({
    totalMembers: Math.max(dashStats.totalMembers, stats.totalMembers),
    liveMembers: Math.max(dashStats.liveMembers, stats.liveMembers),
    expiredMembers: Math.max(dashStats.expiredMembers, stats.expiredMembers),
    expiringSoon: Math.max(dashStats.expiringSoon, stats.expiringSoon),
    todayAttendance: Math.max(dashStats.todayAttendance, stats.todayAttendance),
    totalCollection: Math.max(dashStats.totalCollection, stats.totalCollection),
    dueAmount: Math.max(dashStats.dueAmount, stats.dueAmount),
    cafeSales: Math.max(dashStats.cafeSales, stats.cafeSales),
    activeEnquiries: Math.max(dashStats.activeEnquiries, stats.activeEnquiries),
    followUpsToday: Math.max(dashStats.followUpsToday, stats.followUpsToday),
    monthlyExpenses: Math.max(dashStats.monthlyExpenses, stats.monthlyExpenses),
    estimatedProfit: dashStats.totalCollection - dashStats.monthlyExpenses > 0 ? dashStats.estimatedProfit : Math.max(dashStats.estimatedProfit, stats.estimatedProfit),
  }), [dashStats, stats]);

  const gridStroke = isDark ? "#334155" : "#E2E8F0";
  const axisColor = isDark ? "#94A3B8" : "#64748B";

  const aiInsights = [
    { id: 1, message: `${mergedStats.expiringSoon} memberships expire soon`, type: "warning" as const, action: "Send Reminders" },
    { id: 2, message: "0 inactive members need follow-up", type: "warning" as const, action: "View Members" },
    { id: 3, message: `Cafe sales: ${formatPeso(mergedStats.cafeSales)}`, type: "success" as const, action: "View Sales" },
    { id: 4, message: "Renewal rate analysis available", type: "danger" as const, action: "Analyze" },
  ];

  const attendanceTrendData = [
    { day: "Mon", morning: 0, afternoon: 0, evening: 0 },
    { day: "Tue", morning: 0, afternoon: 0, evening: 0 },
    { day: "Wed", morning: 0, afternoon: 0, evening: 0 },
    { day: "Thu", morning: 0, afternoon: 0, evening: 0 },
    { day: "Fri", morning: 0, afternoon: 0, evening: 0 },
    { day: "Sat", morning: 0, afternoon: 0, evening: 0 },
    { day: "Sun", morning: 0, afternoon: 0, evening: 0 },
  ];

  const leadConversionData = [
    { name: "Converted", value: 0, color: "#D4AF37" },
    { name: "In Progress", value: 0, color: "#F5D76E" },
    { name: "Lost", value: 0, color: "#EF4444" },
  ];

  const expenseBreakdown = expensesBreakdown(mergedStats);

  const headerActions = (
    <div className="flex flex-wrap gap-2">
      <QuickActionButton icon="ri-user-add-line" label="Add Member" color="gold" onClick={() => openModal("add-member")} />
      <QuickActionButton icon="ri-customer-service-line" label="Enquiry" color="success" onClick={() => openModal("add-enquiry")} />
      <QuickActionButton icon="ri-cup-line" label="Sell" color="info" onClick={() => navigate("/gym-owner/cafe-pos")} />
    </div>
  );

  return (
    <GymOwnerLayout title="Dashboard" subtitle={`${gymOwnerGym?.name || "No Gym"} · ${gymOwnerGym?.plan || ""} Plan`} headerActions={headerActions}>
      <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: "rgba(212, 175, 55, 0.06)", border: "1px solid rgba(212, 175, 55, 0.12)" }}>
        <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.2)" }}>
          <i className="ri-building-2-line text-sm" style={{ color: "#D4AF37" }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>
            You are viewing data for <span style={{ color: "#D4AF37" }}>{gymOwnerGym?.name || "No Gym Assigned"}</span> only
          </p>
          <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>
            {gymOwnerGym?.id ? `Gym ID: ${gymOwnerGym.id} · ${gymOwnerGym.location || ""}` : "No gym data available"}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-2 border-syngh-gold border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 syngh-stagger">
            <KpiCard title="Total Members" value={mergedStats.totalMembers} icon="ri-team-line" color="gold" trend={{ value: 12, positive: true }} sparkline={[120, 132, 128, 145, 138, 155, 162, 158, 170, 182, 175, 188]} onClick={() => navigate("/gym-owner/members?tab=all")} />
            <KpiCard title="Live Members" value={mergedStats.liveMembers} icon="ri-user-follow-line" color="success" sparkline={[80, 85, 92, 88, 95, 102, 98, 105, 110, 108, 115, 112]} onClick={() => navigate("/gym-owner/members?tab=active")} />
            <KpiCard title="Expired Members" value={mergedStats.expiredMembers} icon="ri-user-unfollow-line" color="danger" sparkline={[25, 22, 28, 30, 26, 24, 29, 32, 28, 25, 30, 28]} onClick={() => navigate("/gym-owner/members?tab=expired")} />
            <KpiCard title="Expiring Soon" value={mergedStats.expiringSoon} icon="ri-time-line" color="warning" sparkline={[10, 12, 15, 8, 14, 18, 12, 16, 14, 20, 18, 15]} onClick={() => navigate("/gym-owner/members?tab=active")} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 syngh-stagger">
            <KpiCard title="Today Attendance" value={mergedStats.todayAttendance} icon="ri-calendar-check-line" color="info" trend={{ value: 8, positive: true }} sparkline={[45, 52, 48, 60, 55, 62, 58, 65, 70, 68, 75, 72]} onClick={() => navigate("/gym-owner/attendance?tab=today")} />
            <KpiCard title="Total Collection" value={formatPeso(mergedStats.totalCollection)} icon="ri-wallet-line" color="gold" trend={{ value: 5, positive: true }} sparkline={[180, 195, 210, 185, 220, 235, 205, 250, 240, 260, 255, 270]} sparklineColor="#D4AF37" onClick={() => navigate("/gym-owner/reports?report=Collection")} />
            <KpiCard title="Due Amount" value={formatPeso(mergedStats.dueAmount)} icon="ri-error-warning-line" color="warning" sparkline={[35, 32, 38, 30, 42, 35, 28, 45, 40, 32, 38, 30]} onClick={() => navigate("/gym-owner/billing?tab=due")} />
            <KpiCard title="Cafe Sales" value={formatPeso(mergedStats.cafeSales)} icon="ri-cup-line" color="success" trend={{ value: 18, positive: true }} sparkline={[12, 15, 13, 18, 16, 22, 19, 24, 21, 28, 25, 32]} onClick={() => navigate("/gym-owner/cafe-pos?tab=today")} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 syngh-stagger">
            <KpiCard title="Active Enquiries" value={mergedStats.activeEnquiries} icon="ri-customer-service-line" color="info" sparkline={[15, 18, 12, 20, 16, 22, 14, 25, 20, 18, 24, 15]} onClick={() => navigate("/gym-owner/enquiries?stage=all")} />
            <KpiCard title="Follow-ups Today" value={mergedStats.followUpsToday} icon="ri-calendar-line" color="warning" sparkline={[5, 8, 3, 10, 6, 12, 4, 8, 7, 11, 5, 9]} onClick={() => navigate("/gym-owner/enquiries?stage=contacted")} />
            <KpiCard title="Monthly Expenses" value={formatPeso(mergedStats.monthlyExpenses)} icon="ri-file-list-3-line" color="danger" sparkline={[45, 52, 48, 55, 50, 58, 53, 60, 57, 62, 59, 65]} onClick={() => navigate("/gym-owner/expenses?tab=manage")} />
            <KpiCard title="Estimated Profit" value={formatPeso(mergedStats.estimatedProfit)} icon="ri-line-chart-line" color="success" trend={{ value: 3, positive: true }} sparkline={[120, 135, 155, 140, 160, 175, 150, 180, 165, 190, 185, 205]} onClick={() => navigate("/gym-owner/reports?report=Profit%20%26%20Loss")} />
          </div>

          <div className="syngh-card-elevated p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-syngh-gold/8 border border-syngh-gold/20">
                <i className="ri-lightbulb-line text-syngh-gold text-lg" />
              </div>
              <div><h2 className="text-lg font-semibold text-syngh-text">AI Insights</h2><p className="text-sm text-syngh-text-muted">Smart recommendations based on your data</p></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiInsights.map((insight) => (
                <div key={insight.id} className="flex items-center gap-4 p-4 rounded-xl border border-syngh-border hover:border-syngh-gold/30 transition-all bg-syngh-bg/50 hover:bg-syngh-bg">
                  <div className={`w-10 h-10 flex items-center justify-center rounded-xl border flex-shrink-0 ${insight.type === "warning" ? "bg-syngh-warning/8 border-syngh-warning/20 text-syngh-warning" : ""} ${insight.type === "success" ? "bg-syngh-success/8 border-syngh-success/20 text-syngh-success" : ""} ${insight.type === "danger" ? "bg-syngh-danger/8 border-syngh-danger/20 text-syngh-danger" : ""}`}>
                    <i className={`${insight.type === "warning" ? "ri-alert-line" : insight.type === "success" ? "ri-check-line" : "ri-arrow-down-line"} text-lg`} />
                  </div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium text-syngh-text">{insight.message}</p></div>
                  <button className="syngh-btn-secondary text-xs px-3 py-1.5 whitespace-nowrap">{insight.action}</button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="syngh-card-elevated p-5">
              <h3 className="text-sm font-semibold text-syngh-text mb-4">Revenue vs Expenses</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} /><stop offset="95%" stopColor="#D4AF37" stopOpacity={0} /></linearGradient>
                      <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} /><stop offset="95%" stopColor="#EF4444" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                    <YAxis stroke={axisColor} fontSize={12} tickFormatter={(val) => `₱${val / 1000}K`} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="revenue" stroke="#D4AF37" fill="url(#revGrad)" strokeWidth={2} name="Revenue" />
                    <Area type="monotone" dataKey="expenses" stroke="#EF4444" fill="url(#expGrad)" strokeWidth={2} name="Expenses" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="syngh-card-elevated p-5">
              <h3 className="text-sm font-semibold text-syngh-text mb-4">Membership Growth</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[{ month: "Jan", new: 0, churned: 0 }, { month: "Feb", new: 0, churned: 0 }, { month: "Mar", new: 0, churned: 0 }, { month: "Apr", new: 0, churned: 0 }, { month: "May", new: 0, churned: 0 }, { month: "Jun", new: 0, churned: 0 }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                    <YAxis stroke={axisColor} fontSize={12} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="new" fill="#D4AF37" radius={[6, 6, 0, 0]} name="New" />
                    <Bar dataKey="churned" fill="#EF4444" radius={[6, 6, 0, 0]} name="Churned" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="syngh-card-elevated p-5">
              <h3 className="text-sm font-semibold text-syngh-text mb-4">Attendance Trend</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="day" stroke={axisColor} fontSize={12} />
                    <YAxis stroke={axisColor} fontSize={12} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="morning" fill="#F5D76E" radius={[3, 3, 0, 0]} name="Morning" />
                    <Bar dataKey="afternoon" fill="#D4AF37" radius={[3, 3, 0, 0]} name="Afternoon" />
                    <Bar dataKey="evening" fill="#B8960B" radius={[3, 3, 0, 0]} name="Evening" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="syngh-card-elevated p-5">
              <h3 className="text-sm font-semibold text-syngh-text mb-4">Lead Conversion</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={leadConversionData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" strokeWidth={0}>
                      {leadConversionData.map((entry, index) => (<Cell key={index} fill={entry.color} />))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                {leadConversionData.map((entry) => (<div key={entry.name} className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} /><span className="text-xs text-syngh-text-muted">{entry.name}</span></div>))}
              </div>
            </div>
            <div className="syngh-card-elevated p-5">
              <h3 className="text-sm font-semibold text-syngh-text mb-4">Expense Breakdown</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={expenseBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" strokeWidth={0}>
                      {expenseBreakdown.map((entry, index) => (<Cell key={index} fill={entry.color} />))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                {expenseBreakdown.map((entry) => (<div key={entry.name} className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} /><span className="text-xs text-syngh-text-muted">{entry.name}</span></div>))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <SectionHeader title="Recent Members" action={{ label: "View All", onClick: () => navigate("/gym-owner/members") }} />
              <div className="syngh-card-elevated overflow-hidden">
                <table className="w-full dashboard-table">
                  <thead><tr><th>Member</th><th>Plan</th><th>Expiry</th><th className="text-right">Status</th></tr></thead>
                  <tbody>
                    {recentMembers.map((member) => (
                      <tr key={member.id}>
                        <td><div><p className="text-sm font-medium text-syngh-text">{member.name}</p><p className="text-xs text-syngh-text-muted">{member.mobile}</p></div></td>
                        <td><span className={getPlanBadgeClass(member.type)}>{member.type}</span></td>
                        <td><span className="text-sm text-syngh-text-muted">{member.expiry}</span></td>
                        <td className="text-right"><span className={getStatusBadgeClass(member.status)}>{member.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <SectionHeader title="Recent Enquiries" action={{ label: "View All", onClick: () => navigate("/gym-owner/enquiries") }} />
              <div className="syngh-card-elevated overflow-hidden">
                <table className="w-full dashboard-table">
                  <thead><tr><th>Name</th><th>Interest</th><th className="text-right">Status</th></tr></thead>
                  <tbody>
                    {recentEnquiries.map((enquiry) => (
                      <tr key={enquiry.id}>
                        <td><div><p className="text-sm font-medium text-syngh-text">{enquiry.name}</p><p className="text-xs text-syngh-text-muted">{enquiry.mobile}</p></div></td>
                        <td><span className="text-sm text-syngh-text-muted">{enquiry.interest}</span></td>
                        <td className="text-right"><span className={getStatusBadgeClass(enquiry.status)}>{enquiry.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}

function expensesBreakdown(stats: { monthlyExpenses: number }) {
  const total = stats.monthlyExpenses || 0;
  return [
    { name: "Rent", value: Math.round(total * 0.43), color: "#D4AF37" },
    { name: "Staff Salary", value: Math.round(total * 0.35), color: "#F5D76E" },
    { name: "Utilities", value: Math.round(total * 0.11), color: "#A0A0A0" },
    { name: "Equipment", value: Math.round(total * 0.07), color: "#6B7280" },
    { name: "Marketing", value: Math.round(total * 0.04), color: "#4B5563" },
  ];
}