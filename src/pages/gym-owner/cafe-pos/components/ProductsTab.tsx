import { useState, useEffect, useRef, useCallback } from "react";
import { posProducts, posCategories, inventoryProducts, suppliers } from "@/mocks/posInventory";

const formatPeso = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);

type Product = {
  id: number;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  brand: string;
  purchasePrice: number;
  sellingPrice: number;
  tax: number;
  stock: number;
  lowStock: number;
  status: string;
  expiryDate: string;
  supplier: string;
  image?: string;
  size?: string;
};

const defaultProduct: Omit<Product, "id"> = {
  sku: "",
  barcode: "",
  name: "",
  category: "Coffee",
  brand: "",
  purchasePrice: 0,
  sellingPrice: 0,
  tax: 12,
  stock: 0,
  lowStock: 10,
  status: "Active",
  expiryDate: "",
  supplier: "",
  image: "",
  size: "",
};

const statusStyles: Record<string, string> = {
  Active: "bg-syngh-success/10 text-syngh-success border border-syngh-success/20",
  "Low Stock": "bg-amber-50 text-amber-600 border border-amber-200",
  Inactive: "bg-gray-100 text-gray-500 border border-gray-200",
  Expired: "bg-syngh-danger/10 text-syngh-danger border border-syngh-danger/20",
};

