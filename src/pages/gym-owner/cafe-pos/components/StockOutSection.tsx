import { stockMovements } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

interface StockOutSectionProps {
  localStockMovements: typeof stockMovements;
  allProducts: { name: string; sku: string; sellingPrice: number }[];
}

export default function StockOutSection({ localStockMovements, allProducts }: StockOutSectionProps) {
  return (
    <div className="syngh-table overflow-hidden">
      <table className="w-full">
        <thead>
          <tr>
            <th>Date</th>
            <th>Product</th>
            <th>SKU</th>
            <th>Reason</th>
            <th>Approved By</th>
            <th className="text-right">Quantity</th>
            <th className="text-right">Unit Price</th>
            <th className="text-right">Total Value</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {localStockMovements
            .filter((m) => m.type === "Out")
            .map((m) => {
              const product = allProducts.find((p) => p.name === m.product);
              return (
                <tr key={m.id}>
                  <td><span className="text-sm text-syngh-text">{m.date}</span></td>
                  <td><p className="text-sm font-medium text-syngh-text">{m.product}</p></td>
                  <td><span className="text-xs text-syngh-textMuted font-mono">{product?.sku || "—"}</span></td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      (m as any).reason === "Damaged" ? "bg-red-50 text-red-500 border border-red-200" :
                      (m as any).reason === "Expired" ? "bg-syngh-danger/10 text-syngh-danger border border-syngh-danger/20" :
                      (m as any).reason === "Internal Use" ? "bg-syngh-info/10 text-syngh-info border border-syngh-info/20" :
                      "bg-amber-50 text-amber-600 border border-amber-200"
                    }`}>
                      {(m as any).reason || "POS Sale"}
                    </span>
                  </td>
                  <td><span className="text-sm text-syngh-textMuted">{(m as any).approvedBy || "—"}</span></td>
                  <td className="text-right"><span className="text-sm font-medium text-syngh-danger">-{m.quantity}</span></td>
                  <td className="text-right">
                    <span className="text-sm text-syngh-textMuted">{product ? formatPeso(product.sellingPrice) : "—"}</span>
                  </td>
                  <td className="text-right">
                    <span className="text-sm font-medium text-syngh-gold">{product ? formatPeso(product.sellingPrice * m.quantity) : "—"}</span>
                  </td>
                  <td><span className="text-xs text-syngh-textMuted">{(m as any).notes || "—"}</span></td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}