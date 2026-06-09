import { useState } from "react";
import {
  posDashboardStats,
  posReportsData,
  topSellingProducts,
  profitMarginData,
  staffSalesReport,
  memberPurchaseReport,
  inventoryProducts,
  expiredProducts,
  posAIInsights,
  posInvoices,
  posSalesHistory,
  onlineOrders,
  orderHistory,
} from "@/mocks/posInventory";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const COLORS = ["#D4AF37", "#F59E0B", "#EF4444", "#16A34A", "#EC4899", "#14B8A6", "#6366F1", "#8B5CF6", "#F97316"];

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name?: string }>; label?: string }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-xs">
        <p className="text-gray-500 mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="font-semibold text-gray-900">
            {entry.name}: {typeof entry.value === "number" && entry.value > 1000 ? formatPeso(entry.value) : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

const reportTypes = [
  { id: "today", label: "Today Sales", icon: "ri-store-line" },
  { id: "online", label: "Online Orders", icon: "ri-smartphone-line" },
  { id: "walk-in", label: "Walk-in Sales", icon: "ri-walk-line" },
  { id: "member", label: "Member Sales", icon: "ri-user-line" },
  { id: "staff", label: "Staff Sales", icon: "ri-team-line" },
  { id: "product", label: "Product Sales", icon: "ri-shopping-bag-line" },
  { id: "category", label: "Category Sales", icon: "ri-bar-chart-grouped-line" },
  { id: "discount", label: "Discount Report", icon: "ri-coupon-line" },
  { id: "refund", label: "Refund Report", icon: "ri-money-cny-circle-line" },
  { id: "low-stock", label: "Low Stock Report", icon: "ri-error-warning-line" },
  { id: "expired", label: "Expired Products", icon: "ri-time-line" },
  { id: "profit", label: "Profit Margin Report", icon: "ri-line-chart-line" },
  { id: "cashier", label: "Cashier Sales Report", icon: "ri-id-card-line" },
];

const dateRanges = [
  { id: "today", label: "Today" },
  { id: "week", label: "Last 7 Days" },
  { id: "month", label: "This Month" },
  { id: "custom", label: "Custom Date" },
];

const categories = [
  "All Categories",
  "Protein Shakes",
  "Coffee",
  "Healthy Meals",
  "Supplements",
  "Gym Accessories",
  "Apparel",
  "Pre Workout",
  "Creatine",
  "Vitamins",
];

const payments = [
  "All Payments",
  "Cash",
  "GCash",
  "Maya",
  "Card",
  "Bank Transfer",
  "Member Wallet",
];

const staffList = [
  "All Staff",
  "Receptionist Lisa",
  "Coach Mark",
  "Coach Anna",
  "Coach John",
  "Manager Ryan",
  "Carlos Reyes",
];

export default function ReportsTab() {
  const [activeReport, setActiveReport] = useState("today");
  const [dateRange, setDateRange] = useState("today");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [paymentFilter, setPaymentFilter] = useState("All Payments");
  const [staffFilter, setStaffFilter] = useState("All Staff");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const stats = posDashboardStats;
  const reports = posReportsData;

  const lowStockItems = inventoryProducts.filter((p) => p.stock <= p.lowStock);

  const handleExport = (format: string) => {
    const reportName = reportTypes.find((r) => r.id === activeReport)?.label || "Report";
    alert(`${reportName} exported as ${format.toUpperCase()}`);
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredInvoices = posInvoices.filter((inv) => {
    const matchDate = true;
    const matchCategory = true;
    const matchPayment = paymentFilter === "All Payments" || inv.paymentMethod === paymentFilter;
    const matchStaff = staffFilter === "All Staff" || inv.cashier === staffFilter;
    return matchDate && matchCategory && matchPayment && matchStaff;
  });

  const invoiceByType = (type: string) => filteredInvoices.filter((inv) => inv.type === type);

  return (
    <div className="space-y-4">
      {/* AI Insights Panel */}
      <div className="syngh-card-elevated p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-syngh-gold/10 border border-syngh-gold/20">
            <i className="ri-lightbulb-flash-line text-syngh-gold text-base" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-syngh-text">AI POS Insights</h3>
            <p className="text-xs text-syngh-textMuted">Smart recommendations based on your sales data</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {posAIInsights.map((insight) => (
            <div
              key={insight.id}
              className={`flex items-start gap-3 p-3 rounded-xl border ${
                insight.type === "success" ? "bg-syngh-success/8 border-syngh-success/20" :
                insight.type === "warning" ? "bg-amber-50 border-amber-200" :
                insight.type === "danger" ? "bg-syngh-danger/8 border-syngh-danger/20" :
                "bg-syngh-info/8 border-syngh-info/20"
              }`}
            >
              <div className={`w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 ${
                insight.type === "success" ? "bg-syngh-success/10 text-syngh-success" :
                insight.type === "warning" ? "bg-amber-100 text-amber-500" :
                insight.type === "danger" ? "bg-syngh-danger/10 text-syngh-danger" :
                "bg-syngh-info/10 text-syngh-info"
              }`}>
                <i className={`${insight.icon} text-sm`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-syngh-text leading-relaxed">{insight.message}</p>
                <button className="mt-1 text-xs text-syngh-gold font-medium">{insight.action} &rarr;</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Report Filters */}
      <div className="syngh-card-elevated p-4">
        <div className="flex items-center gap-2 mb-3">
          <i className="ri-filter-3-line text-syngh-gold text-sm" />
          <span className="text-sm font-semibold text-syngh-text">Report Filters</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="syngh-input-3d px-3 py-2 text-sm">
            {dateRanges.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="syngh-input-3d px-3 py-2 text-sm">
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="syngh-input-3d px-3 py-2 text-sm">
            {payments.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)} className="syngh-input-3d px-3 py-2 text-sm">
            {staffList.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        {dateRange === "custom" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-syngh-textMuted font-bold uppercase tracking-wider mb-1 block">Start Date</label>
              <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" />
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted font-bold uppercase tracking-wider mb-1 block">End Date</label>
              <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" />
            </div>
          </div>
        )}
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => handleExport("pdf")} className="syngh-btn-primary px-3 py-2 text-xs flex items-center gap-2">
            <i className="ri-file-download-line" /> Export PDF
          </button>
          <button onClick={() => handleExport("excel")} className="syngh-btn-success px-3 py-2 text-xs flex items-center gap-2">
            <i className="ri-file-excel-line" /> Export Excel
          </button>
          <button onClick={handlePrint} className="syngh-btn-secondary px-3 py-2 text-xs flex items-center gap-2">
            <i className="ri-printer-line" /> Print
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: "Total Sales", value: formatPeso(stats.totalSales), icon: "ri-money-dollar-circle-line", color: "text-syngh-gold" },
          { label: "Transactions", value: stats.totalTransactions, icon: "ri-file-list-3-line", color: "text-syngh-text" },
          { label: "Avg Order", value: formatPeso(stats.avgOrderValue), icon: "ri-bar-chart-line", color: "text-syngh-success" },
          { label: "Discounts", value: formatPeso(stats.totalDiscounts), icon: "ri-coupon-line", color: "text-syngh-warning" },
          { label: "Refunds", value: formatPeso(stats.refundedAmount), icon: "ri-money-cny-circle-line", color: "text-syngh-danger" },
          { label: "Online Orders", value: stats.onlineOrders, icon: "ri-smartphone-line", color: "text-syngh-text" },
          { label: "Walk-in", value: stats.walkInOrders, icon: "ri-walk-line", color: "text-syngh-text" },
          { label: "Member Orders", value: stats.memberOrders, icon: "ri-user-line", color: "text-syngh-text" },
        ].map((card) => (
          <div key={card.label} className="bg-syngh-card border border-syngh-border rounded-xl p-3 text-center">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 mx-auto mb-2">
              <i className={`${card.icon} text-syngh-gold text-sm`} />
            </div>
            <p className={`text-sm font-bold ${card.color}`}>{card.value}</p>
            <p className="text-xs text-syngh-textMuted mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Report Type Selector */}
      <div className="flex flex-wrap gap-2">
        {reportTypes.map((r) => (
          <button
            key={r.id}
            onClick={() => setActiveReport(r.id)}
            className={`syngh-tab ${activeReport === r.id ? "active" : ""} px-3 py-2 text-xs flex items-center gap-2`}
          >
            <i className={r.icon} /> {r.label}
          </button>
        ))}
      </div>

      {/* Report Content */}
      <div className="syngh-card-elevated p-5">
        {/* Today Sales / Online / Walk-in / Member / Staff */}
        {(activeReport === "today" || activeReport === "online" || activeReport === "walk-in" || activeReport === "member" || activeReport === "staff") && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-4">
              {activeReport === "today" ? "Today POS Sales Summary" :
               activeReport === "online" ? "Online Orders Report" :
               activeReport === "walk-in" ? "Walk-in Sales Report" :
               activeReport === "member" ? "Member Sales Report" :
               "Staff Sales Report"}
            </h3>
            {/* Type-specific summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {activeReport === "today" && [
                { label: "Cash Sales", value: formatPeso(stats.cashSales), color: "text-syngh-success" },
                { label: "GCash Sales", value: formatPeso(stats.gcashSales), color: "text-syngh-info" },
                { label: "Card Sales", value: formatPeso(stats.cardSales), color: "text-syngh-warning" },
                { label: "Wallet Sales", value: formatPeso(stats.memberWalletSales), color: "text-syngh-gold" },
              ].map((s) => (
                <div key={s.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                  <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-syngh-textMuted mt-0.5">{s.label}</p>
                </div>
              ))}
              {activeReport === "online" && [
                { label: "Online Orders", value: stats.onlineOrders, color: "text-syngh-text" },
                { label: "Online Revenue", value: formatPeso(onlineOrders.filter((o) => o.status !== "Cancelled").reduce((sum, o) => sum + o.total, 0)), color: "text-syngh-gold" },
                { label: "Pending", value: onlineOrders.filter((o) => o.status === "Pending Payment").length, color: "text-syngh-warning" },
                { label: "Completed", value: onlineOrders.filter((o) => o.status === "Completed").length, color: "text-syngh-success" },
              ].map((s) => (
                <div key={s.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                  <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-syngh-textMuted mt-0.5">{s.label}</p>
                </div>
              ))}
              {activeReport === "walk-in" && [
                { label: "Walk-in Orders", value: stats.walkInOrders, color: "text-syngh-text" },
                { label: "Walk-in Revenue", value: formatPeso(invoiceByType("Walk-in").reduce((sum, i) => sum + i.total, 0)), color: "text-syngh-gold" },
                { label: "Avg Walk-in", value: formatPeso(invoiceByType("Walk-in").length > 0 ? invoiceByType("Walk-in").reduce((sum, i) => sum + i.total, 0) / invoiceByType("Walk-in").length : 0), color: "text-syngh-success" },
                { label: "Cash Only", value: formatPeso(invoiceByType("Walk-in").filter((i) => i.paymentMethod === "Cash").reduce((sum, i) => sum + i.total, 0)), color: "text-syngh-info" },
              ].map((s) => (
                <div key={s.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                  <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-syngh-textMuted mt-0.5">{s.label}</p>
                </div>
              ))}
              {activeReport === "member" && [
                { label: "Member Orders", value: stats.memberOrders, color: "text-syngh-text" },
                { label: "Member Revenue", value: formatPeso(invoiceByType("Member").reduce((sum, i) => sum + i.total, 0)), color: "text-syngh-gold" },
                { label: "Wallet Used", value: formatPeso(stats.memberWalletSales), color: "text-syngh-success" },
                { label: "Top Member", value: "John Michael Santos", color: "text-syngh-info" },
              ].map((s) => (
                <div key={s.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                  <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-syngh-textMuted mt-0.5">{s.label}</p>
                </div>
              ))}
              {activeReport === "staff" && [
                { label: "Staff Orders", value: stats.staffOrders, color: "text-syngh-text" },
                { label: "Staff Discounts", value: formatPeso(stats.totalDiscounts), color: "text-syngh-gold" },
                { label: "Staff Revenue", value: formatPeso(invoiceByType("Staff").reduce((sum, i) => sum + i.total, 0)), color: "text-syngh-success" },
                { label: "Top Staff", value: "Coach Mark", color: "text-syngh-info" },
              ].map((s) => (
                <div key={s.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                  <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-syngh-textMuted mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Chart */}
            <div className="h-72 mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reports.salesByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} />
                  <YAxis stroke="#9CA3AF" fontSize={11} tickFormatter={(v) => `₱${v}`} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="sales" fill="#D4AF37" radius={[6, 6, 0, 0]} name="Revenue" />
                  <Bar dataKey="qty" fill="#16A34A" radius={[6, 6, 0, 0]} name="Qty" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Invoice Table */}
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Type</th>
                    <th className="text-right">Items</th>
                    <th className="text-right">Subtotal</th>
                    <th className="text-right">Discount</th>
                    <th className="text-right">Tax</th>
                    <th className="text-right">Total</th>
                    <th>Payment</th>
                    <th>Cashier</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((inv) => (
                    <tr key={inv.id}>
                      <td><span className="text-xs text-syngh-gold font-mono">{inv.id}</span></td>
                      <td><p className="text-sm font-medium text-syngh-text">{inv.customer}</p></td>
                      <td>
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                          inv.type === "Member" ? "bg-syngh-info/10 text-syngh-info border-syngh-info/20" :
                          inv.type === "Walk-in" ? "bg-syngh-success/10 text-syngh-success border-syngh-success/20" :
                          inv.type === "Staff" ? "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20" :
                          "bg-syngh-info/10 text-syngh-info border-syngh-info/20"
                        }`}>
                          {inv.type}
                        </span>
                      </td>
                      <td className="text-right"><span className="text-sm text-syngh-text">{inv.items}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(inv.subtotal)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-warning">-{formatPeso(inv.discount)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(inv.tax)}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(inv.total)}</span></td>
                      <td><span className="text-xs text-syngh-textMuted">{inv.paymentMethod}</span></td>
                      <td><span className="text-xs text-syngh-textMuted">{inv.cashier}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Product Sales */}
        {activeReport === "product" && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-4">Product Sales Report</h3>
            <div className="h-72 mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topSellingProducts.slice(0, 8)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis type="number" stroke="#9CA3AF" fontSize={11} tickFormatter={(v) => `₱${v / 1000}K`} />
                  <YAxis type="category" dataKey="name" stroke="#9CA3AF" fontSize={10} width={140} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="revenue" fill="#D4AF37" radius={[0, 6, 6, 0]} name="Revenue" />
                  <Bar dataKey="unitsSold" fill="#16A34A" radius={[0, 6, 6, 0]} name="Units" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th className="text-right">Units Sold</th>
                    <th className="text-right">Revenue</th>
                    <th className="text-right">Profit Margin</th>
                    <th className="text-right">Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {topSellingProducts.map((p, i) => (
                    <tr key={p.name}>
                      <td>
                        <span className={`text-sm font-bold ${i === 0 ? "text-syngh-gold" : i === 1 ? "text-gray-400" : i === 2 ? "text-amber-600" : "text-syngh-textMuted"}`}>
                          #{i + 1}
                        </span>
                      </td>
                      <td><p className="text-sm font-medium text-syngh-text">{p.name}</p></td>
                      <td><span className="text-xs text-syngh-textMuted">{p.category}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-text">{p.unitsSold}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(p.revenue)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-success">{p.profitMargin}%</span></td>
                      <td className="text-right">
                        <span className="text-sm text-syngh-text">{inventoryProducts.find((ip) => ip.name === p.name)?.stock || "—"}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Category Sales */}
        {activeReport === "category" && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-4">Category Sales Report</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={reports.salesByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      dataKey="sales"
                      strokeWidth={0}
                    >
                      {reports.salesByCategory.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-3 mt-2">
                  {reports.salesByCategory.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="text-xs text-syngh-textMuted">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reports.salesByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} />
                    <YAxis stroke="#9CA3AF" fontSize={11} tickFormatter={(v) => `₱${v / 1000}K`} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="sales" fill="#D4AF37" radius={[6, 6, 0, 0]} name="Sales" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th className="text-right">Qty Sold</th>
                    <th className="text-right">Revenue</th>
                    <th className="text-right">% of Total</th>
                    <th className="text-right">Avg Order</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.salesByCategory.map((row) => (
                    <tr key={row.name}>
                      <td><span className="text-sm font-medium text-syngh-text">{row.name}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-text">{row.qty}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(row.sales)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{((row.sales / stats.totalSales) * 100).toFixed(1)}%</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(row.qty > 0 ? row.sales / row.qty : 0)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Discount Report */}
        {activeReport === "discount" && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-4">Discount Usage Report</h3>
            <div className="h-72 mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reports.discountUsage}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} />
                  <YAxis stroke="#9CA3AF" fontSize={11} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" fill="#D4AF37" radius={[6, 6, 0, 0]} name="Usage Count" />
                  <Bar dataKey="saved" fill="#16A34A" radius={[6, 6, 0, 0]} name="Total Saved" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr>
                    <th>Discount Type</th>
                    <th className="text-right">Usage Count</th>
                    <th className="text-right">Total Saved</th>
                    <th className="text-right">Avg Savings</th>
                    <th className="text-right">% of Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.discountUsage.map((d) => (
                    <tr key={d.name}>
                      <td><span className="text-sm font-medium text-syngh-text">{d.name}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-text">{d.count}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-success">{formatPeso(d.saved)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(d.count > 0 ? Math.round(d.saved / d.count) : 0)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{((d.saved / stats.totalSales) * 100).toFixed(1)}%</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Refund Report */}
        {activeReport === "refund" && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-4">Refund Report</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {[
                { label: "Total Refunded", value: formatPeso(stats.refundedAmount), icon: "ri-money-cny-circle-line", color: "text-syngh-danger" },
                { label: "Refunded Orders", value: posInvoices.filter((i) => i.status === "Refunded").length, icon: "ri-file-list-3-line", color: "text-syngh-text" },
                { label: "Partial Refunds", value: onlineOrders.filter((o) => o.status === "Partially Refunded").length, icon: "ri-subtract-line", color: "text-syngh-warning" },
                { label: "Refund Rate", value: "2.1%", icon: "ri-percent-line", color: "text-syngh-textMuted" },
              ].map((s) => (
                <div key={s.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 mx-auto mb-2">
                    <i className={`${s.icon} text-syngh-gold text-sm`} />
                  </div>
                  <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-syngh-textMuted mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Type</th>
                    <th className="text-right">Original</th>
                    <th className="text-right">Refund</th>
                    <th className="text-right">Reason</th>
                    <th>Cashier</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { id: "INV-018", customer: "Rafael Lim", type: "Member", original: 1680, refund: 1680, reason: "Wrong item", cashier: "Receptionist Lisa" },
                    { id: "INV-019", customer: "James Wilson", type: "Walk-in", original: 1658, refund: 320, reason: "Damaged", cashier: "Receptionist Lisa" },
                    { id: "INV-020", customer: "Coach Mark", type: "Staff", original: 1714, refund: 0, reason: "—", cashier: "Receptionist Lisa" },
                  ].map((r) => (
                    <tr key={r.id}>
                      <td><span className="text-xs text-syngh-gold font-mono">{r.id}</span></td>
                      <td><p className="text-sm font-medium text-syngh-text">{r.customer}</p></td>
                      <td><span className="text-xs text-syngh-textMuted">{r.type}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(r.original)}</span></td>
                      <td className="text-right"><span className={`text-sm font-medium ${r.refund > 0 ? "text-syngh-danger" : "text-syngh-textMuted"}`}>{formatPeso(r.refund)}</span></td>
                      <td className="text-right"><span className="text-xs text-syngh-textMuted">{r.reason}</span></td>
                      <td><span className="text-xs text-syngh-textMuted">{r.cashier}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Low Stock Report */}
        {activeReport === "low-stock" && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-2">Low Stock Products</h3>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200 mb-4">
              <i className="ri-error-warning-line text-amber-500 text-lg" />
              <p className="text-sm text-amber-600">{lowStockItems.length} products need restocking</p>
            </div>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th className="text-right">Current</th>
                    <th className="text-right">Alert</th>
                    <th className="text-right">Shortage</th>
                    <th className="text-right">Reorder Qty</th>
                    <th>Supplier</th>
                    <th className="text-right">Value at Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map((p) => (
                    <tr key={p.id}>
                      <td><span className="text-xs text-syngh-gold font-mono">{p.sku}</span></td>
                      <td><p className="text-sm font-medium text-syngh-text">{p.name}</p></td>
                      <td><span className="text-xs text-syngh-textMuted">{p.category}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-danger">{p.stock}</span></td>
                      <td className="text-right"><span className="text-xs text-syngh-textMuted">{p.lowStock}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-warning">{p.lowStock - p.stock}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-text">{p.lowStock - p.stock + 10}</span></td>
                      <td><span className="text-xs text-syngh-textMuted">{p.supplier}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(p.stock * p.sellingPrice)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Expired Products Report */}
        {activeReport === "expired" && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-2">Expired Products Report</h3>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-syngh-danger/8 border border-syngh-danger/20 mb-4">
              <i className="ri-alert-line text-syngh-danger text-lg" />
              <p className="text-sm text-syngh-danger">{expiredProducts.length} expired products — must be disposed or returned</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {[
                { label: "Expired Items", value: expiredProducts.length, color: "text-syngh-danger" },
                { label: "Total Loss Value", value: formatPeso(expiredProducts.reduce((sum, p) => sum + p.stock * p.purchasePrice, 0)), color: "text-syngh-gold" },
                { label: "Retail Loss", value: formatPeso(expiredProducts.reduce((sum, p) => sum + p.stock * p.sellingPrice, 0)), color: "text-syngh-warning" },
                { label: "Days to Expire", value: "—", color: "text-syngh-textMuted" },
              ].map((s) => (
                <div key={s.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                  <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-syngh-textMuted mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th className="text-right">Stock</th>
                    <th>Expiry Date</th>
                    <th className="text-right">Purchase Loss</th>
                    <th className="text-right">Retail Loss</th>
                    <th>Supplier</th>
                  </tr>
                </thead>
                <tbody>
                  {expiredProducts.map((p) => (
                    <tr key={p.id}>
                      <td><span className="text-xs text-syngh-gold font-mono">{p.sku}</span></td>
                      <td><p className="text-sm font-medium text-syngh-text">{p.name}</p></td>
                      <td><span className="text-xs text-syngh-textMuted">{p.category}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-danger">{p.stock}</span></td>
                      <td><span className="text-xs text-syngh-danger">{p.expiryDate}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-danger">{formatPeso(p.stock * p.purchasePrice)}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-warning">{formatPeso(p.stock * p.sellingPrice)}</span></td>
                      <td><span className="text-xs text-syngh-textMuted">{p.supplier}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Profit Margin Report */}
        {activeReport === "profit" && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-4">Profit Margin Report by Category</h3>
            <div className="h-72 mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={profitMarginData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="category" stroke="#9CA3AF" fontSize={10} />
                  <YAxis stroke="#9CA3AF" fontSize={11} tickFormatter={(v) => `₱${v / 1000}K`} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="revenue" fill="#D4AF37" radius={[4, 4, 0, 0]} name="Revenue" />
                  <Bar dataKey="cost" fill="#EF4444" radius={[4, 4, 0, 0]} name="Cost" />
                  <Bar dataKey="profit" fill="#16A34A" radius={[4, 4, 0, 0]} name="Profit" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th className="text-right">Revenue</th>
                    <th className="text-right">Cost</th>
                    <th className="text-right">Profit</th>
                    <th className="text-right">Margin</th>
                    <th className="text-right">Profit / Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {profitMarginData.map((p) => (
                    <tr key={p.category}>
                      <td><span className="text-sm font-medium text-syngh-text">{p.category}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(p.revenue)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-danger">{formatPeso(p.cost)}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-success">{formatPeso(p.profit)}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-text">{p.margin}%</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(p.revenue > 0 ? p.profit / (p.revenue / 1000) : 0)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Cashier Sales Report */}
        {activeReport === "cashier" && (
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-4">Cashier Sales Report</h3>
            <div className="h-72 mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={staffSalesReport}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="staffName" stroke="#9CA3AF" fontSize={10} />
                  <YAxis stroke="#9CA3AF" fontSize={11} tickFormatter={(v) => `₱${v / 1000}K`} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="totalSales" fill="#D4AF37" radius={[6, 6, 0, 0]} name="Total Sales" />
                  <Bar dataKey="transactions" fill="#16A34A" radius={[6, 6, 0, 0]} name="Transactions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr>
                    <th>Cashier</th>
                    <th>Staff ID</th>
                    <th className="text-right">Total Sales</th>
                    <th className="text-right">Transactions</th>
                    <th className="text-right">Avg Order</th>
                    <th className="text-right">Cash</th>
                    <th className="text-right">GCash</th>
                    <th className="text-right">Card</th>
                    <th className="text-right">Maya</th>
                    <th className="text-right">Wallet</th>
                  </tr>
                </thead>
                <tbody>
                  {staffSalesReport.map((s) => (
                    <tr key={s.staffId}>
                      <td><p className="text-sm font-medium text-syngh-text">{s.staffName}</p></td>
                      <td><span className="text-xs text-syngh-gold font-mono">{s.staffId}</span></td>
                      <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(s.totalSales)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-text">{s.transactions}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(s.avgOrder)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(s.cash)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(s.gcash)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(s.card)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(s.maya)}</span></td>
                      <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(s.wallet)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Payment + Hourly (always shown) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Payment Method Breakdown</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={reports.paymentMethodBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {reports.paymentMethodBreakdown.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {reports.paymentMethodBreakdown.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-xs text-syngh-textMuted">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Hourly Sales Trend</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reports.salesByHour}>
                <defs>
                  <linearGradient id="hourGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="hour" stroke="#9CA3AF" fontSize={10} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickFormatter={(v) => `₱${v}`} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="sales" stroke="#D4AF37" fill="url(#hourGrad)" strokeWidth={2} name="Sales" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}