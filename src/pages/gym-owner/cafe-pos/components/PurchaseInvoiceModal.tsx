import { useState, useEffect, useCallback, useRef } from "react";
import { suppliers } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const paymentMethods = ["Cash", "GCash", "Maya", "Card", "Bank Transfer", "Check"];

export interface InvoiceLineItem {
  productId: number;
  productName: string;
  sku: string;
  category: string;
  currentStock: number;
  qty: number;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseInvoiceData {
  supplier: string;
  poNo: string;
  supplierInvoiceNo: string;
  date: string;
  paymentStatus: "Paid" | "Partial" | "Unpaid";
  paymentMethod: string;
  invoiceFile: string | null;
  notes: string;
  items: InvoiceLineItem[];
  subtotal: number;
  invoiceDiscount: number;
  taxPercent: number;
  taxAmount: number;
  shipping: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
}

interface ProductOption {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  purchasePrice: number;
  barcode: string;
}

interface GridRow {
  rowId: string;
  productId: number | null;
  productName: string;
  sku: string;
  category: string;
  currentStock: number;
  lastPurchaseCost: number;
  qty: number;
  unitCost: number;
  lineTotal: number;
  searchQuery: string;
  showSearch: boolean;
  warnings: string[];
}

let globalRowCounter = 0;
const resetCounter = () => { globalRowCounter = 0; };
const genRowId = () => `row-${++globalRowCounter}`;

const createEmptyRow = (): GridRow => ({
  rowId: genRowId(),
  productId: null,
  productName: "",
  sku: "",
  category: "",
  currentStock: 0,
  lastPurchaseCost: 0,
  qty: 0,
  unitCost: 0,
  lineTotal: 0,
  searchQuery: "",
  showSearch: false,
  warnings: [],
});

const computeWarnings = (rows: GridRow[]): GridRow[] => {
  const productIdCounts = new Map<number, number>();
  rows.forEach((r) => {
    if (r.productId !== null) {
      productIdCounts.set(r.productId, (productIdCounts.get(r.productId) || 0) + 1);
    }
  });

  return rows.map((r) => {
    const warnings: string[] = [];
    if (r.productId !== null) {
      if (productIdCounts.get(r.productId)! > 1) {
        warnings.push("Duplicate product");
      }
      if (r.unitCost > 0 && r.unitCost < r.lastPurchaseCost) {
        warnings.push("Cost below last purchase");
      }
    }
    return { ...r, warnings };
  });
};

interface PurchaseInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (invoice: PurchaseInvoiceData) => void;
  products: ProductOption[];
  initialSupplier?: string;
  nextPoNo?: string;
}

