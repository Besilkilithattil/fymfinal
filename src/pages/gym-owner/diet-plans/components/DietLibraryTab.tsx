import { useState } from "react";
import { dietPlans } from "@/mocks/dietPlans";

const levelColors: Record<string, string> = {
  Beginner: "bg-syngh-success/10 text-syngh-success",
  Intermediate: "bg-syngh-warning/10 text-syngh-warning",
  Advanced: "bg-syngh-danger/10 text-syngh-danger",
  Hardcore: "bg-syngh-info/10 text-syngh-info",
};

const goalColors: Record<string, string> = {
  "Fat Loss": "bg-red-500/10 text-red-500",
  "Muscle Gain": "bg-syngh-gold/10 text-syngh-gold",
  Maintenance: "bg-syngh-success/10 text-syngh-success",
  "High Protein": "bg-syngh-info/10 text-syngh-info",
  "Low Carb": "bg-syngh-warning/10 text-syngh-warning",
  Vegetarian: "bg-green-600/10 text-green-600",
  "Diabetic Friendly": "bg-teal-600/10 text-teal-600",
  Custom: "bg-gray-400/10 text-gray-500",
};

export default function DietLibraryTab({
  onViewPlan,
  onAssignPlan,
  onCreatePlan,
}: {
  onViewPlan: (plan: typeof dietPlans[0]) => void;
  onAssignPlan: (plan: typeof dietPlans[0]) => void;
  onCreatePlan: () => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedGoal, setSelectedGoal] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");

  const filteredPlans = dietPlans.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.goal.toLowerCase().includes(search.toLowerCase()) || p.dietType.toLowerCase().includes(search.toLowerCase());
    const matchesGoal = selectedGoal === "All" || p.goal === selectedGoal;
    const matchesLevel = selectedLevel === "All" || p.level === selectedLevel;
    return matchesSearch && matchesGoal && matchesLevel;
  });

  const goals = ["All", ...Array.from(new Set(dietPlans.map((p) => p.goal)))];
  const levels = ["All", ...Array.from(new Set(dietPlans.map((p) => p.level)))];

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
                placeholder="Search diet plans..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
              />
            </div>
            <select value={selectedGoal} onChange={(e) => setSelectedGoal(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              {goals.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <select value={selectedLevel} onChange={(e) => setSelectedLevel(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              {levels.map((l) => <option key={l} value={l}>{l}</option>)}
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
        {filteredPlans.map((plan) => {
          const totalCalories = plan.meals.reduce((sum, m) => sum + m.foodItems.reduce((s, f) => s + f.calories, 0), 0);
          return (
            <div key={plan.id} className="bg-syngh-card border border-syngh-border rounded-lg p-5 hover:border-syngh-borderLight transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${levelColors[plan.level] || levelColors.Beginner}`}>
                    {plan.level}
                  </span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${goalColors[plan.goal] || goalColors.Custom}`}>
                    {plan.goal}
                  </span>
                </div>
                <button onClick={() => onViewPlan(plan)} className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all cursor-pointer">
                  <i className="ri-eye-line text-sm" />
                </button>
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">{plan.name}</h3>
              <p className="text-xs text-syngh-textMuted mb-1">{plan.dietType} · {plan.duration} · {plan.meals.length} meals/day</p>
              <div className="flex gap-3 text-xs text-syngh-textMuted mb-3">
                <span><span className="text-syngh-gold font-medium">{plan.calories}</span> kcal</span>
                <span>P: <span className="text-syngh-gold font-medium">{plan.protein}g</span></span>
                <span>C: <span className="text-syngh-gold font-medium">{plan.carbs}g</span></span>
                <span>F: <span className="text-syngh-gold font-medium">{plan.fats}g</span></span>
              </div>
              <p className="text-xs text-syngh-textMuted mb-3 line-clamp-2">{plan.description}</p>
              <div className="flex items-center justify-between text-xs">
                <span className="text-syngh-textMuted">By {plan.createdBy}</span>
                <span className="text-syngh-gold">{plan.assignedMembers} members</span>
              </div>
              <div className="mt-3 pt-3 border-t border-syngh-border flex items-center justify-between">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${plan.status === "Active" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-danger/10 text-syngh-danger"}`}>
                  {plan.status}
                </span>
                <button onClick={() => onAssignPlan(plan)} className="text-xs text-syngh-gold hover:text-syngh-goldLight transition-colors whitespace-nowrap cursor-pointer">
                  Assign
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredPlans.length === 0 && (
        <div className="text-center py-12 text-syngh-textMuted">
          <i className="ri-restaurant-line text-4xl mb-3 block" />
          <p className="text-sm">No diet plans found</p>
        </div>
      )}
    </div>
  );
}