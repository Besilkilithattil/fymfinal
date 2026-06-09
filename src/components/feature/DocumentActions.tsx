import { useState } from "react";
import { useActivityLogStatic } from "@/hooks/useActivityLog";
import ShareModal from "./ShareModal";
import ConfirmActionModal from "./ConfirmActionModal";

export interface DocumentActionsProps {
  moduleName: string;
  documentTitle: string;
  documentId: string;
  isLocked?: boolean;
  warningMessage?: string;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  variant?: "compact" | "full";
  className?: string;
}

export default function DocumentActions({
  moduleName,
  documentTitle,
  documentId,
  isLocked = false,
  warningMessage,
  onView,
  onEdit,
  onDelete,
  variant = "compact",
  className = "",
}: DocumentActionsProps) {
  const { logAction } = useActivityLogStatic();
  const [showShare, setShowShare] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"edit" | "delete">("edit");

  const handleView = () => {
    logAction(moduleName, "View Full", documentTitle, "User opened full document view");
    onView?.();
  };

  const handlePrint = () => {
    logAction(moduleName, "Print", documentTitle, "User printed document");
    window.print();
  };

  const handleDownloadPDF = () => {
    logAction(moduleName, "Download PDF", documentTitle, "User downloaded document as PDF");
    window.print();
  };

  const handleEdit = () => {
    setConfirmAction("edit");
    setShowConfirm(true);
  };

  const handleDelete = () => {
    setConfirmAction("delete");
    setShowConfirm(true);
  };

  const handleConfirmAction = (reason: string) => {
    if (confirmAction === "edit") {
      onEdit?.();
    } else {
      onDelete?.();
    }
  };

  if (variant === "full") {
    return (
      <>
        <div className={`flex items-center gap-2 ${className}`}>
          <button onClick={handleView} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 hover:bg-syngh-gold/20 transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-eye-line" /> View
          </button>
          <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-syngh-border text-syngh-textMuted hover:text-syngh-text hover:border-syngh-text/30 transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-printer-line" /> Print
          </button>
          <button onClick={handleDownloadPDF} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-syngh-border text-syngh-textMuted hover:text-syngh-danger hover:border-syngh-danger/30 transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-file-pdf-line" /> PDF
          </button>
          <button onClick={() => setShowShare(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-syngh-border text-syngh-textMuted hover:text-syngh-info hover:border-syngh-info/30 transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-share-line" /> Share
          </button>
          <button onClick={handleEdit} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-syngh-border text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-edit-line" /> Edit
          </button>
          <button onClick={handleDelete} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-syngh-border text-syngh-textMuted hover:text-syngh-danger hover:border-syngh-danger/30 transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-delete-bin-line" /> Delete
          </button>
        </div>
        <ShareModal open={showShare} onClose={() => setShowShare(false)} documentTitle={documentTitle} documentId={documentId} moduleName={moduleName} />
        <ConfirmActionModal
          open={showConfirm}
          onClose={() => setShowConfirm(false)}
          onConfirm={handleConfirmAction}
          action={confirmAction}
          documentTitle={documentTitle}
          isLocked={isLocked}
          warningMessage={warningMessage}
          moduleName={moduleName}
        />
      </>
    );
  }

  return (
    <>
      <div className={`flex items-center justify-center gap-1 ${className}`}>
        <button onClick={handleView} title="View Full" className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors cursor-pointer">
          <i className="ri-eye-line text-sm" />
        </button>
        <button onClick={handlePrint} title="Print" className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-text hover:border-syngh-text/30 transition-colors cursor-pointer">
          <i className="ri-printer-line text-sm" />
        </button>
        <button onClick={handleDownloadPDF} title="Download PDF" className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-danger hover:border-syngh-danger/30 transition-colors cursor-pointer">
          <i className="ri-file-pdf-line text-sm" />
        </button>
        <button onClick={() => setShowShare(true)} title="Share" className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-info hover:border-syngh-info/30 transition-colors cursor-pointer">
          <i className="ri-share-line text-sm" />
        </button>
        <button onClick={handleEdit} title="Edit" className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors cursor-pointer">
          <i className="ri-edit-line text-sm" />
        </button>
        <button onClick={handleDelete} title="Delete" className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-danger hover:border-syngh-danger/30 transition-colors cursor-pointer">
          <i className="ri-delete-bin-line text-sm" />
        </button>
      </div>
      <ShareModal open={showShare} onClose={() => setShowShare(false)} documentTitle={documentTitle} documentId={documentId} moduleName={moduleName} />
      <ConfirmActionModal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmAction}
        action={confirmAction}
        documentTitle={documentTitle}
        isLocked={isLocked}
        warningMessage={warningMessage}
        moduleName={moduleName}
      />
    </>
  );
}