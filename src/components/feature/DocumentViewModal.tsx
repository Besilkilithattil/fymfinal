import { useActivityLogStatic } from "@/hooks/useActivityLog";

interface DocumentViewModalProps {
  open: boolean;
  onClose: () => void;
  documentTitle: string;
  documentId: string;
  moduleName: string;
  gymName?: string;
  gymAddress?: string;
  createdBy?: string;
  approvedBy?: string;
  dateTime?: string;
  children: React.ReactNode;
  onPrint?: () => void;
  onDownloadPDF?: () => void;
  onShare?: () => void;
}

export default function DocumentViewModal({
  open,
  onClose,
  documentTitle,
  documentId,
  moduleName,
  gymName = "Gold Fitness Manila",
  gymAddress = "123 Ayala Avenue, Makati City, Philippines",
  createdBy = "Carlos Reyes",
  approvedBy = "David Reyes",
  dateTime,
  children,
  onPrint,
  onDownloadPDF,
  onShare,
}: DocumentViewModalProps) {
  const { logAction } = useActivityLogStatic();
  const dt = dateTime || new Date().toLocaleString("en-PH");

  if (!open) return null;

  const handlePrint = () => {
    logAction(moduleName, "Print", documentTitle, "Printed from full view modal");
    onPrint?.();
    window.print();
  };

  const handleDownloadPDF = () => {
    logAction(moduleName, "Download PDF", documentTitle, "Downloaded PDF from full view modal");
    onDownloadPDF?.();
    window.print();
  };

  const handleShare = () => {
    logAction(moduleName, "Share", documentTitle, "Shared from full view modal");
    onShare?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto" onClick={onClose}>
      <div
        className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-4xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-file-list-line text-lg text-syngh-gold" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">{documentTitle}</h2>
              <p className="text-xs text-syngh-textMuted">{documentId} · {dt}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-syngh-border text-syngh-textMuted hover:text-syngh-info hover:border-syngh-info/30 transition-colors cursor-pointer"
            >
              <i className="ri-share-line text-sm" />
            </button>
            <button
              onClick={handleDownloadPDF}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-syngh-border text-syngh-textMuted hover:text-syngh-danger hover:border-syngh-danger/30 transition-colors cursor-pointer"
            >
              <i className="ri-file-pdf-line text-sm" />
            </button>
            <button
              onClick={handlePrint}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-syngh-border text-syngh-textMuted hover:text-syngh-text hover:border-syngh-text/30 transition-colors cursor-pointer"
            >
              <i className="ri-printer-line text-sm" />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all cursor-pointer"
            >
              <i className="ri-close-line text-lg" />
            </button>
          </div>
        </div>

        {/* Document Body - Print-friendly */}
        <div className="p-6 space-y-6">
          {/* Gym Header */}
          <div className="flex items-start justify-between border-b border-syngh-border pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-syngh-gold/10 border border-syngh-gold/20">
                <i className="ri-apps-line text-xl text-syngh-gold" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-wider">SYNGH <span className="text-syngh-gold">OS</span></h3>
                <p className="text-sm text-syngh-gold font-medium">{gymName}</p>
                <p className="text-xs text-syngh-textMuted">{gymAddress}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-syngh-textMuted">Document ID</p>
              <p className="text-sm font-mono text-white">{documentId}</p>
              <p className="text-xs text-syngh-textMuted mt-1">Date</p>
              <p className="text-sm font-mono text-white">{dt}</p>
            </div>
          </div>

          {/* Document Content */}
          <div>{children}</div>

          {/* Footer */}
          <div className="border-t border-syngh-border pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs text-syngh-textMuted mb-1">Created By</p>
              <p className="text-sm font-medium text-white">{createdBy}</p>
            </div>
            <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs text-syngh-textMuted mb-1">Approved By</p>
              <p className="text-sm font-medium text-white">{approvedBy}</p>
            </div>
            <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-xs text-syngh-textMuted mb-1">Status</p>
              <p className="text-sm font-medium text-syngh-success">Verified</p>
            </div>
          </div>

          {/* Print Footer */}
          <div className="text-center pt-2 border-t border-syngh-border/50">
            <p className="text-[10px] text-syngh-textMuted">
              Generated by SYNGH OS · {gymName} · This is an official document. Any alteration renders this document invalid.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 text-sm font-medium bg-syngh-gold text-syngh-bg rounded-lg hover:bg-syngh-goldDark transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-printer-line mr-1" /> Print
          </button>
        </div>
      </div>
    </div>
  );
}