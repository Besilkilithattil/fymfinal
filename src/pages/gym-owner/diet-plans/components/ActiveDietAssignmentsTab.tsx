import { useState } from "react";
import { activeDietAssignments } from "@/mocks/dietPlans";

const statusColors: Record<string, string> = {
  Active: "bg-syngh-success/10 text-syngh-success",
  Completed: "bg-syngh-gold/10 text-syngh-gold",
  Paused: "bg-syngh-warning/10 text-syngh-warning",
  Inactive: "bg-syngh-danger/10 text-syngh-danger",
};

function Avatar({ initials }: { initials: string }) {
  const colors = ["#D4AF37", "#B8960B", "#16A34A", "#C08421", "#A8550F"];
  const bg = colors[initials.length % colors.length];
  return (
    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: bg }}>
      {initials.slice(0, 2)}
    </div>
  );
}

export default function ActiveDietAssignmentsTab({
  onReviewDiet,
}: {
  onReviewDiet: (item: typeof activeDietAssignments[0]) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = activeDietAssignments.filter((a) => {
    const matchesSearch = a.member.toLowerCase().includes(search.toLowerCase()) || a.plan.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search assignments..." className="pl-9 pr-4 py-2 syngh-input-3d text-sm w-full sm:w-60" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              {["All", "Active", "Completed", "Paused", "Inactive"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3 text-sm text-syngh-textMuted">
            <span>{filtered.length} assignments</span>
          </div>
        </div>
      </div>

      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-syngh-border">
              {["Member", "Diet Plan", "Trainer", "Start Date", "End Date", "Goal Target", "Compliance", "Meals Logged", "Last Log", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-syngh-textMuted whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-syngh-bg/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar initials={a.memberPhoto} />
                    <span className="text-sm font-medium text-syngh-text whitespace-nowrap">{a.member}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-syngh-text whitespace-nowrap">{a.plan}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-syngh-textMuted whitespace-nowrap">{a.trainer}</span>
                </td>
                <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{a.startDate}</td>
                <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{a.endDate}</td>
                <td className="px-4 py-3">
                  <span className="text-xs text-syngh-textMuted whitespace-nowrap">{a.goalTarget}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-syngh-bg rounded-full overflow-hidden">
                      <div className="h-full bg-syngh-gold rounded-full" style={{ width: `${a.completionPercent}%` }} />
                    </div>
                    <span className="text-xs text-syngh-gold font-medium">{a.completionPercent}%</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-syngh-text">{a.mealsLogged}<span className="text-syngh-textMuted">/{a.totalMeals}</span></span>
                </td>
                <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{a.lastLog}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[a.status] || statusColors.Active}`}>
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => onReviewDiet(a)} className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all cursor-pointer" title="Review">
                      <i className="ri-star-line text-sm" />
                    </button>
                    <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all cursor-pointer" title="View Logs">
                      <i className="ri-eye-line text-sm" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-syngh-textMuted">
            <i className="ri-calendar-check-line text-4xl mb-3 block" />
            <p className="text-sm">No assignments found</p>
          </div>
        )}
      </div>
    </div>
  );
}