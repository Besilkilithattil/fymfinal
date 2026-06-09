import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import ExportActions from "@/components/feature/ExportActions";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import EditInvoiceModal from "./components/EditInvoiceModal";
import InvoiceHistoryModal from "./components/InvoiceHistoryModal";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const invoiceTabs = [
  { id: "manage", label: "Manage Invoices" },
  { id: "cancel", label: "Cancelled" },
  { id: "create", label: "Create Invoice" },
  { id: "due", label: "Due Invoices" },
  { id: "receipts", label: "Receipts" },
  { id: "system-logs", label: "System Logs" },
];

const statusStyles: Record<string, string> = {
  Paid: "bg-syngh-success/10 text-syngh-success",
  Partial: "bg-syngh-warning/10 text-syngh-warning",
  Unpaid: "bg-syngh-info/10 text-syngh-info",
  Cancelled: "bg-syngh-textDark/10 text-syngh-textDark",
  Overdue: "bg-syngh-danger/10 text-syngh-danger",
};

export default function BillingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabParam || "manage");
  const [search, setSearch] = useState("");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<{id: number; invoiceNo: string; member: string; mobile: string; item: string; invoiceDate: string; dueDate: string; subtotal: number; discount: number; tax: number; total: number; paid: number; due: number; status: string} | null>(null);
  const { openModal, invoicesStore, receiptsStore, stats, editInvoice, invoiceEditHistoryStore, invoiceSystemLogsStore, showToast } = useSharedModals();
  const navigate = useNavigate();

  const invoices = invoicesStore;
  const receipts = receiptsStore;

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch = inv.member.toLowerCase().includes(search.toLowerCase()) || inv.invoiceNo.toLowerCase().includes(search.toLowerCase());
    if (activeTab === "cancel") return inv.status === "Cancelled" && matchesSearch;
    if (activeTab === "due") return inv.status === "Unpaid" && matchesSearch;
    return inv.status !== "Cancelled" && matchesSearch;
  });

  const filteredReceipts = receipts.filter((r) =>
    r.member.toLowerCase().includes(search.toLowerCase()) ||
    r.receiptNo.toLowerCase().includes(search.toLowerCase())
  );

  const filteredLogs = invoiceSystemLogsStore.filter((log) =>
    log.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
    log.userName.toLowerCase().includes(search.toLowerCase()) ||
    log.action.toLowerCase().includes(search.toLowerCase())
  );

  const totalPaid = stats.totalCollection;
  const totalDue = stats.dueAmount;
  const totalInvoices = invoices.filter((i) => i.status !== "Cancelled").length;
  const overdueCount = invoices.filter((i) => i.status === "Overdue").length;

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleView = (invoice: typeof invoicesStore[0]) => {
    setSelectedInvoice(invoice);
    setShowViewModal(true);
    setOpenDropdown(null);
  };

  const isLatestInvoice = (invoice: typeof invoicesStore[0]) => {
    const memberInvoices = invoicesStore
      .filter((inv) => inv.member === invoice.member && inv.status !== "Cancelled")
      .sort((a, b) => b.id - a.id);
    return memberInvoices.length === 0 || memberInvoices[0].id === invoice.id;
  };

  const handleEdit = (invoice: typeof invoicesStore[0]) => {
    if (invoice.status === "Cancelled") {
      showToast("Cannot edit a cancelled invoice.", "error");
      setOpenDropdown(null);
      return;
    }
    if (!isLatestInvoice(invoice)) {
      showToast("Only the latest invoice can be edited.", "warning");
      setOpenDropdown(null);
      return;
    }
    setSelectedInvoice(invoice);
    setShowEditModal(true);
    setOpenDropdown(null);
  };

  const handleHistory = (invoice: typeof invoicesStore[0]) => {
    setSelectedInvoice(invoice);
    setShowHistoryModal(true);
    setOpenDropdown(null);
  };

  const handleSaveEdit = (
    invoiceId: number,
    changes: Partial<typeof invoicesStore[0]>,
    extra: {
      reason: string;
      editedBy: string;
      editedByRole: string;
      oldItem: string;
      newItem: string;
      oldAmount: number;
      newAmount: number;
      oldStartDate: string;
      newStartDate: string;
      oldExpiry: string;
      newExpiry: string;
    }
  ) => {
    editInvoice(invoiceId, changes, extra);
    showToast("Invoice updated successfully. Audit log saved.", "success");
  };

  const invoiceHistory = selectedInvoice
    ? invoiceEditHistoryStore.filter((h) => h.invoiceId === selectedInvoice.id)
    : [];

  const breadcrumbLabel = invoiceTabs.find((t) => t.id === activeTab)?.label || "Manage Invoices";

  return (
    <GymOwnerLayout title="Billing" subtitle="Invoices, receipts, and payments" headerActions={
      <div className="flex gap-2 flex-wrap">
        <ExportActions moduleName="Billing" recordName="Billing Report" variant="btn" />
        <button onClick={() => openModal("receive-payment")} className="syngh-btn-secondary flex items-center gap-2 px-4 py-2 text-sm">
          <i className="ri-wallet-line" /> Receive Payment
        </button>
        <button onClick={() => openModal("create-invoice")} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
          <i className="ri-file-list-3-line" /> Create Invoice
        </button>
      </div>
    }>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <button onClick={() => navigate("/gym-owner")} className="text-syngh-text-muted hover:text-syngh-gold transition-colors">Dashboard</button>
          <i className="ri-arrow-right-s-line text-syngh-text-muted text-xs" />
          <span className="text-syngh-gold font-medium">Billing</span>
          <i className="ri-arrow-right-s-line text-syngh-text-muted text-xs" />
          <span className="text-syngh-gold font-medium">{breadcrumbLabel}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard title="Total Invoices" value={totalInvoices} icon="ri-file-list-3-line" color="gold" />
          <DashboardCard title="Total Paid" value={formatPeso(totalPaid)} icon="ri-wallet-line" color="success" />
          <DashboardCard title="Total Due" value={formatPeso(totalDue)} icon="ri-error-warning-line" color="warning" />
          <DashboardCard title="Overdue" value={overdueCount} icon="ri-time-line" color="danger" />
        </div>

        <div className="syngh-card-elevated p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {invoiceTabs.map((tab) => (
                <button key={tab.id} onClick={() => handleTabClick(tab.id)} className={`px-3 py-2 rounded-lg text-sm transition-all ${
                  activeTab === tab.id ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                }`}>{tab.label}</button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="syngh-input-3d pl-9 pr-4 py-2 w-full" />
            </div>
          </div>
        </div>

        {activeTab === "receipts" ? (
          <div className="syngh-card-elevated overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Receipt No</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Invoice No</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Amount</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Mode</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Received By</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Cancelled By</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                    <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {filteredReceipts.map((r) => (
                    <tr key={r.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{r.receiptNo}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted font-mono whitespace-nowrap">{r.invoiceNo}</span></td>
                      <td className="px-4 py-3"><p className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{r.member}</p></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{r.paymentDate}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm font-medium text-syngh-success whitespace-nowrap">{formatPeso(r.amount)}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{r.paymentMode}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{r.receivedBy}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{(r as any).cancelledBy || "—"}</span></td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${r.status === "Completed" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"}`}>{r.status}</span></td>
                      <td className="px-4 py-3 text-center"><button className="syngh-btn-icon"><i className="ri-eye-line text-sm" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === "system-logs" ? (
          <div className="syngh-card-elevated overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date & Time</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">User</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Role</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Invoice</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Action</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Details</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{log.dateTime}</span></td>
                      <td className="px-4 py-3"><span className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{log.userName}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{log.role}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{log.invoiceNo}</span></td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          log.action === "Invoice Edited" ? "bg-syngh-warning/10 text-syngh-warning" :
                          log.action === "Invoice Created" ? "bg-syngh-success/10 text-syngh-success" :
                          log.action === "Invoice Cancelled" ? "bg-syngh-danger/10 text-syngh-danger" :
                          "bg-syngh-info/10 text-syngh-info"
                        }`}>{log.action}</span>
                      </td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap max-w-[200px] truncate block">{log.details}</span></td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          log.status === "Success" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-danger/10 text-syngh-danger"
                        }`}>{log.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredLogs.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-12">
                <div className="w-14 h-14 flex items-center justify-center rounded-xl" style={{ background: "rgba(107, 114, 128, 0.08)", border: "1px solid rgba(107, 114, 128, 0.15)" }}>
                  <i className="ri-file-list-3-line text-2xl" style={{ color: "#6B7280" }} />
                </div>
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>No system logs found</p>
                <p className="text-xs text-center max-w-xs" style={{ color: "var(--syngh-text-muted)" }}>
                  Try adjusting your search or check back later.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="syngh-card-elevated overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px]">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 w-[140px]">Invoice</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 w-[150px]">Member</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Item</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 w-[130px]">Dates &amp; Total</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 w-[120px]">Payment</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 w-[110px]">Due Date</th>
                    <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3 w-[160px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {filteredInvoices.map((inv) => {
                    const hasHistory = invoiceEditHistoryStore.some((h) => h.invoiceId === inv.id);
                    // Due date badge logic
                    const today = new Date();
                    today.setHours(0,0,0,0);
                    const due = new Date(inv.dueDate);
                    due.setHours(0,0,0,0);
                    const diffDays = Math.round((due.getTime() - today.getTime()) / (1000*60*60*24));
                    let dueBadgeClass = "";
                    let dueBadgeLabel = "";
                    if (inv.status === "Paid") {
                      dueBadgeClass = "bg-syngh-success/10 text-syngh-success";
                      dueBadgeLabel = "Paid";
                    } else if (diffDays < 0) {
                      dueBadgeClass = "bg-syngh-danger/10 text-syngh-danger";
                      dueBadgeLabel = "Overdue";
                    } else if (diffDays === 0) {
                      dueBadgeClass = "bg-syngh-warning/10 text-syngh-warning";
                      dueBadgeLabel = "Due Today";
                    } else {
                      dueBadgeClass = "bg-syngh-info/10 text-syngh-info";
                      dueBadgeLabel = "Upcoming";
                    }
                    // Parse item name and duration/category
                    const itemParts = inv.item.split(" - ");
                    const itemName = itemParts[0] || inv.item;
                    const itemSub = itemParts[1] || "";
                    return (
                    <tr key={inv.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      {/* Invoice */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-mono font-semibold text-syngh-gold whitespace-nowrap">{inv.invoiceNo}</span>
                            {hasHistory && (
                              <span className="w-1.5 h-1.5 rounded-full bg-syngh-warning flex-shrink-0" title="Edited" />
                            )}
                          </div>
                          <span className={`inline-flex self-start items-center px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${statusStyles[inv.status]}`}>{inv.status}</span>
                        </div>
                      </td>
                      {/* Member */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-semibold whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{inv.member}</span>
                          <span className="text-xs text-syngh-textMuted whitespace-nowrap">{inv.mobile}</span>
                        </div>
                      </td>
                      {/* Item */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium" style={{ color: 'var(--syngh-text)' }}>{itemName}</span>
                          {itemSub && <span className="text-xs text-syngh-textMuted">{itemSub}</span>}
                        </div>
                      </td>
                      {/* Dates & Total */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs text-syngh-textMuted whitespace-nowrap">{inv.invoiceDate}</span>
                          <span className="text-sm font-bold whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{formatPeso(inv.total)}</span>
                        </div>
                      </td>
                      {/* Payment */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs text-syngh-success font-medium whitespace-nowrap">{formatPeso(inv.paid)}</span>
                          <span className={`text-xs font-medium whitespace-nowrap ${inv.due > 0 ? "text-syngh-danger" : "text-syngh-textMuted"}`}>{inv.due > 0 ? `-${formatPeso(inv.due)}` : "Fully Paid"}</span>
                        </div>
                      </td>
                      {/* Due Date */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-syngh-textMuted whitespace-nowrap">{inv.dueDate}</span>
                          <span className={`inline-flex self-start items-center px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${dueBadgeClass}`}>{dueBadgeLabel}</span>
                        </div>
                      </td>
                      {/* Actions */}
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-1 relative">
                          <button onClick={() => handleView(inv)} title="View" className="syngh-btn-icon w-7 h-7 flex items-center justify-center rounded text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-eye-line text-sm" /></button>
                          {inv.status === "Cancelled" || !isLatestInvoice(inv) ? (
                            <button disabled title={inv.status === "Cancelled" ? "Cannot edit cancelled" : "Only latest can be edited"} className="syngh-btn-icon w-7 h-7 flex items-center justify-center rounded opacity-30 cursor-not-allowed"><i className="ri-pencil-line text-sm" /></button>
                          ) : (
                            <button onClick={() => handleEdit(inv)} title="Edit" className="syngh-btn-icon w-7 h-7 flex items-center justify-center rounded text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-pencil-line text-sm" /></button>
                          )}
                          <button onClick={() => { openModal("receive-payment", { invoiceId: inv.id, memberName: inv.member }); setOpenDropdown(null); }} title="Receive Payment" className="syngh-btn-icon w-7 h-7 flex items-center justify-center rounded text-syngh-textMuted hover:text-syngh-success transition-colors"><i className="ri-money-cny-circle-line text-sm" /></button>
                          <button title="Print" className="syngh-btn-icon w-7 h-7 flex items-center justify-center rounded text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-printer-line text-sm" /></button>
                          <button onClick={() => setOpenDropdown(openDropdown === inv.id ? null : inv.id)} title="More" className="syngh-btn-icon w-7 h-7 flex items-center justify-center rounded text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-more-2-fill text-sm" /></button>
                          {openDropdown === inv.id && (
                            <>
                              <div className="fixed inset-0 z-20" onClick={() => setOpenDropdown(null)} />
                              <div className="absolute right-0 top-full mt-1 w-44 bg-syngh-card border border-syngh-border rounded-lg shadow-lg z-30 py-1">
                                <button onClick={() => handleHistory(inv)} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2"><i className="ri-history-line text-xs" /> Edit History</button>
                                <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2"><i className="ri-file-pdf-line text-xs" /> PDF</button>
                                <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2"><i className="ri-whatsapp-line text-xs" /> WhatsApp</button>
                                <button className="w-full text-left px-3 py-2 text-sm text-syngh-danger hover:bg-syngh-danger/10 transition-colors flex items-center gap-2"><i className="ri-close-circle-line text-xs" /> Cancel Invoice</button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* View Modal */}
      {showViewModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold" style={{ color: 'var(--syngh-text)' }}>Invoice #{selectedInvoice.invoiceNo}</h2>
              <button onClick={() => setShowViewModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Member</span>
                <span className="text-sm font-medium" style={{ color: 'var(--syngh-text)' }}>{selectedInvoice.member}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Item</span>
                <span className="text-sm font-medium" style={{ color: 'var(--syngh-text)' }}>{selectedInvoice.item}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Invoice Date</span>
                <span className="text-sm font-medium text-white">{selectedInvoice.invoiceDate}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Due Date</span>
                <span className="text-sm font-medium text-white">{selectedInvoice.dueDate}</span>
              </div>
              <div className="border-t border-syngh-border pt-4 space-y-2">
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-textMuted">Subtotal</span><span className="text-sm text-white">{formatPeso(selectedInvoice.subtotal)}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-textMuted">Discount</span><span className="text-sm text-white">{formatPeso(selectedInvoice.discount)}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-textMuted">Tax</span><span className="text-sm text-white">{formatPeso(selectedInvoice.tax)}</span></div>
                <div className="flex items-center justify-between border-t border-syngh-border pt-2"><span className="text-sm font-medium text-white">Total</span><span className="text-sm font-bold text-syngh-gold">{formatPeso(selectedInvoice.total)}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-textMuted">Paid</span><span className="text-sm text-syngh-success">{formatPeso(selectedInvoice.paid)}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-textMuted">Due</span><span className="text-sm text-syngh-danger">{formatPeso(selectedInvoice.due)}</span></div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm text-syngh-textMuted">Status</span>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusStyles[selectedInvoice.status]}`}>{selectedInvoice.status}</span>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowViewModal(false)} className="syngh-pill px-4 py-2 text-sm">Close</button>
              {selectedInvoice.status !== "Cancelled" && isLatestInvoice(selectedInvoice) && (
                <button onClick={() => { setShowViewModal(false); handleEdit(selectedInvoice); }} className="syngh-btn-primary px-4 py-2 text-sm">Edit</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedInvoice && (
        <EditInvoiceModal
          invoice={selectedInvoice}
          onClose={() => setShowEditModal(false)}
          onSave={handleSaveEdit}
        />
      )}

      {/* History Modal */}
      {showHistoryModal && selectedInvoice && (
        <InvoiceHistoryModal
          invoiceNo={selectedInvoice.invoiceNo}
          history={invoiceHistory}
          onClose={() => setShowHistoryModal(false)}
        />
      )}
    </GymOwnerLayout>
  );
}