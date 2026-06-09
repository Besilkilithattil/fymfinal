/**
 * Light-mode-aware shared building blocks for all gym-owner pages.
 * Using CSS variable inline styles to be fully theme-aware.
 */

/* --------- Filter / Search Bar container --------- */
export function FilterBar({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl p-4 mb-0"
      style={{
        background: "var(--syngh-card)",
        border: "1px solid var(--syngh-border)",
        boxShadow: "var(--syngh-shadow-card)",
      }}
    >
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between flex-wrap">
        {children}
      </div>
    </div>
  );
}

/* --------- Table Container --------- */
export function TableContainer({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: "var(--syngh-card)",
        border: "1px solid var(--syngh-border)",
        boxShadow: "var(--syngh-shadow-card)",
      }}
    >
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

/* --------- Table Header --------- */
export function TableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead style={{ background: "var(--syngh-table-header)", borderBottom: "1px solid var(--syngh-border)" }}>
      {children}
    </thead>
  );
}

/* --------- Table Header Cell --------- */
export function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      className={`text-xs font-semibold px-4 py-3 whitespace-nowrap ${className}`}
      style={{ color: "var(--syngh-text-muted)" }}
    >
      {children}
    </th>
  );
}

/* --------- Table Row --------- */
export function Tr({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <tr
      className={`transition-colors cursor-default ${className}`}
      style={{ borderBottom: "1px solid var(--syngh-border)" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = "var(--syngh-card-hover)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = ""; }}
    >
      {children}
    </tr>
  );
}

/* --------- Table Cell --------- */
export function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <td className={`px-4 py-3 text-sm ${className}`} style={{ color: "var(--syngh-text)" }}>
      {children}
    </td>
  );
}

/* --------- Text Muted --------- */
export function Muted({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`text-sm ${className}`} style={{ color: "var(--syngh-text-muted)" }}>
      {children}
    </span>
  );
}

/* --------- Search Input --------- */
export function SearchInput({ value, onChange, placeholder = "Search..." }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <span
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center"
        style={{ color: "var(--syngh-text-dark)" }}
      >
        <i className="ri-search-line text-sm" />
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-4 py-2 rounded-xl text-sm w-full sm:w-64 focus:outline-none transition-all"
        style={{
          background: "var(--syngh-input-bg)",
          border: "1px solid var(--syngh-input-border)",
          color: "var(--syngh-text)",
        }}
        onFocus={(e) => {
          (e.currentTarget as HTMLInputElement).style.borderColor = "#D4AF37";
          (e.currentTarget as HTMLInputElement).style.boxShadow = "0 0 0 3px rgba(212,175,55,0.1)";
        }}
        onBlur={(e) => {
          (e.currentTarget as HTMLInputElement).style.borderColor = "var(--syngh-input-border)";
          (e.currentTarget as HTMLInputElement).style.boxShadow = "none";
        }}
      />
    </div>
  );
}

/* --------- Select Input --------- */
export function SelectInput({ value, onChange, children, className = "" }: { value: string; onChange: (v: string) => void; children: React.ReactNode; className?: string }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`px-3 py-2 rounded-xl text-sm focus:outline-none transition-all ${className}`}
      style={{
        background: "var(--syngh-input-bg)",
        border: "1px solid var(--syngh-input-border)",
        color: "var(--syngh-text)",
      }}
    >
      {children}
    </select>
  );
}

