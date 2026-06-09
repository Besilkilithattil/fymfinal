import { useState, useRef, useEffect } from "react";
import { posInvoices } from "@/mocks/posInventory";
import ExportActions from "@/components/feature/ExportActions";
import ConfirmActionModal from "@/components/feature/ConfirmActionModal";
import ShareModal from "@/components/feature/ShareModal";
import InvoiceDetailModal from "./InvoiceDetailModal";
import { useActivityLog } from "@/hooks/useActivityLog";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

type InvoiceStatus = "Paid" | "Refunded" | "Cancelled" | "Pending";
type InvoiceType = "Walk-in" | "Member" | "Staff" | "Online";

interface Invoice {
  id: string;
  receiptNo: string;
  date: string;
  customer: string;
  mobile?: string;
  type: InvoiceType;
  items: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paid: number;
  due: number;
  paymentMethod: string;
  status: InvoiceStatus;
  cashier: string;
  orderNo?: string;
  discountType?: string;
  createdBy?: string;
  approvedBy?: string;
}

const baseInvoices: Invoice[] = posInvoices.map((inv, i) => ({
  ...inv,
  mobile: ["09191234567", "09171234567", "", "09201234567", "09182345678", "09191234568", "09215678901", "", "09211234567", "09204567890", "09171234567", "09204567890"][i] || "",
  type: inv.type as InvoiceType,
  status: inv.status as InvoiceStatus,
  paid: inv.total,
  due: 0,
  orderNo: `ORD-${inv.receiptNo.replace("RCP-", "")}`,
  discountType: ["None", "Student", "Staff", "None", "None", "None", "Student", "Staff", "Senior", "None", "None", "None"][i] || "None",
  createdBy: inv.cashier,
  approvedBy: ["Manager John", "Manager John", "", "Manager John", "Supervisor Ana", "", "Manager John", "Supervisor Ana", "", "Manager John", "Supervisor Ana", "Manager John"][i] || "",
}));

const getTypeColor = (type: string) => {
  switch (type) {
    case "Member": return "text-syngh-info bg-syngh-info/10 border-syngh-info/20";
    case "Walk-in": return "text-syngh-text bg-syngh-bg border-syngh-border";
    case "Staff": return "text-syngh-gold bg-syngh-gold/10 border-syngh-gold/20";
    case "Online": return "text-syngh-success bg-syngh-success/10 border-syngh-success/20";
    default: return "text-syngh-textMuted bg-syngh-bg border-syngh-border";
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "Paid": return "bg-syngh-success/10 text-syngh-success";
    case "Refunded": return "bg-syngh-warning/10 text-syngh-warning";
    case "Cancelled": return "bg-syngh-danger/10 text-syngh-danger";
    case "Pending": return "bg-syngh-textDark/10 text-syngh-textDark";
    default: return "bg-syngh-bg text-syngh-textMuted";
  }
};