export default function PurchaseInvoiceModal({
  open,
  onClose,
  onSave,
  products,
  initialSupplier,
  nextPoNo = "",
}: PurchaseInvoiceModalProps) {
  const [supplier, setSupplier] = useState(initialSupplier || "");
  const [poNo, setPoNo] = useState(nextPoNo);
  const [supplierInvoiceNo, setSupplierInvoiceNo] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentStatus, setPaymentStatus] = useState<"Paid" | "Partial" | "Unpaid">("Paid");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [invoiceFile, setInvoiceFile] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [shipping, setShipping] = useState(0);
  const [invoiceDiscount, setInvoiceDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [rows, setRows] = useState<GridRow[]>(() => {
    resetCounter();
    return Array.from({ length: 10 }, createEmptyRow);
  });
  const [error, setError] = useState<string | null>(null);
  const [showBarcodeInput, setShowBarcodeInput] = useState(false);
  const [showSkuInput, setShowSkuInput] = useState(false);
  const [barcodeQuery, setBarcodeQuery] = useState("");
  const [skuQuery, setSkuQuery] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const resetForm = useCallback(() => {
    resetCounter();
    setRows(Array.from({ length: 10 }, createEmptyRow));
    setSupplier(initialSupplier || "");
    setPoNo(nextPoNo || "");
    setSupplierInvoiceNo("");
    setDate(new Date().toISOString().split("T")[0]);
    setPaymentStatus("Paid");
    setPaymentMethod("Cash");
    setInvoiceFile(null);
    setNotes("");
    setShipping(0);
    setInvoiceDiscount(0);
    setTaxPercent(0);
    setPaidAmount(0);
    setError(null);
    setShowBarcodeInput(false);
    setShowSkuInput(false);
    setBarcodeQuery("");
    setSkuQuery("");
  }, [initialSupplier, nextPoNo]);

  useEffect(() => {
    if (open) {
      resetForm();
    }
  }, [open, resetForm]);

  const getFilteredProducts = (query: string): ProductOption[] => {
    if (!query || query.trim().length === 0) return [];
    const q = query.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q)
    );
  };

  const updateRow = (rowId: string, updates: Partial<GridRow>) => {
    setRows((prev) => {
      const next = prev.map((r) => {
        if (r.rowId !== rowId) return r;
        const merged = { ...r, ...updates };
        return { ...merged, lineTotal: merged.qty * merged.unitCost };
      });
      const emptyCount = next.filter((r) => r.productId === null).length;
      let result = next;
      if (emptyCount < 3) {
        result = [...next, createEmptyRow(), createEmptyRow()];
      }
      return computeWarnings(result);
    });
  };

  const selectProduct = (rowId: string, product: ProductOption) => {
    setRows((prev) => {
      const next = prev.map((r) => {
        if (r.rowId !== rowId) return r;
        return {
          ...r,
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          category: product.category,
          currentStock: product.stock,
          lastPurchaseCost: product.purchasePrice,
          qty: r.qty || 1,
          unitCost: product.purchasePrice,
          searchQuery: product.name,
          showSearch: false,
          lineTotal: (r.qty || 1) * product.purchasePrice,
        };
      });
      const emptyCount = next.filter((r) => r.productId === null).length;
      let result = next;
      if (emptyCount < 3) {
        result = [...next, createEmptyRow(), createEmptyRow()];
      }
      return computeWarnings(result);
    });

    setTimeout(() => {
      const input = document.querySelector(
        `[data-purchase-row="${rowId}"][data-purchase-field="qty"]`
      ) as HTMLInputElement | null;
      input?.focus();
      input?.select();
    }, 0);
  };

  const clearProduct = (rowId: string) => {
    setRows((prev) => {
      const next = prev.map((r) => {
        if (r.rowId !== rowId) return r;
        return { ...createEmptyRow(), rowId: r.rowId };
      });
      return computeWarnings(next);
    });
  };

  const removeRow = (rowId: string) => {
    setRows((prev) => {
      const next = prev.filter((r) => r.rowId !== rowId);
      const emptyCount = next.filter((r) => r.productId === null).length;
      let result = next;
      if (emptyCount < 3) {
        result = [...next, createEmptyRow(), createEmptyRow()];
      }
      return computeWarnings(result);
    });
  };

  const addRow = () => {
    setRows((prev) => {
      const next = [...prev, createEmptyRow(), createEmptyRow()];
      return computeWarnings(next);
    });
  };

  const focusNext = useCallback((currentRowId: string, currentField: string) => {
    const inputs = document.querySelectorAll<HTMLInputElement>("[data-purchase-input]");
    const current = Array.from(inputs).find(
      (el) =>
        el.getAttribute("data-purchase-row") === currentRowId &&
        el.getAttribute("data-purchase-field") === currentField
    );
    if (!current) return;
    const currentIndex = Array.from(inputs).indexOf(current);
    for (let i = currentIndex + 1; i < inputs.length; i++) {
      const nextInput = inputs[i];
      if (!nextInput.disabled) {
        nextInput.focus();
        nextInput.select();
        break;
      }
    }
  }, []);

  const handleFieldKeyDown = (e: React.KeyboardEvent, rowId: string, field: string) => {
    if (e.key === "Enter" && e.ctrlKey) {
      e.preventDefault();
      addRow();
      setTimeout(() => {
        const inputs = document.querySelectorAll<HTMLInputElement>("[data-purchase-input]");
        for (let i = inputs.length - 1; i >= 0; i--) {
          if (inputs[i].getAttribute("data-purchase-field") === "search") {
            inputs[i].focus();
            break;
          }
        }
      }, 50);
      return;
    }
    if (e.key === "Enter" && !e.ctrlKey && field !== "search") {
      e.preventDefault();
      focusNext(rowId, field);
    }
  };

  const filledRows = rows.filter((r) => r.productId !== null);
  const itemsCount = filledRows.length;
  const totalQty = filledRows.reduce((s, r) => s + r.qty, 0);
  const subtotal = filledRows.reduce((s, r) => s + r.qty * r.unitCost, 0);
  const taxAmount = Math.max(0, (subtotal - invoiceDiscount) * (taxPercent / 100));
  const grandTotal = Math.max(0, subtotal - invoiceDiscount + taxAmount + shipping);
  const dueAmount = Math.max(0, grandTotal - paidAmount);

  const handleSave = () => {
    if (!supplier) {
      setError("Please select a supplier");
      return;
    }
    if (!poNo) {
      setError("Please enter a PO / Reference number");
      return;
    }
    if (filledRows.length === 0) {
      setError("Please add at least one product");
      return;
    }
    const hasZeroQty = filledRows.some((r) => r.qty <= 0);
    if (hasZeroQty) {
      setError("All products must have a quantity greater than 0");
      return;
    }

    const items: InvoiceLineItem[] = filledRows.map((r) => ({
      productId: r.productId!,
      productName: r.productName,
      sku: r.sku,
      category: r.category,
      currentStock: r.currentStock,
      qty: r.qty,
      unitCost: r.unitCost,
      lineTotal: r.lineTotal,
    }));

    const finalPaidAmount =
      paymentStatus === "Paid"
        ? grandTotal
        : paymentStatus === "Unpaid"
        ? 0
        : Math.min(paidAmount, grandTotal);
    const finalDue = Math.max(0, grandTotal - finalPaidAmount);

    const invoice: PurchaseInvoiceData = {
      supplier,
      poNo,
      supplierInvoiceNo,
      date,
      paymentStatus,
      paymentMethod,
      invoiceFile,
      notes,
      items,
      subtotal,
      invoiceDiscount,
      taxPercent,
      taxAmount,
      shipping,
      grandTotal,
      paidAmount: finalPaidAmount,
      dueAmount: finalDue,
    };

    onSave(invoice);
    resetForm();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInvoiceFile(file.name);
  };

  const handleImportExcel = () => {
    const shuffled = [...products].sort(() => Math.random() - 0.5).slice(0, 3);
    setRows((prev) => {
      let next = [...prev];
      shuffled.forEach((product) => {
        const emptyIdx = next.findIndex((r) => r.productId === null);
        if (emptyIdx === -1) return;
        const rowId = next[emptyIdx].rowId;
        next = next.map((r) => {
          if (r.rowId !== rowId) return r;
          return {
            ...r,
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            category: product.category,
            currentStock: product.stock,
            lastPurchaseCost: product.purchasePrice,
            qty: 1,
            unitCost: product.purchasePrice,
            searchQuery: product.name,
            showSearch: false,
            lineTotal: product.purchasePrice,
          };
        });
      });
      const emptyCount = next.filter((r) => r.productId === null).length;
      if (emptyCount < 3) {
        next = [...next, createEmptyRow(), createEmptyRow()];
      }
      return computeWarnings(next);
    });
  };

  const handleBarcodeScan = () => {
    const product = products.find((p) => p.barcode === barcodeQuery.trim());
    if (!product) {
      setError(`No product found with barcode: ${barcodeQuery}`);
      setTimeout(() => setError(null), 3000);
      return;
    }
    const emptyRow = rows.find((r) => r.productId === null);
    if (!emptyRow) {
      setError("No empty rows available");
      setTimeout(() => setError(null), 3000);
      return;
    }
    selectProduct(emptyRow.rowId, product);
    setBarcodeQuery("");
    setShowBarcodeInput(false);
  };

  const handleSkuSearch = () => {
    const product = products.find(
      (p) => p.sku.toLowerCase() === skuQuery.trim().toLowerCase()
    );
    if (!product) {
      setError(`No product found with SKU: ${skuQuery}`);
      setTimeout(() => setError(null), 3000);
      return;
    }
    const emptyRow = rows.find((r) => r.productId === null);
    if (!emptyRow) {
      setError("No empty rows available");
      setTimeout(() => setError(null), 3000);
      return;
    }
    selectProduct(emptyRow.rowId, product);
    setSkuQuery("");
    setShowSkuInput(false);
  };

  const gridCols = "minmax(200px,2fr) 90px 55px 55px 80px 90px 36px";

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/60 overflow-y-auto" onClick={handleClose}>
      <div
        ref={containerRef}
        className="syngh-modal w-full max-w-5xl my-4 p-5 flex flex-col"
        onClick={(e) => e.stopPropagation()}
        style={{ maxHeight: "calc(100vh - 2rem)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-syngh-success/10 border border-syngh-success/20 flex items-center justify-center">
              <i className="ri-file-list-3-line text-syngh-success text-lg" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-syngh-text">New Purchase Invoice</h3>
              <p className="text-xs text-syngh-textMuted">Fast entry grid — type, tab, enter. Unlimited products.</p>
            </div>
          </div>
          <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
            <i className="ri-close-line text-xl" />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-3 p-2.5 rounded-lg bg-syngh-danger/8 border border-syngh-danger/20 flex items-center gap-2 text-sm text-syngh-danger shrink-0">
            <i className="ri-error-warning-line" />
            {error}
          </div>
        )}

        {/* Invoice Header */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 shrink-0">
          <div>
            <label className="block text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold mb-1">Supplier *</label>
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className="w-full px-2.5 py-2 syngh-input-3d text-sm">
              <option value="">Select supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold mb-1">PO / Ref No *</label>
            <input type="text" value={poNo} onChange={(e) => setPoNo(e.target.value)} placeholder="e.g. PO-2026-008" className="w-full px-2.5 py-2 syngh-input-3d text-sm" />
          </div>
          <div>
            <label className="block text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold mb-1">Supplier Invoice No</label>
            <input type="text" value={supplierInvoiceNo} onChange={(e) => setSupplierInvoiceNo(e.target.value)} placeholder="e.g. INV-4521" className="w-full px-2.5 py-2 syngh-input-3d text-sm" />
          </div>
          <div>
            <label className="block text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold mb-1">Purchase Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-2.5 py-2 syngh-input-3d text-sm" />
          </div>
          <div>
            <label className="block text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold mb-1">Payment Status</label>
            <div className="flex gap-1">
              {(["Paid", "Partial", "Unpaid"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setPaymentStatus(s)}
                  className={`flex-1 px-2 py-2 text-[10px] font-bold rounded-lg transition-all whitespace-nowrap ${
                    paymentStatus === s
                      ? s === "Paid"
                        ? "bg-syngh-success text-white border border-syngh-success"
                        : s === "Partial"
                        ? "bg-syngh-warning text-white border border-syngh-warning"
                        : "bg-syngh-danger text-white border border-syngh-danger"
                      : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold mb-1">Payment Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full px-2.5 py-2 syngh-input-3d text-sm">
              {paymentMethods.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold mb-1">Upload Invoice</label>
            <div className="flex items-center gap-2">
              <label className="cursor-pointer syngh-btn-secondary px-3 py-2 text-[10px] font-semibold rounded-lg flex items-center gap-2 w-fit">
                <i className="ri-upload-line" />
                {invoiceFile ? "Change" : "Upload"}
                <input type="file" ref={fileRef} accept=".pdf,.jpg,.png" className="hidden" onChange={handleFileUpload} />
              </label>
              {invoiceFile && (
                <span className="text-[10px] text-syngh-gold flex items-center gap-1 truncate max-w-[120px]">
                  <i className="ri-file-pdf-line" /> {invoiceFile}
                </span>
              )}
            </div>
          </div>
          <div>
            <label className="block text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold mb-1">Notes</label>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." className="w-full px-2.5 py-2 syngh-input-3d text-sm" maxLength={200} />
          </div>
        </div>

        {/* Tools */}
        <div className="flex items-center gap-2 mb-2 shrink-0 flex-wrap">
          <label className="syngh-btn-secondary px-3 py-1.5 text-xs flex items-center gap-2 cursor-pointer">
            <i className="ri-file-excel-line" /> Import Excel
            <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleImportExcel} />
          </label>
          <button
            onClick={() => { setShowBarcodeInput(!showBarcodeInput); setShowSkuInput(false); }}
            className="syngh-btn-secondary px-3 py-1.5 text-xs flex items-center gap-2"
          >
            <i className="ri-barcode-line" /> Barcode Scan
          </button>
          <button
            onClick={() => { setShowSkuInput(!showSkuInput); setShowBarcodeInput(false); }}
            className="syngh-btn-secondary px-3 py-1.5 text-xs flex items-center gap-2"
          >
            <i className="ri-qr-code-line" /> SKU Search
          </button>
          <span className="text-[10px] text-syngh-textMuted ml-auto hidden md:inline">
            <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px] border">Tab</kbd> next field · <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px] border">Enter</kbd> next · <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px] border">Ctrl+Enter</kbd> new row
          </span>
        </div>

        {showBarcodeInput && (
          <div className="flex items-center gap-2 mb-2 shrink-0">
            <input
              type="text"
              value={barcodeQuery}
              onChange={(e) => setBarcodeQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleBarcodeScan()}
              placeholder="Scan or type barcode..."
              className="syngh-input-3d px-3 py-1.5 text-sm flex-1"
              autoFocus
            />
            <button onClick={handleBarcodeScan} className="syngh-btn-primary px-3 py-1.5 text-xs">
              <i className="ri-check-line" />
            </button>
          </div>
        )}

        {showSkuInput && (
          <div className="flex items-center gap-2 mb-2 shrink-0">
            <input
              type="text"
              value={skuQuery}
              onChange={(e) => setSkuQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSkuSearch()}
              placeholder="Type SKU..."
              className="syngh-input-3d px-3 py-1.5 text-sm flex-1"
              autoFocus
            />
            <button onClick={handleSkuSearch} className="syngh-btn-primary px-3 py-1.5 text-xs">
              <i className="ri-check-line" />
            </button>
          </div>
        )}

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto border border-syngh-border rounded-lg mb-3 min-h-[200px]" style={{ maxHeight: "420px" }}>
          {/* Header */}
          <div
            className="grid gap-1 px-2 py-2 bg-gray-100 sticky top-0 z-10 text-[10px] font-bold uppercase text-gray-500"
            style={{ gridTemplateColumns: gridCols }}
          >
            <div>Product</div>
            <div>SKU</div>
            <div className="text-right">Stock</div>
            <div className="text-right">Qty</div>
            <div className="text-right">Cost</div>
            <div className="text-right">Total</div>
            <div></div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-gray-100">
            {rows.map((row) => (
              <div key={row.rowId} className={row.warnings.length > 0 ? "bg-red-50/50" : ""}>
                <div className="grid gap-1 px-2 py-1 items-center" style={{ gridTemplateColumns: gridCols }}>
                  {/* Product Search */}
                  <div className="relative">
                    <input
                      data-purchase-input
                      data-purchase-row={row.rowId}
                      data-purchase-field="search"
                      type="text"
                      value={row.searchQuery}
                      onChange={(e) => updateRow(row.rowId, { searchQuery: e.target.value, showSearch: true })}
                      onFocus={() => updateRow(row.rowId, { showSearch: true })}
                      onBlur={() => {
                        setTimeout(() => updateRow(row.rowId, { showSearch: false }), 200);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.ctrlKey) {
                          e.preventDefault();
                          const matches = getFilteredProducts(row.searchQuery);
                          if (matches.length >= 1) {
                            selectProduct(row.rowId, matches[0]);
                          }
                          return;
                        }
                        handleFieldKeyDown(e, row.rowId, "search");
                      }}
                      placeholder="Type to search..."
                      className="w-full px-2 py-1 text-sm syngh-input-3d"
                      autoComplete="off"
                    />
                    {row.showSearch && row.searchQuery.trim().length > 0 && (
                      <div
                        className="absolute top-full left-0 z-50 w-full min-w-[220px] bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto"
                        onMouseDown={(e) => e.preventDefault()}
                      >
                        {getFilteredProducts(row.searchQuery).map((p) => (
                          <button
                            key={p.id}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 border-b border-gray-100 last:border-0 cursor-pointer"
                            onClick={() => selectProduct(row.rowId, p)}
                          >
                            <div className="font-medium text-gray-900">{p.name}</div>
                            <div className="text-xs text-gray-500">
                              {p.sku} · Stock: {p.stock}
                            </div>
                          </button>
                        ))}
                        {getFilteredProducts(row.searchQuery).length === 0 && (
                          <div className="px-3 py-2 text-sm text-gray-400">No products found</div>
                        )}
                      </div>
                    )}
                    {row.productId && (
                      <button
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-red-500 cursor-pointer"
                        onClick={() => clearProduct(row.rowId)}
                      >
                        <i className="ri-close-line text-xs" />
                      </button>
                    )}
                  </div>

                  {/* SKU */}
                  <div className="text-xs text-syngh-textMuted truncate" title={row.sku}>{row.sku || "—"}</div>

                  {/* Current Stock */}
                  <div className="text-xs text-syngh-textMuted text-right">{row.currentStock || "—"}</div>

                  {/* Qty */}
                  <input
                    data-purchase-input
                    data-purchase-row={row.rowId}
                    data-purchase-field="qty"
                    type="number"
                    value={row.qty || ""}
                    onChange={(e) => updateRow(row.rowId, { qty: Number(e.target.value) })}
                    onKeyDown={(e) => handleFieldKeyDown(e, row.rowId, "qty")}
                    className="w-full px-1 py-1 text-sm text-right syngh-input-3d"
                    min={0}
                    disabled={!row.productId}
                  />

                  {/* Unit Cost */}
                  <input
                    data-purchase-input
                    data-purchase-row={row.rowId}
                    data-purchase-field="unitCost"
                    type="number"
                    value={row.unitCost || ""}
                    onChange={(e) => updateRow(row.rowId, { unitCost: Number(e.target.value) })}
                    onKeyDown={(e) => handleFieldKeyDown(e, row.rowId, "unitCost")}
                    className="w-full px-1 py-1 text-sm text-right syngh-input-3d"
                    min={0}
                    disabled={!row.productId}
                  />

                  {/* Line Total */}
                  <div className="text-sm font-medium text-syngh-gold text-right whitespace-nowrap">
                    {row.lineTotal > 0 ? formatPeso(row.lineTotal) : "—"}
                  </div>

                  {/* Remove */}
                  <button
                    className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-red-500 cursor-pointer"
                    onClick={() => removeRow(row.rowId)}
                    title="Remove row"
                  >
                    <i className="ri-close-line text-xs" />
                  </button>
                </div>

                {/* Warnings */}
                {row.warnings.length > 0 && (
                  <div className="px-2 pb-1 flex gap-3 text-[10px]">
                    {row.warnings.map((w, i) => (
                      <span key={i} className={`flex items-center gap-1 ${w === "Duplicate product" ? "text-red-500" : "text-amber-600"}`}>
                        <i className="ri-error-warning-line" /> {w}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="flex flex-col md:flex-row justify-between gap-4 mb-3 shrink-0">
          <div className="flex gap-3">
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-2.5 min-w-[100px]">
              <p className="text-[10px] text-syngh-textMuted uppercase font-bold">Items</p>
              <p className="text-lg font-bold text-syngh-text">{itemsCount}</p>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-2.5 min-w-[100px]">
              <p className="text-[10px] text-syngh-textMuted uppercase font-bold">Total Qty</p>
              <p className="text-lg font-bold text-syngh-text">{totalQty}</p>
            </div>
          </div>
          <div className="w-full md:w-80 bg-syngh-bg border border-syngh-border rounded-lg p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-syngh-textMuted">Subtotal</span>
                <span className="font-medium text-syngh-text">{formatPeso(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-syngh-textMuted">Invoice Discount</span>
                <input
                  type="number"
                  value={invoiceDiscount}
                  onChange={(e) => setInvoiceDiscount(Number(e.target.value))}
                  className="w-20 px-2 py-1 syngh-input-3d text-sm text-right"
                  min={0}
                />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-syngh-textMuted">Tax %</span>
                <input
                  type="number"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(Number(e.target.value))}
                  className="w-20 px-2 py-1 syngh-input-3d text-sm text-right"
                  min={0}
                />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-syngh-textMuted">Tax Amount</span>
                <span className="font-medium text-syngh-text">{formatPeso(taxAmount)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-syngh-textMuted">Shipping / Handling</span>
                <input
                  type="number"
                  value={shipping}
                  onChange={(e) => setShipping(Number(e.target.value))}
                  className="w-20 px-2 py-1 syngh-input-3d text-sm text-right"
                  min={0}
                />
              </div>
              <div className="pt-2 border-t border-syngh-border flex items-center justify-between">
                <span className="text-sm font-semibold text-syngh-text">Grand Total</span>
                <span className="text-xl font-bold text-syngh-gold">{formatPeso(grandTotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-syngh-textMuted">Paid</span>
                <span>
                  {paymentStatus === "Paid" && <span className="font-medium text-syngh-success">{formatPeso(grandTotal)}</span>}
                  {paymentStatus === "Unpaid" && <span className="font-medium text-syngh-danger">{formatPeso(0)}</span>}
                  {paymentStatus === "Partial" && (
                    <input
                      type="number"
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(Number(e.target.value))}
                      className="w-20 px-2 py-1 syngh-input-3d text-sm text-right"
                      min={0}
                      max={grandTotal}
                    />
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-syngh-textMuted">Due</span>
                <span className={`font-medium ${dueAmount > 0 ? "text-syngh-danger" : "text-syngh-success"}`}>
                  {formatPeso(dueAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-syngh-border shrink-0">
          <button onClick={handleClose} className="px-4 py-2.5 text-sm text-syngh-textMuted border border-syngh-border rounded-xl font-semibold">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2.5 text-sm font-bold rounded-xl text-white bg-syngh-success hover:bg-syngh-success/80 transition-colors"
          >
            <i className="ri-save-line mr-1" /> Save Purchase Invoice
          </button>
        </div>
      </div>
    </div>
  );
}