import { useState } from "react";
import { formatPeso } from "@/mocks/salesReports";
import {
  salesTrendData,
  salesByPlanData,
  salesByPaymentModeData,
  salesByStaffData,
  salesByLeadSourceData,
  newVsRenewalData,
  paidVsDueData,
  aiSalesInsights,
  salesSummaryData,
} from "@/mocks/salesReports";
import ExportActions from "@/components/feature/ExportActions";
import DocumentActions from "@/components/feature/DocumentActions";
import DocumentViewModal from "@/components/feature/DocumentViewModal";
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
  Legend,
} from "recharts";

const COLORS = ["#D4AF37", "#22C55E", "#3B82F6", "#F59E0B", "#8B5CF6", "#EC4899", "#14B8A6", "#EF4444"];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Paid: "badge-paid",
    Partial: "badge-pending",
    Due: "badge-due",
    Unpaid: "badge-due",
    Overdue: "badge-due",
    Cancelled: "badge-cancelled",
    Refunded: "badge-cancelled",
  };
  return <span className={`${map[status] || "badge-muted"} text-xs`}>{status}</span>;
}

function SaleTypeBadge({ type }: { type: string }) {
  const colorMap: Record<string, string> = {
    "New Membership": "badge-success",
    "Renewal": "badge-info",
    "Upgrade": "badge-gold",
    "Add-on": "badge-warning",
    "PT Package": "badge-gold",
    "GroupX": "badge-info",
    "POS / Cafe": "badge-muted",
    "Product": "badge-muted",
    "Transfer Fee": "badge-muted",
  };
  return <span className={`${colorMap[type] || "badge-muted"} text-xs`}>{type}</span>;
}

function SortIcon({ field, sortField, sortAsc }: { field: string; sortField: string; sortAsc: boolean }) {
  if (sortField !== field) return <i className="ri-arrow-up-down-line text-syngh-textMuted ml-1 text-xs" />;
  return sortAsc ? <i className="ri-arrow-up-s-fill text-syngh-gold ml-1 text-xs" /> : <i className="ri-arrow-down-s-fill text-syngh-gold ml-1 text-xs" />;
}

