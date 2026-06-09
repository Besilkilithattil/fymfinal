import { useState } from "react";
import { memberDietProgress } from "@/mocks/dietPlans";

const statusColors: Record<string, string> = {
  "On Track": "bg-syngh-success/10 text-syngh-success",
  "Needs Attention": "bg-syngh-warning/10 text-syngh-warning",
  Inactive: "bg-syngh-danger/10 text-syngh-danger",
  Completed: "bg-syngh-gold/10 text-syngh-gold",
  Paused: "bg-gray-400/10 text-gray-500",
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

export default function DietProgressTab({
  onViewProgress,
  onReviewDiet,
}: {
  onViewProgress: (p: typeof memberDietProgress[0]) => void;
  onReviewDiet: (p: typeof memberDietProgress[0]) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = memberDietProgress.filter((p) => {
    const matchesSearch = p.member.toLowerCase().includes(search.toLowerCase()) || p.plan.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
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
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search member progress..." className="pl-9 pr-4 py-2 syngh-input-3d text-sm w-full sm:w-60" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              {["All", "On Track", "Needs Attention", "Inactive", "Completed", "Paused"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <span className="text-sm text-syngh-textMuted">{filtered.length} members</span>
        </div>
      </div>

      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-syngh-border">
              {["Member", "Plan", "Trainer", "Start", "End", "Compliance %", "Last Log", "Weight", "Protein Hit%", "Meals Skipped", "Score", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-syngh-textMuted whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-syngh-bg/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar initials={p.memberPhoto} />
                    <span className="text-sm font-medium text-syngh-text whitespace-nowrap">{p.member}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-syngh-text whitespace-nowrap">{p.plan}</span>
                </td>
                <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{p.trainer}</td>
                <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{p.startDate}</td>
                <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{p.endDate}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-syngh-bg rounded-full overflow-hidden">
                      <div className="h-full bg-syngh-gold rounded-full" style={{ width: `${p.completion}%` }} />
                    </div>
                    <span className="text-xs text-syngh-gold font-medium">{p.completion}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{p.lastLog}</td>
                <td className="px-4 py-3">
                  <div className="text-xs">
                    <span className="text-syngh-text font-medium">{p.weightCurrent}kg</span>
                    <span className="text-syngh-textMuted ml-1">(start: {p.weightStart}kg)</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-medium ${p.proteinAchieved >= 80 ? "text-syngh-success" : p.proteinAchieved >= 60 ? "text-syngh-warning" : "text-syngh-danger"}`}>
                    {p.proteinAchieved}%
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-medium ${p.skippedMeals === 0 ? "text-syngh-success" : p.skippedMeals <= 5 ? "text-syngh-warning" : "text-syngh-danger"}`}>
                    {p.skippedMeals}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${p.resultScore >= 80 ? "bg-syngh-gold/10 text-syngh-gold" : p.resultScore >= 60 ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-danger/10 text-syngh-danger"}`}>
                    {p.resultScore}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[p.status] || "bg-syngh-info/10 text-syngh-info"}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => onViewProgress(p)} className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all cursor-pointer" title="View Progress">
                      <i className="ri-eye-line text-sm" />
                    </button>
                    <button onClick={() => onReviewDiet(p)} className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all cursor-pointer" title="Review">
                      <i className="ri-star-line text-sm" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-syngh-textMuted">
            <i className="ri-line-chart-line text-4xl mb-3 block" />
            <p className="text-sm">No progress records found</p>
          </div>
        )}
      </div>
    </div>
  );
}