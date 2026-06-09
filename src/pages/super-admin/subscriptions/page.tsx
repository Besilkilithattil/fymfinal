import { useState } from "react";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { subscriptionsData } from "@/mocks/superAdminExtended";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const paymentStyles: Record<string, string> = {
  paid: "bg-syngh-success/10 text-syngh-success",
  pending: "bg-syngh-warning/10 text-syngh-warning",
  overdue: "bg-syngh-danger/10 text-syngh-danger",
  trial: "bg-syngh-info/10 text-syngh-info",
};

export default function SubscriptionsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  const filtered = subscriptionsData.filter((sub) => {
    const matchesSearch = sub.gymName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || sub.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = subscriptionsData.filter((s) => s.paymentStatus === "paid").length;
  const trialCount = subscriptionsData.filter((s) => s.paymentStatus === "trial").length;
  const expiredCount = subscriptionsData.filter((s) => s.paymentStatus === "overdue").length;
  const overdueCount = subscriptionsData.filter((s) => s.paymentStatus === "overdue").length;
  const monthlyRevenue = subscriptionsData
    .filter((s) => s.paymentStatus === "paid" || s.paymentStatus === "pending")
    .reduce((sum, s) => sum + s.amount, 0);

  return (
    <SuperAdminLayout
      title="Subscriptions & Billing"
      subtitle="Manage gym subscriptions and payments"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <DashboardCard title="Active Subs" value={activeCount} icon="ri-checkbox-circle-line" color="success" />
          <DashboardCard title="Trial Subs" value={trialCount} icon="ri-time-line" color="warning" />
          <DashboardCard title="Expired Subs" value={expiredCount} icon="ri-close-circle-line" color="danger" />
          <DashboardCard title="Overdue Payments" value={overdueCount} icon="ri-error-warning-line" color="danger" />
          <DashboardCard title="Monthly Revenue" value={formatPeso(monthlyRevenue)} icon="ri-wallet-line" color="gold" />
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                  <i className="ri-search-line text-sm" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search gym..."
                  className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-72"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
                <option value="trial">Trial</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-gold border border-syngh-gold/20 rounded-lg bg-syngh-gold/10 hover:bg-syngh-gold/20 transition-colors">
                <i className="ri-add-line" />
                Create Invoice
              </button>
              <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors">
                <i className="ri-download-line" />
                Export
              </button>
            </div>
          </div>
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                <tr>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Gym Name</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Plan</th>
                  <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Amount</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Billing Cycle</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Due Date</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Payment Status</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Last Payment</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Next Invoice</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                          <i className="ri-building-line text-syngh-gold text-xs" />
                        </div>
                        <p className="text-sm font-medium text-white whitespace-nowrap">{sub.gymName}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-gold whitespace-nowrap">{sub.plan}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm font-medium text-white">{formatPeso(sub.amount)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textMuted whitespace-nowrap">{sub.billingCycle}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textMuted whitespace-nowrap">{sub.dueDate}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${paymentStyles[sub.paymentStatus] || paymentStyles.pending}`}>
                        {sub.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textMuted whitespace-nowrap">{sub.lastPayment}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textMuted whitespace-nowrap">{sub.nextInvoice}</span>
                    </td>
                    <td className="px-4 py-3 text-center relative">
                      <button
                        onClick={() => setOpenDropdown(openDropdown === sub.id ? null : sub.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors"
                      >
                        <i className="ri-more-2-fill text-sm" />
                      </button>
                      {openDropdown === sub.id && (
                        <>
                          <div className="fixed inset-0 z-20" onClick={() => setOpenDropdown(null)} />
                          <div className="absolute right-0 top-full mt-1 w-44 bg-syngh-card border border-syngh-border rounded-lg shadow-lg z-30 py-1">
                            <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                              <i className="ri-file-list-line text-xs" /> Create Invoice
                            </button>
                            <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                              <i className="ri-notification-3-line text-xs" /> Send Reminder
                            </button>
                            <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                              <i className="ri-check-line text-xs" /> Mark Paid
                            </button>
                            <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                              <i className="ri-close-circle-line text-xs" /> Cancel Sub
                            </button>
                            <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                              <i className="ri-arrow-up-line text-xs" /> Upgrade Plan
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-sm text-syngh-textMuted">No subscriptions found.</p>
            </div>
          )}
          <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
            <p className="text-xs text-syngh-textMuted">Showing {filtered.length} of {subscriptionsData.length} subscriptions</p>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Previous</button>
              <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Next</button>
            </div>
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
}