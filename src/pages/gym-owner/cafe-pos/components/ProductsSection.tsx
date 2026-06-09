import type { inventoryProducts } from "@/mocks/posInventory";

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

interface ProductsSectionProps {
  filteredProducts: typeof inventoryProducts;
  openMenuId: number | null;
  setOpenMenuId: (id: number | null) => void;
  menuRef: React.RefObject<HTMLDivElement | null>;
  handleToggleStatus: (product: typeof inventoryProducts[0]) => void;
  openStockModal: (type: string, product?: typeof inventoryProducts[0]) => void;
  setSelectedProduct: (p: typeof inventoryProducts[0] | null) => void;
  setShowProductDetail: (v: boolean) => void;
  showToast: (msg: string) => void;
}

export default function ProductsSection({
  filteredProducts,
  openMenuId,
  setOpenMenuId,
  menuRef,
  handleToggleStatus,
  openStockModal,
  setSelectedProduct,
  setShowProductDetail,
  showToast,
}: ProductsSectionProps) {
  return (
    <div className="syngh-table overflow-x-auto">
      <table className="w-full min-w-[900px]">
        <thead>
          <tr>
            <th>SKU</th>
            <th>Product</th>
            <th>Category</th>
            <th>Brand</th>
            <th className="text-right">Purchase</th>
            <th className="text-right">Selling</th>
            <th className="text-right">Tax</th>
            <th className="text-right">Stock</th>
            <th className="text-right">Low Limit</th>
            <th>Status</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredProducts.map((p) => (
            <tr key={p.id}>
              <td>
                <span className="text-xs font-mono text-syngh-textMuted">{p.sku}</span>
              </td>
              <td>
                <div className="flex items-center gap-2">
                  <div>
                    <p className="text-sm font-medium text-syngh-text">{p.name}</p>
                    <p className="text-xs text-syngh-textMuted">{p.barcode}</p>
                  </div>
                </div>
              </td>
              <td>
                <span className="text-xs text-syngh-textMuted">{p.category}</span>
              </td>
              <td>
                <span className="text-xs text-syngh-textMuted">{p.brand}</span>
              </td>
              <td className="text-right">
                <span className="text-sm text-syngh-textMuted">{formatPeso(p.purchasePrice)}</span>
              </td>
              <td className="text-right">
                <span className="text-sm font-medium text-syngh-text">{formatPeso(p.sellingPrice)}</span>
              </td>
              <td className="text-right">
                <span className="text-xs text-syngh-textMuted">{p.tax}%</span>
              </td>
              <td className="text-right">
                <span className={`text-sm font-medium ${p.stock <= p.lowStock ? "text-syngh-danger" : "text-syngh-text"}`}>
                  {p.stock}
                </span>
              </td>
              <td className="text-right">
                <span className="text-xs text-syngh-textMuted">{p.lowStock}</span>
              </td>
              <td>
                <button
                  onClick={() => handleToggleStatus(p)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                    p.status === "Active" ? "bg-syngh-success" : "bg-gray-300"
                  }`}
                  aria-pressed={p.status === "Active"}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200 ${
                      p.status === "Active" ? "translate-x-[18px]" : "translate-x-[2px]"
                    }`}
                  />
                </button>
              </td>
              <td className="text-right">
                <div className="relative inline-block" ref={menuRef}>
                  <button
                    onClick={() => setOpenMenuId(openMenuId === p.id ? null : p.id)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-syngh-bg transition-colors cursor-pointer"
                    title="More"
                  >
                    <i className="ri-more-fill text-syngh-textMuted" />
                  </button>
                  {openMenuId === p.id && (
                    <div className="absolute right-0 mt-1 w-36 bg-white border border-syngh-border rounded-lg shadow-lg z-50 py-1">
                      <button
                        onClick={() => { setSelectedProduct(p); setShowProductDetail(true); setOpenMenuId(null); }}
                        className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2 cursor-pointer"
                      >
                        <i className="ri-eye-line text-syngh-textMuted" /> View
                      </button>
                      <button
                        onClick={() => { openStockModal("In", p); setOpenMenuId(null); }}
                        className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2 cursor-pointer"
                      >
                        <i className="ri-pencil-line text-syngh-textMuted" /> Edit
                      </button>
                      <button
                        onClick={() => { setOpenMenuId(null); showToast(`Delete ${p.name} — not implemented in demo`); }}
                        className="w-full text-left px-3 py-2 text-sm text-syngh-danger hover:bg-syngh-bg flex items-center gap-2 cursor-pointer"
                      >
                        <i className="ri-delete-bin-line text-syngh-danger" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}