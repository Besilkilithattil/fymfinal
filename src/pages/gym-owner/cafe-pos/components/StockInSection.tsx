import type { purchaseInvoices } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

interface StockInSectionProps {
  localPurchaseInvoices: typeof purchaseInvoices;
  setViewingInvoice: (inv: any) => void;
  setShowPurchaseInvoiceModal: (v: boolean) => void;
  setPurchaseModalInitialSupplier: (s: string) => void;
}

export default function StockInSection({
  localPurchaseInvoices,
  setViewingInvoice,
  setShowPurchaseInvoiceModal,
  setPurchaseModalInitialSupplier,
}: StockInSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-syngh-textMuted">{localPurchaseInvoices.filter((i) => (i as any).status === "Active").length} active invoices</span>
        </div>
        <button
          onClick={() => {
            setPurchaseModalInitialSupplier("");
            setShowPurchaseInvoiceModal(true);
          }}
          className="syngh-btn-primary px-3 py-2 text-xs flex items-center gap-2"
        >
          <i className="ri-add-line" /> New Purchase Invoice
        </button>
      </div>
      <div className="syngh-table overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>PO No</th>
              <th>Supplier</th>
              <th>Date</th>
              <th>Products</th>
              <th className="text-right">Total Qty</th>
              <th className="text-right">Grand Total</th>
              <th>Payment</th>
              <th className="text-right">Due</th>
              <th>Created By</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {localPurchaseInvoices.map((inv) => (
              <tr key={inv.id}>
                <td>
                  <span className="text-xs text-syngh-gold font-mono">{(inv as any).poNo}</span>
                </td>
                <td>
                  <p className="text-sm font-medium text-syngh-text">{inv.supplier}</p>
                </td>
                <td>
                  <span className="text-sm text-syngh-textMuted">{inv.date}</span>
                </td>
                <td>
                  <span className="text-sm text-syngh-text">{inv.items.length}</span>
                </td>
                <td className="text-right">
                  <span className="text-sm font-medium text-syngh-text">
                    {inv.items.reduce((s, i) => s + i.qty, 0)}
                  </span>
                </td>
                <td className="text-right">
                  <span className="text-sm font-medium text-syngh-gold">
                    {formatPeso(inv.grandTotal)}
                  </span>
                </td>
                <td>
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      inv.paymentStatus === "Paid"
                        ? "bg-syngh-success/10 text-syngh-success"
                        : inv.paymentStatus === "Partial"
                        ? "bg-amber-50 text-amber-600"
                        : "bg-syngh-danger/10 text-syngh-danger"
                    }`}
                  >
                    {inv.paymentStatus}
                  </span>
                </td>
                <td className="text-right">
                  <span
                    className={`text-sm font-medium ${
                      inv.dueAmount > 0 ? "text-syngh-danger" : "text-syngh-success"
                    }`}
                  >
                    {formatPeso(inv.dueAmount)}
                  </span>
                </td>
                <td>
                  <span className="text-sm text-syngh-textMuted">{(inv as any).createdBy}</span>
                </td>
                <td className="text-right">
                  <button
                    onClick={() => setViewingInvoice(inv)}
                    className="syngh-btn-icon view w-7 h-7"
                    title="View Invoice"
                  >
                    <i className="ri-eye-line text-xs" />
                  </button>
                </td>
              </tr>
            ))}
            {localPurchaseInvoices.length === 0 && (
              <tr>
                <td colSpan={10} className="text-center py-6 text-sm text-syngh-textMuted">
                  No purchase invoices yet. Click "New Purchase Invoice" to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}