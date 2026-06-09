import { InvoiceEditEntry } from "@/mocks/invoiceEditHistory";

interface InvoiceHistoryModalProps {
  invoiceNo: string;
  history: InvoiceEditEntry[];
  onClose: () => void;
}

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function InvoiceHistoryModal({ invoiceNo, history, onClose }: InvoiceHistoryModalProps) {
  if (history.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
        <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg my-8">
          <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
            <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>
              Edit History — {invoiceNo}
            </h2>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
              <i className="ri-close-line text-lg" />
            </button>
          </div>
          <div className="p-8 flex flex-col items-center gap-3">
            <div className="w-14 h-14 flex items-center justify-center rounded-xl" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
              <i className="ri-history-line text-2xl" style={{ color: "#D4AF37" }} />
            </div>
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>No edits yet</p>
            <p className="text-xs text-center max-w-xs" style={{ color: "var(--syngh-text-muted)" }}>
              This invoice has not been edited. Any changes will be tracked here.
            </p>
          </div>
          <div className="px-6 py-4 border-t border-syngh-border flex justify-end">
            <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">Close</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-3xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>
            Edit History — {invoiceNo}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 max-h-[560px] overflow-y-auto">
          <div className="space-y-4">
            {history.map((entry, index) => (
              <div key={entry.id} className="relative pl-6">
                {index !== history.length - 1 && (
                  <div className="absolute left-[11px] top-6 bottom-0 w-px bg-syngh-border" />
                )}
                <div className="absolute left-0 top-1 w-[22px] h-[22px] flex items-center justify-center rounded-full flex-shrink-0" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.25)" }}>
                  <i className="ri-pencil-line text-[10px]" style={{ color: "#D4AF37" }} />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-syngh-gold">{entry.editedBy}</span>
                  <span className="text-[11px] text-syngh-textMuted">{entry.editedByRole}</span>
                  <span className="text-[11px] text-syngh-textMuted">·</span>
                  <span className="text-[11px] text-syngh-textMuted">{entry.editedAt}</span>
                </div>
                <div className="p-3 rounded-lg space-y-2" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-syngh-textMuted w-24">Item</span>
                    <span className="text-xs text-syngh-textMuted line-through">{entry.oldItem}</span>
                    <i className="ri-arrow-right-line text-[10px] text-syngh-textMuted" />
                    <span className="text-xs text-syngh-gold font-medium">{entry.newItem}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-syngh-textMuted w-24">Amount</span>
                    <span className="text-xs text-syngh-textMuted line-through">{formatPeso(entry.oldAmount)}</span>
                    <i className="ri-arrow-right-line text-[10px] text-syngh-textMuted" />
                    <span className="text-xs text-syngh-gold font-medium">{formatPeso(entry.newAmount)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-syngh-textMuted w-24">Start Date</span>
                    <span className="text-xs text-syngh-textMuted line-through">{entry.oldStartDate}</span>
                    <i className="ri-arrow-right-line text-[10px] text-syngh-textMuted" />
                    <span className="text-xs text-syngh-gold font-medium">{entry.newStartDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-syngh-textMuted w-24">Expiry</span>
                    <span className="text-xs text-syngh-textMuted line-through">{entry.oldExpiry}</span>
                    <i className="ri-arrow-right-line text-[10px] text-syngh-textMuted" />
                    <span className="text-xs text-syngh-gold font-medium">{entry.newExpiry}</span>
                  </div>
                  <div className="pt-2" style={{ borderTop: "1px solid var(--syngh-border)" }}>
                    <span className="text-[11px] text-syngh-textMuted">
                      <i className="ri-chat-3-line mr-1" />{entry.reason}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="px-6 py-4 border-t border-syngh-border flex justify-end">
          <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">Close</button>
        </div>
      </div>
    </div>
  );
}