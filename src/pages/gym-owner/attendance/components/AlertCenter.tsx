import { AlertSeverityBadge, AlertTypeBadge } from "./StatusBadges";
import type { attendanceAlerts } from "@/mocks/attendance";

export default function AlertCenter({
  alerts,
  onResolve,
}: {
  alerts: (typeof attendanceAlerts)[];
  onResolve?: (id: string) => void;
}) {
  const unresolved = alerts.filter((a) => !a.resolved);

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
            <i className="ri-alarm-warning-line text-red-500 text-sm" />
          </span>
          <h3 className="text-sm font-semibold text-gray-800">Attendance Alerts</h3>
          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-medium">
            {unresolved.length}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500">{unresolved.length} unresolved</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Alert</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Type</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Severity</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Time</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Status</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {unresolved.map((alert) => (
              <tr key={alert.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800 whitespace-nowrap">{alert.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-1 max-w-xs">{alert.description}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <AlertTypeBadge type={alert.type} />
                </td>
                <td className="px-4 py-3">
                  <AlertSeverityBadge severity={alert.severity} />
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-600 whitespace-nowrap">{alert.time}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap bg-amber-50 text-amber-700 border border-amber-200">
                    <span className="w-3.5 h-3.5 flex items-center justify-center">
                      <i className="ri-time-line text-[10px]" />
                    </span>
                    Pending
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => onResolve?.(alert.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                  >
                    <span className="w-3.5 h-3.5 flex items-center justify-center">
                      <i className="ri-check-line text-[10px]" />
                    </span>
                    Resolve
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {unresolved.length === 0 && (
        <div className="px-5 py-12 text-center">
          <span className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
            <i className="ri-check-double-line text-emerald-500 text-lg" />
          </span>
          <p className="text-sm text-gray-500">All alerts resolved</p>
        </div>
      )}
    </div>
  );
}