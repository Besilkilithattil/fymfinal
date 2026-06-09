import { useState } from "react";
import type { unknownLogsData } from "@/mocks/attendance";

export default function UnknownLogsTable({
  data,
}: {
  data: (typeof unknownLogsData)[];
}) {
  const [showModal, setShowModal] = useState<string | null>(null);

  const getReasonIcon = (reason: string) => {
    const icons: Record<string, string> = {
      "Unknown Face": "ri-user-unfollow-line",
      "Unknown Fingerprint": "ri-fingerprint-line",
      "Invalid RFID": "ri-rfid-line",
      "Not Synced": "ri-refresh-line",
      "Deleted User": "ri-delete-bin-line",
    };
    return icons[reason] || "ri-question-line";
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
            <i className="ri-question-mark text-amber-600 text-sm" />
          </span>
          <h3 className="text-sm font-semibold text-gray-800">Unknown Logs</h3>
          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
            {data.length}
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Device Capture</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Device ID</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Time</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Method</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Reason</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Device</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="w-9 h-9 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center flex-shrink-0">
                    <i className="ri-user-3-line text-gray-400 text-sm" />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm font-mono text-gray-700 whitespace-nowrap">{log.deviceId}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-700 whitespace-nowrap">{log.time}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap bg-gray-50 text-gray-600 border border-gray-200">
                    <span className="w-3.5 h-3.5 flex items-center justify-center">
                      <i className="ri-fingerprint-line text-[10px]" />
                    </span>
                    {log.method}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap bg-amber-50 text-amber-700 border border-amber-200">
                    <span className="w-3.5 h-3.5 flex items-center justify-center">
                      <i className={`${getReasonIcon(log.reason)} text-[10px]`} />
                    </span>
                    {log.reason}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-600 whitespace-nowrap">{log.device}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setShowModal("link-member" + log.id)}
                      className="w-7 h-7 rounded-md flex items-center justify-center text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                      title="Link to Member"
                    >
                      <i className="ri-user-add-line text-sm" />
                    </button>
                    <button
                      onClick={() => setShowModal("link-staff" + log.id)}
                      className="w-7 h-7 rounded-md flex items-center justify-center text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                      title="Link to Staff"
                    >
                      <i className="ri-add-circle-line text-sm" />
                    </button>
                    <button className="w-7 h-7 rounded-md flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors" title="Ignore">
                      <i className="ri-eye-off-line text-sm" />
                    </button>
                    <button
                      onClick={() => setShowModal("alert" + log.id)}
                      className="w-7 h-7 rounded-md flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Create Alert"
                    >
                      <i className="ri-alarm-warning-line text-sm" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="px-5 py-12 text-center">
          <span className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <i className="ri-question-line text-gray-400 text-lg" />
          </span>
          <p className="text-sm text-gray-500">No unknown logs found</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(null)}>
          <div className="bg-white rounded-xl p-5 w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-semibold text-gray-800 mb-3">
              {showModal.startsWith("link-member") ? "Link to Member" : showModal.startsWith("link-staff") ? "Link to Staff" : "Create Alert"}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {showModal.startsWith("link-member") ? "Search for a member to link this log to their profile." : showModal.startsWith("link-staff") ? "Search for a staff member to link this log." : "This alert will be sent to the Alert Center."}
            </p>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border border-gray-100 mb-4">
              <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <i className="ri-search-line text-gray-400 text-sm" />
              </span>
              <span className="text-sm text-gray-400">Search...</span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowModal(null)}
                className="px-4 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowModal(null)}
                className="px-4 py-2 text-sm font-medium text-white bg-[#D4AF37] rounded-lg hover:bg-[#B8960B] transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}