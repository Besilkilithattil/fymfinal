import { dietCategories } from "@/mocks/dietPlans";

const goalColors: Record<string, string> = {
  "Fat Loss": "bg-red-500/10 border-red-500/20 text-red-500",
  "Muscle Gain": "bg-syngh-gold/10 border-syngh-gold/20 text-syngh-gold",
  Maintenance: "bg-syngh-success/10 border-syngh-success/20 text-syngh-success",
  "High Protein": "bg-syngh-info/10 border-syngh-info/20 text-syngh-info",
  "Low Carb": "bg-syngh-warning/10 border-syngh-warning/20 text-syngh-warning",
  Vegetarian: "bg-green-600/10 border-green-600/20 text-green-600",
  "Diabetic Friendly": "bg-teal-600/10 border-teal-600/20 text-teal-600",
  Custom: "bg-gray-400/10 border-gray-400/20 text-gray-500",
};

export default function DietCategoriesTab() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-syngh-text">Diet Plan Categories</h2>
          <p className="text-sm text-syngh-textMuted">{dietCategories.length} categories available</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm hover:bg-syngh-gold/20 transition-all whitespace-nowrap">
          <i className="ri-add-line" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {dietCategories.map((cat) => {
          const colorClass = goalColors[cat.name] || goalColors.Custom;
          return (
            <div key={cat.id} className="bg-syngh-card border border-syngh-border rounded-xl p-5 hover:border-syngh-borderLight transition-all">
              <div className={`w-12 h-12 flex items-center justify-center rounded-xl mb-4 border ${colorClass}`}>
                <i className={`${cat.icon} text-xl`} />
              </div>
              <h3 className="text-sm font-semibold text-syngh-text mb-1">{cat.name}</h3>
              <p className="text-xs text-syngh-textMuted mb-3 line-clamp-3">{cat.description}</p>
              <div className="flex items-center justify-between pt-3 border-t border-syngh-border">
                <span className="text-xs text-syngh-textMuted">{cat.count} plan{cat.count !== 1 ? "s" : ""}</span>
                <button className="text-xs text-syngh-gold hover:text-syngh-goldLight transition-colors">View Plans</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-syngh-card border border-syngh-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4 flex items-center gap-2">
            <i className="ri-bar-chart-line text-syngh-gold" /> Category Distribution
          </h3>
          <div className="space-y-3">
            {dietCategories.filter((c) => c.count > 0).map((cat) => {
              const pct = Math.round((cat.count / dietCategories.reduce((s, c) => s + c.count, 0)) * 100);
              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-syngh-text">{cat.name}</span>
                    <span className="text-xs text-syngh-gold">{cat.count} plans</span>
                  </div>
                  <div className="w-full h-1.5 bg-syngh-bg rounded-full overflow-hidden">
                    <div className="h-full bg-syngh-gold rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-xl p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-syngh-text mb-4 flex items-center gap-2">
            <i className="ri-information-line text-syngh-gold" /> Category Guide
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dietCategories.map((cat) => {
              const colorClass = goalColors[cat.name] || goalColors.Custom;
              return (
                <div key={cat.id} className="flex items-start gap-3 p-3 bg-syngh-bg/50 border border-syngh-border rounded-lg">
                  <div className={`w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 border ${colorClass}`}>
                    <i className={`${cat.icon} text-sm`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-syngh-text">{cat.name}</p>
                    <p className="text-xs text-syngh-textMuted line-clamp-2">{cat.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}