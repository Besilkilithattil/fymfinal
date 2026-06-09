import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberCafeProducts, formatPeso } from "@/mocks/memberPortal";

export default function MemberCafe() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState<{ id: number; qty: number }[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const categories = ["All", "Supplements", "Cafe", "Accessories"];
  const filtered = activeCategory === "All" ? memberCafeProducts : memberCafeProducts.filter((p) => p.category === activeCategory);

  const cartTotal = cart.reduce((sum, item) => {
    const product = memberCafeProducts.find((p) => p.id === item.id);
    return sum + (product?.price || 0) * item.qty;
  }, 0);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const addToCart = (id: number) => {
    const existing = cart.find((c) => c.id === id);
    if (existing) {
      setCart(cart.map((c) => c.id === id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { id, qty: 1 }]);
    }
  };

  const handleCheckout = () => {
    setShowCart(false);
    setShowSuccess(true);
    setCart([]);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <MemberLayout
      title="Cafe & Products"
      showBack
      rightAction={
        <button
          onClick={() => setShowCart(true)}
          className="w-9 h-9 flex items-center justify-center rounded-xl relative"
          style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}
        >
          <i className="ri-shopping-cart-line text-lg" style={{ color: "#B8960B" }} />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center rounded-full text-[9px] font-bold text-white bg-red-500">
              {cartCount}
            </span>
          )}
        </button>
      }
    >
      <div className="p-4 space-y-4">
        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${activeCategory === cat ? "text-white" : ""}`}
              style={activeCategory === cat ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((product) => (
            <div key={product.id} className="p-3 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="w-full h-28 rounded-xl overflow-hidden mb-2">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <p className="text-xs font-bold" style={{ color: "var(--syngh-text)" }}>{product.name}</p>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{product.category}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-bold" style={{ color: "#B8960B" }}>{formatPeso(product.price)}</span>
                <button
                  onClick={() => addToCart(product.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg"
                  style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}
                >
                  <i className="ri-add-line text-sm" style={{ color: "#B8960B" }} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-[430px] p-4 rounded-t-[24px]" style={{ background: "var(--syngh-card)", borderTop: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>Cart ({cartCount})</h3>
              <button onClick={() => setShowCart(false)} className="w-8 h-8 flex items-center justify-center">
                <i className="ri-close-line text-lg" style={{ color: "var(--syngh-text-muted)" }} />
              </button>
            </div>
            {cart.length === 0 ? (
              <p className="text-sm text-center py-8" style={{ color: "var(--syngh-text-muted)" }}>Your cart is empty</p>
            ) : (
              <>
                <div className="space-y-3 mb-4">
                  {cart.map((item) => {
                    const product = memberCafeProducts.find((p) => p.id === item.id);
                    if (!product) return null;
                    return (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-bold" style={{ color: "var(--syngh-text)" }}>{product.name}</p>
                          <p className="text-xs" style={{ color: "#B8960B" }}>{formatPeso(product.price)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              if (item.qty <= 1) {
                                setCart(cart.filter((c) => c.id !== item.id));
                              } else {
                                setCart(cart.map((c) => c.id === item.id ? { ...c, qty: c.qty - 1 } : c));
                              }
                            }}
                            className="w-7 h-7 flex items-center justify-center rounded-lg"
                            style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}
                          >
                            <i className="ri-subtract-line text-xs" style={{ color: "var(--syngh-text)" }} />
                          </button>
                          <span className="text-sm font-bold w-5 text-center" style={{ color: "var(--syngh-text)" }}>{item.qty}</span>
                          <button
                            onClick={() => setCart(cart.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c))}
                            className="w-7 h-7 flex items-center justify-center rounded-lg"
                            style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}
                          >
                            <i className="ri-add-line text-xs" style={{ color: "var(--syngh-text)" }} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between py-3" style={{ borderTop: "1px solid var(--syngh-border)" }}>
                  <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Total</span>
                  <span className="text-lg font-bold" style={{ color: "#B8960B" }}>{formatPeso(cartTotal)}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full py-3 rounded-xl text-sm font-semibold text-white"
                  style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
                >
                  Checkout
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <i className="ri-check-double-line text-emerald-600" />
          <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Order placed successfully!</span>
        </div>
      )}
    </MemberLayout>
  );
}