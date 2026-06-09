import { currentGym } from "@/mocks/tenantData";

interface NoRecordsForGymProps {
  message?: string;
  gymId?: string;
  gymName?: string;
  icon?: string;
  action?: { label: string; onClick: () => void };
}

export default function NoRecordsForGym({
  message = "No records found for this gym",
  gymId = currentGym.id,
  gymName = currentGym.name,
  icon = "ri-inbox-line",
  action,
}: NoRecordsForGymProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 px-4 rounded-xl" style={{ background: "var(--syngh-bg)", border: "1px dashed var(--syngh-border)" }}>
      <div className="w-14 h-14 flex items-center justify-center rounded-xl" style={{ background: "rgba(107, 114, 128, 0.08)", border: "1px solid rgba(107, 114, 128, 0.15)" }}>
        <i className={`${icon} text-2xl`} style={{ color: "#6B7280" }} />
      </div>
      <p className="text-sm font-medium text-center" style={{ color: "var(--syngh-text)" }}>{message}</p>
      <p className="text-xs text-center max-w-sm" style={{ color: "var(--syngh-text-muted)" }}>
        Data is filtered by gym ID: <span className="font-mono">{gymId}</span> ({gymName}).
        If you believe this is incorrect, contact your administrator.
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-2 px-4 py-2 rounded-xl text-xs font-medium text-black"
          style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}