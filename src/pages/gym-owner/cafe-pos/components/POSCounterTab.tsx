import { useState, useMemo } from "react";
import {
  posCategories,
  posProducts,
  posMembers,
  posStaff,
  discountTypes,
  paymentMethods,
  expiredProducts,
  posInvoices,
  orderHistory,
  posActivityLogs,
  posSalesHistory,
} from "@/mocks/posInventory";

const expiredProductNames = new Set(expiredProducts.map((p) => p.name));
const CASHIER = "Receptionist Lisa";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  category: string;
  image: string;
}

interface OrderInfo {
  orderType: string;
  memberId: number | null;
  staffId: number | null;
  customerName: string;
  customerMobile: string;
  pickupMode: string;
  pickupDate: string;
  pickupTime: string;
  discountType: string;
  discountAmount: number;
  manualDiscount: number;
  couponCode: string;
  idNumber: string;
  idProofUploaded: boolean;
  paymentMethod: string;
  notes: string;
}

interface CheckoutResult {
  receiptNo: string;
  invoiceNo: string;
  total: number;
  paymentMethod: string;
  date: string;
  time: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  discountType: string;
  idNumber: string;
  customerName: string;
  orderType: string;
  notes: string;
}

interface POSCounterTabProps {
  onCheckoutComplete: (result: CheckoutResult) => void;
  onShowOrderDetail: (order: any) => void;
}

const categoryMap = new Map(posCategories.map((c) => [c.id, c.name]));

function getProductStatus(product: typeof posProducts[0]) {
  const isExpired = expiredProductNames.has(product.name);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock <= product.lowStock && product.stock > 0;
  return { isExpired, isOutOfStock, isLowStock };
}