export default function ProductsTab() {
  const [products, setProducts] = useState<Product[]>(
    inventoryProducts.map((p) => ({ ...p, image: posProducts.find((pp) => pp.name === p.name)?.image || "" }))
  );
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<Omit<Product, "id">>(defaultProduct);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState<Product | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "danger" } | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  const closeMenu = useCallback(() => {
    setMenuOpenId(null);
    setMenuPosition(null);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    const handleScroll = () => closeMenu();
    const handleResize = () => closeMenu();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };

    if (menuOpenId !== null) {
      document.addEventListener("mousedown", handleClick);
      document.addEventListener("scroll", handleScroll, true);
      window.addEventListener("resize", handleResize);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpenId, closeMenu]);

  const showToast = (msg: string, type: "success" | "danger" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const categories = [...new Set(inventoryProducts.map((p) => p.category))];

  const filtered = products.filter((p) => {
    const matchCat = categoryFilter === "all" || p.category === categoryFilter;
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const matchSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.size || "").toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchStatus && matchSearch;
  });

  const openAdd = () => {
    setEditingProduct(null);
    setForm(defaultProduct);
    setImagePreview("");
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setForm({ ...p });
    setImagePreview(p.image || "");
    setShowModal(true);
    closeMenu();
  };

  const openView = (p: Product) => {
    setViewProduct(p);
    closeMenu();
  };

  const openDelete = (p: Product) => {
    setDeleteProduct(p);
    closeMenu();
  };

  const handleSave = () => {
    if (!form.name || !form.sku) {
      showToast("Product Name and SKU are required.", "danger");
      return;
    }
    if (editingProduct) {
      setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? { ...editingProduct, ...form, image: imagePreview } : p)));
      showToast(`"${form.name}" updated successfully.`);
    } else {
      const newId = Math.max(...products.map((p) => p.id)) + 1;
      setProducts((prev) => [...prev, { id: newId, ...form, image: imagePreview }]);
      showToast(`"${form.name}" added to product list.`);
    }
    setShowModal(false);
  };

  const handleDeactivate = (p: Product) => {
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, status: x.status === "Inactive" ? "Active" : "Inactive" } : x))
    );
    showToast(`"${p.name}" ${p.status === "Inactive" ? "activated" : "deactivated"}.`);
    setShowDeactivateConfirm(null);
  };

  const handleDelete = (p: Product) => {
    setProducts((prev) => prev.filter((x) => x.id !== p.id));
    showToast(`"${p.name}" deleted successfully.`, "danger");
    setDeleteProduct(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const profitMargin = (p: Product) =>
    p.sellingPrice > 0
      ? Math.round(((p.sellingPrice - p.purchasePrice) / p.sellingPrice) * 100)
      : 0;

  const toggleMenu = (id: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (menuOpenId === id) {
      closeMenu();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const dropdownWidth = 176;
    let left = rect.right - dropdownWidth;
    let top = rect.bottom + 4;
    if (left < 8) left = 8;
    if (left + dropdownWidth > window.innerWidth - 8) left = window.innerWidth - dropdownWidth - 8;
    if (top + 200 > window.innerHeight - 8) {
      top = rect.top - 200;
    }
    setMenuPosition({ top, left });
    setMenuOpenId(id);
  };

  const activeProduct = menuOpenId !== null ? filtered.find((p) => p.id === menuOpenId) || null : null;

  return (
    <div className="space-y-4">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-[70] flex items-center gap-2 px-4 py-3 rounded-xl border text-sm shadow-lg ${
            toast.type === "success"
              ? "bg-white border-green-200 text-green-700"
              : "bg-white border-red-200 text-red-700"
          }`}
        >
          <i className={toast.type === "success" ? "ri-checkbox-circle-line" : "ri-close-circle-line"} />
          {toast.msg}
        </div>
      )}

      {/* Fixed-position Dropdown Menu */}
      {menuOpenId !== null && activeProduct && menuPosition && (
        <div
          ref={dropdownRef}
          className="fixed z-[60] w-44 bg-white border border-syngh-border rounded-xl shadow-xl overflow-hidden"
          style={{ top: menuPosition.top, left: menuPosition.left }}
        >
          <button onClick={() => openView(activeProduct)} className="w-full text-left px-4 py-2.5 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2 transition-colors">
            <i className="ri-eye-line text-syngh-gold" /> View
          </button>
          <button onClick={() => openEdit(activeProduct)} className="w-full text-left px-4 py-2.5 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2 transition-colors">
            <i className="ri-edit-line text-syngh-gold" /> Edit
          </button>
          <button
            onClick={() => {
              setShowDeactivateConfirm(activeProduct);
              closeMenu();
            }}
            className="w-full text-left px-4 py-2.5 text-sm text-syngh-text hover:bg-syngh-bg flex items-center gap-2 transition-colors"
          >
            <i className={`${activeProduct.status === "Inactive" ? "ri-toggle-line text-syngh-success" : "ri-toggle-fill text-syngh-danger"}`} />
            {activeProduct.status === "Inactive" ? "Activate" : "Deactivate"}
          </button>
          <div className="border-t border-syngh-border" />
          <button onClick={() => openDelete(activeProduct)} className="w-full text-left px-4 py-2.5 text-sm text-syngh-danger hover:bg-red-50 flex items-center gap-2 transition-colors">
            <i className="ri-delete-bin-line" /> Delete
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
            <i className="ri-search-line text-sm" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, SKU, barcode, brand, size..."
            className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="syngh-input-3d px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (<option key={c} value={c}>{c}</option>))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="syngh-input-3d px-3 py-2 text-sm"
        >
          <option value="all">All Status</option>
          <option value="Active">Active</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Inactive">Inactive</option>
          <option value="Expired">Expired</option>
        </select>
        <div className="flex items-center gap-1 border border-syngh-border rounded-xl overflow-hidden">
          <button
            onClick={() => setViewMode("table")}
            className={`px-3 py-2 text-xs transition-all ${viewMode === "table" ? "bg-syngh-gold text-white" : "bg-syngh-card text-syngh-textMuted hover:text-syngh-text"}`}
          >
            <i className="ri-list-check" />
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className={`px-3 py-2 text-xs transition-all ${viewMode === "grid" ? "bg-syngh-gold text-white" : "bg-syngh-card text-syngh-textMuted hover:text-syngh-text"}`}
          >
            <i className="ri-grid-line" />
          </button>
        </div>
        <button onClick={openAdd} className="syngh-btn-primary px-4 py-2 text-xs flex items-center gap-2 whitespace-nowrap">
          <i className="ri-add-line" /> Add Product
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Products", value: products.length, icon: "ri-archive-line", color: "text-syngh-gold" },
          { label: "Active", value: products.filter((p) => p.status === "Active").length, icon: "ri-checkbox-circle-line", color: "text-syngh-success" },
          { label: "Low Stock", value: products.filter((p) => p.stock <= p.lowStock && p.status !== "Expired").length, icon: "ri-error-warning-line", color: "text-amber-500" },
          { label: "Inactive / Expired", value: products.filter((p) => p.status === "Inactive" || p.status === "Expired").length, icon: "ri-close-circle-line", color: "text-syngh-danger" },
        ].map((s) => (
          <div key={s.label} className="syngh-card-elevated p-3 flex items-center gap-3">
            <div className={`w-9 h-9 flex items-center justify-center rounded-xl bg-syngh-bg border border-syngh-border ${s.color}`}>
              <i className={`${s.icon} text-base`} />
            </div>
            <div>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-syngh-textMuted">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table View */}
      {viewMode === "table" && (
        <div className="syngh-card-3d overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr>
                <th className="sticky top-0 bg-white z-10">Product</th>
                <th className="sticky top-0 bg-white z-10">SKU / Barcode</th>
                <th className="sticky top-0 bg-white z-10">Category</th>
                <th className="sticky top-0 bg-white z-10">Brand</th>
                <th className="sticky top-0 bg-white z-10">Size</th>
                <th className="sticky top-0 bg-white z-10 text-right">Cost</th>
                <th className="sticky top-0 bg-white z-10 text-right">Price</th>
                <th className="sticky top-0 bg-white z-10 text-right">Stock</th>
                <th className="sticky top-0 bg-white z-10 text-center">Status</th>
                <th className="sticky top-0 right-0 bg-white z-20 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover object-top flex-shrink-0 border border-syngh-border" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-syngh-bg border border-syngh-border flex items-center justify-center flex-shrink-0">
                          <i className="ri-archive-line text-syngh-gold text-sm" />
                        </div>
                      )}
                      <p className="text-sm font-semibold text-syngh-text whitespace-nowrap">{p.name}</p>
                    </div>
                  </td>
                  <td>
                    <div>
                      <p className="text-xs font-mono text-syngh-gold font-medium">{p.sku}</p>
                      <p className="text-[10px] font-mono text-syngh-textMuted">{p.barcode}</p>
                    </div>
                  </td>
                  <td><span className="text-xs text-syngh-textMuted">{p.category}</span></td>
                  <td><span className="text-xs text-syngh-textMuted">{p.brand}</span></td>
                  <td><span className="text-xs font-medium text-syngh-text">{p.size || "—"}</span></td>
                  <td className="text-right"><span className="text-sm text-syngh-textMuted">{formatPeso(p.purchasePrice)}</span></td>
                  <td className="text-right"><span className="text-sm font-semibold text-syngh-text">{formatPeso(p.sellingPrice)}</span></td>
                  <td className="text-right">
                    <span className={`text-sm font-semibold ${p.stock <= p.lowStock ? "text-syngh-danger" : "text-syngh-text"}`}>
                      {p.stock}
                    </span>
                    <p className="text-[10px] text-syngh-textDark">min {p.lowStock}</p>
                  </td>
                  <td className="text-center">
                    {p.status === "Low Stock" || p.status === "Expired" ? (
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusStyles[p.status] || "bg-gray-100 text-gray-500"}`}>
                        {p.status}
                      </span>
                    ) : (
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={p.status === "Active"}
                          onChange={() => {
                            const target = products.find((x) => x.id === p.id);
                            if (target) setShowDeactivateConfirm(target);
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-10 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-syngh-success"></div>
                      </label>
                    )}
                  </td>
                  <td className="sticky right-0 bg-white z-10">
                    <div className="flex justify-end pr-6">
                      <button
                        onClick={(e) => toggleMenu(p.id, e)}
                        className={`w-8 h-8 flex items-center justify-center rounded-lg hover:bg-syngh-bg transition-colors text-syngh-textMuted hover:text-syngh-text ${menuOpenId === p.id ? "bg-syngh-bg text-syngh-gold" : ""}`}
                      >
                        <i className="ri-more-2-fill text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-syngh-textMuted text-sm">
                    <i className="ri-archive-line text-2xl block mb-2 text-syngh-textDark" />
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Grid View */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filtered.map((p) => (
            <div key={p.id} className="syngh-card-elevated overflow-hidden flex flex-col group">
              <div className="relative h-36 overflow-hidden bg-gray-50">
                {p.image ? (
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <i className="ri-archive-line text-4xl text-syngh-textDark" />
                  </div>
                )}
                <span
                  className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded-full ${statusStyles[p.status] || "bg-gray-100 text-gray-500"}`}
                >
                  {p.status}
                </span>
                <div className="absolute top-2 right-2">
                  <button
                    onClick={(e) => toggleMenu(p.id, e)}
                    className={`w-7 h-7 flex items-center justify-center rounded-lg bg-white/90 backdrop-blur border border-syngh-border text-syngh-textMuted hover:text-syngh-text shadow-sm ${menuOpenId === p.id ? "bg-syngh-bg text-syngh-gold border-syngh-gold/30" : ""}`}
                  >
                    <i className="ri-more-2-fill text-xs" />
                  </button>
                </div>
              </div>
              <div className="p-3 flex flex-col flex-1">
                <p className="text-[10px] text-syngh-textDark uppercase tracking-wider mb-0.5">{p.category}</p>
                <p className="text-sm font-semibold text-syngh-text line-clamp-2 mb-1">{p.name}</p>
                {p.size && <p className="text-[10px] text-syngh-textMuted font-mono mb-1">{p.size}</p>}
                <p className="text-[10px] text-syngh-textMuted font-mono mb-2">{p.sku}</p>
                <div className="flex items-center justify-between mt-auto mb-2">
                  <span className="text-base font-bold text-syngh-gold">{formatPeso(p.sellingPrice)}</span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${p.stock <= p.lowStock ? "bg-red-50 text-red-500" : "bg-green-50 text-green-600"}`}>
                    {p.stock} left
                  </span>
                </div>
              </div>
            </div>
          ))}
          {/* Add Product Card */}
          <button
            onClick={openAdd}
            className="syngh-card-elevated flex flex-col items-center justify-center gap-3 p-6 h-full min-h-[240px] border-2 border-dashed border-syngh-gold/30 hover:border-syngh-gold/60 transition-all group"
          >
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-syngh-gold/10 group-hover:bg-syngh-gold/20 transition-all">
              <i className="ri-add-line text-2xl text-syngh-gold" />
            </div>
            <p className="text-xs font-semibold text-syngh-textMuted group-hover:text-syngh-gold">Add New Product</p>
          </button>
        </div>
      )}

      {/* View Product Modal */}
      {viewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setViewProduct(null)}>
          <div className="syngh-modal w-full max-w-lg max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-syngh-text">Product Details</h3>
              <button onClick={() => setViewProduct(null)} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
                <i className="ri-close-line text-xl" />
              </button>
            </div>
            <div className="flex items-start gap-4 mb-5">
              {viewProduct.image ? (
                <img src={viewProduct.image} alt={viewProduct.name} className="w-24 h-24 rounded-xl object-cover object-top border border-syngh-border flex-shrink-0" />
              ) : (
                <div className="w-24 h-24 rounded-xl bg-syngh-bg border border-syngh-border flex items-center justify-center flex-shrink-0">
                  <i className="ri-archive-line text-3xl text-syngh-textDark" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-syngh-text">{viewProduct.name}</p>
                <p className="text-xs text-syngh-textMuted mt-0.5">{viewProduct.category}</p>
                <p className="text-xs font-mono text-syngh-gold mt-1">{viewProduct.sku}</p>
                {viewProduct.size && <p className="text-xs text-syngh-textMuted mt-1">Size: <span className="font-medium text-syngh-text">{viewProduct.size}</span></p>}
                <span className={`inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusStyles[viewProduct.status] || "bg-gray-100 text-gray-500"}`}>
                  {viewProduct.status}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-3 rounded-xl bg-syngh-bg border border-syngh-border">
                <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Selling Price</p>
                <p className="text-base font-bold text-syngh-gold">{formatPeso(viewProduct.sellingPrice)}</p>
              </div>
              <div className="p-3 rounded-xl bg-syngh-bg border border-syngh-border">
                <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Purchase Cost</p>
                <p className="text-sm font-semibold text-syngh-text">{formatPeso(viewProduct.purchasePrice)}</p>
              </div>
              <div className="p-3 rounded-xl bg-syngh-bg border border-syngh-border">
                <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Profit Margin</p>
                <p className={`text-sm font-semibold ${profitMargin(viewProduct) > 40 ? "text-syngh-success" : profitMargin(viewProduct) > 20 ? "text-amber-500" : "text-syngh-danger"}`}>
                  {profitMargin(viewProduct)}%
                </p>
              </div>
              <div className="p-3 rounded-xl bg-syngh-bg border border-syngh-border">
                <p className="text-[10px] text-syngh-textMuted uppercase font-bold mb-1">Stock</p>
                <p className={`text-sm font-semibold ${viewProduct.stock <= viewProduct.lowStock ? "text-syngh-danger" : "text-syngh-text"}`}>
                  {viewProduct.stock} <span className="text-[10px] text-syngh-textMuted">(min {viewProduct.lowStock})</span>
                </p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1.5 border-b border-syngh-border">
                <span className="text-syngh-textMuted">Brand</span>
                <span className="font-medium text-syngh-text">{viewProduct.brand || "—"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-syngh-border">
                <span className="text-syngh-textMuted">Barcode</span>
                <span className="font-medium font-mono text-syngh-text">{viewProduct.barcode}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-syngh-border">
                <span className="text-syngh-textMuted">Tax</span>
                <span className="font-medium text-syngh-text">{viewProduct.tax}%</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-syngh-border">
                <span className="text-syngh-textMuted">Supplier</span>
                <span className="font-medium text-syngh-text">{viewProduct.supplier || "—"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-syngh-border">
                <span className="text-syngh-textMuted">Expiry Date</span>
                <span className="font-medium text-syngh-text">{viewProduct.expiryDate || "—"}</span>
              </div>
            </div>
            <div className="mt-5 flex gap-3">
              <button onClick={() => { setViewProduct(null); openEdit(viewProduct); }} className="flex-1 py-2.5 syngh-btn-primary text-sm font-bold">
                <i className="ri-edit-line mr-1" /> Edit
              </button>
              <button onClick={() => setViewProduct(null)} className="flex-1 py-2.5 text-sm text-syngh-textMuted border border-syngh-border rounded-xl hover:text-syngh-gold transition-colors font-semibold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowModal(false)}>
          <div className="syngh-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-syngh-text">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
                <i className="ri-close-line text-xl" />
              </button>
            </div>

            {/* Image Upload */}
            <div className="mb-5">
              <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-2">Product Image</label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-xl border-2 border-dashed border-syngh-border bg-syngh-bg overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="w-full h-full object-cover object-top" />
                  ) : (
                    <i className="ri-image-line text-2xl text-syngh-textDark" />
                  )}
                </div>
                <div>
                  <label className="cursor-pointer syngh-btn-secondary px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 w-fit">
                    <i className="ri-upload-line" /> Upload Image
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                  <p className="text-[11px] text-syngh-textMuted mt-1.5">JPG, PNG, WebP — max 5MB</p>
                  {imagePreview && (
                    <button onClick={() => setImagePreview("")} className="text-[11px] text-syngh-danger mt-1">Remove</button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Product Name */}
              <div className="sm:col-span-2">
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Product Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  placeholder="e.g. Whey Protein Chocolate"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Category</label>
                <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full px-3 py-2.5 syngh-input-3d text-sm">
                  {categories.map((c) => (<option key={c} value={c}>{c}</option>))}
                </select>
              </div>

              {/* Brand */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Brand</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  placeholder="e.g. Optimum Nutrition"
                />
              </div>

              {/* Size */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Size / Variant</label>
                <input
                  type="text"
                  value={form.size || ""}
                  onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  placeholder="e.g. 500g, 30 Serv, M/L/XL"
                />
              </div>

              {/* SKU */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">SKU *</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm font-mono"
                  placeholder="e.g. PRD-WS-001"
                />
              </div>

              {/* Barcode */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Barcode</label>
                <input
                  type="text"
                  value={form.barcode}
                  onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm font-mono"
                  placeholder="e.g. 748927105123"
                />
              </div>

              {/* Selling Price */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Selling Price (₱)</label>
                <input
                  type="number"
                  value={form.sellingPrice || ""}
                  onChange={(e) => setForm((f) => ({ ...f, sellingPrice: Number(e.target.value) }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  placeholder="0"
                  min={0}
                />
              </div>

              {/* Purchase Cost */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Purchase Cost (₱)</label>
                <input
                  type="number"
                  value={form.purchasePrice || ""}
                  onChange={(e) => setForm((f) => ({ ...f, purchasePrice: Number(e.target.value) }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  placeholder="0"
                  min={0}
                />
              </div>

              {/* Tax */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Tax (%)</label>
                <input
                  type="number"
                  value={form.tax || ""}
                  onChange={(e) => setForm((f) => ({ ...f, tax: Number(e.target.value) }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  placeholder="12"
                  min={0}
                  max={100}
                />
              </div>

              {/* Opening Stock */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Opening Stock</label>
                <input
                  type="number"
                  value={form.stock || ""}
                  onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  placeholder="0"
                  min={0}
                />
              </div>

              {/* Low Stock Limit */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Low Stock Limit</label>
                <input
                  type="number"
                  value={form.lowStock || ""}
                  onChange={(e) => setForm((f) => ({ ...f, lowStock: Number(e.target.value) }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                  placeholder="10"
                  min={0}
                />
              </div>

              {/* Expiry Date */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Expiry Date</label>
                <input
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
                  className="w-full px-3 py-2.5 syngh-input-3d text-sm"
                />
              </div>

              {/* Supplier */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Supplier</label>
                <select value={form.supplier} onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))} className="w-full px-3 py-2.5 syngh-input-3d text-sm">
                  <option value="">Select supplier</option>
                  {suppliers.map((s) => (<option key={s.id} value={s.name}>{s.name}</option>))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs text-syngh-textMuted uppercase tracking-wider font-bold mb-1.5">Status</label>
                <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full px-3 py-2.5 syngh-input-3d text-sm">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Profit Margin Preview */}
            {form.sellingPrice > 0 && form.purchasePrice > 0 && (
              <div className="mt-4 p-3 rounded-xl bg-syngh-gold/8 border border-syngh-gold/20 flex items-center gap-3">
                <i className="ri-line-chart-line text-syngh-gold text-lg" />
                <div>
                  <p className="text-sm font-semibold text-syngh-text">
                    Profit Margin: <span className="text-syngh-gold">{Math.round(((form.sellingPrice - form.purchasePrice) / form.sellingPrice) * 100)}%</span>
                  </p>
                  <p className="text-xs text-syngh-textMuted">
                    Profit per unit: {formatPeso(form.sellingPrice - form.purchasePrice)}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 text-sm text-syngh-textMuted border border-syngh-border rounded-xl hover:text-syngh-gold transition-colors font-semibold">
                Cancel
              </button>
              <button onClick={handleSave} className="flex-1 py-2.5 syngh-btn-primary text-sm font-bold">
                {editingProduct ? "Save Changes" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate Confirm */}
      {showDeactivateConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowDeactivateConfirm(null)}>
          <div className="syngh-modal w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-4">
              <div className={`w-14 h-14 flex items-center justify-center rounded-full mx-auto mb-3 ${showDeactivateConfirm.status === "Inactive" ? "bg-green-50" : "bg-red-50"}`}>
                <i className={`${showDeactivateConfirm.status === "Inactive" ? "ri-toggle-line text-green-600" : "ri-toggle-fill text-red-500"} text-2xl`} />
              </div>
              <h3 className="text-base font-bold text-syngh-text">
                {showDeactivateConfirm.status === "Inactive" ? "Activate" : "Deactivate"} Product?
              </h3>
              <p className="text-sm text-syngh-textMuted mt-1">
                <strong>{showDeactivateConfirm.name}</strong> will be{" "}
                {showDeactivateConfirm.status === "Inactive" ? "visible in POS and available for sale." : "hidden from POS and cannot be sold."}
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowDeactivateConfirm(null)} className="flex-1 py-2.5 text-sm border border-syngh-border rounded-xl text-syngh-textMuted font-semibold">
                Cancel
              </button>
              <button
                onClick={() => handleDeactivate(showDeactivateConfirm)}
                className={`flex-1 py-2.5 text-sm font-bold rounded-xl text-white ${showDeactivateConfirm.status === "Inactive" ? "bg-syngh-success" : "bg-syngh-danger"}`}
              >
                {showDeactivateConfirm.status === "Inactive" ? "Activate" : "Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setDeleteProduct(null)}>
          <div className="syngh-modal w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-4">
              <div className="w-14 h-14 flex items-center justify-center rounded-full mx-auto mb-3 bg-red-50">
                <i className="ri-delete-bin-line text-red-500 text-2xl" />
              </div>
              <h3 className="text-base font-bold text-syngh-text">Delete Product?</h3>
              <p className="text-sm text-syngh-textMuted mt-1">
                <strong>{deleteProduct.name}</strong> will be permanently removed from the product list.
              </p>
              <p className="text-xs text-syngh-danger mt-2">This action cannot be undone.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteProduct(null)} className="flex-1 py-2.5 text-sm border border-syngh-border rounded-xl text-syngh-textMuted font-semibold">
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteProduct)}
                className="flex-1 py-2.5 text-sm font-bold rounded-xl text-white bg-syngh-danger"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}