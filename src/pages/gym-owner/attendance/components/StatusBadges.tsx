import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  className: string;
  icon?: string;
}

function Badge({ children, className, icon }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${className}`}
    >
      {icon && (
        <span className="w-3.5 h-3.5 flex items-center justify-center">
          <i className={`${icon} text-[10px]`} />
        </span>
      )}
      {children}
    </span>
  );
}

export function DoorResultBadge({ result }: { result: string }) {
  if (result === "Granted") {
    return (
      <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200" icon="ri-check-line">
        Granted
      </Badge>
    );
  }
  if (result === "Denied") {
    return (
      <Badge className="bg-red-50 text-red-700 border border-red-200" icon="ri-close-line">
        Denied
      </Badge>
    );
  }
  if (result === "Manual Override") {
    return (
      <Badge className="bg-amber-50 text-amber-700 border border-amber-200" icon="ri-shield-keyhole-line">
        Manual Override
      </Badge>
    );
  }
  return (
    <Badge className="bg-gray-50 text-gray-600 border border-gray-200" icon="ri-question-line">
      {result}
    </Badge>
  );
}

export function MembershipStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    expired: "bg-red-50 text-red-700 border border-red-200",
    expiring: "bg-amber-50 text-amber-700 border border-amber-200",
    freezed: "bg-blue-50 text-blue-700 border border-blue-200",
    blocked: "bg-rose-950 text-rose-50 border border-rose-800",
  };
  const icons: Record<string, string> = {
    active: "ri-check-line",
    expired: "ri-close-line",
    expiring: "ri-time-line",
    freezed: "ri-snowflake-line",
    blocked: "ri-forbid-2-line",
  };
  const normalized = status.toLowerCase();
  return (
    <Badge className={styles[normalized] || styles.active} icon={icons[normalized] || icons.active}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

export function MethodBadge({ method }: { method: string }) {
  const styles: Record<string, string> = {
    Biometric: "bg-amber-50 text-amber-800 border border-amber-200",
    RFID: "bg-blue-50 text-blue-700 border border-blue-200",
    Kiosk: "bg-purple-50 text-purple-700 border border-purple-200",
    Manual: "bg-gray-50 text-gray-700 border border-gray-200",
  };
  const icons: Record<string, string> = {
    Biometric: "ri-fingerprint-line",
    RFID: "ri-rfid-line",
    Kiosk: "ri-computer-line",
    Manual: "ri-hand-coin-line",
  };
  return (
    <Badge className={styles[method] || styles.Manual} icon={icons[method] || "ri-question-line"}>
      {method}
    </Badge>
  );
}

export function StaffStatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return (
      <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200" icon="ri-check-line">
        Active
      </Badge>
    );
  }
  return (
    <Badge className="bg-gray-100 text-gray-500 border border-gray-200" icon="ri-user-unfollow-line">
      Inactive
    </Badge>
  );
}

export function AlertSeverityBadge({ severity }: { severity: string }) {
  const styles: Record<string, string> = {
    high: "bg-red-50 text-red-700 border border-red-200",
    medium: "bg-amber-50 text-amber-700 border border-amber-200",
    low: "bg-blue-50 text-blue-700 border border-blue-200",
  };
  const icons: Record<string, string> = {
    high: "ri-alarm-warning-line",
    medium: "ri-alert-line",
    low: "ri-information-line",
  };
  return (
    <Badge className={styles[severity] || styles.low} icon={icons[severity] || icons.low}>
      {severity.charAt(0).toUpperCase() + severity.slice(1)}
    </Badge>
  );
}

export function AlertTypeBadge({ type }: { type: string }) {
  const labels: Record<string, string> = {
    "expired-access": "Expired Access",
    "inactive-staff": "Inactive Staff",
    "unknown-biometric": "Unknown Biometric",
    "device-offline": "Device Offline",
    "multiple-failed": "Failed Attempts",
  };
  const icons: Record<string, string> = {
    "expired-access": "ri-calendar-close-line",
    "inactive-staff": "ri-user-unfollow-line",
    "unknown-biometric": "ri-fingerprint-line",
    "device-offline": "ri-wifi-off-line",
    "multiple-failed": "ri-shield-cross-line",
  };
  return (
    <Badge className="bg-gray-50 text-gray-600 border border-gray-200" icon={icons[type] || "ri-bell-line"}>
      {labels[type] || type}
    </Badge>
  );
}