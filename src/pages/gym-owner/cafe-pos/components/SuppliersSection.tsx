import { suppliers } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

interface SuppliersSectionProps {
  allProducts: { name: string; supplier: string; stock: number; purchasePrice: number }[];
}

export default function SuppliersSection({ allProducts }: SuppliersSectionProps) {
  return (
    <div className="syngh-table overflow-hidden">
      <table className="w-full">
        <thead>
          <tr>
            <th>Supplier</th>
            <th>Contact Person</th>
            <th>Mobile</th>
            <th>Email</th>
            <th>Address</th>
            <th className="text-right">Products</th>
            <th className="text-right">Total Value</th>
            <th>Status</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((s) => {
            const supplierProducts = allProducts.filter((p) => p.supplier === s.name);
            const supplierValue = supplierProducts.reduce((sum, p) => sum + p.stock * p.purchasePrice, 0);
            return (
              <tr key={s.id}>
                <td><p className="text-sm font-medium text-syngh-text">{s.name}</p></td>
                <td><span className="text-sm text-syngh-textMuted">{s.contact}</span></td>
                <td><span className="text-sm text-syngh-textMuted">{s.mobile}</span></td>
                <td><span className="text-sm text-syngh-textMuted">{s.email}</span></td>
                <td><span className="text-sm text-syngh-textMuted">{s.address}</span></td>
                <td className="text-right"><span className="text-sm text-syngh-text">{s.totalProducts}</span></td>
                <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(supplierValue)}</span></td>
                <td>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-success/10 text-syngh-success">
                    {s.status}
                  </span>
                </td>
                <td className="text-right">
                  <button className="syngh-btn-icon view w-7 h-7">
                    <i className="ri-eye-line text-xs" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}