/* --------- Export Button --------- */
export function ExportBtn({ onClick }: { onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all whitespace-nowrap"
      style={{ color: "var(--syngh-text-muted)", border: "1px solid var(--syngh-border)", background: "var(--syngh-card)" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#D4AF37"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--syngh-text-muted)"; }}
    >
      <i className="ri-download-line" /> Export
    </button>
  );
}

/* --------- Add Button (gold outlined) --------- */
export function AddBtn({ onClick, label = "Add" }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
      style={{
        background: "rgba(212,175,55,0.09)",
        border: "1px solid rgba(212,175,55,0.3)",
        color: "#B8960B",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(212,175,55,0.15)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(212,175,55,0.09)"; }}
    >
      <i className="ri-add-line" />
      {label}
    </button>
  );
}

/* --------- Action Icon Button --------- */
export function ActionBtn({ icon, title, onClick, variant = "default" }: { icon: string; title?: string; onClick?: () => void; variant?: "default" | "danger" | "success" | "info" | "warning" }) {
  const colors: Record<string, string> = {
    default: "#D4AF37",
    danger: "#DC2626",
    success: "#16A34A",
    info: "#2563EB",
    warning: "#D97706",
  };
  const bgs: Record<string, string> = {
    default: "rgba(212,175,55,0.1)",
    danger: "rgba(220,38,38,0.1)",
    success: "rgba(22,163,74,0.1)",
    info: "rgba(37,99,235,0.1)",
    warning: "rgba(245,158,11,0.1)",
  };
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-7 h-7 flex items-center justify-center rounded-lg text-sm transition-all"
      style={{ color: "var(--syngh-text-muted)" }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.color = colors[variant];
        (e.currentTarget as HTMLButtonElement).style.background = bgs[variant];
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.color = "var(--syngh-text-muted)";
        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
      }}
    >
      <i className={`${icon}`} />
    </button>
  );
}

/* --------- Tab Bar --------- */
export function TabBar({ tabs, active, onChange }: { tabs: string[]; active: string; onChange: (t: string) => void }) {
  return (
    <div
      className="flex flex-wrap gap-1 p-1.5 rounded-xl"
      style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", boxShadow: "var(--syngh-shadow-card)" }}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`syngh-tab-3d px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${active === tab ? "active" : ""}`}
          style={
            active === tab
              ? {
                  background: "rgba(212,175,55,0.1)",
                  color: "#B8960B",
                  border: "1px solid rgba(212,175,55,0.25)",
                }
              : {
                  color: "var(--syngh-text-muted)",
                  border: "1px solid transparent",
                }
          }
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

/* --------- Modal Shell --------- */
export function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      style={{ background: "var(--syngh-overlay)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="relative w-full max-w-2xl my-8 rounded-[18px]"
        style={{
          background: "var(--syngh-card)",
          border: "1px solid var(--syngh-border)",
          boxShadow: "var(--syngh-shadow-lift)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
      <div className="fixed inset-0 -z-10" onClick={onClose} />
    </div>
  );
}

export function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div
      className="flex items-center justify-between px-6 py-4"
      style={{ borderBottom: "1px solid var(--syngh-border)" }}
    >
      <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>{title}</h2>
      <button
        onClick={onClose}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
        style={{ color: "var(--syngh-text-muted)" }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#D4AF37"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--syngh-text-muted)"; }}
      >
        <i className="ri-close-line text-lg" />
      </button>
    </div>
  );
}

export function ModalFooter({ onCancel, onConfirm, confirmLabel = "Save", confirmColor = "gold" }: {
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  confirmColor?: string;
}) {
  const btnStyles: Record<string, { bg: string; color: string; hoverBg: string }> = {
    gold:    { bg: "#D4AF37", color: "#111827", hoverBg: "#B8960B" },
    success: { bg: "#16A34A", color: "#FFFFFF", hoverBg: "#15803D" },
    danger:  { bg: "#DC2626", color: "#FFFFFF", hoverBg: "#B91C1C" },
    info:    { bg: "#2563EB", color: "#FFFFFF", hoverBg: "#1D4ED8" },
    warning: { bg: "#F59E0B", color: "#111827", hoverBg: "#D97706" },
  };
  const s = btnStyles[confirmColor] || btnStyles.gold;

  return (
    <div
      className="flex justify-end gap-3 px-6 py-4"
      style={{ borderTop: "1px solid var(--syngh-border)" }}
    >
      <button
        onClick={onCancel}
        className="px-4 py-2 text-sm rounded-xl transition-colors"
        style={{ color: "var(--syngh-text-muted)", border: "1px solid var(--syngh-border)", background: "transparent" }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#D4AF37"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--syngh-text-muted)"; }}
      >
        Cancel
      </button>
      <button
        onClick={onConfirm}
        className="px-4 py-2 text-sm font-semibold rounded-xl transition-all whitespace-nowrap"
        style={{ background: s.bg, color: s.color }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = s.hoverBg; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = s.bg; }}
      >
        {confirmLabel}
      </button>
    </div>
  );
}

/* --------- Form Input --------- */
export function FormInput({ label, type = "text", placeholder, value, onChange, className = "" }: {
  label: string;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (v: string) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium mb-2" style={{ color: "var(--syngh-text-muted)" }}>{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all"
        style={{
          background: "var(--syngh-input-bg)",
          border: "1px solid var(--syngh-input-border)",
          color: "var(--syngh-text)",
        }}
        onFocus={(e) => {
          (e.currentTarget as HTMLInputElement).style.borderColor = "#D4AF37";
          (e.currentTarget as HTMLInputElement).style.boxShadow = "0 0 0 3px rgba(212,175,55,0.1)";
        }}
        onBlur={(e) => {
          (e.currentTarget as HTMLInputElement).style.borderColor = "var(--syngh-input-border)";
          (e.currentTarget as HTMLInputElement).style.boxShadow = "none";
        }}
      />
    </div>
  );
}

/* --------- Status Badge --------- */
export function StatusBadge({ status, type = "neutral" }: { status: string; type?: "success" | "warning" | "danger" | "info" | "gold" | "neutral" }) {
  const styleMap: Record<string, { bg: string; color: string }> = {
    success: { bg: "rgba(22,163,74,0.1)",   color: "#16A34A" },
    warning: { bg: "rgba(245,158,11,0.1)",  color: "#D97706" },
    danger:  { bg: "rgba(220,38,38,0.1)",   color: "#DC2626" },
    info:    { bg: "rgba(37,99,235,0.08)",  color: "#2563EB" },
    gold:    { bg: "rgba(212,175,55,0.1)",  color: "#B8960B" },
    neutral: { bg: "rgba(107,114,128,0.08)", color: "#6B7280" },
  };
  const s = styleMap[type] || styleMap.neutral;

  return (
    <span
      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap"
      style={{ background: s.bg, color: s.color }}
    >
      {status}
    </span>
  );
}