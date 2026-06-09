import { DoorResultBadge, MembershipStatusBadge, MethodBadge } from "./StatusBadges";
import type { memberAttendanceData } from "@/mocks/attendance";

function calculateDuration(checkIn: string, checkOut: string): string {
  if (!checkOut || checkOut === "-" || checkOut === checkIn) {
    if (checkIn && !checkOut) return "Still in gym";
    return "0m";
  }
  const [inH, inM] = checkIn.split(":").map(Number);
  const [outH, outM] = checkOut.split(":").map(Number);
  let diff = (outH * 60 + outM) - (inH * 60 + inM);
  if (diff < 0) diff += 24 * 60;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export default function MemberAttendanceTable({
  data,
}: {
  data: (typeof memberAttendanceData)[];
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-[#D4AF37]/10 flex items-center justify-center">
            <i className="ri-user-line text-[#D4AF37] text-sm" />
          </span>
          <h3 className="text-sm font-semibold text-gray-800">Member Attendance</h3>
          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
            {data.length}
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Member</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Mobile</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Plan</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Membership Status</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Check-in</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Check-out</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Duration</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Method</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Device</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Door Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-gray-100 flex-shrink-0">
                      <img src={log.photo} alt={log.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 whitespace-nowrap">{log.name}</p>
                      <p className="text-xs text-gray-400">{log.memberId}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-gray-600 whitespace-nowrap">{log.mobile}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-[#B8960B] font-medium whitespace-nowrap">{log.plan}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <MembershipStatusBadge status={log.membershipStatus} />
                    {log.membershipStatus === "expired" && (
                      <span className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center">
                        <i className="ri-error-warning-line text-red-500 text-xs" />
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-700 whitespace-nowrap">{log.checkIn}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-500 whitespace-nowrap">{log.checkOut || "-"}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-medium whitespace-nowrap ${
                    calculateDuration(log.checkIn, log.checkOut) === "Still in gym"
                      ? "text-emerald-600"
                      : calculateDuration(log.checkIn, log.checkOut) === "0m"
                      ? "text-gray-400"
                      : "text-gray-700"
                  }`}>
                    {calculateDuration(log.checkIn, log.checkOut)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <MethodBadge method={log.method} />
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-600 whitespace-nowrap">{log.device}</span>
                </td>
                <td className="px-4 py-3">
                  <DoorResultBadge result={log.doorResult} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="px-5 py-12 text-center">
          <span className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <i className="ri-user-search-line text-gray-400 text-lg" />
          </span>
          <p className="text-sm text-gray-500">No member attendance records found</p>
        </div>
      )}
    </div>
  );
}