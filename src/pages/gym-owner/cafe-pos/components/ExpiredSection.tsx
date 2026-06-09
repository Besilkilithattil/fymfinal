import { expiredProducts } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function ExpiredSection() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-4 rounded-xl bg-syngh-danger/8 border border-syngh-danger/20">
        <i className="ri-alert-line text-syngh-danger text-lg" />
        <div>
          <p className="text-sm font-medium text-syngh-danger">{expiredProducts.length} products have expired</p>
          <p className="text-xs text-syngh-textMuted">These items must be removed from shelves immediately</p>
        </div>
      </div>
      <div className="syngh-table overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Category</th>
              <th>Brand</th>
              <th className="text-right">Stock</th>
              <th>Expiry Date</th>
              <th>Days Overdue</th>
              <th>Supplier</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {expiredProducts.map((p) => {
              const daysOverdue = Math.ceil(
                (new Date("2026-05-31").getTime() - new Date(p.expiryDate).getTime()) / (1000 * 60 * 60 * 24)
              );
              return (
                <tr key={p.id}>
                  <td><span className="text-xs text-syngh-gold font-mono">{p.sku}</span></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-syngh-danger/10 border border-syngh-danger/20 flex items-center justify-center">
                        <i className="ri-alert-line text-syngh-danger text-xs" />
                      </div>
                      <p className="text-sm font-medium text-syngh-text">{p.name}</p>
                    </div>
                  </td>
                  <td><span className="text-xs text-syngh-textMuted">{p.category}</span></td>
                  <td><span className="text-xs text-syngh-textMuted">{p.brand}</span></td>
                  <td className="text-right"><span className="text-sm text-syngh-danger">{p.stock}</span></td>
                  <td><span className="text-xs text-syngh-danger">{p.expiryDate}</span></td>
                  <td><span className="text-xs text-syngh-danger font-medium">{daysOverdue} days</span></td>
                  <td><span className="text-xs text-syngh-textMuted">{p.supplier}</span></td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button className="syngh-btn-icon w-7 h-7 text-syngh-danger" title="Dispose">
                        <i className="ri-delete-bin-line text-xs" />
                      </button>
                      <button className="syngh-btn-icon w-7 h-7" title="Return to Supplier">
                        <i className="ri-truck-line text-xs" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}