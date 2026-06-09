import { useState, useEffect, useRef } from "react";
import {
  inventoryProducts,
  stockMovements,
  expiredProducts,
  posActivityLogs,
  purchaseInvoices,
  expenseRecords,
} from "@/mocks/posInventory";
import type { PurchaseInvoiceData } from "./PurchaseInvoiceModal";
import PurchaseInvoiceModal from "./PurchaseInvoiceModal";
import PurchaseInvoiceView from "./PurchaseInvoiceView";
import StockInOutModal from "./StockInOutModal";
import ProductDetailModal from "./ProductDetailModal";
import ProductsSection from "./ProductsSection";
import StockInSection from "./StockInSection";
import StockOutSection from "./StockOutSection";
import LowStockSection from "./LowStockSection";
import ExpiredSection from "./ExpiredSection";
import SuppliersSection from "./SuppliersSection";
import PurchaseHistorySection from "./PurchaseHistorySection";
import ActivitySection from "./ActivitySection";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const inventorySubTabs = [
  { id: "products", label: "Product List", icon: "ri-archive-line" },
  { id: "stock-in", label: "Stock In", icon: "ri-add-line" },
  { id: "stock-out", label: "Stock Out", icon: "ri-subtract-line" },
  { id: "low-stock", label: "Low Stock Alert", icon: "ri-error-warning-line" },
  { id: "expired", label: "Expired Products", icon: "ri-time-line" },
  { id: "suppliers", label: "Suppliers", icon: "ri-truck-line" },
  { id: "purchase", label: "Purchase History", icon: "ri-file-list-line" },
  { id: "activity", label: "Activity Logs", icon: "ri-history-line" },
];

