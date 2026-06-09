import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend,
} from "recharts";

const formatPeso = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);

const formatNumber = (n: number) => n.toLocaleString();

const tabs = [
  { id: "overview", label: "Overview", icon: "ri-dashboard-line" },
  { id: "revenue", label: "Revenue", icon: "ri-money-cny-circle-line" },
  { id: "subscriptions", label: "Subscriptions", icon: "ri-refresh-line" },
  { id: "signups", label: "Gym Signups", icon: "ri-building-line" },
  { id: "churn", label: "Churn Risk", icon: "ri-alert-line" },
  { id: "modules", label: "Module Usage", icon: "ri-apps-line" },
];

const monthlyRevenue: { month: string; revenue: number; target: number }[] = [];

const revenueByPlan: { name: string; value: number; color: string }[] = [];

const subscriptionBreakdown: { name: string; value: number; color: string }[] = [];

const gymSignupsData: { month: string; signups: number; churned: number }[] = [];

const churnRiskGyms: { gym: string; plan: string; members: number; risk: string; daysInactive: number; lastPayment: string; warnings: number }[] = [];

const moduleUsage: { module: string; adoption: number; avgDaily: number; icon: string }[] = [];

const revenueByCity: { city: string; revenue: number; gyms: number }[] = [];

const ChartTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-syngh-card border border-syngh-border rounded-lg px-3 py-2 shadow-lg">
        <p className="text-xs text-syngh-textMuted mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-semibold text-white">
            {entry.name}: {entry.value >= 1000 ? formatPeso(entry.value) : formatNumber(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const StatCard = ({ label, value, icon, trend, color }: { label: string; value: string; icon: string; trend?: string; color?: string }) => (
  <div className="syngh-card-elevated p-4 flex items-center gap-4">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color || "bg-syngh-gold/10"}`}>
      <i className={`${icon} text-lg ${color ? "text-white" : "text-syngh-gold"}`} />
    </div>
    <div>
      <p className="text-xs text-syngh-textMuted">{label}</p>
      <p className="text-lg font-semibold text-white">{value}</p>
      {trend && <p className={`text-xs ${trend.startsWith("+") ? "text-green-400" : "text-red-400"}`}>{trend}</p>}
    </div>
  </div>
);

const renderOverview = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatCard label="Total Platform Revenue" value={formatPeso(0)} icon="ri-money-cny-circle-line" color="bg-syngh-gold/10" />
      <StatCard label="Active Gyms" value="0" icon="ri-building-line" color="bg-green-500/10" />
      <StatCard label="Total Members" value="0" icon="ri-team-line" color="bg-syngh-gold/10" />
      <StatCard label="Avg MRR/Gym" value={formatPeso(0)} icon="ri-funds-line" color="bg-green-500/10" />
      <StatCard label="Churn Rate" value="0%" icon="ri-alert-line" color="bg-red-500/10" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 syngh-card-elevated p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Monthly Platform Revenue</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} tickFormatter={(val) => `${val / 1000000}M`} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#D4AF37" fill="url(#revGrad)" strokeWidth={2} name="Revenue" />
              <Area type="monotone" dataKey="target" stroke="#22C55E" fill="url(#targetGrad)" strokeWidth={2} strokeDasharray="5 5" name="Target" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Revenue by Plan</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={revenueByPlan} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" strokeWidth={0}>
                {revenueByPlan.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-3 mt-2">
          {revenueByPlan.map((entry) => (
            <div key={entry.name} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-xs text-syngh-textMuted">{entry.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="syngh-card-elevated p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Revenue by City</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueByCity} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
              <XAxis type="number" stroke="#6B7280" fontSize={12} tickFormatter={(val) => `${val / 1000}K`} />
              <YAxis dataKey="city" type="category" stroke="#6B7280" fontSize={12} width={90} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="revenue" fill="#D4AF37" radius={[0, 4, 4, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Key Metrics Comparison</h3>
        <div className="space-y-4">
          <p className="text-sm text-syngh-textMuted text-center py-8">No data available yet</p>
        </div>
      </div>
    </div>
  </div>
);

const renderRevenue = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatCard label="Monthly Revenue" value={formatPeso(0)} icon="ri-money-cny-circle-line" color="bg-syngh-gold/10" />
      <StatCard label="Avg Revenue/Gym" value={formatPeso(0)} icon="ri-building-line" color="bg-green-500/10" />
      <StatCard label="Enterprise Revenue" value={formatPeso(0)} icon="ri-vip-crown-line" color="bg-syngh-gold/10" />
      <StatCard label="Pending Payments" value={formatPeso(0)} icon="ri-error-warning-line" color="bg-red-500/10" />
      <StatCard label="Collected Rate" value="0%" icon="ri-check-double-line" color="bg-green-500/10" />
    </div>

    <div className="syngh-card-elevated p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Revenue Trend (12 Months)</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlyRevenue}>
            <defs>
              <linearGradient id="revTrendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
            <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
            <YAxis stroke="#6B7280" fontSize={12} tickFormatter={(val) => `${val / 1000000}M`} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Area type="monotone" dataKey="revenue" stroke="#D4AF37" fill="url(#revTrendGrad)" strokeWidth={2} name="Actual Revenue" />
            <Area type="monotone" dataKey="target" stroke="#22C55E" fill="none" strokeWidth={2} strokeDasharray="5 5" name="Target" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>

    <div className="syngh-card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-syngh-border">
        <h3 className="text-sm font-semibold text-white">Revenue by City Breakdown</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
              <th className="text-left px-4 py-3">City</th>
              <th className="text-left px-4 py-3">Gyms</th>
              <th className="text-right px-4 py-3">Monthly Revenue</th>
              <th className="text-right px-4 py-3">Avg/Gym</th>
              <th className="text-right px-4 py-3">% of Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-syngh-textMuted">No data available yet</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const renderSubscriptions = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatCard label="Total Subscriptions" value="0" icon="ri-refresh-line" color="bg-syngh-gold/10" />
      <StatCard label="Active" value="0" icon="ri-checkbox-circle-line" color="bg-green-500/10" />
      <StatCard label="Trial" value="0" icon="ri-time-line" color="bg-yellow-500/10" />
      <StatCard label="Past Due" value="0" icon="ri-error-warning-line" color="bg-red-500/10" />
      <StatCard label="Avg Subscription" value={formatPeso(0)} icon="ri-wallet-line" color="bg-syngh-gold/10" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="syngh-card-elevated p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Subscription Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={subscriptionBreakdown} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" strokeWidth={0}>
                {subscriptionBreakdown.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-3 mt-2">
          {subscriptionBreakdown.map((entry) => (
            <div key={entry.name} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-xs text-syngh-textMuted">{entry.name} ({entry.value})</span>
            </div>
          ))}
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Plan Distribution</h3>
        <div className="space-y-4">
          {[
            { plan: "Enterprise", count: 0, pct: 0, color: "#D4AF37" },
            { plan: "Professional", count: 0, pct: 0, color: "#22C55E" },
            { plan: "Starter", count: 0, pct: 0, color: "#3B82F6" },
          ].map((p) => (
            <div key={p.plan}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-white">{p.plan}</span>
                <span className="text-sm text-syngh-textMuted">{p.count} gyms ({p.pct}%)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-syngh-bg">
                <div className="h-2 rounded-full transition-all" style={{ width: `${p.pct}%`, backgroundColor: p.color }} />
              </div>
            </div>
          ))}
        </div>

        <h3 className="text-sm font-semibold text-white mt-6 mb-3">Upcoming Renewals</h3>
        <div className="space-y-2">
          <p className="text-sm text-syngh-textMuted text-center py-4">No upcoming renewals</p>
        </div>
      </div>
    </div>
  </div>
);

const renderSignups = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatCard label="Total Signups YTD" value="0" icon="ri-building-line" color="bg-syngh-gold/10" />
      <StatCard label="This Month" value="0" icon="ri-add-circle-line" color="bg-green-500/10" />
      <StatCard label="Churned YTD" value="0" icon="ri-close-circle-line" color="bg-red-500/10" />
      <StatCard label="Net Growth" value="0" icon="ri-arrow-up-line" color="bg-green-500/10" />
      <StatCard label="Conversion Rate" value="0%" icon="ri-percent-line" color="bg-syngh-gold/10" />
    </div>

    <div className="syngh-card-elevated p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Gym Signups vs Churn</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={gymSignupsData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
            <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
            <YAxis stroke="#6B7280" fontSize={12} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar dataKey="signups" fill="#D4AF37" radius={[4, 4, 0, 0]} name="New Signups" />
            <Bar dataKey="churned" fill="#EF4444" radius={[4, 4, 0, 0]} name="Churned" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    <div className="syngh-card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-syngh-border">
        <h3 className="text-sm font-semibold text-white">Recent Signups</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
              <th className="text-left px-4 py-3">Gym</th>
              <th className="text-left px-4 py-3">Owner</th>
              <th className="text-left px-4 py-3">Plan</th>
              <th className="text-left px-4 py-3">City</th>
              <th className="text-left px-4 py-3">Source</th>
              <th className="text-left px-4 py-3">Signup Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-syngh-textMuted">No data available yet</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const renderChurn = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatCard label="At-Risk Gyms" value="0" icon="ri-alert-line" color="bg-red-500/10" />
      <StatCard label="High Risk" value="0" icon="ri-error-warning-line" color="bg-red-500/10" />
      <StatCard label="Medium Risk" value="0" icon="ri-alert-line" color="bg-yellow-500/10" />
      <StatCard label="Churn Rate (30d)" value="0%" icon="ri-percent-line" color="bg-syngh-gold/10" />
      <StatCard label="Avg Warning Count" value="0" icon="ri-notification-3-line" color="bg-yellow-500/10" />
    </div>

    <div className="syngh-card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-syngh-border">
        <h3 className="text-sm font-semibold text-white">Churn Risk Analysis</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
              <th className="text-left px-4 py-3">Gym</th>
              <th className="text-left px-4 py-3">Plan</th>
              <th className="text-right px-4 py-3">Members</th>
              <th className="text-left px-4 py-3">Risk Level</th>
              <th className="text-right px-4 py-3">Days Inactive</th>
              <th className="text-left px-4 py-3">Last Payment</th>
              <th className="text-right px-4 py-3">Warnings</th>
              <th className="text-left px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-syngh-textMuted">No data available yet</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <div className="syngh-card-elevated p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Churn Prevention Recommendations</h3>
      <div className="space-y-3">
        <p className="text-sm text-syngh-textMuted text-center py-8">No recommendations yet</p>
      </div>
    </div>
  </div>
);

const renderModules = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatCard label="Total Modules" value="0" icon="ri-apps-line" color="bg-syngh-gold/10" />
      <StatCard label="Avg Adoption" value="0%" icon="ri-check-double-line" color="bg-green-500/10" />
      <StatCard label="Most Used" value="-" icon="ri-user-follow-line" color="bg-syngh-gold/10" />
      <StatCard label="Least Used" value="-" icon="ri-megaphone-line" color="bg-red-500/10" />
      <StatCard label="Daily Active Users" value="0" icon="ri-group-line" color="bg-green-500/10" />
    </div>

    <div className="syngh-card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-syngh-border">
        <h3 className="text-sm font-semibold text-white">Module Adoption & Usage</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
              <th className="text-left px-4 py-3">Module</th>
              <th className="text-right px-4 py-3">Adoption Rate</th>
              <th className="text-center px-4 py-3">Adoption Bar</th>
              <th className="text-right px-4 py-3">Avg Daily Usage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-syngh-textMuted">No data available yet</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <div className="syngh-card-elevated p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Adoption Growth Opportunity</h3>
      <div className="space-y-3">
        <p className="text-sm text-syngh-textMuted text-center py-8">No growth opportunities yet</p>
      </div>
    </div>
  </div>
);

export default function SuperAdminReportsPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const navigate = useNavigate();

  const tabContent: Record<string, React.ReactNode> = {
    overview: renderOverview(),
    revenue: renderRevenue(),
    subscriptions: renderSubscriptions(),
    signups: renderSignups(),
    churn: renderChurn(),
    modules: renderModules(),
  };

  return (
    <SuperAdminLayout title="Reports" subtitle="Platform-wide analytics and performance insights">
      <div className="space-y-5">
        <div className="flex items-center gap-2 text-sm">
          <button onClick={() => navigate("/super-admin")} className="text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer">Dashboard</button>
          <i className="ri-arrow-right-s-line text-syngh-textMuted text-xs" />
          <span className="text-syngh-gold font-medium">Reports</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`syngh-tab flex items-center gap-2 px-4 py-2.5 text-sm whitespace-nowrap ${activeTab === tab.id ? "active" : ""}`}
            >
              <i className={`${tab.icon} text-sm`} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="syngh-animate-fadeInUp">
          {tabContent[activeTab]}
        </div>
      </div>
    </SuperAdminLayout>
  );
}