import { useState } from "react";
import ExportActions from "./ExportActions";

interface TableToolbarProps {
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
  moduleName: string;
  recordName?: string;
  data?: Record<string, unknown>[];
  fileName?: string;
  className?: string;
}

export default function TableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  children,
  moduleName,
  recordName,
  data,
  fileName,
  className = "",
}: TableToolbarProps) {
  const [sortField, setSortField] = useState("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  return (
    <div className={`syngh-card-elevated p-4 space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted text-sm" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9 pr-4 py-2 w-full syngh-input-3d text-sm"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {children}
          <ExportActions
            moduleName={moduleName}
            recordName={recordName}
            data={data}
            fileName={fileName}
            variant="btn"
          />
        </div>
      </div>
    </div>
  );
}

export function TableSortButton({
  field,
  label,
  currentField,
  currentDir,
  onSort,
}: {
  field: string;
  label: string;
  currentField: string;
  currentDir: "asc" | "desc";
  onSort: (field: string, dir: "asc" | "desc") => void;
}) {
  const active = currentField === field;
  const nextDir = active && currentDir === "asc" ? "desc" : "asc";
  return (
    <button
      onClick={() => onSort(field, nextDir)}
      className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
        active ? "text-syngh-gold bg-syngh-gold/10" : "text-syngh-textMuted hover:text-syngh-text"
      }`}
    >
      {label}
      {active && <i className={currentDir === "asc" ? "ri-arrow-up-line" : "ri-arrow-down-line"} />}
    </button>
  );
}