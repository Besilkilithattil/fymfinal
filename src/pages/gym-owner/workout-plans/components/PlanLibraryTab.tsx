import { useState } from "react";
import { workoutPlans } from "@/mocks/workoutPlans";

const levelColors: Record<string, string> = {
  Beginner: "bg-syngh-success/10 text-syngh-success",
  Intermediate: "bg-syngh-warning/10 text-syngh-warning",
  Advanced: "bg-syngh-danger/10 text-syngh-danger",
  Hardcore: "bg-syngh-info/10 text-syngh-info",
};

export default function PlanLibraryTab({
  onViewPlan,
  onAssignPlan,
  onCreatePlan,
}: {
  onViewPlan: (plan: typeof workoutPlans[0]) => void;
  onAssignPlan: (plan: typeof workoutPlans[0]) => void;
  onCreatePlan: () => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");

  const filteredPlans = workoutPlans.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.goal.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesLevel = selectedLevel === "All" || p.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const categories = ["All", ...Array.from(new Set(workoutPlans.map((p) => p.category)))];
  const levels = ["All", ...Array.from(new Set(workoutPlans.map((p) => p.level)))];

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
                placeholder="Search plans..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              {levels.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={onCreatePlan} className="flex items-center gap-2 px-3 py-2 text-sm bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg hover:bg-syngh-gold/20 transition-all whitespace-nowrap">
              <i className="ri-add-line" /> Create Plan
            </button>
            <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors whitespace-nowrap">
              <i className="ri-download-line" /> Export
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlans.map((plan) => (
          <div key={plan.id} className="bg-syngh-card border border-syngh-border rounded-lg p-5 hover:border-syngh-borderLight transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${levelColors[plan.level] || levelColors.Beginner}`}>
                  {plan.level}
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-gold/10 text-syngh-gold">
                  {plan.goal}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onViewPlan(plan)}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all"
                >
                  <i className="ri-eye-line text-sm" />
                </button>
              </div>
            </div>
            <h3 className="text-sm font-semibold text-white mb-1">{plan.name}</h3>
            <p className="text-xs text-syngh-textMuted mb-3">{plan.duration} · {plan.daysPerWeek} days/week · {plan.estimatedTime}</p>
            <p className="text-xs text-syngh-textMuted mb-3 line-clamp-2">{plan.description}</p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-syngh-textMuted">By {plan.createdBy}</span>
              <span className="text-syngh-gold">{plan.assignedMembers} members</span>
            </div>
            <div className="mt-3 pt-3 border-t border-syngh-border flex items-center justify-between">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${plan.status === "Active" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-danger/10 text-syngh-danger"}`}>
                {plan.status}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onAssignPlan(plan)}
                  className="text-xs text-syngh-gold hover:text-syngh-goldLight transition-colors whitespace-nowrap"
                >
                  Assign
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}