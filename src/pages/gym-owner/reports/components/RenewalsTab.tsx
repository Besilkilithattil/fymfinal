import { useState } from "react";
import { formatPeso, renewalData } from "@/mocks/salesReports";
import ExportActions from "@/components/feature/ExportActions";

function SortIcon({ field, sortField, sortAsc }: { field: string; sortField: string; sortAsc: boolean }) {
  if (sortField !== field) return <i className="ri-arrow-up-down-line text-syngh-textMuted ml-1 text-xs" />;
  return sortAsc ? <i className="ri-arrow-up-s-fill text-syngh-gold ml-1 text-xs" /> : <i className="ri-arrow-down-s-fill text-syngh-gold ml-1 text-xs" />;
}

export default function RenewalsTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("renewalDate");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = renewalData.filter(r =>
    r.member.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.mobile.includes(searchTerm) ||
    r.oldPlan.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.newPlan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortField as keyof typeof a];
    const bv = b[sortField as keyof typeof b];
    if (typeof av === "string" && typeof bv === "string") return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    if (typeof av === "number" && typeof bv === "number") return sortAsc ? av - bv : bv - av;
    return 0;
  });

  const handleSort = (field: string) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else { setSortField(field); setSortAsc(false); }
  };

  const totalRenewals = filtered.reduce((a, r) => a + r.amount, 0);
  const totalPaid = filtered.reduce((a, r) => a + r.paid, 0);
  const totalDue = filtered.reduce((a, r) => a + r.due, 0);
  const paidCount = filtered.filter(r => r.status === "Paid").length;
  const dueCount = filtered.filter(r => r.status === "Due").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="syngh-kpi-premium gold">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box gold"><i className="ri-refresh-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Renewals</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalRenewals)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{filtered.length} renewals</p>
        </div>
        <div className="syngh-kpi-premium success">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box success"><i className="ri-wallet-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Paid</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalPaid)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{paidCount} fully paid</p>
        </div>
        <div className="syngh-kpi-premium danger">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box danger"><i className="ri-time-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Due</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalDue)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{dueCount} unpaid</p>
        </div>
        <div className="syngh-kpi-premium warning">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box warning"><i className="ri-percent-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Partial</p>
              <p className="text-base font-bold text-syngh-text">{filtered.filter(r => r.status === "Partial").length}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Partial payments</p>
        </div>
        <div className="syngh-kpi-premium info">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box info"><i className="ri-arrow-up-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Upgrades</p>
              <p className="text-base font-bold text-syngh-text">{filtered.filter(r => r.oldPlan !== r.newPlan).length}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Plan changes</p>
        </div>
      </div>

      <div className="syngh-card-elevated p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="syngh-section-title mb-0">
            <div className="accent-line" />
            <h2>Renewal Details</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search..." className="syngh-input-3d px-3 py-2 text-sm w-48" />
            <ExportActions moduleName="Reports" recordName="Renewals" data={sorted as unknown as Record<string, unknown>[]} fileName="renewals_report" variant="pill" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="syngh-table w-full">
            <thead>
              <tr>
                <th onClick={() => handleSort("member")} className="cursor-pointer">Member <SortIcon field="member" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("oldPlan")} className="cursor-pointer">Old Plan <SortIcon field="oldPlan" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("newPlan")} className="cursor-pointer">New Plan <SortIcon field="newPlan" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("renewalDate")} className="cursor-pointer">Renewal Date <SortIcon field="renewalDate" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("oldExpiry")} className="cursor-pointer">Old Expiry <SortIcon field="oldExpiry" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("newExpiry")} className="cursor-pointer">New Expiry <SortIcon field="newExpiry" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("amount")} className="cursor-pointer text-right">Amount <SortIcon field="amount" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("paid")} className="cursor-pointer text-right">Paid <SortIcon field="paid" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("due")} className="cursor-pointer text-right">Due <SortIcon field="due" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("paymentMode")} className="cursor-pointer">Mode <SortIcon field="paymentMode" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("status")} className="cursor-pointer">Status <SortIcon field="status" sortField={sortField} sortAsc={sortAsc} /></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-syngh-text">{r.member}</span>
                      <span className="text-xs text-syngh-textMuted">{r.mobile}</span>
                    </div>
                  </td>
                  <td>{r.oldPlan}</td>
                  <td>
                    <span className={`text-sm font-medium ${r.oldPlan !== r.newPlan ? "text-syngh-gold" : "text-syngh-text"}`}>
                      {r.newPlan}
                      {r.oldPlan !== r.newPlan && <i className="ri-arrow-right-up-line ml-1 text-xs" />}
                    </span>
                  </td>
                  <td>{r.renewalDate}</td>
                  <td className="text-syngh-textMuted">{r.oldExpiry}</td>
                  <td className="text-syngh-success">{r.newExpiry}</td>
                  <td className="text-right font-medium">{formatPeso(r.amount)}</td>
                  <td className="text-right text-syngh-success font-medium">{formatPeso(r.paid)}</td>
                  <td className="text-right text-syngh-danger font-medium">{r.due > 0 ? formatPeso(r.due) : "—"}</td>
                  <td>{r.paymentMode || "—"}</td>
                  <td>
                    <span className={`text-xs ${r.status === "Paid" ? "badge-paid" : r.status === "Partial" ? "badge-pending" : "badge-due"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button className="syngh-btn-icon view" title="View"><i className="ri-eye-line" /></button>
                      <button className="syngh-btn-icon renew" title="Receive Payment"><i className="ri-money-cny-circle-line" /></button>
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