import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import ExportActions from "@/components/feature/ExportActions";
import DocumentActions from "@/components/feature/DocumentActions";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const expenseTabs = [
  { id: "fixed", label: "Fixed Expenses" },
  { id: "manage", label: "Manage Expenses" },
  { id: "reports", label: "Expense Reports" },
];

const expenseCategories = [
  "Rent", "Salary", "Electricity", "Internet", "Repairs", "Marketing", "Cleaning", "Equipment", "Inventory Purchase", "Miscellaneous"
];

const categoryStyles: Record<string, { bg: string; text: string }> = {
  Rent: { bg: "bg-syngh-gold/10", text: "text-syngh-gold" },
  Salary: { bg: "bg-syngh-success/10", text: "text-syngh-success" },
  Electricity: { bg: "bg-syngh-warning/10", text: "text-syngh-warning" },
  Internet: { bg: "bg-syngh-info/10", text: "text-syngh-info" },
  Repairs: { bg: "bg-syngh-danger/10", text: "text-syngh-danger" },
  Marketing: { bg: "bg-syngh-textDark/10", text: "text-syngh-textDark" },
  Cleaning: { bg: "bg-syngh-gold/10", text: "text-syngh-gold" },
  Equipment: { bg: "bg-syngh-success/10", text: "text-syngh-success" },
  "Inventory Purchase": { bg: "bg-syngh-warning/10", text: "text-syngh-warning" },
  Miscellaneous: { bg: "bg-syngh-info/10", text: "text-syngh-info" },
};

export default function ExpensesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabParam || "fixed");
  const [search, setSearch] = useState("");
  const { openModal, expensesStore, stats } = useSharedModals();
  const navigate = useNavigate();

  const expenses = expensesStore;

  const filtered = expenses.filter((e) =>
    e.description.toLowerCase().includes(search.toLowerCase()) ||
    e.category.toLowerCase().includes(search.toLowerCase())
  );

  const totalExpenses = stats.monthlyExpenses;
  const totalFixed = expenses.filter((e) => e.isFixed).reduce((sum, e) => sum + e.amount, 0);
  const totalVariable = expenses.filter((e) => !e.isFixed).reduce((sum, e) => sum + e.amount, 0);

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const breadcrumbLabel = expenseTabs.find((t) => t.id === activeTab)?.label || "Fixed Expenses";

  return (
    <GymOwnerLayout title="Expenses" subtitle="Track and manage all expenses" headerActions={
      <div className="flex items-center gap-2">
        <ExportActions moduleName="Expenses" recordName="Expense Report" variant="btn" />
        <button onClick={() => openModal("add-expense")} className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all">
          <i className="ri-add-line" /> Add Expense
        </button>
      </div>
    }>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <button onClick={() => navigate("/gym-owner")} className="text-syngh-text-muted hover:text-syngh-gold transition-colors">Dashboard</button>
          <i className="ri-arrow-right-s-line text-syngh-text-muted text-xs" />
          <span className="text-syngh-gold font-medium">Expenses</span>
          <i className="ri-arrow-right-s-line text-syngh-text-muted text-xs" />
          <span className="text-syngh-gold font-medium">{breadcrumbLabel}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard title="Total Expenses" value={formatPeso(totalExpenses)} icon="ri-file-list-3-line" color="danger" />
          <DashboardCard title="Fixed Expenses" value={formatPeso(totalFixed)} icon="ri-lock-line" color="warning" />
          <DashboardCard title="Variable Expenses" value={formatPeso(totalVariable)} icon="ri-shuffle-line" color="info" />
          <DashboardCard title="This Month" value={formatPeso(totalExpenses)} icon="ri-calendar-line" color="gold" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {expenseCategories.map((cat) => {
            const catTotal = expenses.filter((e) => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
            const style = categoryStyles[cat] || categoryStyles.Miscellaneous;
            return (
              <div key={cat} className={`${style.bg} border border-syngh-border rounded-lg p-3`}>
                <p className={`text-xs font-medium ${style.text} mb-1`}>{cat}</p>
                <p className="text-sm font-bold text-white">{formatPeso(catTotal)}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {expenseTabs.map((tab) => (
                <button key={tab.id} onClick={() => handleTabClick(tab.id)} className={`px-3 py-2 rounded-lg text-sm transition-all ${
                  activeTab === tab.id ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                }`}>{tab.label}</button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search expenses..." className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full" />
            </div>
          </div>
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                <tr>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Description</th>
                  <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Amount</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Payment Mode</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Type</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Entered By</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Approved By</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Paid By</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {filtered.map((exp) => (
                  <tr key={exp.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{exp.date}</span></td>
                    <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-syngh-gold/10 text-syngh-gold">{exp.category}</span></td>
                    <td className="px-4 py-3"><p className="text-sm text-white whitespace-nowrap">{exp.description}</p></td>
                    <td className="px-4 py-3 text-right"><span className="text-sm font-medium text-syngh-danger whitespace-nowrap">{formatPeso(exp.amount)}</span></td>
                    <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{exp.paymentMode}</span></td>
                    <td className="px-4 py-3"><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${exp.isFixed ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-info/10 text-syngh-info"}`}>{exp.isFixed ? "Fixed" : "Variable"}</span></td>
                    <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{(exp as any).enteredBy || exp.addedBy}</span></td>
                    <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{(exp as any).approvedBy || "—"}</span></td>
                    <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{(exp as any).paidBy || "—"}</span></td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-edit-line text-sm" /></button>
                        <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-danger transition-colors"><i className="ri-delete-bin-line text-sm" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Expense modal handled globally via SharedModalsContext */}
    </GymOwnerLayout>
  );
}