import { useActivityLogStatic } from "@/hooks/useActivityLog";

interface ExportActionsProps {
  moduleName: string;
  recordName?: string;
  onBeforeExport?: () => void;
  data?: Record<string, unknown>[];
  fileName?: string;
  variant?: "pill" | "btn" | "icon";
  className?: string;
}

export default function ExportActions({
  moduleName,
  recordName = "Report",
  data,
  fileName = "report",
  variant = "pill",
  className = "",
}: ExportActionsProps) {
  const { logAction } = useActivityLogStatic();

  const handlePrint = () => {
    logAction(moduleName, "Print", recordName, "User initiated print action");
    window.print();
  };

  const handleExportExcel = () => {
    logAction(moduleName, "Export Excel", recordName, "User exported data to Excel format");
    if (!data || data.length === 0) {
      alert("No data available to export.");
      return;
    }
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((h) => {
            const val = row[h];
            if (val === null || val === undefined) return "";
            const str = String(val).replace(/"/g, '""');
            return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
          })
          .join(",")
      ),
    ];
    const csv = "\uFEFF" + csvRows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${fileName}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = () => {
    logAction(moduleName, "Download PDF", recordName, "User downloaded PDF report");
    window.print();
  };

  if (variant === "icon") {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <button
          onClick={handleExportExcel}
          title="Export Excel"
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors cursor-pointer"
        >
          <i className="ri-file-excel-line text-sm" />
        </button>
        <button
          onClick={handleDownloadPDF}
          title="Download PDF"
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-syngh-border text-syngh-textMuted hover:text-syngh-danger hover:border-syngh-danger/30 transition-colors cursor-pointer"
        >
          <i className="ri-file-pdf-line text-sm" />
        </button>
        <button
          onClick={handlePrint}
          title="Print"
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-syngh-border text-syngh-textMuted hover:text-syngh-text hover:border-syngh-text/30 transition-colors cursor-pointer"
        >
          <i className="ri-printer-line text-sm" />
        </button>
      </div>
    );
  }

  if (variant === "btn") {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <button
          onClick={handleExportExcel}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm border border-syngh-border hover:border-syngh-gold/30 hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap"
          style={{ background: "var(--syngh-card)", color: "var(--syngh-text-muted)" }}
        >
          <i className="ri-file-excel-line" /> Excel
        </button>
        <button
          onClick={handleDownloadPDF}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm border border-syngh-border hover:border-syngh-danger/30 hover:text-syngh-danger transition-colors cursor-pointer whitespace-nowrap"
          style={{ background: "var(--syngh-card)", color: "var(--syngh-text-muted)" }}
        >
          <i className="ri-file-pdf-line" /> PDF
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm border border-syngh-border hover:border-syngh-text/30 hover:text-syngh-text transition-colors cursor-pointer whitespace-nowrap"
          style={{ background: "var(--syngh-card)", color: "var(--syngh-text-muted)" }}
        >
          <i className="ri-printer-line" /> Print
        </button>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        onClick={handleExportExcel}
        className="syngh-pill flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap"
      >
        <i className="ri-file-excel-line" /> Excel
      </button>
      <button
        onClick={handleDownloadPDF}
        className="syngh-pill flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap"
      >
        <i className="ri-file-pdf-line" /> PDF
      </button>
      <button
        onClick={handlePrint}
        className="syngh-pill flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap"
      >
        <i className="ri-printer-line" /> Print
      </button>
    </div>
  );
}