import type { purchaseInvoices } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

interface PurchaseHistorySectionProps {
  localPurchaseInvoices: typeof purchaseInvoices;
  purchaseSearch: string;
  setPurchaseSearch: (v: string) => void;
  purchaseStatusFilter: string;
  setPurchaseStatusFilter: (v: string) => void;
  setViewingInvoice: (inv: any) => void;
  setShowPurchaseInvoiceModal: (v: boolean) => void;
  setPurchaseModalInitialSupplier: (s: string) => void;
}

export default function PurchaseHistorySection({
  localPurchaseInvoices,
  purchaseSearch,
  setPurchaseSearch,
  purchaseStatusFilter,
  setPurchaseStatusFilter,
  setViewingInvoice,
  setShowPurchaseInvoiceModal,
  setPurchaseModalInitialSupplier,
}: PurchaseHistorySectionProps) {
  const filtered = localPurchaseInvoices.filter((inv) => {
    const poNo = (inv as any).poNo || "";
    const matchSearch =
      poNo.toLowerCase().includes(purchaseSearch.toLowerCase()) ||
      inv.supplier.toLowerCase().includes(purchaseSearch.toLowerCase()) ||
      (inv as any).supplierInvoiceNo?.toLowerCase().includes(purchaseSearch.toLowerCase());
    const matchStatus = purchaseStatusFilter === "All" || inv.paymentStatus === purchaseStatusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
            <i className="ri-search-line text-sm" />
          </span>
          <input
            type="text"
            value={purchaseSearch}
            onChange={(e) => setPurchaseSearch(e.target.value)}
            placeholder="Search by PO, supplier, or invoice number..."
            className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm"
          />
        </div>
        <select
          value={purchaseStatusFilter}
          onChange={(e) => setPurchaseStatusFilter(e.target.value)}
          className="syngh-input-3d px-3 py-2 text-sm"
        >
          <option value="All">All Payment Status</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Unpaid">Unpaid</option>
        </select>
        <button
          onClick={() => {
            setPurchaseModalInitialSupplier("");
            setShowPurchaseInvoiceModal(true);
          }}
          className="syngh-btn-primary px-3 py-2 text-xs flex items-center gap-2"
        >
          <i className="ri-add-line" /> New Invoice
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
          <p className="text-[10px] text-syngh-textMuted uppercase font-bold">Total Invoices</p>
          <p className="text-lg font-bold text-syngh-text">{localPurchaseInvoices.length}</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
          <p className="text-[10px] text-syngh-textMuted uppercase font-bold">Total Paid</p>
          <p className="text-lg font-bold text-syngh-success">
            {formatPeso(localPurchaseInvoices.reduce((s, i) => s + i.paidAmount, 0))}
          </p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
          <p className="text-[10px] text-syngh-textMuted uppercase font-bold">Total Due</p>
          <p className="text-lg font-bold text-syngh-danger">
            {formatPeso(localPurchaseInvoices.reduce((s, i) => s + i.dueAmount, 0))}
          </p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
          <p className="text-[10px] text-syngh-textMuted uppercase font-bold">Total Products</p>
          <p className="text-lg font-bold text-syngh-gold">
            {localPurchaseInvoices.reduce((s, i) => s + i.items.length, 0)}
          </p>
        </div>
      </div>

      <div className="syngh-table overflow-x-auto">
        <table className="w-full min-w-[1100px]">
          <thead>
            <tr>
              <th>PO No</th>
              <th>Supplier</th>
              <th>Invoice No</th>
              <th>Products</th>
              <th className="text-right">Total Qty</th>
              <th className="text-right">Grand Total</th>
              <th className="text-right">Paid</th>
              <th className="text-right">Due</th>
              <th>Payment Status</th>
              <th>Created By</th>
              <th>Date</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const status = (p as any).status;
              const statusClass =
                status === "Cancelled"
                  ? "bg-syngh-danger/10 text-syngh-danger"
                  : p.paymentStatus === "Paid"
                  ? "bg-syngh-success/10 text-syngh-success"
                  : p.paymentStatus === "Partial"
                  ? "bg-amber-50 text-amber-600"
                  : "bg-syngh-danger/10 text-syngh-danger";
              return (
                <tr key={p.id} className={status === "Cancelled" ? "opacity-60" : ""}>
                  <td>
                    <span className={`text-xs font-mono ${status === "Cancelled" ? "text-syngh-danger" : "text-syngh-gold"}`}>
                      {(p as any).poNo}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm font-medium text-syngh-text">{p.supplier}</span>
                  </td>
                  <td>
                    <span className="text-xs text-syngh-textMuted font-mono">{(p as any).supplierInvoiceNo || "—"}</span>
                  </td>
                  <td>
                    <span className="text-sm text-syngh-text">{p.items.length}</span>
                  </td>
                  <td className="text-right">
                    <span className="text-sm font-medium text-syngh-text">{p.items.reduce((s, i) => s + i.qty, 0)}</span>
                  </td>
                  <td className="text-right">
                    <span className="text-sm font-medium text-syngh-gold">{formatPeso(p.grandTotal)}</span>
                  </td>
                  <td className="text-right">
                    <span className="text-sm text-syngh-success">{formatPeso(p.paidAmount)}</span>
                  </td>
                  <td className="text-right">
                    <span className={`text-sm font-medium ${p.dueAmount > 0 ? "text-syngh-danger" : "text-syngh-success"}`}>
                      {formatPeso(p.dueAmount)}
                    </span>
                  </td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusClass}`}>
                      {status === "Cancelled" ? "Cancelled" : p.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm text-syngh-textMuted">{(p as any).createdBy}</span>
                  </td>
                  <td>
                    <span className="text-sm text-syngh-textMuted">{p.date}</span>
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingInvoice(p)}
                        className="syngh-btn-icon view w-7 h-7"
                        title="View Invoice"
                      >
                        <i className="ri-eye-line text-xs" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={12} className="text-center py-6 text-sm text-syngh-textMuted">
                  No purchase invoices found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}