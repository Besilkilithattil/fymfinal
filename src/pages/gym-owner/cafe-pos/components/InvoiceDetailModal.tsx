import { useState, useRef } from "react";
import { invoiceLineItems, invoiceExtraDetails } from "@/mocks/invoiceItems";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(amount);
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "Paid": return "bg-emerald-50 text-emerald-600";
    case "Refunded": return "bg-amber-50 text-amber-600";
    case "Cancelled": return "bg-red-50 text-red-600";
    case "Pending": return "bg-gray-50 text-gray-600";
    default: return "bg-gray-50 text-gray-600";
  }
};

type InvoiceStatus = "Paid" | "Refunded" | "Cancelled" | "Pending";

interface Invoice {
  id: string;
  receiptNo: string;
  date: string;
  customer: string;
  mobile?: string;
  type: string;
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

interface InvoiceDetailModalProps {
  invoice: Invoice | null;
  open: boolean;
  onClose: () => void;
  onPrint: () => void;
  onDownloadPDF: () => void;
  onShare: () => void;
  onEdit: () => void;
  onRefund: () => void;
  onResend: () => void;
}

export default function InvoiceDetailModal({
  invoice,
  open,
  onClose,
  onPrint,
  onDownloadPDF,
  onShare,
  onEdit,
  onRefund,
  onResend,
}: InvoiceDetailModalProps) {
  const [receiptMode, setReceiptMode] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  if (!open || !invoice) return null;

  const items = invoiceLineItems[invoice.id] || [];
  const extra = invoiceExtraDetails[invoice.id] || {};

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  const computedSubtotal = items.reduce((s, it) => s + it.unitPrice * it.qty, 0);
  const computedTotalDiscount = items.reduce((s, it) => s + it.discount, 0);
  const computedTotalTax = items.reduce((s, it) => s + it.tax, 0);
  const computedGrand = items.reduce((s, it) => s + it.lineTotal, 0);
  const change = invoice.paid > computedGrand ? invoice.paid - computedGrand : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-[800px] max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Modal header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-gray-900">
              {receiptMode ? "Receipt Preview" : "Invoice Preview"}
            </h3>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
              {invoice.status}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setReceiptMode((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${receiptMode ? "bg-[#B59410] text-white border-[#B59410]" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"}`}
            >
              <i className="ri-receipt-line mr-1" />
              {receiptMode ? "A4 Invoice" : "Thermal Receipt"}
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-[#B59410] hover:bg-gray-50 transition-colors"
            >
              <i className="ri-close-line text-xl" />
            </button>
          </div>
        </div>

        {/* Print content */}
        <div ref={printRef} className={receiptMode ? "p-4" : "p-6 md:p-8"}>
          {receiptMode ? (
            /* Thermal Receipt */
            <div className="max-w-[320px] mx-auto text-gray-900 font-mono text-[13px] leading-relaxed">
              <div className="text-center mb-3">
                <p className="font-bold text-[15px] tracking-wider">SYNGH OS</p>
                <p className="text-[11px] text-gray-500">Gold Fitness</p>
                <p className="text-[11px] text-gray-500">{extra.branchName || "Main Branch"}</p>
                <p className="text-[11px] text-gray-500">{extra.gymPhone || "+63 2 8812 3456"}</p>
                <div className="border-b border-dashed border-gray-300 my-2" />
              </div>
              <div className="mb-2">
                <p className="font-bold">{invoice.id}</p>
                <p className="text-[11px] text-gray-500">{invoice.receiptNo} | {invoice.date}</p>
                <p>Customer: {invoice.customer}</p>
                <p>Type: {invoice.type}</p>
              </div>
              <div className="border-b border-dashed border-gray-300 my-2" />
              <div className="space-y-1">
                {items.map((it) => (
                  <div key={it.no}>
                    <div className="flex justify-between">
                      <span>{it.name}</span>
                      <span>{formatPeso(it.lineTotal)}</span>
                    </div>
                    <div className="text-[11px] text-gray-500">
                      {it.qty}x {formatPeso(it.unitPrice)} {it.discount > 0 && `(disc: ${formatPeso(it.discount)})`}
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-b border-dashed border-gray-300 my-2" />
              <div className="space-y-1">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatPeso(computedSubtotal)}</span></div>
                {computedTotalDiscount > 0 && (
                  <div className="flex justify-between"><span>Discount</span><span>-{formatPeso(computedTotalDiscount)}</span></div>
                )}
                {computedTotalTax > 0 && (
                  <div className="flex justify-between"><span>Tax (12%)</span><span>{formatPeso(computedTotalTax)}</span></div>
                )}
                <div className="flex justify-between font-bold text-[14px]">
                  <span>TOTAL</span><span>{formatPeso(computedGrand)}</span>
                </div>
                <div className="flex justify-between"><span>Paid</span><span>{formatPeso(invoice.paid)}</span></div>
                {change > 0 && (
                  <div className="flex justify-between"><span>Change</span><span>{formatPeso(change)}</span></div>
                )}
                {invoice.due > 0 && (
                  <div className="flex justify-between"><span>Due</span><span>{formatPeso(invoice.due)}</span></div>
                )}
              </div>
              <div className="border-b border-dashed border-gray-300 my-2" />
              <div className="text-[11px] text-gray-500 mb-2">
                <p>Payment: {invoice.paymentMethod}</p>
                <p>Ref: {extra.paymentRef || "—"}</p>
                <p>Processed: {extra.processedBy || invoice.cashier}</p>
              </div>
              <div className="text-center text-[11px] text-gray-500 mt-3">
                <p>Thank you for choosing SYNGH OS!</p>
                <p className="mt-1">{extra.taxId || "VAT-123456789"}</p>
              </div>
            </div>
          ) : (
            /* A4 Invoice */
            <div className="text-gray-900">
              {/* Gym Header */}
              <div className="flex items-start justify-between mb-8 pb-6 border-b-2 border-gray-100">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-[#B59410] flex items-center justify-center shrink-0">
                    <i className="ri-building-2-line text-white text-2xl" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#B59410] tracking-wider">SYNGH OS</h2>
                    <p className="text-sm font-medium text-gray-800">Gold Fitness</p>
                    <p className="text-sm text-gray-500">{extra.branchName || "Main Branch"}</p>
                    <p className="text-xs text-gray-400 mt-1">{extra.gymAddress || "Level 4, Greenbelt Mall, Ayala Center, Makati City 1226"}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><i className="ri-phone-line text-[10px]" /> {extra.gymPhone || "+63 2 8812 3456"}</span>
                      <span className="flex items-center gap-1"><i className="ri-mail-line text-[10px]" /> {extra.gymEmail || "support@synghos.com"}</span>
                    </div>
                    {extra.taxId && (
                      <p className="text-xs text-gray-400 mt-0.5">Tax ID: {extra.taxId}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Invoice</p>
                  <p className="text-2xl font-bold text-[#B59410]">{invoice.id}</p>
                  <p className="text-xs text-gray-400 mt-1">Receipt: {invoice.receiptNo}</p>
                </div>
              </div>

              {/* Invoice & Customer Details Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Invoice Details */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Invoice Details</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Invoice No</span><span className="font-medium text-gray-900">{invoice.id}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Receipt No</span><span className="font-medium text-gray-900">{invoice.receiptNo}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Order No</span><span className="font-medium text-gray-900">{invoice.orderNo || "—"}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Invoice Date</span><span className="font-medium text-gray-900">{invoice.date}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Due Date</span><span className="font-medium text-gray-900">{extra.dueDate || "—"}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Status</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${getStatusColor(invoice.status)}`}>
                        {invoice.status}
                      </span>
                    </div>
                    <div className="flex justify-between"><span className="text-gray-500">Created By</span><span className="font-medium text-gray-900">{invoice.createdBy || invoice.cashier}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Approved By</span><span className="font-medium text-gray-900">{invoice.approvedBy || "—"}</span></div>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Bill To</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Customer Name</span><span className="font-medium text-gray-900">{invoice.customer}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Member ID</span><span className="font-medium text-gray-900">{extra.memberId || "Walk-in"}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Mobile</span><span className="font-medium text-gray-900">{invoice.mobile || "—"}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Email</span><span className="font-medium text-gray-900">{extra.customerEmail || "—"}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Customer Type</span><span className="font-medium text-gray-900">{invoice.type}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Address</span><span className="font-medium text-gray-900 text-right max-w-[60%]">{extra.customerAddress || "—"}</span></div>
                  </div>
                </div>
              </div>

              {/* Item Table */}
              <div className="mb-8">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Items</p>
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 w-10">No</th>
                        <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500">Item Name</th>
                        <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500">Category</th>
                        <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 w-14">Qty</th>
                        <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 w-28">Unit Price</th>
                        <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 w-24">Discount</th>
                        <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 w-24">Tax</th>
                        <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 w-28">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {items.map((it) => (
                        <tr key={it.no} className="hover:bg-gray-50/50">
                          <td className="px-3 py-2.5 text-gray-500">{it.no}</td>
                          <td className="px-3 py-2.5 font-medium text-gray-900">{it.name}</td>
                          <td className="px-3 py-2.5 text-gray-500">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 text-[11px] font-medium text-gray-600">{it.category}</span>
                          </td>
                          <td className="px-3 py-2.5 text-right text-gray-900">{it.qty}</td>
                          <td className="px-3 py-2.5 text-right text-gray-900">{formatPeso(it.unitPrice)}</td>
                          <td className="px-3 py-2.5 text-right text-gray-500">
                            {it.discount > 0 ? `-${formatPeso(it.discount)}` : "—"}
                          </td>
                          <td className="px-3 py-2.5 text-right text-gray-500">
                            {it.tax > 0 ? formatPeso(it.tax) : "—"}
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold text-gray-900">{formatPeso(it.lineTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Summary + Payment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Payment Details */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Payment Details</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Payment Method</span><span className="font-medium text-gray-900">{invoice.paymentMethod}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Reference No</span><span className="font-medium text-gray-900 font-mono">{extra.paymentRef || "—"}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Payment Date</span><span className="font-medium text-gray-900">{extra.paymentDate || invoice.date}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Processed By</span><span className="font-medium text-gray-900">{extra.processedBy || invoice.cashier}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Cashier</span><span className="font-medium text-gray-900">{invoice.cashier}</span></div>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Summary</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium text-gray-900">{formatPeso(computedSubtotal)}</span></div>
                    {computedTotalDiscount > 0 && (
                      <div className="flex justify-between"><span className="text-gray-500">Total Discount</span><span className="font-medium text-gray-500">-{formatPeso(computedTotalDiscount)}</span></div>
                    )}
                    {computedTotalTax > 0 && (
                      <div className="flex justify-between"><span className="text-gray-500">Tax (12%)</span><span className="font-medium text-gray-900">{formatPeso(computedTotalTax)}</span></div>
                    )}
                    <div className="border-t border-gray-200 pt-2 flex justify-between">
                      <span className="font-semibold text-gray-900">Grand Total</span>
                      <span className="font-bold text-[#B59410] text-base">{formatPeso(computedGrand)}</span>
                    </div>
                    <div className="flex justify-between"><span className="text-gray-500">Paid Amount</span><span className="font-medium text-emerald-600">{formatPeso(invoice.paid)}</span></div>
                    {invoice.due > 0 && (
                      <div className="flex justify-between"><span className="text-gray-500">Due Amount</span><span className="font-medium text-red-500">{formatPeso(invoice.due)}</span></div>
                    )}
                    {change > 0 && (
                      <div className="flex justify-between"><span className="text-gray-500">Change</span><span className="font-medium text-gray-900">{formatPeso(change)}</span></div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t-2 border-gray-100 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Terms & Conditions</p>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {extra.terms || "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt. Refunds processed within 5-7 business days."}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Thank You</p>
                    <p className="text-sm text-gray-700 font-medium">Thank you for choosing SYNGH OS!</p>
                    <p className="text-xs text-gray-400 mt-1">We appreciate your business.</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Authorized By</p>
                    <div className="border-b border-gray-300 w-40 ml-auto mb-1" />
                    <p className="text-xs text-gray-500">{invoice.approvedBy || extra.processedBy || "Manager"}</p>
                    <p className="text-[10px] text-gray-400 mt-1">Signature / Date</p>
                  </div>
                </div>
                {/* Barcode area */}
                <div className="mt-6 flex items-center justify-center gap-3">
                  <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2">
                    <i className="ri-qr-code-line text-gray-400 text-xl" />
                    <div className="text-center">
                      <p className="text-[10px] text-gray-400 font-mono tracking-[0.2em]">||||||||||||||||||||||||||||||</p>
                      <p className="text-[10px] text-gray-400 font-mono">{invoice.receiptNo}</p>
                    </div>
                  </div>
                </div>
                <p className="text-center text-[10px] text-gray-300 mt-3">Generated by SYNGH OS • {new Date().toLocaleString()}</p>
              </div>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="sticky bottom-0 z-10 bg-white/95 backdrop-blur border-t border-gray-100 px-6 py-4 flex flex-wrap gap-2 justify-end rounded-b-2xl">
          <button
            onClick={onEdit}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center gap-2 whitespace-nowrap"
          >
            <i className="ri-edit-line" /> Edit
          </button>
          <button
            onClick={onResend}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center gap-2 whitespace-nowrap"
          >
            <i className="ri-mail-send-line" /> Re-send
          </button>
          <button
            onClick={onShare}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center gap-2 whitespace-nowrap"
          >
            <i className="ri-share-line" /> Share
          </button>
          {invoice.status === "Paid" && (
            <button
              onClick={onRefund}
              className="px-4 py-2 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 flex items-center gap-2 whitespace-nowrap"
            >
              <i className="ri-refund-line" /> Refund
            </button>
          )}
          <button
            onClick={handlePrint}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-xl hover:bg-gray-200 flex items-center gap-2 whitespace-nowrap"
          >
            <i className="ri-printer-line" /> Print
          </button>
          <button
            onClick={onDownloadPDF}
            className="px-4 py-2 text-sm font-medium text-white bg-[#B59410] rounded-xl hover:bg-[#9a7d0d] flex items-center gap-2 whitespace-nowrap"
          >
            <i className="ri-file-download-line" /> Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}