import { useState } from "react";
import { formatPeso, bestSellingPlans, monthlySalesTrend } from "@/mocks/salesReports";
import ExportActions from "@/components/feature/ExportActions";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from "recharts";

function SortIcon({ field, sortField, sortAsc }: { field: string; sortField: string; sortAsc: boolean }) {
  if (sortField !== field) return <i className="ri-arrow-up-down-line text-syngh-textMuted ml-1 text-xs" />;
  return sortAsc ? <i className="ri-arrow-up-s-fill text-syngh-gold ml-1 text-xs" /> : <i className="ri-arrow-down-s-fill text-syngh-gold ml-1 text-xs" />;
}

export default function MembershipSalesTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("revenue");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = bestSellingPlans.filter(p =>
    p.planName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.planType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortField as keyof typeof a];
    const bv = b[sortField as keyof typeof b];
    if (typeof av === "number" && typeof bv === "number") return sortAsc ? av - bv : bv - av;
    if (typeof av === "string" && typeof bv === "string") return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    return 0;
  });

  const handleSort = (field: string) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else { setSortField(field); setSortAsc(false); }
  };

  return (
    <div className="space-y-6">
      <div className="syngh-card-elevated p-5">
        <div className="syngh-section-title mb-4">
          <div className="accent-line" />
          <h2>Membership Sales Trend (Monthly)</h2>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlySalesTrend}>
              <defs>
                <linearGradient id="colorMembership" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorAddon" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--syngh-text-muted)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
              <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number, name: string) => [formatPeso(v), name]} />
              <Legend />
              <Area type="monotone" dataKey="membership" stackId="1" stroke="#D4AF37" fill="url(#colorMembership)" name="Membership" />
              <Area type="monotone" dataKey="addon" stackId="1" stroke="#22C55E" fill="url(#colorAddon)" name="Add-ons" />
              <Area type="monotone" dataKey="pos" stackId="1" stroke="#3B82F6" fill="url(#colorPos)" name="POS / Cafe" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="syngh-section-title mb-0">
            <div className="accent-line" />
            <h2>Best Selling Plans</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search plans..." className="syngh-input-3d px-3 py-2 text-sm w-48" />
            <ExportActions moduleName="Reports" recordName="Membership Sales" data={sorted as unknown as Record<string, unknown>[]} fileName="membership_sales" variant="pill" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="syngh-table w-full">
            <thead>
              <tr>
                <th onClick={() => handleSort("planName")} className="cursor-pointer">Plan Name <SortIcon field="planName" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("planType")} className="cursor-pointer">Type <SortIcon field="planType" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("unitsSold")} className="cursor-pointer text-right">Units Sold <SortIcon field="unitsSold" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("revenue")} className="cursor-pointer text-right">Revenue <SortIcon field="revenue" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("renewalRate")} className="cursor-pointer text-right">Renewal Rate <SortIcon field="renewalRate" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("activeMembers")} className="cursor-pointer text-right">Active Members <SortIcon field="activeMembers" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("conversionRate")} className="cursor-pointer text-right">Conversion Rate <SortIcon field="conversionRate" sortField={sortField} sortAsc={sortAsc} /></th>
                <th>Trend</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((plan, i) => (
                <tr key={i}>
                  <td className="font-medium">{plan.planName}</td>
                  <td><span className="badge-info text-xs">{plan.planType}</span></td>
                  <td className="text-right font-medium">{plan.unitsSold}</td>
                  <td className="text-right font-medium text-syngh-gold">{formatPeso(plan.revenue)}</td>
                  <td className="text-right">{plan.renewalRate}%</td>
                  <td className="text-right">{plan.activeMembers}</td>
                  <td className="text-right">{plan.conversionRate}%</td>
                  <td>
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${plan.trend === "up" ? "text-syngh-success" : plan.trend === "down" ? "text-syngh-danger" : "text-syngh-textMuted"}`}>
                      {plan.trend === "up" && <i className="ri-arrow-up-line" />}
                      {plan.trend === "down" && <i className="ri-arrow-down-line" />}
                      {plan.trend === "flat" && <i className="ri-subtract-line" />}
                      {plan.trend === "up" ? "Rising" : plan.trend === "down" ? "Falling" : "Stable"}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button className="syngh-btn-icon view" title="View"><i className="ri-eye-line" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <div className="syngh-section-title mb-4">
          <div className="accent-line" />
          <h2>Plan Revenue: This Month vs Last Month</h2>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bestSellingPlans}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
              <XAxis dataKey="planName" tick={{ fontSize: 10, fill: "var(--syngh-text-muted)" }} interval={0} />
              <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
              <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Revenue"]} />
              <Legend />
              <Bar dataKey="lastMonthRevenue" fill="#94A3B8" radius={[6, 6, 0, 0]} name="Last Month" />
              <Bar dataKey="revenue" fill="#D4AF37" radius={[6, 6, 0, 0]} name="This Month" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}