export default function OverviewTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("date");
  const [sortAsc, setSortAsc] = useState(false);
  const [viewInvoice, setViewInvoice] = useState<typeof salesSummaryData[0] | null>(null);

  const totalSales = salesSummaryData.reduce((a, s) => a + s.amount, 0);
  const membershipSales = salesSummaryData.filter(s => ["New Membership", "Renewal", "Upgrade"].includes(s.saleType)).reduce((a, s) => a + s.amount, 0);
  const renewalSales = salesSummaryData.filter(s => s.saleType === "Renewal").reduce((a, s) => a + s.amount, 0);
  const addonSales = salesSummaryData.filter(s => ["Add-on", "PT Package"].includes(s.saleType)).reduce((a, s) => a + s.amount, 0);
  const posSales = salesSummaryData.filter(s => s.saleType === "POS / Cafe").reduce((a, s) => a + s.amount, 0);
  const totalPaid = salesSummaryData.reduce((a, s) => a + s.paid, 0);
  const totalDue = salesSummaryData.reduce((a, s) => a + s.due, 0);
  const totalDiscount = salesSummaryData.reduce((a, s) => a + s.discount, 0);
  const cancelledAmount = 0;
  const netCollection = totalPaid - cancelledAmount;

  const filtered = salesSummaryData.filter(s =>
    s.member.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.item.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.mobile.includes(searchTerm)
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

  const kpiCards = [
    { title: "Total Sales", value: formatPeso(totalSales), icon: "ri-bar-chart-grouped-line", color: "gold" as const, sub: "30 transactions" },
    { title: "Membership Sales", value: formatPeso(membershipSales), icon: "ri-vip-crown-line", color: "info" as const, sub: "Main + Renewals" },
    { title: "Renewal Sales", value: formatPeso(renewalSales), icon: "ri-refresh-line", color: "warning" as const, sub: "6 renewals" },
    { title: "Add-on Sales", value: formatPeso(addonSales), icon: "ri-add-circle-line", color: "success" as const, sub: "PT + Add-ons" },
    { title: "POS / Cafe Sales", value: formatPeso(posSales), icon: "ri-shopping-bag-line", color: "warning" as const, sub: "7 transactions" },
    { title: "Paid Amount", value: formatPeso(totalPaid), icon: "ri-wallet-line", color: "success" as const, sub: "Collected" },
    { title: "Due Amount", value: formatPeso(totalDue), icon: "ri-time-line", color: "danger" as const, sub: "Outstanding" },
    { title: "Discount Given", value: formatPeso(totalDiscount), icon: "ri-percent-line", color: "warning" as const, sub: "Promotions" },
    { title: "Cancelled", value: formatPeso(cancelledAmount), icon: "ri-close-circle-line", color: "danger" as const, sub: "None this month" },
    { title: "Net Collection", value: formatPeso(netCollection), icon: "ri-money-cny-circle-line", color: "gold" as const, sub: "After deductions" },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpiCards.map((kpi, i) => (
          <div key={i} className={`syngh-kpi-premium ${kpi.color}`}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`icon-box ${kpi.color}`}>
                <i className={`${kpi.icon} text-base`} />
              </div>
              <div>
                <p className="text-xs text-syngh-textMuted">{kpi.title}</p>
                <p className="text-base font-bold text-syngh-text mt-0.5">{kpi.value}</p>
              </div>
            </div>
            <p className="text-xs text-syngh-textMuted">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* AI Insights */}
      <div className="syngh-card-elevated p-5">
        <div className="syngh-section-title">
          <div className="accent-line" />
          <h2>AI Sales Insights</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {aiSalesInsights.map((insight) => (
            <div key={insight.id} className="flex items-start gap-3 p-3 rounded-xl border border-syngh-border bg-syngh-bg/50">
              <div className={`w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 ${insight.type === "success" ? "bg-syngh-success/10 text-syngh-success" : insight.type === "warning" ? "bg-syngh-warning/10 text-syngh-warning" : insight.type === "danger" ? "bg-syngh-danger/10 text-syngh-danger" : "bg-syngh-info/10 text-syngh-info"}`}>
                <i className={`${insight.icon} text-sm`} />
              </div>
              <p className="text-sm text-syngh-text leading-relaxed">{insight.message}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Sales Trend (Daily)</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrendData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} interval={4} />
                <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Sales"]} />
                <Area type="monotone" dataKey="day" stroke="#D4AF37" strokeWidth={2} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Sales by Plan</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByPlanData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} />
                <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Revenue"]} />
                <Bar dataKey="value" fill="#D4AF37" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Sales by Payment Mode</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={salesByPaymentModeData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={4}>
                  {salesByPaymentModeData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Revenue"]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>New vs Renewal Sales</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={newVsRenewalData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--syngh-text-muted)" }} interval={0} />
                <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Revenue"]} />
                <Bar dataKey="value" fill="#22C55E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Sales by Staff</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByStaffData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} width={100} />
                <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Revenue"]} />
                <Bar dataKey="total" fill="#D4AF37" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Paid vs Due</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paidVsDueData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={4}>
                  {paidVsDueData.map((_, index) => <Cell key={`cell-${index}`} fill={[COLORS[0], COLORS[3], COLORS[2]][index % 3]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Amount"]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sales by Lead Source */}
      <div className="syngh-card-elevated p-5">
        <div className="syngh-section-title mb-4">
          <div className="accent-line" />
          <h2>Sales by Lead Source</h2>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesByLeadSourceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--syngh-border)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--syngh-text-muted)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--syngh-text-muted)" }} tickFormatter={(v: number) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
              <Tooltip contentStyle={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", borderRadius: "12px" }} formatter={(v: number) => [formatPeso(v), "Revenue"]} />
              <Bar dataKey="value" fill="#F59E0B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sales Summary Table */}
      <div className="syngh-card-elevated p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="syngh-section-title mb-0">
            <div className="accent-line" />
            <h2>Sales Summary</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search..." className="syngh-input-3d px-3 py-2 text-sm w-48" />
            <ExportActions
              moduleName="Reports"
              recordName="Sales Summary"
              data={sorted as unknown as Record<string, unknown>[]}
              fileName="sales_summary"
              variant="pill"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="syngh-table w-full">
            <thead>
              <tr>
                <th onClick={() => handleSort("date")} className="cursor-pointer">Date <SortIcon field="date" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("invoiceNo")} className="cursor-pointer">Invoice <SortIcon field="invoiceNo" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("member")} className="cursor-pointer">Member <SortIcon field="member" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("saleType")} className="cursor-pointer">Type <SortIcon field="saleType" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("item")} className="cursor-pointer">Item <SortIcon field="item" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("amount")} className="cursor-pointer text-right">Amount <SortIcon field="amount" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("discount")} className="cursor-pointer text-right">Discount <SortIcon field="discount" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("paid")} className="cursor-pointer text-right">Paid <SortIcon field="paid" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("due")} className="cursor-pointer text-right">Due <SortIcon field="due" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("paymentMode")} className="cursor-pointer">Mode <SortIcon field="paymentMode" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("soldBy")} className="cursor-pointer">Sold By <SortIcon field="soldBy" sortField={sortField} sortAsc={sortAsc} /></th>
                <th onClick={() => handleSort("status")} className="cursor-pointer">Status <SortIcon field="status" sortField={sortField} sortAsc={sortAsc} /></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.id}>
                  <td>{row.date}</td>
                  <td className="font-mono text-xs text-syngh-gold">{row.invoiceNo}</td>
                  <td>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-syngh-text">{row.member}</span>
                      <span className="text-xs text-syngh-textMuted">{row.mobile}</span>
                    </div>
                  </td>
                  <td><SaleTypeBadge type={row.saleType} /></td>
                  <td>{row.item}</td>
                  <td className="text-right font-medium">{formatPeso(row.amount)}</td>
                  <td className="text-right text-syngh-textMuted">{row.discount > 0 ? formatPeso(row.discount) : "—"}</td>
                  <td className="text-right text-syngh-success font-medium">{formatPeso(row.paid)}</td>
                  <td className="text-right text-syngh-danger font-medium">{row.due > 0 ? formatPeso(row.due) : "—"}</td>
                  <td>{row.paymentMode || "—"}</td>
                  <td>{row.soldBy}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>
                    <DocumentActions
                      moduleName="Reports"
                      documentTitle={`Invoice ${row.invoiceNo}`}
                      documentId={row.invoiceNo}
                      isLocked={row.status === "Paid"}
                      onView={() => setViewInvoice(row)}
                      variant="compact"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between mt-4 text-sm text-syngh-textMuted">
          <span>Showing {sorted.length} of {salesSummaryData.length} records</span>
        </div>
      </div>

      {/* Invoice View Modal */}
      <DocumentViewModal
        open={!!viewInvoice}
        onClose={() => setViewInvoice(null)}
        documentTitle={viewInvoice ? `Invoice ${viewInvoice.invoiceNo}` : ""}
        documentId={viewInvoice?.invoiceNo || ""}
        moduleName="Reports"
        gymName="Gold Fitness Manila"
        createdBy={viewInvoice?.soldBy || "Carlos Reyes"}
        dateTime={viewInvoice?.date}
      >
        {viewInvoice && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Member</p>
                <p className="text-sm font-medium text-white">{viewInvoice.member}</p>
                <p className="text-xs text-syngh-textMuted">{viewInvoice.mobile}</p>
              </div>
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Item</p>
                <p className="text-sm font-medium text-white">{viewInvoice.item}</p>
                <p className="text-xs text-syngh-gold">{viewInvoice.saleType}</p>
              </div>
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Amount</p>
                <p className="text-sm font-medium text-white">{formatPeso(viewInvoice.amount)}</p>
              </div>
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Paid / Due</p>
                <p className="text-sm font-medium text-syngh-success">{formatPeso(viewInvoice.paid)}</p>
                {viewInvoice.due > 0 && (
                  <p className="text-sm font-medium text-syngh-danger">Due: {formatPeso(viewInvoice.due)}</p>
                )}
              </div>
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Payment Mode</p>
                <p className="text-sm font-medium text-white">{viewInvoice.paymentMode || "—"}</p>
              </div>
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Sold By</p>
                <p className="text-sm font-medium text-white">{viewInvoice.soldBy}</p>
              </div>
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Branch</p>
                <p className="text-sm font-medium text-white">{viewInvoice.branch}</p>
              </div>
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Lead Source</p>
                <p className="text-sm font-medium text-white">{viewInvoice.leadSource || "—"}</p>
              </div>
            </div>
            <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs text-syngh-textMuted mb-1">Status</p>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs border ${
                viewInvoice.status === "Paid" ? "bg-green-500/10 text-green-400 border-green-500/20" :
                viewInvoice.status === "Partial" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                "bg-red-500/10 text-red-400 border-red-500/20"
              }`}>
                {viewInvoice.status}
              </span>
            </div>
          </div>
        )}
      </DocumentViewModal>
    </div>
  );
}