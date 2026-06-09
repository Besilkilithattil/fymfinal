import { useState } from "react";
import { formatPeso, paymentModeReport } from "@/mocks/salesReports";
import ExportActions from "@/components/feature/ExportActions";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ["#22C55E", "#3B82F6", "#F59E0B", "#8B5CF6", "#14B8A6", "#EC4899", "#D4AF37", "#EF4444"];

function SortIcon({ field, sortField, sortAsc }: { field: string; sortField: string; sortAsc: boolean }) {
  if (sortField !== field) return <i className="ri-arrow-up-down-line text-syngh-textMuted ml-1 text-xs" />;
  return sortAsc ? <i className="ri-arrow-up-s-fill text-syngh-gold ml-1 text-xs" /> : <i className="ri-arrow-down-s-fill text-syngh-gold ml-1 text-xs" />;
}

export default function PaymentModesTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("totalCollected");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = paymentModeReport.filter(p =>
    p.mode.toLowerCase().includes(searchTerm.toLowerCase())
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

  const activeModes = sorted.filter(p => p.totalCollected > 0);
  const totalCollected = filtered.reduce((a, p) => a + p.totalCollected, 0);
  const totalTransactions = filtered.reduce((a, p) => a + p.count, 0);
  const pendingVerification = filtered.reduce((a, p) => a + p.pendingVerification, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="syngh-kpi-premium gold">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box gold"><i className="ri-wallet-3-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Collected</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalCollected)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">All payment modes</p>
        </div>
        <div className="syngh-kpi-premium info">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box info"><i className="ri-receipt-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Transactions</p>
              <p className="text-base font-bold text-syngh-text">{totalTransactions}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">All modes</p>
        </div>
        <div className="syngh-kpi-premium success">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box success"><i className="ri-check-double-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Verified</p>
              <p className="text-base font-bold text-syngh-text">{totalTransactions - pendingVerification}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Payments confirmed</p>
        </div>
        <div className="syngh-kpi-premium warning">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box warning"><i className="ri-time-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Pending Verification</p>
              <p className="text-base font-bold text-syngh-text">{pendingVerification}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Awaiting confirmation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Payment Mode Distribution</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={activeModes} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="totalCollected" paddingAngle={4} nameKey="mode">
                  {activeModes.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number, name: string) => [formatPeso(v), name]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Transactions by Payment Mode</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeModes}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                <XAxis dataKey="mode" tick={{ fontSize: 12, fill: "var(--syngh-text-muted)" }} />
                <YAxis tick={{ fontSize: 12, fill: "var(--syngh-text-muted)" }} />
                <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} />
                <Bar dataKey="count" fill="#D4AF37" radius={[6, 6, 0, 0]} name="Transactions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="syngh-section-title mb-0">
            <div className="accent-line" />
            <h2>Payment Mode Details</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search mode..." className="syngh-input-3d px-3 py-2 text-sm w-48" />
            <ExportActions moduleName="Reports" recordName="Payment Modes" data={sorted as unknown as Record<string, unknown>[]} fileName="payment_modes" variant="pill" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="syngh-table w-full">
            <thead>
              <tr>
                <th onClick={() => handleSort("mode")} className="cursor-pointer">Mode <SortIcon field="mode" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("totalCollected")} className="cursor-pointer text-right">Total Collected <SortIcon field="totalCollected" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("count")} className="cursor-pointer text-right">Transactions <SortIcon field="count" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("percentage")} className="cursor-pointer text-right">Share % <SortIcon field="percentage" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("pendingVerification")} className="cursor-pointer text-right">Pending Verification <SortIcon field="pendingVerification" sortField={sortField} sortAsc={sortAsc} /></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p, i) => (
                <tr key={i}>
                  <td className="font-medium">{p.mode}</td>
                  <td className="text-right font-medium text-syngh-gold">{p.totalCollected > 0 ? formatPeso(p.totalCollected) : "—"}</td>
                  <td className="text-right">{p.count}</td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-syngh-border rounded-full overflow-hidden">
                        <div className="h-full bg-syngh-gold rounded-full" style={{ width: `${p.percentage}%` }} />
                      </div>
                      <span className="text-sm w-8 text-right">{p.percentage}%</span>
                    </div>
                  </td>
                  <td className="text-right">{p.pendingVerification > 0 ? <span className="text-syngh-warning">{p.pendingVerification}</span> : "—"}</td>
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