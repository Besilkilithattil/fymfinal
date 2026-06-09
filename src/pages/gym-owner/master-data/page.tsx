import { useState, useMemo } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { useMasterData } from "@/contexts/MasterDataContext";
import { masterDataCategories, MasterDataItem, MasterDataCategory, availableIcons, availableColors } from "@/mocks/masterData";

const GOLD = "#D4AF37";

function ColorDot({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <span
      className="inline-block rounded-full border border-white/20 flex-shrink-0"
      style={{ width: size, height: size, background: color }}
    />
  );
}

interface ItemFormModalProps {
  category: MasterDataCategory;
  editingItem: MasterDataItem | null;
  onClose: () => void;
  onSave: (data: Omit<MasterDataItem, "id" | "createdAt" | "updatedAt">) => void;
}

function ItemFormModal({ category, editingItem, onClose, onSave }: ItemFormModalProps) {
  const [form, setForm] = useState({
    value: editingItem?.value || "",
    description: editingItem?.description || "",
    color: editingItem?.color || GOLD,
    icon: editingItem?.icon || "ri-circle-line",
    sortOrder: editingItem?.sortOrder || 1,
    isActive: editingItem?.isActive ?? true,
    isDefault: editingItem?.isDefault ?? false,
  });
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [iconSearch, setIconSearch] = useState("");

  const filteredIcons = useMemo(
    () => availableIcons.filter((i) => i.toLowerCase().includes(iconSearch.toLowerCase())),
    [iconSearch]
  );

  const handleSave = () => {
    if (!form.value.trim()) return;
    onSave({ ...form, category });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="w-full max-w-xl my-8 rounded-2xl overflow-hidden"
        style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--syngh-border)" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.25)" }}>
              <i className="ri-database-2-line text-lg" style={{ color: GOLD }} />
            </div>
            <div>
              <h2 className="text-base font-semibold" style={{ color: "var(--syngh-text)" }}>
                {editingItem ? "Edit" : "Add"} {category}
              </h2>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Configure master data value</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
            style={{ color: "var(--syngh-text-muted)" }}
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Value */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--syngh-text)" }}>
              Value <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
              style={{
                background: "var(--syngh-input-bg)",
                border: "1px solid var(--syngh-border)",
                color: "var(--syngh-text)",
              }}
              placeholder="Enter value..."
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              onFocus={(e) => { e.target.style.borderColor = GOLD; }}
              onBlur={(e) => { e.target.style.borderColor = "var(--syngh-border)"; }}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--syngh-text)" }}>Description</label>
            <textarea
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all resize-none"
              style={{
                background: "var(--syngh-input-bg)",
                border: "1px solid var(--syngh-border)",
                color: "var(--syngh-text)",
              }}
              rows={2}
              placeholder="Short description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              onFocus={(e) => { e.target.style.borderColor = GOLD; }}
              onBlur={(e) => { e.target.style.borderColor = "var(--syngh-border)"; }}
            />
          </div>

          {/* Color & Icon Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Color */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--syngh-text)" }}>Display Color</label>
              <button
                onClick={() => { setShowColorPicker(!showColorPicker); setShowIconPicker(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border transition-all text-sm"
                style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
              >
                <ColorDot color={form.color} />
                <span className="font-mono text-xs flex-1 text-left">{form.color}</span>
                <i className="ri-arrow-down-s-line text-xs" style={{ color: "var(--syngh-text-muted)" }} />
              </button>
              {showColorPicker && (
                <div
                  className="mt-2 p-3 rounded-xl border"
                  style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
                >
                  <div className="grid grid-cols-7 gap-2">
                    {availableColors.map((c) => (
                      <button
                        key={c}
                        onClick={() => { setForm({ ...form, color: c }); setShowColorPicker(false); }}
                        className="w-7 h-7 rounded-lg border-2 transition-all hover:scale-110"
                        style={{
                          background: c,
                          borderColor: form.color === c ? "white" : "transparent",
                          boxShadow: form.color === c ? `0 0 0 2px ${c}` : "none",
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Icon */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--syngh-text)" }}>Display Icon</label>
              <button
                onClick={() => { setShowIconPicker(!showIconPicker); setShowColorPicker(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border transition-all text-sm"
                style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
              >
                <span className="w-5 h-5 flex items-center justify-center" style={{ color: form.color }}>
                  <i className={`${form.icon} text-base`} />
                </span>
                <span className="text-xs flex-1 text-left" style={{ color: "var(--syngh-text-muted)" }}>
                  {form.icon.replace("ri-", "").replace("-line", "")}
                </span>
                <i className="ri-arrow-down-s-line text-xs" style={{ color: "var(--syngh-text-muted)" }} />
              </button>
              {showIconPicker && (
                <div
                  className="mt-2 p-3 rounded-xl border"
                  style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
                >
                  <input
                    className="w-full px-2 py-1.5 rounded-lg text-xs mb-2 outline-none"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                    placeholder="Search icons..."
                    value={iconSearch}
                    onChange={(e) => setIconSearch(e.target.value)}
                  />
                  <div className="grid grid-cols-6 gap-1.5 max-h-32 overflow-y-auto">
                    {filteredIcons.map((ic) => (
                      <button
                        key={ic}
                        onClick={() => { setForm({ ...form, icon: ic }); setShowIconPicker(false); setIconSearch(""); }}
                        className="w-9 h-9 flex items-center justify-center rounded-lg transition-all"
                        style={{
                          background: form.icon === ic ? `${form.color}15` : "var(--syngh-input-bg)",
                          border: `1px solid ${form.icon === ic ? form.color + "60" : "var(--syngh-border)"}`,
                          color: form.icon === ic ? form.color : "var(--syngh-text-muted)",
                        }}
                        title={ic}
                      >
                        <i className={`${ic} text-sm`} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sort Order */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--syngh-text)" }}>Sort Order</label>
            <input
              type="number"
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
              style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
              value={form.sortOrder}
              min={1}
              onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 1 })}
            />
          </div>

          {/* Active Toggle */}
          <div
            className="flex items-center justify-between p-3 rounded-xl"
            style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}
          >
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Active</p>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Show in forms and filters</p>
            </div>
            <button
              onClick={() => setForm({ ...form, isActive: !form.isActive })}
              className="w-11 h-6 rounded-full transition-all flex-shrink-0 relative"
              style={{ background: form.isActive ? GOLD : "var(--syngh-border)" }}
            >
              <span
                className="absolute top-0.5 block w-5 h-5 rounded-full bg-white shadow transition-all"
                style={{ left: form.isActive ? "calc(100% - 22px)" : "2px" }}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t" style={{ borderColor: "var(--syngh-border)" }}>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm border transition-all"
            style={{ color: "var(--syngh-text-muted)", border: "1px solid var(--syngh-border)" }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!form.value.trim()}
            className="px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 transition-all"
            style={{ background: `linear-gradient(135deg, ${GOLD}, #B8960B)`, color: "#000" }}
          >
            {editingItem ? "Update" : "Add"} Value
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MasterDataPage() {
  const { items, getByCategory, getActiveByCategory, addItem, updateItem, deleteItem, toggleActive, reorderItem } = useMasterData();

  const [activeCategory, setActiveCategory] = useState<MasterDataCategory>("Inquiry Type");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterDataItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "warning" } | null>(null);

  const currentCategoryInfo = masterDataCategories.find((c) => c.id === activeCategory)!;
  const categoryItems = getByCategory(activeCategory);
  const filteredItems = useMemo(
    () => categoryItems.filter((i) => i.value.toLowerCase().includes(search.toLowerCase()) || i.description.toLowerCase().includes(search.toLowerCase())),
    [categoryItems, search]
  );

  const showToast = (message: string, type: "success" | "error" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = (data: Omit<MasterDataItem, "id" | "createdAt" | "updatedAt">) => {
    if (editingItem) {
      updateItem(editingItem.id, data);
      showToast(`"${data.value}" updated successfully.`);
    } else {
      addItem(data);
      showToast(`"${data.value}" added to ${activeCategory}.`);
    }
    setShowModal(false);
    setEditingItem(null);
  };

  const handleDelete = (id: string, value: string) => {
    deleteItem(id);
    setDeleteConfirm(null);
    showToast(`"${value}" deleted.`, "warning");
  };

  const handleToggle = (item: MasterDataItem) => {
    toggleActive(item.id);
    showToast(`"${item.value}" ${item.isActive ? "deactivated" : "activated"}.`);
  };

  const statsTotal = items.length;
  const statsActive = items.filter((i) => i.isActive).length;
  const statsCategories = masterDataCategories.length;
  const statsCategoryCount = categoryItems.length;

  return (
    <GymOwnerLayout
      title="Master Data"
      subtitle="Configure dropdown and filter values system-wide"
      headerActions={
        <div className="flex items-center gap-2">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: "var(--syngh-text-muted)" }} />
            <input
              className="pl-8 pr-4 py-2 rounded-lg text-sm outline-none transition-all w-48"
              style={{
                background: "var(--syngh-input-bg)",
                border: "1px solid var(--syngh-border)",
                color: "var(--syngh-text)",
              }}
              placeholder="Search values..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={(e) => { e.target.style.borderColor = GOLD; }}
              onBlur={(e) => { e.target.style.borderColor = "var(--syngh-border)"; }}
            />
          </div>
        </div>
      }
    >
      <div className="space-y-6">

        {/* Toast */}
        {toast && (
          <div
            className="fixed top-4 right-4 z-[9999] flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg"
            style={{
              background: "white",
              border: `1px solid ${toast.type === "error" ? "#FCA5A5" : toast.type === "warning" ? "#FCD34D" : "#BBF7D0"}`,
            }}
          >
            <i
              className={`text-base ${toast.type === "error" ? "ri-error-warning-line text-red-500" : toast.type === "warning" ? "ri-alert-line text-amber-500" : "ri-check-line text-green-500"}`}
            />
            <span className="text-sm text-gray-800">{toast.message}</span>
          </div>
        )}

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Categories", value: statsCategories, icon: "ri-apps-line", color: GOLD },
            { label: "Total Values", value: statsTotal, icon: "ri-database-2-line", color: "#3B82F6" },
            { label: "Active Values", value: statsActive, icon: "ri-checkbox-circle-line", color: "#22C55E" },
            { label: `${activeCategory} Values`, value: statsCategoryCount, icon: currentCategoryInfo.icon, color: "#8B5CF6" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl p-4 flex items-center gap-3"
              style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
            >
              <div
                className="w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0"
                style={{ background: `${s.color}15`, border: `1px solid ${s.color}25` }}
              >
                <i className={`${s.icon} text-lg`} style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Info Note */}
        <div
          className="flex items-start gap-3 p-4 rounded-xl"
          style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.2)" }}
        >
          <i className="ri-information-line text-lg flex-shrink-0 mt-0.5" style={{ color: GOLD }} />
          <div className="text-sm" style={{ color: "var(--syngh-text)" }}>
            <strong style={{ color: GOLD }}>Master Data is per gym/tenant.</strong>
            {" "}Each gym can create its own values. Inactive values are hidden from new forms and filters but remain visible in historical records.
            Super Admin can create default values for all gyms.
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-5">
          {/* Category Sidebar */}
          <div
            className="lg:w-72 flex-shrink-0 rounded-2xl overflow-hidden"
            style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
          >
            <div className="px-4 py-3 border-b" style={{ borderColor: "var(--syngh-border)" }}>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--syngh-text-muted)" }}>Categories</p>
            </div>
            <div className="py-2">
              {masterDataCategories.map((cat) => {
                const catItems = getByCategory(cat.id);
                const activeCount = catItems.filter((i) => i.isActive).length;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-all"
                    style={{
                      background: isActive ? `${GOLD}10` : "transparent",
                      borderLeft: isActive ? `3px solid ${GOLD}` : "3px solid transparent",
                      color: isActive ? GOLD : "var(--syngh-text-muted)",
                    }}
                  >
                    <span className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                      <i className={cat.icon} />
                    </span>
                    <span className="flex-1 truncate font-medium">{cat.name}</span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded-full flex-shrink-0"
                      style={{
                        background: isActive ? `${GOLD}20` : "var(--syngh-input-bg)",
                        color: isActive ? GOLD : "var(--syngh-text-muted)",
                      }}
                    >
                      {activeCount}/{catItems.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0 rounded-2xl overflow-hidden" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            {/* Category Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--syngh-border)" }}>
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0"
                  style={{ background: `${GOLD}10`, border: `1px solid ${GOLD}25` }}
                >
                  <i className={`${currentCategoryInfo.icon} text-base`} style={{ color: GOLD }} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>{currentCategoryInfo.name}</h3>
                  <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{currentCategoryInfo.description}</p>
                </div>
              </div>
              <button
                onClick={() => { setEditingItem(null); setShowModal(true); }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all"
                style={{ background: `linear-gradient(135deg, ${GOLD}, #B8960B)`, color: "#000" }}
              >
                <i className="ri-add-line" />
                Add Value
              </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ minWidth: "600px" }}>
                <thead>
                  <tr style={{ background: "var(--syngh-input-bg)", borderBottom: "1px solid var(--syngh-border)" }}>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--syngh-text-muted)" }}>#</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--syngh-text-muted)" }}>Value</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--syngh-text-muted)" }}>Description</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--syngh-text-muted)" }}>Color & Icon</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--syngh-text-muted)" }}>Status</th>
                    <th className="text-center px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--syngh-text-muted)" }}>Order</th>
                    <th className="text-center px-4 py-3 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--syngh-text-muted)" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item, idx) => (
                    <tr
                      key={item.id}
                      className="transition-colors"
                      style={{ borderBottom: "1px solid var(--syngh-border)" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = "var(--syngh-input-bg)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = "transparent"; }}
                    >
                      {/* Row number */}
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--syngh-text-muted)" }}>{idx + 1}</td>

                      {/* Value with preview */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0"
                            style={{ background: `${item.color}18`, border: `1px solid ${item.color}30` }}
                          >
                            <i className={`${item.icon} text-sm`} style={{ color: item.color }} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>{item.value}</p>
                            {item.isDefault && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: `${GOLD}15`, color: GOLD, border: `1px solid ${GOLD}30` }}>Default</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Description */}
                      <td className="px-4 py-3">
                        <p className="text-xs max-w-[200px] truncate" style={{ color: "var(--syngh-text-muted)" }} title={item.description}>
                          {item.description || "—"}
                        </p>
                      </td>

                      {/* Color & Icon preview */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <ColorDot color={item.color} />
                          <span className="text-xs font-mono" style={{ color: "var(--syngh-text-muted)" }}>{item.color}</span>
                        </div>
                      </td>

                      {/* Status Toggle */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggle(item)}
                          className="flex items-center gap-2 transition-all"
                        >
                          <div
                            className="w-9 h-5 rounded-full relative transition-all"
                            style={{ background: item.isActive ? GOLD : "var(--syngh-border)" }}
                          >
                            <span
                              className="absolute top-0.5 block w-4 h-4 rounded-full bg-white shadow transition-all"
                              style={{ left: item.isActive ? "calc(100% - 18px)" : "2px" }}
                            />
                          </div>
                          <span
                            className="text-xs font-medium"
                            style={{ color: item.isActive ? "#22C55E" : "var(--syngh-text-muted)" }}
                          >
                            {item.isActive ? "Active" : "Inactive"}
                          </span>
                        </button>
                      </td>

                      {/* Order Buttons */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => reorderItem(item.id, "up")}
                            className="w-6 h-6 flex items-center justify-center rounded transition-all"
                            style={{ color: "var(--syngh-text-muted)", border: "1px solid var(--syngh-border)", background: "var(--syngh-input-bg)" }}
                            title="Move Up"
                          >
                            <i className="ri-arrow-up-s-line text-xs" />
                          </button>
                          <span className="text-xs w-5 text-center font-mono" style={{ color: "var(--syngh-text-muted)" }}>{item.sortOrder}</span>
                          <button
                            onClick={() => reorderItem(item.id, "down")}
                            className="w-6 h-6 flex items-center justify-center rounded transition-all"
                            style={{ color: "var(--syngh-text-muted)", border: "1px solid var(--syngh-border)", background: "var(--syngh-input-bg)" }}
                            title="Move Down"
                          >
                            <i className="ri-arrow-down-s-line text-xs" />
                          </button>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => { setEditingItem(item); setShowModal(true); }}
                            className="w-7 h-7 flex items-center justify-center rounded-lg transition-all"
                            style={{ color: "var(--syngh-text-muted)", border: "1px solid var(--syngh-border)", background: "var(--syngh-input-bg)" }}
                            title="Edit"
                          >
                            <i className="ri-pencil-line text-xs" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(item.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg transition-all hover:text-red-500 hover:border-red-300"
                            style={{ color: "var(--syngh-text-muted)", border: "1px solid var(--syngh-border)", background: "var(--syngh-input-bg)" }}
                            title="Delete"
                          >
                            <i className="ri-delete-bin-line text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredItems.length === 0 && (
              <div className="py-12 text-center">
                <div
                  className="w-12 h-12 mx-auto mb-3 flex items-center justify-center rounded-full"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}
                >
                  <i className="ri-inbox-line text-xl" style={{ color: "var(--syngh-text-muted)" }} />
                </div>
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>No values found</p>
                <p className="text-xs mt-1" style={{ color: "var(--syngh-text-muted)" }}>
                  {search ? "Try adjusting your search" : `Click "Add Value" to create the first ${activeCategory} value`}
                </p>
              </div>
            )}

            {/* Footer */}
            {filteredItems.length > 0 && (
              <div className="px-5 py-3 border-t flex items-center justify-between" style={{ borderColor: "var(--syngh-border)" }}>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>
                  Showing <strong>{filteredItems.length}</strong> of <strong>{categoryItems.length}</strong> values &mdash; {categoryItems.filter((i) => i.isActive).length} active
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: "#22C55E" }} />
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{categoryItems.filter((i) => i.isActive).length} Active</span>
                  <span className="w-2 h-2 rounded-full ml-2" style={{ background: "var(--syngh-border)" }} />
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{categoryItems.filter((i) => !i.isActive).length} Inactive</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <ItemFormModal
          category={activeCategory}
          editingItem={editingItem}
          onClose={() => { setShowModal(false); setEditingItem(null); }}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 text-center"
            style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
          >
            <div
              className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-full"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}
            >
              <i className="ri-delete-bin-line text-xl text-red-500" />
            </div>
            <h3 className="text-base font-semibold mb-2" style={{ color: "var(--syngh-text)" }}>Delete Value?</h3>
            <p className="text-sm mb-6" style={{ color: "var(--syngh-text-muted)" }}>
              Are you sure? This value will be removed from the system. Historical records will still show it.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl text-sm border transition-all"
                style={{ color: "var(--syngh-text-muted)", border: "1px solid var(--syngh-border)" }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const item = items.find((i) => i.id === deleteConfirm);
                  if (item) handleDelete(deleteConfirm, item.value);
                }}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
                style={{ background: "linear-gradient(135deg, #EF4444, #DC2626)" }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}