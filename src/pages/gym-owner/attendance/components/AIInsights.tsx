import type { aiAttendanceInsights } from "@/mocks/attendance";

export default function AIInsights({
  insights,
}: {
  insights: (typeof aiAttendanceInsights)[];
}) {
  return (
    <div className="bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d] rounded-xl border border-gray-700 overflow-hidden shadow-lg">
    </div>
  );
}