function RowMenu({
  inv,
  onView,
  onRefund,
  onCancel,
  onResend,
  onEdit,
  onDelete,
  onShare,
  onPrint,
}: {
  inv: Invoice;
  onView: () => void;
  onRefund: () => void;
  onCancel: () => void;
  onResend: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onShare: () => void;
  onPrint: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-syngh-gold/10 text-syngh-textMuted hover:text-syngh-gold transition-colors"
      >
        <i className="ri-more-2-fill text-sm" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-40 w-44 bg-white border border-syngh-border rounded-xl shadow-lg overflow-hidden py-1">
          <button onClick={() => { onView(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2">
            <i className="ri-eye-line text-syngh-gold" /> View
          </button>
          <button onClick={() => { onEdit(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2">
            <i className="ri-edit-line text-syngh-info" /> Edit
          </button>
          <button onClick={() => { onPrint(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2">
            <i className="ri-printer-line text-syngh-textMuted" /> Print
          </button>
          <button onClick={() => { onShare(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2">
            <i className="ri-share-line text-syngh-info" /> Share
          </button>
          <button onClick={() => { onResend(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2">
            <i className="ri-mail-send-line text-syngh-textMuted" /> Re-send
          </button>
          {inv.status === "Paid" && (
            <button onClick={() => { onRefund(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-syngh-warning hover:bg-syngh-bg flex items-center gap-2">
              <i className="ri-refund-line" /> Refund
            </button>
          )}
          {inv.status === "Paid" && (
            <button onClick={() => { onCancel(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-syngh-danger hover:bg-syngh-bg flex items-center gap-2">
              <i className="ri-close-circle-line" /> Cancel
            </button>
          )}
          <div className="border-t border-syngh-border my-1" />
          <button onClick={() => { onDelete(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-syngh-danger hover:bg-syngh-bg flex items-center gap-2">
            <i className="ri-delete-bin-line" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default function InvoicesTab() {
  const [invoices, setInvoices] = useState<Invoice[]>(baseInvoices);
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("today");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { logAction } = useActivityLog();

  const filteredInvoices = invoices.filter((inv) => {
    const matchType = typeFilter === "All" || inv.type === typeFilter;
    const matchStatus = statusFilter === "All" || inv.status === statusFilter;
    const matchSearch =
      inv.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.receiptNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inv.mobile || "").includes(searchTerm);
    return matchType && matchStatus && matchSearch;
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleRefund = () => {
    if (!selectedInvoice) return;
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === selectedInvoice.id ? { ...inv, status: "Refunded" as InvoiceStatus } : inv
      )
    );
    logAction("Refund Invoice", `Refunded ${selectedInvoice.id}`);
    showToast(`Refund processed for ${selectedInvoice.id}`);
    setShowRefundModal(false);
    setShowDetail(false);
  };

  const handleCancel = (inv: Invoice) => {
    setInvoices((prev) =>
      prev.map((i) => (i.id === inv.id ? { ...i, status: "Cancelled" as InvoiceStatus } : i))
    );
    logAction("Cancel Invoice", `Cancelled ${inv.id}`);
    showToast(`Invoice ${inv.id} cancelled`);
  };

  const handleResend = (inv: Invoice) => {
    logAction("Resend Receipt", `Resent ${inv.id}`);
    showToast(`Receipt resent to ${inv.customer}`);
  };

  const handlePrint = (inv: Invoice) => {
    logAction("Print Invoice", `Printed ${inv.id}`);
    showToast(`Printing ${inv.id}...`);
  };

  const handleEdit = (reason: string) => {
    if (!selectedInvoice) return;
    logAction("Edit Invoice", `Edited ${selectedInvoice.id} — ${reason}`);
    showToast(`Invoice ${selectedInvoice.id} updated`);
    setShowEditModal(false);
  };

  const handleDelete = (reason: string) => {
    if (!selectedInvoice) return;
    setInvoices((prev) => prev.filter((i) => i.id !== selectedInvoice.id));
    logAction("Delete Invoice", `Deleted ${selectedInvoice.id} — ${reason}`);
    showToast(`Invoice ${selectedInvoice.id} deleted`);
    setShowDeleteModal(false);
  };

  const handleShare = (method: string) => {
    if (!selectedInvoice) return;
    logAction("Share Invoice", `Shared ${selectedInvoice.id} via ${method}`);
    showToast(`Shared via ${method}`);
  };

  // Summary stats
  const totalRevenue = filteredInvoices
    .filter((i) => i.status === "Paid")
    .reduce((s, i) => s + i.total, 0);
  const totalRefunded = filteredInvoices
    .filter((i) => i.status === "Refunded")
    .reduce((s, i) => s + i.total, 0);
  const totalDiscount = filteredInvoices.reduce((s, i) => s + i.discount, 0);

  return (
    <div className="space-y-4 h-full overflow-y-auto">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900">
          <i className="ri-check-line text-green-500" />
          {toast}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-syngh-card border border-syngh-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-syngh-textMuted">Total Revenue</p>
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10">
              <i className="ri-money-dollar-circle-line text-syngh-gold text-sm" />
            </div>
          </div>
          <p className="text-xl font-bold text-syngh-gold">{formatPeso(totalRevenue)}</p>
          <p className="text-xs text-syngh-textMuted mt-1">
            {filteredInvoices.filter((i) => i.status === "Paid").length} paid invoices
          </p>
        </div>
        <div className="bg-syngh-card border border-syngh-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-syngh-textMuted">Total Discounts</p>
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-success/10">
              <i className="ri-coupon-line text-syngh-success text-sm" />
            </div>
          </div>
          <p className="text-xl font-bold text-syngh-success">{formatPeso(totalDiscount)}</p>
          <p className="text-xs text-syngh-textMuted mt-1">applied discounts</p>
        </div>
        <div className="bg-syngh-card border border-syngh-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-syngh-textMuted">Total Refunded</p>
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-warning/10">
              <i className="ri-refund-line text-syngh-warning text-sm" />
            </div>
          </div>
          <p className="text-xl font-bold text-syngh-warning">{formatPeso(totalRefunded)}</p>
          <p className="text-xs text-syngh-textMuted mt-1">
            {filteredInvoices.filter((i) => i.status === "Refunded").length} refunds
          </p>
        </div>
      </div>

      {/* Filters + Export */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
            <i className="ri-search-line text-sm" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search invoice, customer, receipt..."
            className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm"
          />
        </div>
        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="syngh-input-3d px-3 py-2 text-sm"
        >
          <option value="today">Today</option>
          <option value="week">Last 7 Days</option>
          <option value="month">This Month</option>
          <option value="custom">Custom Range</option>
        </select>
        <div className="flex gap-2 flex-wrap">
          {["All", "Walk-in", "Member", "Staff", "Online"].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`syngh-tab ${typeFilter === t ? "active" : ""} px-3 py-2 text-xs whitespace-nowrap`}
            >
              {t}
            </button>
          ))}
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="syngh-input-3d px-3 py-2 text-sm"
        >
          <option value="All">All Status</option>
          <option value="Paid">Paid</option>
          <option value="Refunded">Refunded</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <ExportActions variant="btn" />
      </div>

      {/* Invoice Table */}
      <div className="syngh-table overflow-x-auto rounded-xl border border-syngh-border">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              <th>Type</th>
              <th className="text-right">Items</th>
              <th className="text-right">Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Sold By</th>
              <th>Date</th>
              <th className="text-right w-12">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map((inv) => (
              <tr key={inv.id}>
                <td>
                  <p className="text-sm font-medium text-syngh-gold">{inv.id}</p>
                  <p className="text-xs text-syngh-textMuted font-mono">{inv.receiptNo}</p>
                </td>
                <td>
                  <p className="text-sm text-syngh-text">{inv.customer}</p>
                  <p className="text-xs text-syngh-textMuted">{inv.mobile || "—"}</p>
                </td>
                <td>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-medium border ${getTypeColor(inv.type)}`}>
                    {inv.type}
                  </span>
                </td>
                <td className="text-right">
                  <span className="text-sm text-syngh-text">{inv.items}</span>
                </td>
                <td className="text-right">
                  <span className="text-sm font-medium text-syngh-gold">{formatPeso(inv.total)}</span>
                  {inv.discount > 0 && (
                    <p className="text-xs text-syngh-success">-{formatPeso(inv.discount)}</p>
                  )}
                </td>
                <td>
                  <span className="text-xs text-syngh-textMuted">{inv.paymentMethod}</span>
                </td>
                <td>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(inv.status)}`}>
                    {inv.status}
                  </span>
                </td>
                <td>
                  <span className="text-xs text-syngh-textMuted">{inv.cashier}</span>
                </td>
                <td>
                  <span className="text-xs text-syngh-textMuted whitespace-nowrap">{inv.date}</span>
                </td>
                <td className="text-right">
                  <RowMenu
                    inv={inv}
                    onView={() => { setSelectedInvoice(inv); setShowDetail(true); }}
                    onRefund={() => { setSelectedInvoice(inv); setShowRefundModal(true); }}
                    onCancel={() => handleCancel(inv)}
                    onResend={() => handleResend(inv)}
                    onEdit={() => { setSelectedInvoice(inv); setShowEditModal(true); }}
                    onDelete={() => { setSelectedInvoice(inv); setShowDeleteModal(true); }}
                    onShare={() => { setSelectedInvoice(inv); setShowShareModal(true); }}
                    onPrint={() => handlePrint(inv)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Detail Modal */}
      <InvoiceDetailModal
        invoice={selectedInvoice}
        open={showDetail}
        onClose={() => setShowDetail(false)}
        onPrint={() => {
          if (selectedInvoice) handlePrint(selectedInvoice);
        }}
        onDownloadPDF={() => {
          if (selectedInvoice) {
            logAction("Download PDF", `Downloaded ${selectedInvoice.id} as PDF`);
            showToast(`PDF downloaded for ${selectedInvoice.id}`);
          }
        }}
        onShare={() => setShowShareModal(true)}
        onEdit={() => setShowEditModal(true)}
        onRefund={() => setShowRefundModal(true)}
        onResend={() => {
          if (selectedInvoice) handleResend(selectedInvoice);
        }}
      />

      {/* Refund Modal */}
      {showRefundModal && selectedInvoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={() => setShowRefundModal(false)}
        >
          <div className="syngh-modal w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-syngh-text">Process Refund</h3>
              <button
                onClick={() => setShowRefundModal(false)}
                className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold"
              >
                <i className="ri-close-line text-xl" />
              </button>
            </div>
            <div className="bg-syngh-warning/8 border border-syngh-warning/20 rounded-lg p-3 mb-4">
              <p className="text-sm text-syngh-warning font-medium">
                Refund Amount: {formatPeso(selectedInvoice.total)}
              </p>
              <p className="text-xs text-syngh-textMuted">
                Invoice: {selectedInvoice.id} | Customer: {selectedInvoice.customer}
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Refund Reason</label>
                <select
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                >
                  <option value="">Select reason...</option>
                  <option value="Wrong item ordered">Wrong item ordered</option>
                  <option value="Product defective">Product defective</option>
                  <option value="Product expired">Product expired</option>
                  <option value="Customer request">Customer request</option>
                  <option value="Overcharge">Overcharge</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Authorized By</label>
                <input
                  type="text"
                  placeholder="Manager name"
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-syngh-border flex gap-3">
              <button
                onClick={() => setShowRefundModal(false)}
                className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleRefund}
                className="flex-1 py-2 text-sm bg-syngh-warning text-white rounded-xl font-medium"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <ConfirmActionModal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        onConfirm={handleEdit}
        title="Edit Invoice"
        description={`You are about to edit invoice ${selectedInvoice?.id}. This invoice is marked as ${selectedInvoice?.status}. Please provide a reason for this edit.`}
        confirmLabel="Save Changes"
        variant="edit"
        requireReason
      />

      {/* Delete Modal */}
      <ConfirmActionModal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Invoice"
        description={`You are about to delete invoice ${selectedInvoice?.id}. This action cannot be undone. Please provide a reason for deletion.`}
        confirmLabel="Delete Invoice"
        variant="delete"
        requireReason
      />

      {/* Share Modal */}
      <ShareModal
        open={showShareModal}
        onClose={() => setShowShareModal(false)}
        onShare={handleShare}
        documentTitle={selectedInvoice?.id || "Invoice"}
      />
    </div>
  );
}