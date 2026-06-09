import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MemberLayout from "@/components/feature/MemberLayout";
import { useNotifications } from "@/contexts/NotificationContext";
import { supabase } from "@/lib/supabase";

export default function StaffCafeRequestPage() {
  const navigate = useNavigate();
  const { addRequest } = useNotifications();
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [supplier, setSupplier] = useState("");
  const [requestType, setRequestType] = useState("stock");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [products, setProducts] = useState<Array<{ id: number; name: string; category_id: string; stock: number }>>([]);
  const [suppliersList, setSuppliersList] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const cafeCats = ["protein-shakes", "coffee", "healthy-meals"];
        const [prodRes, suppRes] = await Promise.all([
          supabase.from("pos_products").select("id, name, category_id, stock").in("category_id", cafeCats).order("name"),
          supabase.from("pos_suppliers").select("id, name").order("name"),
        ]);
        if (prodRes.data) setProducts(prodRes.data);
        if (suppRes.data) setSuppliersList(suppRes.data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const cafeProducts = products;

  const toggleItem = (name: string) => {
    setSelectedItems((prev) =>
      prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]
    );
  };

  const handleSubmit = () => {
    const errs: Record<string, string> = {};
    if (selectedItems.length === 0) errs.items = "Select at least one item";
    if (!subject.trim()) errs.subject = "Subject is required";
    if (!description.trim()) errs.description = "Description is required";
    if (description.length > 500) errs.description = "Max 500 characters";
    if (!supplier) errs.supplier = "Select a supplier";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const itemsList = selectedItems.join(", ");
    const typeLabel = requestType === "stock" ? "Cafe POS Stock Request" : "Cafe POS Purchase Request";
    addRequest({
      staffId: "STF-010",
      staffName: "Marco Garcia",
      staffRole: "Cafe Staff",
      staffPhoto: "MG",
      type: "Cafe POS Stock/Purchase Request",
      subject: subject.trim(),
      description: `Type: ${typeLabel}\nItems: ${itemsList}\nSupplier: ${supplier}\n\n${description.trim()}`,
      priority,
      status: "Pending",
      category: "Cafe POS",
      branch: "Makati Main",
      amount: parseFloat(amount) || 0,
      attachments: [],
    });

    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      navigate("/member/cafe");
    }, 2500);
  };

  return (
    <MemberLayout title="Cafe POS Request" showBack backTo="/member/cafe">
      <div className="p-4 space-y-5">
        {/* Header */}
        <div className="p-4 rounded-xl" style={{ background: "rgba(212, 175, 55, 0.06)", border: "1px solid rgba(212, 175, 55, 0.12)" }}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.2)" }}>
              <i className="ri-cup-line text-sm" style={{ color: "#D4AF37" }} />
            </div>
            <span className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Cafe POS Stock / Purchase Request</span>
          </div>
          <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Request stock replenishment or new purchases for the cafe. Gym Owner approval required.</p>
        </div>

        {/* Request Type */}
        <div>
          <label className="block text-xs font-semibold mb-2" style={{ color: "var(--syngh-text)" }}>Request Type</label>
          <div className="flex gap-2">
            <button
              onClick={() => setRequestType("stock")}
              className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all"
              style={
                requestType === "stock"
                  ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)", color: "white" }
                  : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }
              }
            >
              <i className="ri-archive-line mr-1" /> Stock Replenishment
            </button>
            <button
              onClick={() => setRequestType("purchase")}
              className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all"
              style={
                requestType === "purchase"
                  ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)", color: "white" }
                  : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }
              }
            >
              <i className="ri-shopping-bag-line mr-1" /> New Purchase
            </button>
          </div>
        </div>

        {/* Select Items */}
        <div>
          <label className="block text-xs font-semibold mb-2" style={{ color: "var(--syngh-text)" }}>
            {requestType === "stock" ? "Select Items to Restock" : "Select Items to Purchase"}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {cafeProducts.map((p) => (
              <button
                key={p.id}
                onClick={() => toggleItem(p.name)}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-left transition-all text-xs ${
                  selectedItems.includes(p.name) ? "border-2" : "border"
                }`}
                style={
                  selectedItems.includes(p.name)
                    ? { background: "rgba(212, 175, 55, 0.06)", borderColor: "#D4AF37" }
                    : { background: "var(--syngh-card)", borderColor: "var(--syngh-border)" }
                }
              >
                <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
                  <i className="ri-cup-line text-xs" style={{ color: "#D4AF37" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate" style={{ color: "var(--syngh-text)" }}>{p.name}</p>
                  <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{p.category_id} · Stock: {p.stock}</p>
                </div>
                {selectedItems.includes(p.name) && (
                  <i className="ri-checkbox-circle-fill text-sm flex-shrink-0" style={{ color: "#D4AF37" }} />
                )}
              </button>
            ))}
          </div>
          {errors.items && <p className="text-xs text-red-500 mt-1">{errors.items}</p>}
        </div>

        {/* Details */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--syngh-text)" }}>Supplier</label>
            <select
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
            >
              <option value="">Select supplier...</option>
              {suppliersList.map((s) => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
            {errors.supplier && <p className="text-xs text-red-500 mt-1">{errors.supplier}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--syngh-text)" }}>Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Monthly cafe supplies restock"
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
            />
            {errors.subject && <p className="text-xs text-red-500 mt-1">{errors.subject}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--syngh-text)" }}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe why these items need to be ordered..."
              rows={4}
              maxLength={500}
              className="w-full px-3 py-2.5 rounded-xl text-sm resize-none"
              style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
            />
            <p className="text-[10px] text-right mt-1" style={{ color: "var(--syngh-text-muted)" }}>{description.length}/500</p>
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--syngh-text)" }}>Estimated Amount (₱)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              min="0"
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--syngh-text)" }}>Priority</label>
            <div className="flex gap-2">
              {["High", "Medium", "Low"].map((p) => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    priority === p ? "text-white" : ""
                  }`}
                  style={
                    priority === p
                      ? p === "High"
                        ? { background: "#DC2626" }
                        : p === "Medium"
                        ? { background: "#F59E0B" }
                        : { background: "var(--syngh-text-muted)" }
                      : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }
                  }
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all"
          style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
        >
          <i className="ri-send-plane-line mr-1.5" /> Submit for Approval
        </button>

        <p className="text-[10px] text-center" style={{ color: "var(--syngh-text-muted)" }}>
          This request will be sent to the Gym Owner for review and approval.
        </p>
      </div>

      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="p-6 rounded-2xl text-center mx-4" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <div className="w-14 h-14 mx-auto flex items-center justify-center rounded-full mb-3" style={{ background: "rgba(34, 197, 94, 0.1)", border: "1px solid rgba(34, 197, 94, 0.2)" }}>
              <i className="ri-check-double-line text-2xl" style={{ color: "#22C55E" }} />
            </div>
            <p className="text-base font-bold mb-1" style={{ color: "var(--syngh-text)" }}>Request Submitted!</p>
            <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>The Gym Owner has been notified for approval.</p>
          </div>
        </div>
      )}
    </MemberLayout>
  );
}