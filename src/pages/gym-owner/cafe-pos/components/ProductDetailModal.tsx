import type { inventoryProducts } from "@/mocks/posInventory";
import type { stockMovements } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const statusStyles: Record<string, string> = {
  Active: "bg-syngh-success/10 text-syngh-success",
  "Low Stock": "bg-amber-50 text-amber-600",
  Inactive: "bg-gray-100 text-gray-500",
  Expired: "bg-syngh-danger/10 text-syngh-danger",
};

interface ProductDetailModalProps {
  show: boolean;
  onClose: () => void;
  selectedProduct: typeof inventoryProducts[0] | null;
  localStockMovements: typeof stockMovements;
  openStockModal: (type: string, product?: typeof inventoryProducts[0]) => void;
}

export default function ProductDetailModal({ show, onClose, selectedProduct, localStockMovements, openStockModal }: ProductDetailModalProps) {
  if (!show || !selectedProduct) return null;
  const p = selectedProduct;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-syngh-text">Product Details</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
            <i className="ri-close-line text-xl" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Product Name</p>
            <p className="text-sm font-medium text-syngh-text">{p.name}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">SKU</p>
            <p className="text-sm font-medium text-syngh-text font-mono">{p.sku}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Barcode</p>
            <p className="text-sm font-medium text-syngh-text font-mono">{p.barcode}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Category</p>
            <p className="text-sm font-medium text-syngh-text">{p.category}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Brand</p>
            <p className="text-sm font-medium text-syngh-text">{p.brand}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Supplier</p>
            <p className="text-sm font-medium text-syngh-text">{p.supplier}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Purchase Cost</p>
            <p className="text-sm font-medium text-syngh-text">{formatPeso(p.purchasePrice)}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Selling Price</p>
            <p className="text-sm font-medium text-syngh-gold">{formatPeso(p.sellingPrice)}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Tax</p>
            <p className="text-sm font-medium text-syngh-text">{p.tax}%</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Profit Margin</p>
            <p className="text-sm font-medium text-syngh-success">
              {Math.round(((p.sellingPrice - p.purchasePrice) / p.sellingPrice) * 100)}%
            </p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Current Stock</p>
            <p className={`text-sm font-medium ${p.stock <= p.lowStock ? "text-syngh-danger" : "text-syngh-text"}`}>
              {p.stock}
            </p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Low Stock Limit</p>
            <p className="text-sm font-medium text-syngh-text">{p.lowStock}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Expiry Date</p>
            <p className="text-sm font-medium text-syngh-text">{p.expiryDate || "—"}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
            <p className="text-xs text-syngh-textMuted mb-1">Status</p>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusStyles[p.status]}`}>
              {p.status}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-syngh-text mb-3 flex items-center gap-2">
            <i className="ri-file-list-line text-syngh-gold" /> Purchase History
          </h4>
          <div className="syngh-table overflow-x-auto">
            <table className="w-full min-w-[400px]">
              <thead>
                <tr>
                  <th className="text-left">Date</th>
                  <th className="text-left">Reference</th>
                  <th className="text-left">Supplier</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Unit Cost</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {localStockMovements
                  .filter((m) => m.type === "In" && m.product === p.name)
                  .map((m) => {
                    const unitCost = (m as any).purchasePrice || p.purchasePrice || 0;
                    return (
                      <tr key={m.id}>
                        <td><span className="text-sm text-syngh-text">{m.date}</span></td>
                        <td><span className="text-xs text-syngh-gold font-mono">{m.reference}</span></td>
                        <td><span className="text-sm text-syngh-textMuted">{m.supplier}</span></td>
                        <td className="text-right"><span className="text-sm font-medium text-syngh-success">+{m.quantity}</span></td>
                        <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(unitCost)}</span></td>
                        <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(unitCost * m.quantity)}</span></td>
                      </tr>
                    );
                  })}
                {localStockMovements.filter((m) => m.type === "In" && m.product === p.name).length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-sm text-syngh-textMuted">
                      No purchase history found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-syngh-border flex gap-3">
          <button onClick={() => { onClose(); openStockModal("In", p); }} className="flex-1 py-2 text-sm bg-syngh-success text-white rounded-lg">
            <i className="ri-add-line mr-1" /> Stock In
          </button>
          <button onClick={() => { onClose(); openStockModal("Out", p); }} className="flex-1 py-2 text-sm bg-syngh-danger text-white rounded-lg">
            <i className="ri-subtract-line mr-1" /> Stock Out
          </button>
        </div>
      </div>
    </div>
  );
}