export default function POSCounterTab({ onCheckoutComplete }: POSCounterTabProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchProduct, setSearchProduct] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<CheckoutResult | null>(null);

  // Local mutable stock state to simulate real deductions
  const [liveStock, setLiveStock] = useState<Record<number, number>>(
    Object.fromEntries(posProducts.map((p) => [p.id, p.stock]))
  );

  const [orderInfo, setOrderInfo] = useState<OrderInfo>({
    orderType: "Walk-in",
    memberId: null,
    staffId: null,
    customerName: "",
    customerMobile: "",
    pickupMode: "now",
    pickupDate: new Date().toISOString().split("T")[0],
    pickupTime: new Date().toTimeString().slice(0, 5),
    discountType: "none",
    discountAmount: 0,
    manualDiscount: 0,
    couponCode: "",
    idNumber: "",
    idProofUploaded: false,
    paymentMethod: "cash",
    notes: "",
  });

  const [pickupTimeError, setPickupTimeError] = useState("");

  const filteredProducts = posProducts.filter((p) => {
    const matchCategory = activeCategory === "all" || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchProduct.toLowerCase());
    return matchCategory && matchSearch;
  });

  const addToCart = (product: typeof posProducts[0]) => {
    const currentStock = liveStock[product.id] ?? product.stock;
    if (currentStock <= 0) return;
    if (expiredProductNames.has(product.name)) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        if (existing.quantity >= currentStock) return prev;
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          category: product.category,
          image: product.image,
        },
      ];
    });
  };

  const updateQty = (id: number, delta: number) => {
    const currentStock = liveStock[id] ?? posProducts.find((p) => p.id === id)?.stock ?? 0;
    setCart((prev) => {
      const item = prev.find((i) => i.id === id);
      if (!item) return prev;
      const newQty = item.quantity + delta;
      if (newQty > currentStock) return prev;
      return prev
        .map((i) => (i.id === id ? { ...i, quantity: Math.max(0, newQty) } : i))
        .filter((i) => i.quantity > 0);
    });
  };

  const removeItem = (id: number) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const tax = 12;
  const taxAmount = Math.round(subtotal * (tax / 100));

  const discountInfo = discountTypes.find((d) => d.id === orderInfo.discountType);
  const discountPercent = discountInfo?.percentage || 0;
  const discountAmount =
    orderInfo.discountType === "manual"
      ? orderInfo.manualDiscount
      : orderInfo.discountType === "coupon"
        ? orderInfo.discountAmount
        : Math.round(subtotal * (discountPercent / 100));

  const total = Math.max(0, subtotal - discountAmount + taxAmount);
  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const selectedMember = orderInfo.memberId ? posMembers.find((m) => m.id === orderInfo.memberId) : null;
  const walletEnabled = selectedMember && selectedMember.walletBalance > 0;
  const walletBalance = selectedMember?.walletBalance || 0;

  const selectedDiscount = discountTypes.find((d) => d.id === orderInfo.discountType);
  const requiresId = selectedDiscount?.requiresId || false;
  const isManualDiscount = orderInfo.discountType === "manual";
  const isCoupon = orderInfo.discountType === "coupon";

  const now = new Date();
  const minPickupTime = new Date(now.getTime() + 60 * 60 * 1000);
  const minPickupHour = minPickupTime.toTimeString().slice(0, 5);

  const validatePickupTime = () => {
    if (orderInfo.pickupMode === "now") {
      setPickupTimeError("");
      return true;
    }
    const selected = new Date(`${orderInfo.pickupDate}T${orderInfo.pickupTime}`);
    if (selected < minPickupTime) {
      setPickupTimeError("Pickup time must be at least 1 hour from now.");
      return false;
    }
    setPickupTimeError("");
    return true;
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (!validatePickupTime()) return;

    const rc = `RCP-POS-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const inv = `INV-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const nowDate = new Date().toLocaleDateString("en-PH");
    const nowTime = new Date().toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" });
    const paymentMethodName = paymentMethods.find((p) => p.id === orderInfo.paymentMethod)?.name || "Cash";

    const discountName = selectedDiscount?.name || "None";
    const customerName =
      orderInfo.orderType === "Member"
        ? selectedMember?.name || ""
        : orderInfo.orderType === "Staff"
          ? posStaff.find((s) => s.id === orderInfo.staffId)?.name || ""
          : orderInfo.customerName;

    const result: CheckoutResult = {
      receiptNo: rc,
      invoiceNo: inv,
      total,
      paymentMethod: paymentMethodName,
      date: nowDate,
      time: nowTime,
      items: [...cart],
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      discountType: discountName,
      idNumber: orderInfo.idNumber,
      customerName,
      orderType: orderInfo.orderType,
      notes: orderInfo.notes,
    };

    // 1. Deduct inventory
    setLiveStock((prev) => {
      const next = { ...prev };
      cart.forEach((item) => {
        next[item.id] = (next[item.id] ?? 0) - item.quantity;
      });
      return next;
    });

    // 2. Create invoice
    const invoiceEntry = {
      id: inv,
      receiptNo: rc,
      date: nowDate,
      customer: customerName || "Walk-in",
      type: orderInfo.orderType as "Walk-in" | "Member" | "Staff" | "Online",
      items: cart.length,
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      total,
      paymentMethod: paymentMethodName,
      status: "Paid" as const,
      cashier: CASHIER,
    };
    posInvoices.push(invoiceEntry);

    // 3. Create order history
    const orderEntry = {
      id: rc,
      type: orderInfo.orderType,
      customerName: orderInfo.customerName,
      customerMobile: orderInfo.customerMobile,
      items: cart.map((i) => ({ name: i.name, qty: i.quantity, price: i.price })),
      subtotal,
      discount: discountAmount,
      discountType: discountName,
      tax: taxAmount,
      total,
      paymentMethod: paymentMethodName,
      pickupTime: orderInfo.pickupMode === "now" ? `${nowDate} ${nowTime}` : `${orderInfo.pickupDate} ${orderInfo.pickupTime}`,
      status: "Completed" as const,
      orderDate: `${nowDate} ${nowTime}`,
      cashier: CASHIER,
      notes: orderInfo.notes,
    };
    orderHistory.push(orderEntry as any);

    // 4. Create sales history
    posSalesHistory.push({
      id: posSalesHistory.length + 1,
      receiptNo: rc,
      date: nowDate,
      time: nowTime,
      items: cart.length,
      total,
      paymentMode: paymentMethodName,
      type: orderInfo.orderType as "Member" | "Walk-in" | "Staff",
      member: orderInfo.orderType === "Member" ? customerName : "",
    });

    // 5. Activity log
    const timestamp = `${nowDate} ${nowTime}`;
    const baseId = posActivityLogs.length;

    posActivityLogs.push({
      id: baseId + 1,
      action: "Sale Completed",
      details: `Invoice ${inv} - ${customerName || "Walk-in"} - ${cart.length} items - ${formatPeso(total)}`,
      staffName: CASHIER,
      date: timestamp,
      icon: "ri-shopping-cart-line",
    });

    cart.forEach((item, idx) => {
      posActivityLogs.push({
        id: baseId + 2 + idx,
        action: "Stock Out",
        details: `${item.name} - ${item.quantity} unit(s) sold`,
        staffName: CASHIER,
        date: timestamp,
        icon: "ri-subtract-line",
      });
    });

    if (discountAmount > 0) {
      posActivityLogs.push({
        id: baseId + 2 + cart.length,
        action: `${discountName} Applied`,
        details: `${discountPercent > 0 ? discountPercent + "%" : "P" + discountAmount} discount for ${customerName || "Walk-in"}${orderInfo.idNumber ? " - ID: " + orderInfo.idNumber : ""}`,
        staffName: CASHIER,
        date: timestamp,
        icon: "ri-coupon-line",
      });
    }

    if (orderInfo.paymentMethod === "wallet" && selectedMember) {
      posActivityLogs.push({
        id: baseId + 2 + cart.length + (discountAmount > 0 ? 1 : 0),
        action: "Member Wallet Used",
        details: `${formatPeso(total)} deducted from ${selectedMember.name} wallet`,
        staffName: CASHIER,
        date: timestamp,
        icon: "ri-wallet-line",
      });
    }

    setLastReceipt(result);
    setShowCheckout(false);
    setShowReceipt(true);
    setCart([]);
    onCheckoutComplete(result);
  };

  const resetOrderInfo = () => {
    setOrderInfo({
      orderType: "Walk-in",
      memberId: null,
      staffId: null,
      customerName: "",
      customerMobile: "",
      pickupMode: "now",
      pickupDate: new Date().toISOString().split("T")[0],
      pickupTime: new Date().toTimeString().slice(0, 5),
      discountType: "none",
      discountAmount: 0,
      manualDiscount: 0,
      couponCode: "",
      idNumber: "",
      idProofUploaded: false,
      paymentMethod: "cash",
      notes: "",
    });
    setPickupTimeError("");
    setCheckoutStep(1);
  };

  const openCheckout = () => {
    if (cart.length === 0) return;
    resetOrderInfo();
    setShowCheckout(true);
  };

  const customerDisplayName = useMemo(() => {
    if (orderInfo.orderType === "Member" && selectedMember) {
      return `${selectedMember.name} (${selectedMember.memberId})`;
    }
    if (orderInfo.orderType === "Staff" && orderInfo.staffId) {
      const s = posStaff.find((x) => x.id === orderInfo.staffId);
      return s ? `${s.name} (${s.staffId})` : "";
    }
    return orderInfo.customerName;
  }, [orderInfo, selectedMember]);

  return (
    <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0">
      {/* Left: Categories */}
      <div className="lg:w-52 flex-shrink-0 flex flex-col gap-2">
        <button
          onClick={() => setActiveCategory("all")}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all syngh-tab ${activeCategory === "all" ? "active" : ""}`}
        >
          <span className="w-5 h-5 flex items-center justify-center">
            <i className="ri-apps-line text-base" />
          </span>
          All Products
        </button>
        {posCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all syngh-tab ${activeCategory === cat.id ? "active" : ""}`}
          >
            <span className="w-5 h-5 flex items-center justify-center">
              <i className={`${cat.icon} text-base`} />
            </span>
            {cat.name}
          </button>
        ))}
      </div>

      {/* Center: Products */}
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
            <i className="ri-search-line text-sm" />
          </span>
          <input
            type="text"
            value={searchProduct}
            onChange={(e) => setSearchProduct(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto pr-1 flex-1 min-h-0 content-start">
          {filteredProducts.map((p) => {
            const currentStock = liveStock[p.id] ?? p.stock;
            const { isExpired, isOutOfStock, isLowStock } = getProductStatus(p);
            const isDisabled = isOutOfStock || currentStock <= 0 || isExpired;
            const inCart = cart.find((i) => i.id === p.id);
            const cartQty = inCart?.quantity || 0;
            return (
              <div
                key={p.id}
                className={`syngh-card-elevated overflow-hidden flex flex-col group h-full min-h-[340px] ${isDisabled ? "opacity-60" : ""}`}
              >
                <div className="relative h-48 flex items-center justify-center overflow-hidden bg-gradient-to-br from-syngh-bg to-syngh-border/30 flex-shrink-0">
                    {/* Fallback placeholder — always visible behind image */}
                    <div className="absolute inset-0 flex items-center justify-center z-0">
                      <div className="flex flex-col items-center gap-1">
                        <span className="w-14 h-14 flex items-center justify-center rounded-full bg-syngh-gold/15 text-syngh-gold">
                          <i className="ri-image-line text-2xl" />
                        </span>
                        <span className="text-[10px] text-syngh-textDark font-medium text-center px-2 line-clamp-1">{p.name}</span>
                      </div>
                    </div>
                    {/* Product image rendered as background-image so fallback stays visible when image fails */}
                    <div
                      role="img"
                      aria-label={p.name}
                      className="absolute inset-0 w-full h-full bg-cover bg-top z-10"
                      style={{ backgroundImage: `url(${p.image})` }}
                    />
                    {isExpired && (
                      <span className="absolute top-2 left-2 z-20 px-2.5 py-1 bg-red-500 text-white text-[10px] font-bold rounded-full tracking-wide" style={{ color: '#fff' }}>
                        EXPIRED
                      </span>
                    )}
                    {isOutOfStock && currentStock <= 0 && !isExpired && (
                      <span className="absolute top-2 left-2 z-20 px-2.5 py-1 bg-gray-500 text-white text-[10px] font-bold rounded-full tracking-wide" style={{ color: '#fff' }}>
                        OUT OF STOCK
                      </span>
                    )}
                    {isLowStock && !isOutOfStock && !isExpired && (
                      <span className="absolute top-2 left-2 z-20 px-2.5 py-1 bg-amber-500 text-white text-[10px] font-bold rounded-full tracking-wide" style={{ color: '#fff' }}>
                        LOW STOCK
                      </span>
                    )}
                    {cartQty > 0 && (
                      <span className="absolute top-2 right-2 z-20 w-7 h-7 flex items-center justify-center bg-syngh-gold text-white text-xs font-bold rounded-full shadow-lg" style={{ color: '#fff' }}>
                        {cartQty}
                      </span>
                    )}
                </div>
                <div className="p-3 flex flex-col flex-1 justify-between">
                  <span className="text-[10px] text-syngh-textDark font-medium uppercase tracking-wider mb-0.5">
                    {categoryMap.get(p.category) || p.category}
                  </span>
                  <p className="text-sm font-semibold text-syngh-text leading-tight mb-2 line-clamp-2">
                    {p.name}
                  </p>
                  <div className="flex items-center justify-between mt-auto mb-2">
                    <span className="text-base font-bold text-syngh-gold">{formatPeso(p.price)}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isOutOfStock || currentStock <= 0
                          ? "bg-red-50 text-red-600 border border-red-200"
                          : isLowStock
                            ? "bg-amber-50 text-amber-600 border border-amber-200"
                            : "bg-green-50 text-green-600 border border-green-200"
                      }`}
                    >
                      Stock: {currentStock}
                    </span>
                  </div>
                  <button
                    onClick={() => addToCart(p)}
                    disabled={isDisabled || cartQty >= currentStock}
                    className={`w-full py-2.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                      isDisabled || cartQty >= currentStock
                        ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                        : "syngh-btn-primary shadow-md"
                    }`}
                  >
                    {isExpired ? (
                      <span className="flex items-center justify-center gap-1">
                        <i className="ri-forbid-line" /> Expired
                      </span>
                    ) : isOutOfStock || currentStock <= 0 ? (
                      <span className="flex items-center justify-center gap-1">
                        <i className="ri-forbid-line" /> Out of Stock
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-1">
                        <i className="ri-add-line" /> Add to Cart
                      </span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="lg:w-[360px] flex-shrink-0 syngh-card flex flex-col">
        <div className="px-4 py-3 border-b border-syngh-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-syngh-text flex items-center gap-2">
              <i className="ri-shopping-cart-line text-syngh-gold" /> Cart
            </h3>
            <span className="text-xs text-syngh-textMuted font-medium">{itemCount} items</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["Walk-in", "Member", "Staff"].map((t) => (
              <button
                key={t}
                onClick={() => setOrderInfo((prev) => ({ ...prev, orderType: t, memberId: null, staffId: null }))}
                className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-all whitespace-nowrap ${
                  orderInfo.orderType === t
                    ? "bg-syngh-gold border border-syngh-gold"
                    : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                }`}
                style={orderInfo.orderType === t ? { color: '#fff' } : undefined}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          {cart.length === 0 ? (
            <div className="text-center py-10">
              <span className="w-14 h-14 flex items-center justify-center mx-auto mb-3 rounded-full bg-syngh-bg text-syngh-textDark">
                <i className="ri-shopping-cart-line text-3xl" />
              </span>
              <p className="text-xs text-syngh-textMuted font-medium">Your cart is empty</p>
              <p className="text-[10px] text-syngh-textDark mt-1">Add products from the grid</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 py-2.5 border-b border-syngh-border/50"
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-syngh-bg border border-syngh-border">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover object-top" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-syngh-text truncate">{item.name}</p>
                  <p className="text-xs text-syngh-gold font-medium">{formatPeso(item.price)}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => updateQty(item.id, -1)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold/30 text-xs transition-all"
                  >
                    <i className="ri-subtract-line" />
                  </button>
                  <span className="w-7 text-center text-sm font-bold text-syngh-text">{item.quantity}</span>
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold/30 text-xs transition-all"
                  >
                    <i className="ri-add-line" />
                  </button>
                </div>
                <span className="text-sm font-bold text-syngh-text w-16 text-right flex-shrink-0">
                  {formatPeso(item.price * item.quantity)}
                </span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="w-7 h-7 flex items-center justify-center text-syngh-textDark hover:text-syngh-danger text-xs transition-all flex-shrink-0"
                >
                  <i className="ri-close-line" />
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="px-4 py-3 border-t border-syngh-border space-y-2">
            {/* Customer Info */}
            <div className="bg-syngh-bg rounded-lg p-2.5 space-y-1 mb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-syngh-textDark uppercase tracking-wider">Order Type</span>
                <span className="text-[10px] font-bold bg-syngh-gold/10 border border-syngh-gold/20 px-2 py-0.5 rounded-full" style={{ color: '#B8960B' }}>
                  {orderInfo.orderType}
                </span>
              </div>
              {customerDisplayName && (
                <div className="flex items-center gap-1.5">
                  <i className="ri-user-line text-[10px] text-syngh-textDark" />
                  <span className="text-xs text-syngh-text font-semibold">{customerDisplayName}</span>
                </div>
              )}
              {orderInfo.orderType === "Walk-in" && orderInfo.customerMobile && (
                <div className="flex items-center gap-1.5">
                  <i className="ri-phone-line text-[10px] text-syngh-textDark" />
                  <span className="text-xs text-syngh-textMuted">{orderInfo.customerMobile}</span>
                </div>
              )}
              {orderInfo.pickupMode === "later" && (
                <div className="flex items-center gap-1.5">
                  <i className="ri-time-line text-[10px] text-syngh-textDark" />
                  <span className="text-xs text-syngh-textMuted">Pickup: {orderInfo.pickupDate} {orderInfo.pickupTime}</span>
                </div>
              )}
              {orderInfo.notes && (
                <div className="flex items-start gap-1.5">
                  <i className="ri-sticky-note-line text-[10px] text-syngh-textDark mt-0.5" />
                  <span className="text-xs text-syngh-textMuted">{orderInfo.notes}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-syngh-textMuted">Subtotal</span>
              <span className="text-sm text-syngh-text font-medium">{formatPeso(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-syngh-textMuted">Discount ({selectedDiscount?.name || "None"})</span>
              <span className="text-sm text-syngh-gold font-medium">-{formatPeso(discountAmount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-syngh-textMuted">Tax ({tax}%)</span>
              <span className="text-sm text-syngh-text font-medium">{formatPeso(taxAmount)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-syngh-border pt-2">
              <span className="text-sm font-bold text-syngh-text">Total</span>
              <span className="text-xl font-bold text-syngh-gold">{formatPeso(total)}</span>
            </div>
            <button onClick={openCheckout} className="w-full py-3 syngh-btn-primary text-sm font-bold">
              <i className="ri-shopping-bag-line mr-2" /> Checkout
            </button>
            <button
              onClick={() => setCart([])}
              className="w-full py-2 text-xs text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors"
            >
              Clear Cart
            </button>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowCheckout(false)}>
          <div className="syngh-modal w-full max-w-lg max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-syngh-text">Checkout</h3>
              <button onClick={() => setShowCheckout(false)} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
                <i className="ri-close-line text-xl" />
              </button>
            </div>

            {/* Step 1: Order Info */}
            {checkoutStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Order Type</label>
                  <div className="flex gap-2 mt-1.5">
                    {["Walk-in", "Member", "Staff"].map((t) => (
                      <button
                        key={t}
                        onClick={() => setOrderInfo((prev) => ({ ...prev, orderType: t, memberId: null, staffId: null }))}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                          orderInfo.orderType === t
                            ? "bg-syngh-gold border border-syngh-gold"
                            : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                        }`}
                        style={orderInfo.orderType === t ? { color: '#fff' } : undefined}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {orderInfo.orderType === "Member" && (
                  <div>
                    <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Select Member</label>
                    <select
                      value={orderInfo.memberId || ""}
                      onChange={(e) => setOrderInfo((prev) => ({ ...prev, memberId: Number(e.target.value) || null }))}
                      className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                    >
                      <option value="">Select member</option>
                      {posMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} - {m.memberId} (Wallet: {formatPeso(m.walletBalance)})
                        </option>
                      ))}
                    </select>
                    {selectedMember && (
                      <p className="text-xs text-syngh-gold font-semibold mt-1">
                        <i className="ri-wallet-line mr-1" /> Wallet Balance: {formatPeso(selectedMember.walletBalance)}
                      </p>
                    )}
                  </div>
                )}

                {orderInfo.orderType === "Staff" && (
                  <div>
                    <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Select Staff</label>
                    <select
                      value={orderInfo.staffId || ""}
                      onChange={(e) => setOrderInfo((prev) => ({ ...prev, staffId: Number(e.target.value) || null }))}
                      className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                    >
                      <option value="">Select staff</option>
                      {posStaff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} - {s.role}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {orderInfo.orderType === "Walk-in" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Customer Name</label>
                      <input
                        type="text"
                        value={orderInfo.customerName}
                        onChange={(e) => setOrderInfo((prev) => ({ ...prev, customerName: e.target.value }))}
                        className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                        placeholder="Name"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Mobile</label>
                      <input
                        type="tel"
                        value={orderInfo.customerMobile}
                        onChange={(e) => setOrderInfo((prev) => ({ ...prev, customerMobile: e.target.value }))}
                        className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                        placeholder="09XX-XXX-XXXX"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Pickup</label>
                  <div className="flex gap-2 mt-1.5">
                    <button
                      onClick={() => setOrderInfo((prev) => ({ ...prev, pickupMode: "now" }))}
                      className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                        orderInfo.pickupMode === "now"
                          ? "bg-syngh-gold border border-syngh-gold"
                          : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                      }`}
                      style={orderInfo.pickupMode === "now" ? { color: '#fff' } : undefined}
                    >
                      <i className="ri-time-line mr-1" /> Pickup Now
                    </button>
                    <button
                      onClick={() => setOrderInfo((prev) => ({ ...prev, pickupMode: "later" }))}
                      className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                        orderInfo.pickupMode === "later"
                          ? "bg-syngh-gold border border-syngh-gold"
                          : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                      }`}
                      style={orderInfo.pickupMode === "later" ? { color: '#fff' } : undefined}
                    >
                      <i className="ri-calendar-line mr-1" /> Pickup Later
                    </button>
                  </div>
                </div>

                {orderInfo.pickupMode === "later" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Date</label>
                      <input
                        type="date"
                        value={orderInfo.pickupDate}
                        onChange={(e) => setOrderInfo((prev) => ({ ...prev, pickupDate: e.target.value }))}
                        className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Time</label>
                      <input
                        type="time"
                        value={orderInfo.pickupTime}
                        onChange={(e) => setOrderInfo((prev) => ({ ...prev, pickupTime: e.target.value }))}
                        className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                      />
                      {pickupTimeError && (
                        <p className="text-xs text-red-500 font-semibold mt-1 flex items-center gap-1">
                          <i className="ri-error-warning-line" /> {pickupTimeError}
                        </p>
                      )}
                      <p className="text-[10px] text-syngh-textDark mt-1 font-medium">Earliest: {minPickupHour}</p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Notes</label>
                  <textarea
                    value={orderInfo.notes}
                    onChange={(e) => setOrderInfo((prev) => ({ ...prev, notes: e.target.value }))}
                    className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                    rows={2}
                    placeholder="Special instructions..."
                    maxLength={500}
                  />
                </div>

                <button onClick={() => setCheckoutStep(2)} className="w-full py-3 syngh-btn-primary text-sm font-bold">
                  Next: Discount & Payment
                </button>
              </div>
            )}

            {/* Step 2: Discount & Payment */}
            {checkoutStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Discount Type</label>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    {discountTypes.map((d) => (
                      <button
                        key={d.id}
                        onClick={() =>
                          setOrderInfo((prev) => ({
                            ...prev,
                            discountType: d.id,
                            discountAmount: 0,
                            manualDiscount: 0,
                            couponCode: "",
                            idNumber: "",
                            idProofUploaded: false,
                          }))
                        }
                        className={`px-2 py-2.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                          orderInfo.discountType === d.id
                            ? "bg-syngh-gold border border-syngh-gold"
                            : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                        }`}
                        style={orderInfo.discountType === d.id ? { color: '#fff' } : undefined}
                      >
                        {d.name} {d.percentage > 0 && `(${d.percentage}%)`}
                      </button>
                    ))}
                  </div>
                </div>

                {requiresId && (
                  <div className="space-y-3 bg-syngh-bg rounded-lg p-3 border border-syngh-border">
                    <div className="flex items-center gap-2">
                      <i className="ri-vip-crown-line text-syngh-gold text-sm" />
                      <span className="text-xs font-bold text-syngh-text">{selectedDiscount?.name} Verification</span>
                    </div>
                    <div>
                      <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">ID Number</label>
                      <input
                        type="text"
                        value={orderInfo.idNumber}
                        onChange={(e) => setOrderInfo((prev) => ({ ...prev, idNumber: e.target.value }))}
                        className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                        placeholder={`Enter ${selectedDiscount?.name} ID number`}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="id-proof"
                        checked={orderInfo.idProofUploaded}
                        onChange={(e) => setOrderInfo((prev) => ({ ...prev, idProofUploaded: e.target.checked }))}
                        className="accent-syngh-gold w-4 h-4"
                      />
                      <label htmlFor="id-proof" className="text-xs text-syngh-textMuted font-medium">
                        ID proof uploaded (optional)
                      </label>
                    </div>
                  </div>
                )}

                {isManualDiscount && (
                  <div>
                    <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Manual Discount Amount</label>
                    <input
                      type="number"
                      value={orderInfo.manualDiscount || ""}
                      onChange={(e) => setOrderInfo((prev) => ({ ...prev, manualDiscount: Number(e.target.value) }))}
                      className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                      placeholder="Enter discount amount"
                      max={subtotal}
                    />
                  </div>
                )}

                {isCoupon && (
                  <div>
                    <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Coupon Code</label>
                    <input
                      type="text"
                      value={orderInfo.couponCode}
                      onChange={(e) => setOrderInfo((prev) => ({ ...prev, couponCode: e.target.value }))}
                      className="w-full mt-1 px-3 py-2.5 syngh-input-3d text-sm"
                      placeholder="Enter coupon code"
                    />
                    {orderInfo.couponCode === "SUMMER20" && (
                      <p className="text-xs text-green-600 font-semibold mt-1 flex items-center gap-1">
                        <i className="ri-check-line" /> Valid coupon - 20% discount applied
                      </p>
                    )}
                    {orderInfo.couponCode === "WELCOME10" && (
                      <p className="text-xs text-green-600 font-semibold mt-1 flex items-center gap-1">
                        <i className="ri-check-line" /> Valid coupon - 10% discount applied
                      </p>
                    )}
                    {orderInfo.couponCode && orderInfo.couponCode !== "SUMMER20" && orderInfo.couponCode !== "WELCOME10" && orderInfo.couponCode !== "" && (
                      <p className="text-xs text-red-500 font-semibold mt-1 flex items-center gap-1">
                        <i className="ri-close-line" /> Invalid coupon code
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider font-bold">Payment Method</label>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    {paymentMethods.map((p) => {
                      const disabled = p.id === "wallet" && !walletEnabled;
                      return (
                        <button
                          key={p.id}
                          onClick={() => setOrderInfo((prev) => ({ ...prev, paymentMethod: p.id }))}
                          disabled={disabled}
                          className={`flex items-center gap-2 px-3 py-2.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                            orderInfo.paymentMethod === p.id
                              ? "bg-syngh-gold border border-syngh-gold"
                              : disabled
                                ? "bg-syngh-bg/50 text-syngh-textDark border border-syngh-border opacity-50 cursor-not-allowed"
                                : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
                          }`}
                          style={orderInfo.paymentMethod === p.id ? { color: '#fff' } : undefined}
                        >
                          <span className="w-4 h-4 flex items-center justify-center">
                            <i className={`${p.icon} text-sm`} />
                          </span>
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                  {walletEnabled && orderInfo.paymentMethod === "wallet" && (
                    <p className="text-xs text-syngh-gold font-semibold mt-1">
                      <i className="ri-wallet-line mr-1" /> Wallet Balance: {formatPeso(walletBalance)}
                      {walletBalance < total && (
                        <span className="text-red-500 ml-2 font-bold">Insufficient balance!</span>
                      )}
                    </p>
                  )}
                </div>

                <div className="bg-syngh-bg rounded-lg p-3 space-y-1.5 border border-syngh-border">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-syngh-textMuted">Subtotal</span>
                    <span className="text-sm text-syngh-text font-medium">{formatPeso(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-syngh-textMuted">Discount ({selectedDiscount?.name || "None"})</span>
                    <span className="text-sm text-syngh-gold font-medium">-{formatPeso(discountAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-syngh-textMuted">Tax ({tax}%)</span>
                    <span className="text-sm text-syngh-text font-medium">{formatPeso(taxAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-syngh-border pt-1.5">
                    <span className="text-sm font-bold text-syngh-text">Total</span>
                    <span className="text-xl font-bold text-syngh-gold">{formatPeso(total)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setCheckoutStep(1)}
                    className="flex-1 py-3 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors font-bold"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleCheckout}
                    disabled={orderInfo.paymentMethod === "wallet" && walletBalance < total}
                    className={`flex-1 py-3 text-sm font-bold rounded-lg ${
                      orderInfo.paymentMethod === "wallet" && walletBalance < total
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "syngh-btn-primary"
                    }`}
                  >
                    <i className="ri-check-line mr-2" /> Complete Sale
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && lastReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowReceipt(false)}>
          <div className="syngh-modal w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-5">
              <div className="w-14 h-14 flex items-center justify-center rounded-full bg-green-50 border border-green-200 mx-auto mb-3">
                <i className="ri-check-line text-green-600 text-2xl" />
              </div>
              <h3 className="text-lg font-bold text-syngh-text">Sale Complete</h3>
              <div className="space-y-0.5 mt-2">
                <p className="text-xs text-syngh-textMuted font-medium">{lastReceipt.receiptNo}</p>
                <p className="text-xs text-syngh-textMuted font-medium">Invoice: {lastReceipt.invoiceNo}</p>
              </div>
            </div>

            <div className="bg-syngh-bg rounded-lg p-3 mb-4 border border-syngh-border">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-syngh-textMuted">Order Type</span>
                  <span className="text-xs font-bold text-syngh-text">{lastReceipt.orderType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-syngh-textMuted">Customer</span>
                  <span className="text-xs font-bold text-syngh-text">{lastReceipt.customerName || "Walk-in"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-syngh-textMuted">Payment</span>
                  <span className="text-xs font-bold text-syngh-text">{lastReceipt.paymentMethod}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-syngh-textMuted">Items</span>
                  <span className="text-xs font-bold text-syngh-text">{lastReceipt.items.length}</span>
                </div>
                <div className="border-t border-syngh-border pt-1 mt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-syngh-textMuted">Subtotal</span>
                    <span className="text-xs text-syngh-text font-medium">{formatPeso(lastReceipt.subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-syngh-textMuted">Discount</span>
                    <span className="text-xs text-syngh-gold font-medium">-{formatPeso(lastReceipt.discount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-syngh-textMuted">Tax</span>
                    <span className="text-xs text-syngh-text font-medium">{formatPeso(lastReceipt.tax)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mb-4">
              <p className="text-xs text-syngh-textMuted font-medium">Total Amount</p>
              <p className="text-3xl font-bold text-syngh-gold mt-1">{formatPeso(lastReceipt.total)}</p>
              <p className="text-xs text-syngh-textMuted mt-1">
                {lastReceipt.date} {lastReceipt.time}
              </p>
              <p className="text-xs text-syngh-textMuted mt-0.5">Sold by: {CASHIER}</p>
            </div>

            <div className="space-y-2">
              <button className="w-full py-2.5 text-sm syngh-btn-primary font-bold">
                <i className="ri-printer-line mr-1" /> Print Receipt
              </button>
              <button className="w-full py-2.5 text-sm syngh-btn-secondary font-bold">
                <i className="ri-mail-line mr-1" /> Email Receipt
              </button>
              <button
                onClick={() => {
                  setShowReceipt(false);
                  resetOrderInfo();
                }}
                className="w-full py-2.5 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors font-bold"
              >
                New Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}