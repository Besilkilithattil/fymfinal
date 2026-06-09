import { useState } from "react";
import { formatPeso, addOnSalesReport } from "@/mocks/salesReports";
import ExportActions from "@/components/feature/ExportActions";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

function SortIcon({ field, sortField, sortAsc }: { field: string; sortField: string; sortAsc: boolean }) {
  if (sortField !== field) return <i className="ri-arrow-up-down-line text-syngh-textMuted ml-1 text-xs" />;
  return sortAsc ? <i className="ri-arrow-up-s-fill text-syngh-gold ml-1 text-xs" /> : <i className="ri-arrow-down-s-fill text-syngh-gold ml-1 text-xs" />;
}

export default function AddOnsTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("revenue");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = addOnSalesReport.filter(a =>
    a.addOnName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.assignedTrainers.toLowerCase().includes(searchTerm.toLowerCase())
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

  const totalRevenue = filtered.reduce((a, r) => a + r.revenue, 0);
  const totalSessionsSold = filtered.reduce((a, r) => a + r.sessionsSold, 0);
  const totalSessionsUsed = filtered.reduce((a, r) => a + r.sessionsUsed, 0);
  const totalSessionsRemaining = filtered.reduce((a, r) => a + r.remainingSessions, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="syngh-kpi-premium gold">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box gold"><i className="ri-add-circle-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Revenue</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalRevenue)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{filtered.length} add-on types</p>
        </div>
        <div className="syngh-kpi-premium info">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box info"><i className="ri-calendar-check-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Sessions Sold</p>
              <p className="text-base font-bold text-syngh-text">{totalSessionsSold}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">All add-ons</p>
        </div>
        <div className="syngh-kpi-premium success">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box success"><i className="ri-check-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Sessions Used</p>
              <p className="text-base font-bold text-syngh-text">{totalSessionsUsed}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{totalSessionsSold > 0 ? Math.round((totalSessionsUsed / totalSessionsSold) * 100) : 0}% completion</p>
        </div>
        <div className="syngh-kpi-premium warning">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box warning"><i className="ri-time-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Remaining</p>
              <p className="text-base font-bold text-syngh-text">{totalSessionsRemaining}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Unused sessions</p>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <div className="syngh-section-title mb-4">
          <div className="accent-line" />
          <h2>Add-on Revenue</h2>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={addOnSalesReport}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
              <XAxis dataKey="addOnName" tick={{ fontSize: 10, fill: "var(--syngh-text-muted)" }} interval={0} />
              <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
              <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Revenue"]} />
              <Bar dataKey="revenue" fill="#F59E0B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="syngh-section-title mb-0">
            <div className="accent-line" />
            <h2>Add-on Sales Details</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search..." className="syngh-input-3d px-3 py-2 text-sm w-48" />
            <ExportActions moduleName="Reports" recordName="Add-ons Sales" data={sorted as unknown as Record<string, unknown>[]} fileName="addons_sales" variant="pill" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="syngh-table w-full">
            <thead>
              <tr>
                <th onClick={() => handleSort("addOnName")} className="cursor-pointer">Add-on Name <SortIcon field="addOnName" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("type")} className="cursor-pointer">Type <SortIcon field="type" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("unitsSold")} className="cursor-pointer text-right">Units Sold <SortIcon field="unitsSold" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("revenue")} className="cursor-pointer text-right">Revenue <SortIcon field="revenue" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("sessionsSold")} className="cursor-pointer text-right">Sessions Sold <SortIcon field="sessionsSold" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("sessionsUsed")} className="cursor-pointer text-right">Used <SortIcon field="sessionsUsed" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("remainingSessions")} className="cursor-pointer text-right">Remaining <SortIcon field="remainingSessions" sortField={sortField} sortAsc={sortAsc} /></th>
                <th>Assigned Trainers</th>
                <th>Trend</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((a, i) => (
                <tr key={i}>
                  <td className="font-medium">{a.addOnName}</td>
                  <td><span className="badge-info text-xs">{a.type}</span></td>
                  <td className="text-right font-medium">{a.unitsSold}</td>
                  <td className="text-right font-medium text-syngh-gold">{formatPeso(a.revenue)}</td>
                  <td className="text-right">{a.sessionsSold}</td>
                  <td className="text-right text-syngh-success">{a.sessionsUsed}</td>
                  <td className="text-right text-syngh-warning">{a.remainingSessions}</td>
                  <td>{a.assignedTrainers || "—"}</td>
                  <td>
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${a.trend === "up" ? "text-syngh-success" : "text-syngh-textMuted"}`}>
                      {a.trend === "up" ? <i className="ri-arrow-up-line" /> : <i className="ri-subtract-line" />}
                      {a.trend === "up" ? "Rising" : "Stable"}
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