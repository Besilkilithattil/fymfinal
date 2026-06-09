import { useState } from "react";
import { activeDiscounts } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function DiscountsTab() {
  const [discounts, setDiscounts] = useState(activeDiscounts);
  const [showAdd, setShowAdd] = useState(false);
  const [newDiscount, setNewDiscount] = useState({ name: "", type: "Student", percentage: 0, code: "", status: "Active" });

  const toggleStatus = (id: number) => {
    setDiscounts((prev) => prev.map((d) => (d.id === id ? { ...d, status: d.status === "Active" ? "Inactive" : "Active" } : d)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button className="syngh-tab active px-3 py-2 text-xs">Active</button>
          <button className="syngh-tab px-3 py-2 text-xs">Inactive</button>
        </div>
        <button onClick={() => setShowAdd(true)} className="syngh-btn-primary text-sm px-4 py-2">
          <i className="ri-add-line mr-1" /> Add Discount
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {discounts.map((discount) => (
          <div key={discount.id} className="syngh-card-elevated p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-syngh-text">{discount.name}</p>
                <p className="text-xs text-syngh-textMuted">{discount.type}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-[10px] font-medium border ${discount.status === "Active" ? "badge-success" : "badge-cancelled"}`}>
                {discount.status}
              </span>
            </div>
            <div className="space-y-2 mb-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-syngh-textMuted">Percentage</span>
                <span className="text-sm font-bold text-syngh-gold">{discount.percentage}%</span>
              </div>
              {discount.code && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-syngh-textMuted">Code</span>
                  <span className="text-xs font-mono bg-syngh-bg px-2 py-1 rounded text-syngh-text">{discount.code}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-syngh-textMuted">Used</span>
                <span className="text-sm text-syngh-text">{discount.usageCount} times</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-syngh-textMuted">Total Saved</span>
                <span className="text-sm font-medium text-syngh-gold">{formatPeso(discount.totalSaved)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => toggleStatus(discount.id)}
                className={`flex-1 py-2 text-xs rounded-lg font-medium border transition-colors ${discount.status === "Active" ? "bg-syngh-danger/10 text-syngh-danger border-syngh-danger/20" : "bg-syngh-success/10 text-syngh-success border-syngh-success/20"}`}
              >
                {discount.status === "Active" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Discount Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowAdd(false)}>
          <div className="syngh-modal w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-syngh-text">Add Discount</h3>
              <button onClick={() => setShowAdd(false)} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
                <i className="ri-close-line text-xl" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider">Name</label>
                <input
                  type="text"
                  value={newDiscount.name}
                  onChange={(e) => setNewDiscount((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm"
                  placeholder="Discount name"
                />
              </div>
              <div>
                <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider">Type</label>
                <select
                  value={newDiscount.type}
                  onChange={(e) => setNewDiscount((prev) => ({ ...prev, type: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm"
                >
                  <option value="Student">Student</option>
                  <option value="Senior">Senior</option>
                  <option value="PWD">PWD</option>
                  <option value="Staff">Staff</option>
                  <option value="Coupon">Coupon</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider">Percentage</label>
                <input
                  type="number"
                  value={newDiscount.percentage}
                  onChange={(e) => setNewDiscount((prev) => ({ ...prev, percentage: Number(e.target.value) }))}
                  className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm"
                  placeholder="0"
                  min={0}
                  max={100}
                />
              </div>
              <div>
                <label className="text-[10px] text-syngh-textMuted uppercase tracking-wider">Code (optional)</label>
                <input
                  type="text"
                  value={newDiscount.code}
                  onChange={(e) => setNewDiscount((prev) => ({ ...prev, code: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm"
                  placeholder="e.g. SUMMER20"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setDiscounts((prev) => [
                      ...prev,
                      {
                        id: prev.length + 1,
                        name: newDiscount.name,
                        type: newDiscount.type,
                        percentage: newDiscount.percentage,
                        code: newDiscount.code,
                        status: "Active",
                        usageCount: 0,
                        totalSaved: 0,
                      },
                    ]);
                    setShowAdd(false);
                    setNewDiscount({ name: "", type: "Student", percentage: 0, code: "", status: "Active" });
                  }}
                  className="flex-1 py-2 text-sm syngh-btn-primary"
                >
                  Add Discount
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}