import { DoorResultBadge, StaffStatusBadge, MethodBadge } from "./StatusBadges";
import type { staffAttendanceData } from "@/mocks/attendance";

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

export default function StaffAttendanceTable({
  data,
}: {
  data: (typeof staffAttendanceData)[];
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-[#D4AF37]/10 flex items-center justify-center">
            <i className="ri-briefcase-line text-[#D4AF37] text-sm" />
          </span>
          <h3 className="text-sm font-semibold text-gray-800">Staff Attendance</h3>
          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
            {data.length}
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Staff</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Role</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Status</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Check-in</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Check-out</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Duration</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Method</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Device</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 whitespace-nowrap">Door Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((staff) => (
              <tr key={staff.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-gray-100 flex-shrink-0">
                      <img src={staff.photo} alt={staff.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 whitespace-nowrap">{staff.name}</p>
                      <p className="text-xs text-gray-400">{staff.role}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-600 whitespace-nowrap">{staff.role}</span>
                </td>
                <td className="px-4 py-3">
                  <StaffStatusBadge status={staff.status} />
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-700 whitespace-nowrap">{staff.checkIn || "-"}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-500 whitespace-nowrap">{staff.checkOut || "-"}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-medium whitespace-nowrap ${
                    calculateDuration(staff.checkIn, staff.checkOut) === "Still in gym"
                      ? "text-emerald-600"
                      : calculateDuration(staff.checkIn, staff.checkOut) === "0m"
                      ? "text-gray-400"
                      : "text-gray-700"
                  }`}
                  >
                    {calculateDuration(staff.checkIn, staff.checkOut)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <MethodBadge method={staff.method} />
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-600 whitespace-nowrap">{staff.device}</span>
                </td>
                <td className="px-4 py-3">
                  <DoorResultBadge result={staff.doorResult} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="px-5 py-12 text-center">
          <span className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <i className="ri-search-2-line text-gray-400 text-lg" />
          </span>
          <p className="text-sm text-gray-500">No staff attendance records found</p>
        </div>
      )}
    </div>
  );
}