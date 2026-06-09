import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import ExportActions from "@/components/feature/ExportActions";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { inventoryProducts, stockMovements, suppliers, purchaseHistory, posSalesHistory } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const inventoryTabs = [
  { id: "products", label: "Product List" },
  { id: "categories", label: "Product Category" },
  { id: "stock-in", label: "Stock In" },
  { id: "stock-out", label: "Stock Out" },
  { id: "low-stock", label: "Low Stock Alert" },
  { id: "suppliers", label: "Supplier" },
  { id: "purchase", label: "Purchase History" },
  { id: "reports", label: "Reports" },
];

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState("products");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<typeof inventoryProducts[0] | null>(null);
  const [showStockModal, setShowStockModal] = useState(false);
  const [stockType, setStockType] = useState("In");

  const filteredProducts = inventoryProducts.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const lowStock = inventoryProducts.filter((p) => p.stock <= p.lowStock);
  const totalStockValue = inventoryProducts.reduce((sum, p) => sum + p.stock * p.sellingPrice, 0);
  const totalProducts = inventoryProducts.length;
  const totalCategories = [...new Set(inventoryProducts.map((p) => p.category))].length;

  const statusStyles: Record<string, string> = {
    Active: "bg-syngh-success/10 text-syngh-success",
    "Low Stock": "bg-syngh-warning/10 text-syngh-warning",
    Inactive: "bg-syngh-danger/10 text-syngh-danger",
  };

  return (
    <GymOwnerLayout title="Inventory" subtitle="Products, stock and suppliers" headerActions={
      <div className="flex items-center gap-2">
        <ExportActions moduleName="Inventory" recordName="Inventory Report" data={filteredProducts as unknown as Record<string, unknown>[]} fileName="inventory_report" variant="btn" />
        <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all">
          <i className="ri-add-line" /> Add Product
        </button>
      </div>
    }>

      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard title="Total Products" value={totalProducts} icon="ri-archive-line" color="gold" />
          <DashboardCard title="Categories" value={totalCategories} icon="ri-apps-line" color="success" />
          <DashboardCard title="Stock Value" value={formatPeso(totalStockValue)} icon="ri-wallet-line" color="warning" />
          <DashboardCard title="Low Stock Alert" value={lowStock.length} icon="ri-error-warning-line" color="danger" />
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {inventoryTabs.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-3 py-2 rounded-lg text-sm transition-all ${
                  activeTab === tab.id ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                }`}>{tab.label}</button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full" />
            </div>
          </div>
        </div>

        {activeTab === "products" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Image</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">SKU</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Product</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Brand</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Purchase</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Selling</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Stock</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Low Alert</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                    <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="w-10 h-10 rounded-lg bg-syngh-bg border border-syngh-border flex items-center justify-center">
                          <i className="ri-archive-line text-syngh-gold text-sm" />
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{p.sku}</span></td>
                      <td className="px-4 py-3"><p className="text-sm font-medium text-white whitespace-nowrap">{p.name}</p></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{p.category}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{p.brand}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{formatPeso(p.purchasePrice)}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-white whitespace-nowrap">{formatPeso(p.sellingPrice)}</span></td>
                      <td className="px-4 py-3 text-right"><span className={`text-sm whitespace-nowrap ${p.stock <= p.lowStock ? "text-syngh-danger" : "text-white"}`}>{p.stock}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{p.lowStock}</span></td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[p.status]}`}>{p.status}</span></td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => { setSelectedProduct(p); setShowEditModal(true); }} className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors text-xs">
                            <i className="ri-edit-line" />
                          </button>
                          <button onClick={() => { setSelectedProduct(p); setStockType("In"); setShowStockModal(true); }} className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-success transition-colors text-xs">
                            <i className="ri-add-line" />
                          </button>
                          <button onClick={() => { setSelectedProduct(p); setStockType("Out"); setShowStockModal(true); }} className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-danger transition-colors text-xs">
                            <i className="ri-subtract-line" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "categories" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...new Set(inventoryProducts.map((p) => p.category))].map((cat) => {
              const catProducts = inventoryProducts.filter((p) => p.category === cat);
              const catValue = catProducts.reduce((s, p) => s + p.stock * p.sellingPrice, 0);
              return (
                <div key={cat} className="bg-syngh-card border border-syngh-border rounded-lg p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
                      <i className="ri-archive-line text-syngh-gold text-lg" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{cat}</h3>
                      <p className="text-xs text-syngh-textMuted">{catProducts.length} products</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">Total Stock</span><span className="text-xs text-white">{catProducts.reduce((s, p) => s + p.stock, 0)}</span></div>
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">Stock Value</span><span className="text-xs text-syngh-gold">{formatPeso(catValue)}</span></div>
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">Low Stock</span><span className="text-xs text-syngh-danger">{catProducts.filter((p) => p.stock <= p.lowStock).length}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "stock-in" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Product</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Reference</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Supplier</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Added By</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {stockMovements.filter((m) => m.type === "In").map((m) => (
                    <tr key={m.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{m.date}</span></td>
                      <td className="px-4 py-3"><p className="text-sm font-medium text-white whitespace-nowrap">{m.product}</p></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{m.reference}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{m.supplier}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">Carlos Reyes</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-syngh-success whitespace-nowrap">+{m.quantity}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "stock-out" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Product</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Reference</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {stockMovements.filter((m) => m.type === "Out").map((m) => (
                    <tr key={m.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{m.date}</span></td>
                      <td className="px-4 py-3"><p className="text-sm font-medium text-white whitespace-nowrap">{m.product}</p></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{m.reference}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-syngh-danger whitespace-nowrap">-{m.quantity}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "low-stock" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">SKU</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Product</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Current</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Alert</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Needed</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Supplier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {lowStock.map((p) => (
                    <tr key={p.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{p.sku}</span></td>
                      <td className="px-4 py-3"><p className="text-sm font-medium text-white whitespace-nowrap">{p.name}</p></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{p.category}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-syngh-danger whitespace-nowrap">{p.stock}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{p.lowStock}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm font-medium text-syngh-warning whitespace-nowrap">{p.lowStock - p.stock + 10}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{p.supplier}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "suppliers" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Supplier</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Contact</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Mobile</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Email</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Address</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Products</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {suppliers.map((s) => (
                    <tr key={s.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><p className="text-sm font-medium text-white whitespace-nowrap">{s.name}</p></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{s.contact}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{s.mobile}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{s.email}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{s.address}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-white whitespace-nowrap">{s.totalProducts}</span></td>
                      <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-syngh-success/10 text-syngh-success">{s.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "purchase" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">PO No</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Supplier</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Total</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Items</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {purchaseHistory.map((p) => (
                    <tr key={p.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{p.poNo}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-white whitespace-nowrap">{p.supplier}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{p.date}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm font-medium text-syngh-gold whitespace-nowrap">{formatPeso(p.total)}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-white whitespace-nowrap">{p.items}</span></td>
                      <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-syngh-success/10 text-syngh-success">{p.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "reports" && (
          <div className="space-y-6">
            <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
                <div>
                  <label className="text-xs text-syngh-textMuted mb-1 block">From Date</label>
                  <input type="date" className="w-full px-3 py-2 syngh-input-3d text-sm" />
                </div>
                <div>
                  <label className="text-xs text-syngh-textMuted mb-1 block">To Date</label>
                  <input type="date" className="w-full px-3 py-2 syngh-input-3d text-sm" />
                </div>
                <div>
                  <label className="text-xs text-syngh-textMuted mb-1 block">Category</label>
                  <select className="w-full px-3 py-2 syngh-input-3d text-sm">
                    <option>All Categories</option>
                    <option>Protein Shakes</option>
                    <option>Coffee</option>
                    <option>Supplements</option>
                    <option>Gym Accessories</option>
                    <option>Apparel</option>
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <button className="flex-1 py-2 bg-syngh-gold text-syngh-bg text-sm font-medium rounded-lg hover:bg-syngh-goldDark transition-colors"><i className="ri-filter-3-line mr-1" /> Generate</button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-syngh-gold">Daily Sales</h3>
                  <i className="ri-bar-chart-line text-syngh-gold" />
                </div>
                <p className="text-2xl font-bold text-white">{formatPeso(18500)}</p>
                <p className="text-xs text-syngh-textMuted mt-1">Today</p>
              </div>
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-syngh-gold">Monthly Sales</h3>
                  <i className="ri-bar-chart-line text-syngh-gold" />
                </div>
                <p className="text-2xl font-bold text-white">{formatPeso(385000)}</p>
                <p className="text-xs text-syngh-textMuted mt-1">June 2026</p>
              </div>
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-syngh-gold">Category Sales</h3>
                  <i className="ri-pie-chart-line text-syngh-gold" />
                </div>
                <p className="text-2xl font-bold text-white">Protein</p>
                <p className="text-xs text-syngh-textMuted mt-1">Top category</p>
              </div>
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-syngh-gold">Top Product</h3>
                  <i className="ri-trophy-line text-syngh-gold" />
                </div>
                <p className="text-2xl font-bold text-white">Whey Protein</p>
                <p className="text-xs text-syngh-textMuted mt-1">12 units sold</p>
              </div>
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-syngh-gold">Profit Margin</h3>
                  <i className="ri-line-chart-line text-syngh-gold" />
                </div>
                <p className="text-2xl font-bold text-syngh-success">42%</p>
                <p className="text-xs text-syngh-textMuted mt-1">Average margin</p>
              </div>
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-syngh-gold">Transactions</h3>
                  <i className="ri-file-list-3-line text-syngh-gold" />
                </div>
                <p className="text-2xl font-bold text-white">28</p>
                <p className="text-xs text-syngh-textMuted mt-1">Today</p>
              </div>
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-syngh-gold">Avg Order Value</h3>
                  <i className="ri-calculator-line text-syngh-gold" />
                </div>
                <p className="text-2xl font-bold text-white">{formatPeso(661)}</p>
                <p className="text-xs text-syngh-textMuted mt-1">Per transaction</p>
              </div>
              <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-syngh-gold">Inventory Value</h3>
                  <i className="ri-wallet-line text-syngh-gold" />
                </div>
                <p className="text-2xl font-bold text-white">{formatPeso(250000)}</p>
                <p className="text-xs text-syngh-textMuted mt-1">Current stock</p>
              </div>
            </div>
            <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-syngh-border">
                <h3 className="text-sm font-semibold text-white">Recent POS Transactions</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                    <tr>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Receipt</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Time</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Type</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Sold By</th>
                      <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Items</th>
                      <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Total</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-syngh-border">
                    {posSalesHistory.map((s) => (
                      <tr key={s.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                        <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{s.receiptNo}</span></td>
                        <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{s.date}</span></td>
                        <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{s.time}</span></td>
                        <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-syngh-gold/10 text-syngh-gold">{s.type}</span></td>
                        <td className="px-4 py-3"><span className="text-sm text-white whitespace-nowrap">{s.member || "-"}</span></td>
                        <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">Marco Garcia</span></td>
                        <td className="px-4 py-3 text-right"><span className="text-sm text-white whitespace-nowrap">{s.items}</span></td>
                        <td className="px-4 py-3 text-right"><span className="text-sm font-medium text-syngh-gold whitespace-nowrap">{formatPeso(s.total)}</span></td>
                        <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{s.paymentMode}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Add Product</h2>
              <button onClick={() => setShowAddModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Product Name</label>
                <input type="text" placeholder="Enter product name" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">SKU</label>
                <input type="text" placeholder="PRD-XXX-001" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Category</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>Protein Shakes</option>
                  <option>Coffee</option>
                  <option>Healthy Meals</option>
                  <option>Supplements</option>
                  <option>Gym Accessories</option>
                  <option>Apparel</option>
                  <option>Pre Workout</option>
                  <option>Creatine</option>
                  <option>Vitamins</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Brand</label>
                <input type="text" placeholder="Brand name" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Supplier</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>ON Distributor</option>
                  <option>Gold Brew Co</option>
                  <option>Gold Kitchen</option>
                  <option>Quest PH</option>
                  <option>MuscleTech PH</option>
                  <option>Harbinger PH</option>
                  <option>BlenderBottle PH</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Description</label>
                <textarea placeholder="Product description..." rows={3} className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark resize-none" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Purchase Price</label>
                <input type="number" placeholder="0.00" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Selling Price</label>
                <input type="number" placeholder="0.00" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Tax %</label>
                <input type="number" placeholder="12" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Opening Stock</label>
                <input type="number" placeholder="0" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Low Stock Alert</label>
                <input type="number" placeholder="10" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Barcode</label>
                <input type="text" placeholder="Barcode number" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Expiry Date</label>
                <input type="date" className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Cancel</button>
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">Add Product</button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Edit Product</h2>
              <button onClick={() => setShowEditModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Product Name</label>
                <input type="text" defaultValue={selectedProduct.name} className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-2">Selling Price</label>
                  <input type="number" defaultValue={selectedProduct.sellingPrice} className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-2">Low Stock Alert</label>
                  <input type="number" defaultValue={selectedProduct.lowStock} className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-2">Stock</label>
                  <input type="number" defaultValue={selectedProduct.stock} className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-2">Status</label>
                  <select defaultValue={selectedProduct.status} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Low Stock</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowEditModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Cancel</button>
              <button onClick={() => setShowEditModal(false)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {showStockModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Stock {stockType}</h2>
              <button onClick={() => setShowStockModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                <p className="text-sm text-white font-medium">{selectedProduct.name}</p>
                <p className="text-xs text-syngh-textMuted">Current stock: {selectedProduct.stock} | SKU: {selectedProduct.sku}</p>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Quantity</label>
                <input type="number" placeholder="0" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Reference</label>
                <input type="text" placeholder="e.g. PO-2026-001 or Sale" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Date</label>
                <input type="date" className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowStockModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Cancel</button>
              <button onClick={() => setShowStockModal(false)} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${stockType === "In" ? "bg-syngh-success text-white hover:bg-syngh-success/80" : "bg-syngh-danger text-white hover:bg-syngh-danger/80"}`}>Stock {stockType}</button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}