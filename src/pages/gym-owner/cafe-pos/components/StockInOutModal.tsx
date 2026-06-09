import { useState } from "react";
import { suppliers } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const stockOutReasons = [
  "Damaged",
  "Expired",
  "Internal Use",
  "Adjustment",
  "POS Sale",
  "Return to Supplier",
];

const staffList = [
  "Receptionist Lisa",
  "Coach Mark",
  "Coach Anna",
  "Coach John",
  "Manager Ryan",
  "Carlos Reyes",
];

interface StockInOutModalProps {
  show: boolean;
  onClose: () => void;
  type: string;
  selectedProduct: { name: string; supplier: string; purchasePrice: number; id: number } | null;
  allProducts: { id: number; name: string; sku: string; stock: number; purchasePrice: number }[];
  onStockInSave: (data: {
    supplier: string;
    ref: string;
    date: string;
    notes: string;
    file: string | null;
    items: { productId: number; productName: string; qty: number; purchasePrice: number }[];
  }) => void;
  onStockOutSave: (data: {
    product: string;
    qty: number;
    reason: string;
    approvedBy: string;
    date: string;
    notes: string;
  }) => void;
}

export default function StockInOutModal({
  show,
  onClose,
  type,
  selectedProduct,
  allProducts,
  onStockInSave,
  onStockOutSave,
}: StockInOutModalProps) {
  const [items, setItems] = useState<{ productId: number; productName: string; qty: number; purchasePrice: number }[]>(
    selectedProduct ? [{ productId: selectedProduct.id, productName: selectedProduct.name, qty: 1, purchasePrice: selectedProduct.purchasePrice }] : []
  );
  const [supplier, setSupplier] = useState(selectedProduct?.supplier || "");
  const [ref, setRef] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const [dropdown, setDropdown] = useState("");

  const [stockOutProduct, setStockOutProduct] = useState(selectedProduct?.name || "");
  const [stockOutQty, setStockOutQty] = useState("");
  const [stockOutReason, setStockOutReason] = useState("Damaged");
  const [stockOutApprovedBy, setStockOutApprovedBy] = useState("Receptionist Lisa");
  const [stockOutNotes, setStockOutNotes] = useState("");
  const [stockOutDate, setStockOutDate] = useState(new Date().toISOString().split("T")[0]);

  if (!show) return null;

  const addItem = () => {
    if (!dropdown) return;
    const product = allProducts.find((p) => p.name === dropdown);
    if (!product) return;
    const exists = items.find((i) => i.productId === product.id);
    if (exists) return;
    setItems((prev) => [...prev, { productId: product.id, productName: product.name, qty: 1, purchasePrice: product.purchasePrice }]);
    setDropdown("");
  };

  const removeItem = (id: number) => setItems((prev) => prev.filter((i) => i.productId !== id));
  const updateItem = (id: number, field: "qty" | "purchasePrice", val: number) =>
    setItems((prev) => prev.map((i) => (i.productId === id ? { ...i, [field]: val } : i)));

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f.name);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-lg max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-syngh-text">
            {type === "In" ? "Stock In Invoice" : "Stock Out"}
            {selectedProduct && `: ${selectedProduct.name}`}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
            <i className="ri-close-line text-xl" />
          </button>
        </div>

        {type === "In" ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Supplier</label>
              <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className="w-full px-3 py-2.5 syngh-input-3d text-sm">
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Reference No</label>
              <input type="text" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. PO-2026-001" className="w-full px-3 py-2.5 syngh-input-3d text-sm" />
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2.5 syngh-input-3d text-sm" />
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Invoice Upload</label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer syngh-btn-secondary px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 w-fit">
                  <i className="ri-upload-line" />
                  {file ? "Change File" : "Upload Invoice"}
                  <input type="file" accept=".pdf,.jpg,.png" className="hidden" onChange={handleFile} />
                </label>
                {file && (
                  <span className="text-xs text-syngh-gold flex items-center gap-1">
                    <i className="ri-file-pdf-line" /> {file}
                    <button onClick={() => setFile(null)} className="text-syngh-danger ml-1"><i className="ri-close-line" /></button>
                  </span>
                )}
              </div>
              <p className="text-[10px] text-syngh-textMuted mt-1">PDF, JPG, PNG — max 10MB</p>
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Add Products</label>
              <div className="flex gap-2">
                <select value={dropdown} onChange={(e) => setDropdown(e.target.value)} className="flex-1 px-3 py-2.5 syngh-input-3d text-sm">
                  <option value="">Select a product</option>
                  {allProducts.map((p) => (
                    <option key={p.id} value={p.name}>{p.name} ({p.sku}) — Stock: {p.stock}</option>
                  ))}
                </select>
                <button onClick={addItem} className="px-3 py-2.5 syngh-btn-primary text-xs font-bold whitespace-nowrap"><i className="ri-add-line mr-1" /> Add</button>
              </div>
            </div>
            {items.length > 0 && (
              <div className="syngh-table overflow-x-auto border border-syngh-border rounded-lg">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left">Product</th>
                      <th className="text-right">Qty</th>
                      <th className="text-right">Unit Cost</th>
                      <th className="text-right">Line Total</th>
                      <th className="text-center"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.productId}>
                        <td><p className="text-sm font-medium text-syngh-text">{item.productName}</p></td>
                        <td className="text-right">
                          <input type="number" value={item.qty} onChange={(e) => updateItem(item.productId, "qty", Number(e.target.value))} className="w-16 px-2 py-1 syngh-input-3d text-sm text-right" min={1} />
                        </td>
                        <td className="text-right">
                          <input type="number" value={item.purchasePrice} onChange={(e) => updateItem(item.productId, "purchasePrice", Number(e.target.value))} className="w-24 px-2 py-1 syngh-input-3d text-sm text-right" min={0} />
                        </td>
                        <td className="text-right">
                          <span className="text-sm font-medium text-syngh-gold">{formatPeso(item.qty * item.purchasePrice)}</span>
                        </td>
                        <td className="text-center">
                          <button onClick={() => removeItem(item.productId)} className="w-6 h-6 flex items-center justify-center text-syngh-danger hover:text-syngh-danger/80 cursor-pointer"><i className="ri-close-line text-sm" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {items.length > 0 && (
              <div className="p-3 rounded-xl bg-syngh-gold/8 border border-syngh-gold/20 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-syngh-text">Invoice Total</span>
                <span className="text-sm font-bold text-syngh-gold">{formatPeso(items.reduce((sum, i) => sum + i.qty * i.purchasePrice, 0))}</span>
              </div>
            )}
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." className="w-full px-3 py-2.5 syngh-input-3d text-sm" rows={2} maxLength={500} />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Select Product</label>
              <select value={stockOutProduct} onChange={(e) => setStockOutProduct(e.target.value)} className="w-full px-3 py-2.5 syngh-input-3d text-sm">
                <option value="">Select a product</option>
                {allProducts.map((p) => (
                  <option key={p.id} value={p.name}>{p.name} ({p.sku}) — Stock: {p.stock}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Quantity</label>
              <input type="number" value={stockOutQty} onChange={(e) => setStockOutQty(e.target.value)} placeholder="Enter quantity" className="w-full px-3 py-2.5 syngh-input-3d text-sm" min={1} />
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Reason</label>
              <div className="grid grid-cols-2 gap-2">
                {stockOutReasons.map((reason) => (
                  <button key={reason} onClick={() => setStockOutReason(reason)} className={`px-3 py-2.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${stockOutReason === reason ? "bg-syngh-gold text-white border border-syngh-gold" : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"}`}>
                    {reason}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Approved By</label>
              <select value={stockOutApprovedBy} onChange={(e) => setStockOutApprovedBy(e.target.value)} className="w-full px-3 py-2.5 syngh-input-3d text-sm">
                {staffList.map((staff) => (
                  <option key={staff} value={staff}>{staff}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Date</label>
              <input type="date" value={stockOutDate} onChange={(e) => setStockOutDate(e.target.value)} className="w-full px-3 py-2.5 syngh-input-3d text-sm" />
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Notes</label>
              <textarea value={stockOutNotes} onChange={(e) => setStockOutNotes(e.target.value)} placeholder="Optional notes..." className="w-full px-3 py-2.5 syngh-input-3d text-sm" rows={2} maxLength={500} />
            </div>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2.5 text-sm text-syngh-textMuted border border-syngh-border rounded-xl font-semibold">Cancel</button>
          <button
            onClick={() => {
              if (type === "In") {
                onStockInSave({ supplier, ref, date, notes, file, items });
              } else {
                onStockOutSave({
                  product: stockOutProduct,
                  qty: Number(stockOutQty),
                  reason: stockOutReason,
                  approvedBy: stockOutApprovedBy,
                  date: stockOutDate,
                  notes: stockOutNotes,
                });
              }
            }}
            className={`px-4 py-2.5 text-sm font-bold rounded-xl text-white ${type === "In" ? "bg-syngh-success hover:bg-syngh-success/80" : "bg-syngh-danger hover:bg-syngh-danger/80"}`}
          >
            {type === "In" ? "Save Invoice" : "Remove Stock"}
          </button>
        </div>
      </div>
    </div>
  );
}