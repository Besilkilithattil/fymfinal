import { useState, useEffect } from "react";

interface InvoiceModalProps {
  memberName: string;
  memberId: string;
  createdBy: string;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const invoiceTypes = [
  "Membership",
  "Renewal",
  "Upgrade",
  "PT Subscription",
  "Group Class",
  "Cafe Product",
  "Transfer Fee",
  "Other",
];

const paymentModes = [
  "Cash",
  "GCash",
  "Maya",
  "Card",
  "Bank Transfer",
];

export default function InvoiceModal({ memberName, memberId, createdBy, onClose, onSubmit }: InvoiceModalProps) {
  const [invoiceType, setInvoiceType] = useState("Membership");
  const [item, setItem] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [total, setTotal] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [dueAmount, setDueAmount] = useState(0);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [invoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const subtotal = (quantity * price) - discount;
    const newTotal = subtotal + tax;
    setTotal(newTotal > 0 ? newTotal : 0);
    setDueAmount(newTotal > 0 ? newTotal - paidAmount : 0);
  }, [quantity, price, discount, tax, paidAmount]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!item.trim()) newErrors.item = "Item / service is required";
    if (quantity <= 0) newErrors.quantity = "Quantity must be greater than 0";
    if (price <= 0) newErrors.price = "Price must be greater than 0";
    if (paidAmount < 0) newErrors.paidAmount = "Paid amount cannot be negative";
    if (paidAmount > total) newErrors.paidAmount = "Paid amount cannot exceed total";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const status = paidAmount >= total ? "Paid" : paidAmount > 0 ? "Partial" : "Unpaid";
    onSubmit({
      invoiceType,
      item,
      quantity,
      price,
      discount,
      tax,
      total,
      paid: paidAmount,
      due: dueAmount,
      paymentMode,
      dueDate,
      notes,
      invoiceDate,
      status,
      createdBy,
    });
  };

  const clearError = (field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const getStatusBadge = () => {
    if (paidAmount >= total) return { text: "Paid", class: "bg-green-50 text-green-600 border-green-200" };
    if (paidAmount > 0) return { text: "Partial", class: "bg-yellow-50 text-yellow-600 border-yellow-200" };
    return { text: "Unpaid", class: "bg-red-50 text-red-600 border-red-200" };
  };

  const statusBadge = getStatusBadge();

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
              <i className="ri-file-list-line text-amber-500 text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Create Invoice</h2>
              <p className="text-xs text-gray-500">{memberName} &middot; {memberId}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Member Info */}
          <div className="rounded-lg p-3 bg-gray-50 border border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold">
                {memberName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{memberName}</p>
                <p className="text-xs text-gray-500">{memberId} &middot; Date: {invoiceDate}</p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${statusBadge.class}`}>
              {statusBadge.text}
            </span>
          </div>

          {/* Invoice Type */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Invoice Type</label>
            <div className="flex flex-wrap gap-2">
              {invoiceTypes.map((t) => (
                <button
                  key={t}
                  onClick={() => setInvoiceType(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-all cursor-pointer whitespace-nowrap ${invoiceType === t ? "bg-amber-50 text-amber-700 border-amber-300" : "bg-gray-50 text-gray-600 border-gray-200 hover:text-gray-900"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Item */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Item / Service <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={item}
              onChange={(e) => { setItem(e.target.value); clearError("item"); }}
              placeholder="e.g. Premium Membership - 6 Months"
              className={`syngh-input-3d w-full px-3 py-2 text-sm ${errors.item ? "border-red-400" : ""}`}
            />
            {errors.item && <p className="text-xs text-red-500 mt-1">{errors.item}</p>}
          </div>

          {/* Quantity & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Quantity <span className="text-red-500">*</span></label>
              <input
                type="number"
                min={1}
                value={quantity || ""}
                onChange={(e) => { setQuantity(parseInt(e.target.value) || 0); clearError("quantity"); }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${errors.quantity ? "border-red-400" : ""}`}
              />
              {errors.quantity && <p className="text-xs text-red-500 mt-1">{errors.quantity}</p>}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Price (PHP) <span className="text-red-500">*</span></label>
              <input
                type="number"
                min={0}
                value={price || ""}
                onChange={(e) => { setPrice(parseInt(e.target.value) || 0); clearError("price"); }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${errors.price ? "border-red-400" : ""}`}
              />
              {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
            </div>
          </div>

          {/* Discount & Tax */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Discount (PHP)</label>
              <input
                type="number"
                min={0}
                value={discount || ""}
                onChange={(e) => setDiscount(parseInt(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Tax (PHP)</label>
              <input
                type="number"
                min={0}
                value={tax || ""}
                onChange={(e) => setTax(parseInt(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Totals */}
          <div className="rounded-lg p-4 bg-gray-50 border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Invoice Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium text-gray-900">PHP {((quantity * price)).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Discount</span>
                <span className="font-medium text-red-500">- PHP {discount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax</span>
                <span className="font-medium text-gray-900">+ PHP {tax.toLocaleString()}</span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between text-sm">
                <span className="text-gray-500 font-semibold">Total</span>
                <span className="font-bold text-gray-900">PHP {total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Paid Amount</span>
                <span className="font-medium text-green-600">PHP {paidAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Due Amount</span>
                <span className={`font-bold ${dueAmount > 0 ? "text-red-600" : "text-green-600"}`}>PHP {dueAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Paid Amount & Payment Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Paid Amount (PHP)</label>
              <input
                type="number"
                min={0}
                value={paidAmount || ""}
                onChange={(e) => { setPaidAmount(parseInt(e.target.value) || 0); clearError("paidAmount"); }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${errors.paidAmount ? "border-red-400" : ""}`}
              />
              {errors.paidAmount && <p className="text-xs text-red-500 mt-1">{errors.paidAmount}</p>}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              >
                {paymentModes.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Invoice Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional notes..."
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white z-10">
          <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-medium rounded-lg syngh-btn-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-save-line mr-1" /> Create Invoice
          </button>
        </div>
      </div>
    </div>
  );
}