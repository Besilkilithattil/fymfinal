import { useState } from "react";
import type { PurchaseInvoiceData } from "./PurchaseInvoiceModal";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

interface PurchaseInvoiceViewProps {
  invoice: PurchaseInvoiceData & { id: number; status: string; createdBy: string; cancelledAt?: string; cancelReason?: string };
  onClose: () => void;
  onCancel: (invoiceId: number, reason: string) => void;
  onEdit: () => void;
}

export default function PurchaseInvoiceView({ invoice, onClose, onCancel, onEdit }: PurchaseInvoiceViewProps) {
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState<string | null>(null);

  const handleCancel = () => {
    if (!cancelReason.trim()) {
      setCancelError("Please provide a reason for cancellation");
      return;
    }
    onCancel(invoice.id, cancelReason.trim());
    setShowCancelConfirm(false);
    setCancelReason("");
    setCancelError(null);
  };

  const statusColor =
    invoice.status === "Cancelled"
      ? "bg-syngh-danger/10 text-syngh-danger"
      : invoice.paymentStatus === "Paid"
      ? "bg-syngh-success/10 text-syngh-success"
      : invoice.paymentStatus === "Partial"
      ? "bg-amber-50 text-amber-600"
      : "bg-syngh-danger/10 text-syngh-danger";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/60 overflow-y-auto" onClick={onClose}>
      <div className="syngh-modal w-full max-w-4xl my-8 p-6" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
              <i className="ri-file-list-3-line text-syngh-gold text-lg" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-syngh-text">Purchase Invoice</h3>
              <p className="text-xs text-syngh-textMuted">{invoice.poNo} — {invoice.supplier}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${statusColor}`}>
              {invoice.status === "Cancelled" ? "Cancelled" : invoice.paymentStatus}
            </span>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
              <i className="ri-close-line text-xl" />
            </button>
          </div>
        </div>

        {/* Cancelled Banner */}
        {invoice.status === "Cancelled" && (
          <div className="mb-4 p-3 rounded-lg bg-syngh-danger/8 border border-syngh-danger/20 flex items-center gap-2 text-sm text-syngh-danger">
            <i className="ri-alert-line" />
            <span><strong>Cancelled</strong> — {invoice.cancelReason || "No reason provided"} {invoice.cancelledAt ? `on ${invoice.cancelledAt}` : ""}</span>
          </div>
        )}

        {/* Invoice Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Supplier</p>
            <p className="text-sm font-medium text-syngh-text">{invoice.supplier}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Supplier Invoice</p>
            <p className="text-sm font-medium text-syngh-text">{invoice.supplierInvoiceNo || "—"}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Purchase Date</p>
            <p className="text-sm font-medium text-syngh-text">{invoice.date}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Created By</p>
            <p className="text-sm font-medium text-syngh-text">{invoice.createdBy}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Payment Method</p>
            <p className="text-sm font-medium text-syngh-text">{invoice.paymentMethod}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Invoice File</p>
            <p className="text-sm font-medium text-syngh-gold flex items-center gap-1">
              {invoice.invoiceFile ? (
                <><i className="ri-file-pdf-line text-xs" /> {invoice.invoiceFile}</>
              ) : (
                <span className="text-syngh-textMuted">—</span>
              )}
            </p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 col-span-2">
            <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Notes</p>
            <p className="text-sm text-syngh-text">{invoice.notes || "—"}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="syngh-table overflow-x-auto border border-syngh-border rounded-lg mb-5">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr>
                <th className="text-left">Product</th>
                <th className="text-left">SKU</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Unit Cost</th>
                <th className="text-right">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td><p className="text-sm font-medium text-syngh-text">{item.productName}</p></td>
                  <td><span className="text-xs text-syngh-textMuted font-mono">{item.sku}</span></td>
                  <td className="text-right"><span className="text-sm font-medium text-syngh-text">{item.qty}</span></td>
                  <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(item.unitCost)}</span></td>
                  <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(item.lineTotal)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="flex flex-col md:flex-row justify-between gap-5 mb-5">
          <div className="flex-1" />
          <div className="w-full md:w-72 space-y-2 bg-syngh-bg border border-syngh-border rounded-lg p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-syngh-textMuted">Subtotal</span>
              <span className="font-medium text-syngh-text">{formatPeso(invoice.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-syngh-textMuted">Invoice Discount</span>
              <span className="font-medium text-syngh-danger">-{formatPeso(invoice.invoiceDiscount)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-syngh-textMuted">Tax ({invoice.taxPercent}%)</span>
              <span className="font-medium text-syngh-text">{formatPeso(invoice.taxAmount)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-syngh-textMuted">Shipping</span>
              <span className="font-medium text-syngh-text">{formatPeso(invoice.shipping)}</span>
            </div>
            <div className="pt-2 border-t border-syngh-border flex items-center justify-between">
              <span className="text-sm font-semibold text-syngh-text">Grand Total</span>
              <span className="text-base font-bold text-syngh-gold">{formatPeso(invoice.grandTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-syngh-textMuted">Paid</span>
              <span className={`font-medium ${invoice.paidAmount >= invoice.grandTotal ? "text-syngh-success" : "text-syngh-text"}`}>
                {formatPeso(invoice.paidAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-syngh-textMuted">Due</span>
              <span className={`font-medium ${invoice.dueAmount > 0 ? "text-syngh-danger" : "text-syngh-success"}`}>
                {formatPeso(invoice.dueAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        {invoice.status !== "Cancelled" && (
          <div className="flex flex-wrap justify-end gap-2 pt-4 border-t border-syngh-border">
            <button onClick={onClose} className="px-4 py-2 text-xs text-syngh-textMuted border border-syngh-border rounded-xl font-semibold">
              <i className="ri-close-line mr-1" /> Close
            </button>
            <button onClick={() => { showToast("Print — not implemented in demo"); }} className="px-4 py-2 text-xs text-syngh-text border border-syngh-border rounded-xl font-semibold hover:bg-syngh-bg">
              <i className="ri-printer-line mr-1" /> Print
            </button>
            <button onClick={() => { showToast("PDF — not implemented in demo"); }} className="px-4 py-2 text-xs text-syngh-text border border-syngh-border rounded-xl font-semibold hover:bg-syngh-bg">
              <i className="ri-file-download-line mr-1" /> PDF
            </button>
            <button onClick={() => { showToast("Share — not implemented in demo"); }} className="px-4 py-2 text-xs text-syngh-text border border-syngh-border rounded-xl font-semibold hover:bg-syngh-bg">
              <i className="ri-share-line mr-1" /> Share
            </button>
            <button onClick={onEdit} className="px-4 py-2 text-xs text-syngh-gold border border-syngh-gold/30 rounded-xl font-semibold hover:bg-syngh-gold/10">
              <i className="ri-pencil-line mr-1" /> Edit
            </button>
            <button onClick={() => setShowCancelConfirm(true)} className="px-4 py-2 text-xs text-white bg-syngh-danger rounded-xl font-semibold hover:bg-syngh-danger/80">
              <i className="ri-close-circle-line mr-1" /> Cancel
            </button>
          </div>
        )}

        {invoice.status === "Cancelled" && (
          <div className="flex justify-end gap-2 pt-4 border-t border-syngh-border">
            <button onClick={onClose} className="px-4 py-2 text-xs text-syngh-textMuted border border-syngh-border rounded-xl font-semibold">
              Close
            </button>
          </div>
        )}

        {/* Cancel Confirmation Modal */}
        {showCancelConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60" onClick={() => setShowCancelConfirm(false)}>
            <div className="syngh-modal w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-syngh-danger/10 border border-syngh-danger/20 text-syngh-danger flex-shrink-0">
                  <i className="ri-close-circle-line text-lg" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-syngh-text">Cancel Purchase Invoice</h3>
                  <p className="text-xs text-syngh-textMuted">This will reverse all stock quantities</p>
                </div>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 mb-4">
                <p className="text-sm text-syngh-text">
                  Invoice <span className="font-medium text-syngh-gold">{invoice.poNo}</span> — {invoice.items.length} products, {invoice.items.reduce((s, i) => s + i.qty, 0)} total units
                </p>
              </div>
              {cancelError && (
                <div className="mb-3 p-2 rounded-lg bg-syngh-danger/8 border border-syngh-danger/20 text-xs text-syngh-danger flex items-center gap-2">
                  <i className="ri-error-warning-line" /> {cancelError}
                </div>
              )}
              <div className="mb-4">
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Cancellation Reason *</label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => { setCancelReason(e.target.value); setCancelError(null); }}
                  placeholder="Enter reason for cancellation..."
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  rows={3}
                  maxLength={500}
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowCancelConfirm(false)} className="flex-1 px-4 py-2.5 text-sm text-syngh-textMuted border border-syngh-border rounded-xl font-semibold">
                  Back
                </button>
                <button onClick={handleCancel} className="flex-1 px-4 py-2.5 text-sm font-bold rounded-xl text-white bg-syngh-danger hover:bg-syngh-danger/80">
                  Confirm Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function showToast(msg: string) {
  window.dispatchEvent(new CustomEvent("purchase-invoice-toast", { detail: msg }));
}