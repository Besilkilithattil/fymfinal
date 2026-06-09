import { useState } from "react";
import { formatPeso, posSalesReport } from "@/mocks/salesReports";
import ExportActions from "@/components/feature/ExportActions";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

function SortIcon({ field, sortField, sortAsc }: { field: string; sortField: string; sortAsc: boolean }) {
  if (sortField !== field) return <i className="ri-arrow-up-down-line text-syngh-textMuted ml-1 text-xs" />;
  return sortAsc ? <i className="ri-arrow-up-s-fill text-syngh-gold ml-1 text-xs" /> : <i className="ri-arrow-down-s-fill text-syngh-gold ml-1 text-xs" />;
}

export default function POSSalesTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("revenue");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = posSalesReport.filter(p =>
    p.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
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
  const totalCost = filtered.reduce((a, r) => a + r.cost, 0);
  const totalProfit = filtered.reduce((a, r) => a + r.grossProfit, 0);
  const totalQty = filtered.reduce((a, r) => a + r.quantitySold, 0);
  const profitMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="syngh-kpi-premium gold">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box gold"><i className="ri-shopping-bag-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Revenue</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalRevenue)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{totalQty} items sold</p>
        </div>
        <div className="syngh-kpi-premium danger">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box danger"><i className="ri-price-tag-3-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Cost</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalCost)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Purchase cost</p>
        </div>
        <div className="syngh-kpi-premium success">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box success"><i className="ri-money-cny-circle-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Gross Profit</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalProfit)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">{profitMargin}% margin</p>
        </div>
        <div className="syngh-kpi-premium info">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box info"><i className="ri-bar-chart-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Avg per Item</p>
              <p className="text-base font-bold text-syngh-text">{formatPeso(totalQty > 0 ? Math.round(totalRevenue / totalQty) : 0)}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Average price</p>
        </div>
        <div className="syngh-kpi-premium warning">
          <div className="flex items-center gap-3 mb-2">
            <div className="icon-box warning"><i className="ri-box-3-line text-base" /></div>
            <div>
              <p className="text-xs text-syngh-textMuted">Products</p>
              <p className="text-base font-bold text-syngh-text">{filtered.length}</p>
            </div>
          </div>
          <p className="text-xs text-syngh-textMuted">Active products</p>
        </div>
      </div>

      {/* Revenue vs Profit Chart */}
      <div className="syngh-card-elevated p-5">
        <div className="syngh-section-title mb-4">
          <div className="accent-line" />
          <h2>Revenue vs Gross Profit by Product</h2>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={posSalesReport}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
              <XAxis dataKey="product" tick={{ fontSize: 10, fill: "var(--syngh-text-muted)" }} interval={0} angle={-15} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
              <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), ""]} />
              <Legend />
              <Bar dataKey="revenue" fill="#D4AF37" radius={[6, 6, 0, 0]} name="Revenue" />
              <Bar dataKey="grossProfit" fill="#22C55E" radius={[6, 6, 0, 0]} name="Gross Profit" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* POS Sales Table */}
      <div className="syngh-card-elevated p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="syngh-section-title mb-0">
            <div className="accent-line" />
            <h2>POS / Cafe Sales Details</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search products..." className="syngh-input-3d px-3 py-2 text-sm w-48" />
            <ExportActions moduleName="Reports" recordName="POS Sales" data={sorted as unknown as Record<string, unknown>[]} fileName="pos_sales" variant="pill" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="syngh-table w-full">
            <thead>
              <tr>
                <th onClick={() => handleSort("product")} className="cursor-pointer">Product <SortIcon field="product" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("category")} className="cursor-pointer">Category <SortIcon field="category" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("quantitySold")} className="cursor-pointer text-right">Qty Sold <SortIcon field="quantitySold" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("revenue")} className="cursor-pointer text-right">Revenue <SortIcon field="revenue" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("cost")} className="cursor-pointer text-right">Cost <SortIcon field="cost" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("grossProfit")} className="cursor-pointer text-right">Gross Profit <SortIcon field="grossProfit" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("stockLeft")} className="cursor-pointer text-right">Stock Left <SortIcon field="stockLeft" sortField={sortField} sortAsc={sortAsc} /></th>
                <th>Top Buyer</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p, i) => (
                <tr key={i}>
                  <td className="font-medium">{p.product}</td>
                  <td><span className="badge-muted text-xs">{p.category}</span></td>
                  <td className="text-right font-medium">{p.quantitySold}</td>
                  <td className="text-right font-medium text-syngh-gold">{formatPeso(p.revenue)}</td>
                  <td className="text-right text-syngh-textMuted">{formatPeso(p.cost)}</td>
                  <td className="text-right text-syngh-success font-medium">{formatPeso(p.grossProfit)}</td>
                  <td className="text-right">{p.stockLeft}</td>
                  <td><span className="badge-info text-xs">{p.topBuyerType}</span></td>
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