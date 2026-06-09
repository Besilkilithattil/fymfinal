import { useState } from "react";
import { formatPeso, staffSalesPerformance } from "@/mocks/salesReports";
import ExportActions from "@/components/feature/ExportActions";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

function SortIcon({ field, sortField, sortAsc }: { field: string; sortField: string; sortAsc: boolean }) {
  if (sortField !== field) return <i className="ri-arrow-up-down-line text-syngh-textMuted ml-1 text-xs" />;
  return sortAsc ? <i className="ri-arrow-up-s-fill text-syngh-gold ml-1 text-xs" /> : <i className="ri-arrow-down-s-fill text-syngh-gold ml-1 text-xs" />;
}

export default function StaffSalesTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("totalRevenue");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = staffSalesPerformance.filter(s =>
    s.staffName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase())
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

  const totalRevenue = filtered.reduce((a, s) => a + s.totalRevenue, 0);
  const totalCommission = filtered.reduce((a, s) => a + s.commission, 0);
  const topPerformer = filtered.reduce((max, s) => s.totalRevenue > max.totalRevenue ? s : max, filtered[0] || { staffName: "—", totalRevenue: 0 });
  const avgTarget = filtered.length > 0 ? Math.round(filtered.reduce((a, s) => a + s.targetAchieved, 0) / filtered.length) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="syngh-kpi-premium gold">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box gold"><i className="ri-team-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Revenue</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalRevenue)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{filtered.length} staff members</p>
        </div>
        <div className="syngh-kpi-premium success">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box success"><i className="ri-money-cny-circle-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Commission</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalCommission)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">10% average rate</p>
        </div>
        <div className="syngh-kpi-premium info">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box info"><i className="ri-trophy-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Top Performer</p>
              <p className="text-base font-bold text-syngh-text">{topPerformer.staffName}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{formatPeso(topPerformer.totalRevenue)}</p>
        </div>
        <div className="syngh-kpi-premium warning">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box warning"><i className="ri-bar-chart-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Avg Target Met</p>
              <p className="text-base font-bold text-syngh-text">{avgTarget}%</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Team average</p>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <div className="syngh-section-title mb-4">
          <div className="accent-line" />
          <h2>Staff Revenue Breakdown</h2>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={staffSalesPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
              <XAxis dataKey="staffName" tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} interval={0} />
              <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
              <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), ""]} />
              <Legend />
              <Bar dataKey="newMembershipSales" stackId="a" fill="#D4AF37" name="New" />
              <Bar dataKey="renewals" stackId="a" fill="#3B82F6" name="Renewals" />
              <Bar dataKey="ptSales" stackId="a" fill="#22C55E" name="PT Sales" />
              <Bar dataKey="posSales" stackId="a" fill="#F59E0B" radius={[6, 6, 0, 0]} name="POS" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="syngh-section-title mb-0">
            <div className="accent-line" />
            <h2>Staff Sales Performance</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search staff..." className="syngh-input-3d px-3 py-2 text-sm w-48" />
            <ExportActions moduleName="Reports" recordName="Staff Sales" data={sorted as unknown as Record<string, unknown>[]} fileName="staff_sales" variant="pill" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="syngh-table w-full">
            <thead>
              <tr>
                <th onClick={() => handleSort("staffName")} className="cursor-pointer">Staff Name <SortIcon field="staffName" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("role")} className="cursor-pointer">Role <SortIcon field="role" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("newMembershipSales")} className="cursor-pointer text-right">New Sales <SortIcon field="newMembershipSales" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("renewals")} className="cursor-pointer text-right">Renewals <SortIcon field="renewals" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("ptSales")} className="cursor-pointer text-right">PT Sales <SortIcon field="ptSales" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("posSales")} className="cursor-pointer text-right">POS Sales <SortIcon field="posSales" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("totalRevenue")} className="cursor-pointer text-right">Total Revenue <SortIcon field="totalRevenue" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("commission")} className="cursor-pointer text-right">Commission <SortIcon field="commission" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("conversionRate")} className="cursor-pointer text-right">Conv. Rate <SortIcon field="conversionRate" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("targetAchieved")} className="cursor-pointer text-right">Target % <SortIcon field="targetAchieved" sortField={sortField} sortAsc={sortAsc} /></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s, i) => (
                <tr key={i}>
                  <td className="font-medium">{s.staffName}</td>
                  <td><span className="badge-muted text-xs">{s.role}</span></td>
                  <td className="text-right">{s.newMembershipSales > 0 ? formatPeso(s.newMembershipSales) : "—"}</td>
                  <td className="text-right">{s.renewals > 0 ? formatPeso(s.renewals) : "—"}</td>
                  <td className="text-right">{s.ptSales > 0 ? formatPeso(s.ptSales) : "—"}</td>
                  <td className="text-right">{s.posSales > 0 ? formatPeso(s.posSales) : "—"}</td>
                  <td className="text-right font-bold text-syngh-gold">{formatPeso(s.totalRevenue)}</td>
                  <td className="text-right text-syngh-success">{formatPeso(s.commission)}</td>
                  <td className="text-right">{s.conversionRate}%</td>
                  <td className="text-right">
                    <span className={`text-sm font-medium ${s.targetAchieved >= 100 ? "text-syngh-success" : s.targetAchieved >= 80 ? "text-syngh-warning" : "text-syngh-danger"}`}>
                      {s.targetAchieved}%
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
    </div>
  );
}