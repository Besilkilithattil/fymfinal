import { useState } from "react";
import { activeAssignments } from "@/mocks/workoutPlans";

const statusColors: Record<string, string> = {
  Active: "bg-syngh-success/10 text-syngh-success",
  Completed: "bg-syngh-gold/10 text-syngh-gold",
  Paused: "bg-syngh-warning/10 text-syngh-warning",
  Inactive: "bg-syngh-danger/10 text-syngh-danger",
};

export default function ActiveAssignmentsTab({
  onViewAssignment,
  onReviewWorkout,
}: {
  onViewAssignment: (assignment: typeof activeAssignments[0]) => void;
  onReviewWorkout: (assignment: typeof activeAssignments[0]) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [trainerFilter, setTrainerFilter] = useState("All");

  const filtered = activeAssignments.filter((a) => {
    const matchesSearch = a.member.toLowerCase().includes(search.toLowerCase()) || a.plan.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || a.status === statusFilter;
    const matchesTrainer = trainerFilter === "All" || a.trainer === trainerFilter;
    return matchesSearch && matchesStatus && matchesTrainer;
  });

  const trainers = ["All", ...Array.from(new Set(activeAssignments.map((a) => a.trainer)))];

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
                placeholder="Search assignments..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Paused">Paused</option>
              <option value="Inactive">Inactive</option>
            </select>
            <select
              value={trainerFilter}
              onChange={(e) => setTrainerFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              {trainers.map((t) => (
                <option key={t} value={t}>{t}</option>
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
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Progress</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Last Workout</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Next Review</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-bold">
                        {a.memberPhoto}
                      </div>
                      <p className="text-sm font-medium text-white whitespace-nowrap">{a.member}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{a.plan}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{a.trainer}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-syngh-bg rounded-full overflow-hidden">
                        <div className="h-full bg-syngh-gold rounded-full" style={{ width: `${a.completionPercent}%` }} />
                      </div>
                      <span className="text-sm text-white">{a.completionPercent}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{a.lastWorkout}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{a.nextReview}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[a.status] || statusColors.Active}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => onViewAssignment(a)}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all"
                        title="View Details"
                      >
                        <i className="ri-eye-line text-sm" />
                      </button>
                      {a.status === "Active" && (
                        <button
                          onClick={() => onReviewWorkout(a)}
                          className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all"
                          title="Review Workout"
                        >
                          <i className="ri-file-edit-line text-sm" />
                        </button>
                      )}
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