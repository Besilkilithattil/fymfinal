import type { inventoryProducts } from "@/mocks/posInventory";

interface LowStockSectionProps {
  lowStockItems: typeof inventoryProducts;
  openStockModal: (type: string, product?: typeof inventoryProducts[0]) => void;
}

export default function LowStockSection({ lowStockItems, openStockModal }: LowStockSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
        <i className="ri-error-warning-line text-amber-500 text-lg" />
        <div>
          <p className="text-sm font-medium text-amber-600">{lowStockItems.length} products are below their low stock threshold</p>
          <p className="text-xs text-syngh-textMuted">These items need immediate reordering to avoid stockouts</p>
        </div>
      </div>
      <div className="syngh-table overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Category</th>
              <th className="text-right">Current</th>
              <th className="text-right">Alert</th>
              <th className="text-right">Needed</th>
              <th className="text-right">Supplier</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {lowStockItems.map((p) => (
              <tr key={p.id}>
                <td><span className="text-xs text-syngh-gold font-mono">{p.sku}</span></td>
                <td><p className="text-sm font-medium text-syngh-text">{p.name}</p></td>
                <td><span className="text-xs text-syngh-textMuted">{p.category}</span></td>
                <td className="text-right"><span className="text-sm text-syngh-danger">{p.stock}</span></td>
                <td className="text-right"><span className="text-xs text-syngh-textMuted">{p.lowStock}</span></td>
                <td className="text-right"><span className="text-sm font-medium text-syngh-warning">{p.lowStock - p.stock + 10}</span></td>
                <td className="text-right"><span className="text-xs text-syngh-textMuted">{p.supplier}</span></td>
                <td className="text-right">
                  <button
                    onClick={() => openStockModal("In", p)}
                    className="syngh-btn-primary px-3 py-1.5 text-xs"
                  >
                    <i className="ri-add-line mr-1" /> Restock
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}