import { useState } from "react";
import { memberProgress } from "@/mocks/workoutPlans";

const statusColors: Record<string, string> = {
  "On Track": "bg-syngh-success/10 text-syngh-success",
  "Needs Attention": "bg-syngh-danger/10 text-syngh-danger",
  Completed: "bg-syngh-gold/10 text-syngh-gold",
  Inactive: "bg-syngh-warning/10 text-syngh-warning",
  Paused: "bg-syngh-info/10 text-syngh-info",
};

export default function MemberProgressTab({
  onViewProgress,
  onReviewWorkout,
}: {
  onViewProgress: (progress: typeof memberProgress[0]) => void;
  onReviewWorkout: (progress: typeof memberProgress[0]) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [planFilter, setPlanFilter] = useState("All");

  const filtered = memberProgress.filter((m) => {
    const matchesSearch = m.member.toLowerCase().includes(search.toLowerCase()) || m.plan.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || m.status === statusFilter;
    const matchesPlan = planFilter === "All" || m.plan === planFilter;
    return matchesSearch && matchesStatus && matchesPlan;
  });

  const plans = ["All", ...Array.from(new Set(memberProgress.map((m) => m.plan)))];

  return (
    <div className="space-y-4">
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search progress..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              <option value="All">All Status</option>
              <option value="On Track">On Track</option>
              <option value="Needs Attention">Needs Attention</option>
              <option value="Completed">Completed</option>
              <option value="Inactive">Inactive</option>
              <option value="Paused">Paused</option>
            </select>
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              {plans.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors whitespace-nowrap">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>

      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Plan</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Trainer</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Start / End</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Completion</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Last Workout</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Result Score</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-bold">
                        {m.memberPhoto}
                      </div>
                      <p className="text-sm font-medium text-white whitespace-nowrap">{m.member}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{m.plan}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{m.trainer}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{m.startDate} / {m.endDate}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-syngh-bg rounded-full overflow-hidden">
                        <div className="h-full bg-syngh-gold rounded-full" style={{ width: `${m.completion}%` }} />
                      </div>
                      <span className="text-sm text-white">{m.completion}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{m.lastWorkout}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[m.status] || statusColors["On Track"]}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-syngh-gold">{m.resultScore}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => onViewProgress(m)}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all"
                        title="View Details"
                      >
                        <i className="ri-eye-line text-sm" />
                      </button>
                      <button
                        onClick={() => onReviewWorkout(m)}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all"
                        title="Review Workout"
                      >
                        <i className="ri-file-edit-line text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}