export default function InventoryTab() {
  const [activeSubTab, setActiveSubTab] = useState("products");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showStockModal, setShowStockModal] = useState(false);
  const [stockModalType, setStockModalType] = useState("In");
  const [selectedProduct, setSelectedProduct] = useState<typeof inventoryProducts[0] | null>(null);
  const [showProductDetail, setShowProductDetail] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [localProducts, setLocalProducts] = useState(inventoryProducts);
  const [localStockMovements, setLocalStockMovements] = useState(stockMovements);
  const [localActivityLogs, setLocalActivityLogs] = useState(posActivityLogs);
  const [localPurchaseInvoices, setLocalPurchaseInvoices] = useState(purchaseInvoices);
  const [localExpenseRecords, setLocalExpenseRecords] = useState(expenseRecords);

  const [showPurchaseInvoiceModal, setShowPurchaseInvoiceModal] = useState(false);
  const [purchaseModalInitialSupplier, setPurchaseModalInitialSupplier] = useState("");
  const [viewingInvoice, setViewingInvoice] = useState<any>(null);

  const [purchaseSearch, setPurchaseSearch] = useState("");
  const [purchaseStatusFilter, setPurchaseStatusFilter] = useState("All");

  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [confirmProduct, setConfirmProduct] = useState<typeof inventoryProducts[0] | null>(null);
  const [confirmNewStatus, setConfirmNewStatus] = useState("");

  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) showToast(detail);
    };
    window.addEventListener("purchase-invoice-toast", handler);
    return () => window.removeEventListener("purchase-invoice-toast", handler);
  }, []);

  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const allProducts = [...localProducts, ...expiredProducts];
  const categories = [...new Set(allProducts.map((p) => p.category))];

  const filteredProducts = allProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "All" || p.status === statusFilter;
    const matchCategory = categoryFilter === "All" || p.category === categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });

  const lowStockItems = allProducts.filter((p) => p.stock <= p.lowStock && p.status !== "Expired");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const openStockModal = (type: string, product?: typeof inventoryProducts[0]) => {
    setStockModalType(type);
    setSelectedProduct(product || null);
    if (type === "In" && !product) {
      setShowPurchaseInvoiceModal(true);
      setPurchaseModalInitialSupplier("");
      return;
    }
    setShowStockModal(true);
  };

  const handleToggleStatus = (product: typeof inventoryProducts[0]) => {
    const newStatus = product.status === "Active" ? "Inactive" : "Active";
    setConfirmProduct(product);
    setConfirmNewStatus(newStatus);
    setShowStatusConfirm(true);
  };

  const confirmToggleStatus = () => {
    if (!confirmProduct) return;
    setLocalProducts((prev) =>
      prev.map((p) => (p.id === confirmProduct.id ? { ...p, status: confirmNewStatus } : p))
    );
    showToast(`Product status updated to ${confirmNewStatus}`);
    setShowStatusConfirm(false);
    setConfirmProduct(null);
  };

  const getNextPoNo = () => {
    const max = localPurchaseInvoices.reduce((maxId, inv) => {
      const num = parseInt((inv as any).poNo?.replace(/\D/g, "") || "0", 10);
      return Math.max(maxId, num);
    }, 7);
    return `PO-2026-${String(max + 1).padStart(3, "0")}`;
  };

  const productOptions = allProducts.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    category: p.category,
    stock: p.stock,
    purchasePrice: p.purchasePrice,
    barcode: p.barcode,
  }));

  const handleSavePurchaseInvoice = (data: PurchaseInvoiceData) => {
    const nextId = localPurchaseInvoices.length > 0
      ? Math.max(...localPurchaseInvoices.map((i) => i.id)) + 1
      : 1;

    const newInvoice = { ...data, id: nextId, status: "Active", createdBy: "Carlos Reyes" };
    setLocalPurchaseInvoices((prev) => [newInvoice, ...prev]);

    const newMovements: typeof localStockMovements = [];
    data.items.forEach((item) => {
      setLocalProducts((prev) =>
        prev.map((p) => {
          if (p.id !== item.productId) return p;
          const newStock = p.stock + item.qty;
          const newAvgCost = ((p.stock * p.purchasePrice) + (item.qty * item.unitCost)) / newStock;
          return {
            ...p,
            stock: newStock,
            purchasePrice: Math.round(newAvgCost),
            status: newStock > p.lowStock ? "Active" : p.status,
          };
        })
      );

      newMovements.push({
        id: localStockMovements.length + newMovements.length + 1,
        date: data.date,
        product: item.productName,
        type: "In" as const,
        quantity: item.qty,
        reference: data.poNo,
        supplier: data.supplier,
        purchasePrice: item.unitCost,
        notes: data.notes,
        invoiceFile: data.invoiceFile,
      });
    });

    setLocalStockMovements((prev) => [...newMovements, ...prev]);

    if (data.paymentStatus === "Paid" || data.paymentStatus === "Partial") {
      const nextExpenseId = localExpenseRecords.length > 0
        ? Math.max(...localExpenseRecords.map((e) => e.id)) + 1
        : 1;
      setLocalExpenseRecords((prev) => [
        {
          id: nextExpenseId,
          invoiceId: nextId,
          poNo: data.poNo,
          supplier: data.supplier,
          description: `Inventory purchase from ${data.supplier}`,
          category: "Inventory Purchase",
          amount: data.paidAmount,
          date: data.date,
          paymentMethod: data.paymentMethod,
          status: data.paymentStatus === "Paid" ? "Paid" : "Partial",
        },
        ...prev,
      ]);
    }

    const newLog = {
      id: localActivityLogs.length + 1,
      action: "Purchase Invoice Created",
      details: `Invoice ${data.poNo} — ${data.items.length} products, ${data.items.reduce((s, i) => s + i.qty, 0)} total units, ${formatPeso(data.grandTotal)} from ${data.supplier}`,
      staffName: "Carlos Reyes",
      date: `${data.date} ${new Date().toTimeString().slice(0, 5)}`,
      icon: "ri-add-line" as const,
    };
    setLocalActivityLogs((prev) => [newLog, ...prev]);

    showToast(`Purchase Invoice ${data.poNo} saved — ${data.items.length} products, total ${formatPeso(data.grandTotal)}`);
    setShowPurchaseInvoiceModal(false);
  };

  const handleCancelPurchase = (invoiceId: number, reason: string) => {
    const invoice = localPurchaseInvoices.find((i) => i.id === invoiceId);
    if (!invoice) return;

    const newMovements: typeof localStockMovements = [];
    invoice.items.forEach((item) => {
      setLocalProducts((prev) =>
        prev.map((p) => {
          if (p.id !== item.productId) return p;
          return { ...p, stock: Math.max(0, p.stock - item.qty) };
        })
      );

      newMovements.push({
        id: localStockMovements.length + newMovements.length + 1,
        date: new Date().toISOString().split("T")[0],
        product: item.productName,
        type: "Out" as const,
        quantity: item.qty,
        reference: `Cancelled ${(invoice as any).poNo}`,
        supplier: invoice.supplier,
        notes: `Reversed: ${reason}`,
      });
    });

    setLocalStockMovements((prev) => [...newMovements, ...prev]);

    setLocalPurchaseInvoices((prev) =>
      prev.map((i) =>
        i.id === invoiceId
          ? { ...i, status: "Cancelled", cancelReason: reason, cancelledAt: new Date().toISOString().split("T")[0] }
          : i
      )
    );

    const newLog = {
      id: localActivityLogs.length + 1,
      action: "Purchase Invoice Cancelled",
      details: `Invoice ${(invoice as any).poNo} cancelled — Reason: ${reason} — ${invoice.items.length} products, ${invoice.items.reduce((s, i) => s + i.qty, 0)} units reversed`,
      staffName: "Carlos Reyes",
      date: `${new Date().toISOString().split("T")[0]} ${new Date().toTimeString().slice(0, 5)}`,
      icon: "ri-close-circle-line" as const,
    };
    setLocalActivityLogs((prev) => [newLog, ...prev]);

    showToast(`Invoice ${(invoice as any).poNo} cancelled — stock reversed`);
    setViewingInvoice(null);
  };

  const handleStockInSave = (data: {
    supplier: string; ref: string; date: string; notes: string; file: string | null;
    items: { productId: number; productName: string; qty: number; purchasePrice: number }[];
  }) => {
    const newMovements: typeof localStockMovements = [];
    data.items.forEach((item) => {
      const product = allProducts.find((p) => p.id === item.productId);
      if (!product || item.qty <= 0) return;
      setLocalProducts((prev) =>
        prev.map((p) => (p.id === item.productId ? { ...p, stock: p.stock + item.qty } : p))
      );
      newMovements.push({
        id: localStockMovements.length + newMovements.length + 1,
        date: data.date,
        product: product.name,
        type: "In" as const,
        quantity: item.qty,
        reference: data.ref,
        supplier: data.supplier,
        purchasePrice: item.purchasePrice,
        notes: data.notes,
        invoiceFile: data.file,
      });
    });
    setLocalStockMovements((prev) => [...newMovements, ...prev]);

    const newLog = {
      id: localActivityLogs.length + 1,
      action: "Stock In Invoice",
      details: `Invoice ${data.ref} — ${data.items.length} products, ${data.items.reduce((s, i) => s + i.qty, 0)} total units received from ${data.supplier}`,
      staffName: "Carlos Reyes",
      date: `${data.date} ${new Date().toTimeString().slice(0, 5)}`,
      icon: "ri-add-line" as const,
    };
    setLocalActivityLogs((prev) => [newLog, ...prev]);

    const totalCost = data.items.reduce((sum, i) => sum + i.qty * i.purchasePrice, 0);
    showToast(`Invoice ${data.ref} — ${data.items.length} products, total ${formatPeso(totalCost)}`);
    setShowStockModal(false);
  };

  const handleStockOutSave = (data: {
    product: string; qty: number; reason: string; approvedBy: string; date: string; notes: string;
  }) => {
    const product = allProducts.find((p) => p.name === data.product);
    if (!product || data.qty <= 0) return;
    if (data.qty > product.stock) {
      showToast(`Cannot remove ${data.qty} units. Only ${product.stock} available.`);
      return;
    }
    setLocalProducts((prev) =>
      prev.map((p) => (p.name === data.product ? { ...p, stock: p.stock - data.qty } : p))
    );

    const newMovement = {
      id: localStockMovements.length + 1,
      date: data.date,
      product: data.product,
      type: "Out" as const,
      quantity: data.qty,
      reference: data.reason,
      supplier: "",
      reason: data.reason,
      approvedBy: data.approvedBy,
      notes: data.notes,
    };
    setLocalStockMovements((prev) => [newMovement, ...prev]);

    const newLog = {
      id: localActivityLogs.length + 1,
      action: "Stock Out",
      details: `${data.product} - ${data.qty} units removed (${data.reason})${data.notes ? " - " + data.notes : ""}`,
      staffName: data.approvedBy,
      date: `${data.date} ${new Date().toTimeString().slice(0, 5)}`,
      icon: "ri-subtract-line" as const,
    };
    setLocalActivityLogs((prev) => [newLog, ...prev]);

    showToast(`Stock Out: ${data.product} - ${data.qty} units removed`);
    setShowStockModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900">
          <i className="ri-checkbox-circle-line text-green-500" />
          {toast}
        </div>
      )}

      {/* Status Toggle Confirmation */}
      {showStatusConfirm && confirmProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60" onClick={() => setShowStatusConfirm(false)}>
          <div className="syngh-modal w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-amber-50 border border-amber-200 text-amber-500 flex-shrink-0">
                <i className="ri-question-line text-lg" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-syngh-text">Confirm Status Change</h3>
                <p className="text-xs text-syngh-textMuted">Are you sure you want to proceed?</p>
              </div>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 mb-5">
              <p className="text-sm text-syngh-text">
                Change <span className="font-medium">{confirmProduct.name}</span>{" "}
                <span className={`font-semibold ${confirmNewStatus === "Active" ? "text-syngh-success" : "text-gray-500"}`}>
                  {confirmNewStatus}
                </span>
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowStatusConfirm(false)} className="flex-1 px-4 py-2.5 text-sm text-syngh-textMuted border border-syngh-border rounded-xl font-semibold hover:bg-syngh-bg transition-colors">
                Cancel
              </button>
              <button onClick={confirmToggleStatus} className="flex-1 px-4 py-2.5 text-sm font-bold rounded-xl text-white bg-syngh-gold hover:bg-syngh-gold/80 transition-colors">
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {inventorySubTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`syngh-tab ${activeSubTab === tab.id ? "active" : ""} px-3 py-2 text-xs flex items-center gap-2`}
          >
            <i className={tab.icon} />
            {tab.label}
            {tab.id === "low-stock" && lowStockItems.length > 0 && (
              <span className="w-5 h-5 flex items-center justify-center bg-syngh-danger text-white text-[10px] font-bold rounded-full">
                {lowStockItems.length}
              </span>
            )}
            {tab.id === "expired" && expiredProducts.length > 0 && (
              <span className="w-5 h-5 flex items-center justify-center bg-syngh-danger text-white text-[10px] font-bold rounded-full">
                {expiredProducts.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Products tab filters */}
      {activeSubTab === "products" && (
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, SKU, or barcode..."
              className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="syngh-input-3d px-3 py-2 text-sm"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="syngh-input-3d px-3 py-2 text-sm"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Inactive">Inactive</option>
            <option value="Expired">Expired</option>
          </select>
          <button onClick={() => openStockModal("In")} className="syngh-btn-primary px-3 py-2 text-xs flex items-center gap-2">
            <i className="ri-add-line" /> Stock In
          </button>
        </div>
      )}

      {/* Section Content */}
      {activeSubTab === "products" && (
        <ProductsSection
          filteredProducts={filteredProducts}
          openMenuId={openMenuId}
          setOpenMenuId={setOpenMenuId}
          menuRef={menuRef}
          handleToggleStatus={handleToggleStatus}
          openStockModal={openStockModal}
          setSelectedProduct={setSelectedProduct}
          setShowProductDetail={setShowProductDetail}
          showToast={showToast}
        />
      )}
      {activeSubTab === "stock-in" && (
        <StockInSection
          localPurchaseInvoices={localPurchaseInvoices}
          setViewingInvoice={setViewingInvoice}
          setShowPurchaseInvoiceModal={setShowPurchaseInvoiceModal}
          setPurchaseModalInitialSupplier={setPurchaseModalInitialSupplier}
        />
      )}
      {activeSubTab === "stock-out" && (
        <StockOutSection localStockMovements={localStockMovements} allProducts={allProducts} />
      )}
      {activeSubTab === "low-stock" && (
        <LowStockSection lowStockItems={lowStockItems} openStockModal={openStockModal} />
      )}
      {activeSubTab === "expired" && <ExpiredSection />}
      {activeSubTab === "suppliers" && <SuppliersSection allProducts={allProducts} />}
      {activeSubTab === "purchase" && (
        <PurchaseHistorySection
          localPurchaseInvoices={localPurchaseInvoices}
          purchaseSearch={purchaseSearch}
          setPurchaseSearch={setPurchaseSearch}
          purchaseStatusFilter={purchaseStatusFilter}
          setPurchaseStatusFilter={setPurchaseStatusFilter}
          setViewingInvoice={setViewingInvoice}
          setShowPurchaseInvoiceModal={setShowPurchaseInvoiceModal}
          setPurchaseModalInitialSupplier={setPurchaseModalInitialSupplier}
        />
      )}
      {activeSubTab === "activity" && (
        <ActivitySection localActivityLogs={localActivityLogs} />
      )}

      {/* Modals */}
      <StockInOutModal
        show={showStockModal}
        onClose={() => setShowStockModal(false)}
        type={stockModalType}
        selectedProduct={selectedProduct}
        allProducts={allProducts}
        onStockInSave={handleStockInSave}
        onStockOutSave={handleStockOutSave}
      />

      <ProductDetailModal
        show={showProductDetail}
        onClose={() => setShowProductDetail(false)}
        selectedProduct={selectedProduct}
        localStockMovements={localStockMovements}
        openStockModal={openStockModal}
      />

      <PurchaseInvoiceModal
        open={showPurchaseInvoiceModal}
        onClose={() => { setShowPurchaseInvoiceModal(false); }}
        onSave={handleSavePurchaseInvoice}
        products={productOptions}
        initialSupplier={purchaseModalInitialSupplier}
        nextPoNo={getNextPoNo()}
      />

      {viewingInvoice && (
        <PurchaseInvoiceView
          invoice={viewingInvoice}
          onClose={() => setViewingInvoice(null)}
          onCancel={handleCancelPurchase}
          onEdit={() => {
            setShowPurchaseInvoiceModal(true);
            setViewingInvoice(null);
          }}
        />
      )}
    </div>
  );
}