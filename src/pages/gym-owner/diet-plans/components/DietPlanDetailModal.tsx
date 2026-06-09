import { dietPlans } from "@/mocks/dietPlans";

export default function DietPlanDetailModal({
  plan,
  onClose,
  onAssign,
}: {
  plan: typeof dietPlans[0];
  onClose: () => void;
  onAssign: () => void;
}) {
  const totalCalories = plan.meals.reduce((sum, m) => sum + m.foodItems.reduce((s, f) => s + f.calories, 0), 0);
  const totalProtein = plan.meals.reduce((sum, m) => sum + m.foodItems.reduce((s, f) => s + f.protein, 0), 0);
  const totalCarbs = plan.meals.reduce((sum, m) => sum + m.foodItems.reduce((s, f) => s + f.carbs, 0), 0);
  const totalFats = plan.meals.reduce((sum, m) => sum + m.foodItems.reduce((s, f) => s + f.fats, 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="w-full max-w-4xl bg-syngh-card border border-syngh-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-syngh-border flex-shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-syngh-text">{plan.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs px-2 py-0.5 rounded-full bg-syngh-gold/10 text-syngh-gold">{plan.goal}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-syngh-success/10 text-syngh-success">{plan.level}</span>
              <span className="text-xs text-syngh-textMuted">{plan.dietType} · {plan.duration}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onAssign} className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm hover:bg-syngh-gold/20 transition-all whitespace-nowrap cursor-pointer">
              <i className="ri-user-add-line" /> Assign
            </button>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-text cursor-pointer">
              <i className="ri-close-line text-lg" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Plan Info */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Calories/Day", value: `${plan.calories} kcal`, color: "text-syngh-gold" },
              { label: "Protein", value: `${plan.protein}g`, color: "text-syngh-text" },
              { label: "Carbs", value: `${plan.carbs}g`, color: "text-syngh-text" },
              { label: "Fats", value: `${plan.fats}g`, color: "text-syngh-text" },
            ].map((m) => (
              <div key={m.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                <p className="text-xs text-syngh-textMuted">{m.label}</p>
                <p className={`text-base font-bold ${m.color}`}>{m.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
            <p className="text-xs text-syngh-textMuted mb-1">Description</p>
            <p className="text-sm text-syngh-text">{plan.description}</p>
            <div className="flex items-center gap-4 mt-3 text-xs text-syngh-textMuted">
              <span>Created by: <span className="text-syngh-gold">{plan.createdBy}</span></span>
              <span>{plan.assignedMembers} members assigned</span>
              <span>Created: {plan.createdAt}</span>
            </div>
          </div>

          {/* Meals */}
          <div>
            <h3 className="text-sm font-semibold text-syngh-text mb-3">Meal Plan ({plan.meals.length} meals/day)</h3>
            <div className="space-y-4">
              {plan.meals.map((meal, idx) => {
                const mealCalories = meal.foodItems.reduce((s, f) => s + f.calories, 0);
                const mealProtein = meal.foodItems.reduce((s, f) => s + f.protein, 0);
                return (
                  <div key={idx} className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="text-sm font-semibold text-syngh-text">{meal.name}</h4>
                        <p className="text-xs text-syngh-textMuted">{meal.time} · {meal.targetMacro}</p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="text-syngh-gold font-medium">{mealCalories} kcal</p>
                        <p className="text-syngh-textMuted">{mealProtein}g protein</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {meal.foodItems.map((item, fIdx) => (
                        <div key={fIdx} className="flex items-center justify-between bg-syngh-card border border-syngh-border rounded-lg p-3">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-syngh-text">{item.name}</p>
                            <div className="flex items-center gap-2 text-xs text-syngh-textMuted mt-0.5">
                              <span>{item.quantity}</span>
                              {item.notes && <span>· {item.notes}</span>}
                            </div>
                            {item.alternatives && item.alternatives.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {item.alternatives.map((alt) => (
                                  <span key={alt} className="text-xs px-1.5 py-0.5 rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted">{alt}</span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="text-right text-xs ml-4 flex-shrink-0">
                            <p className="text-syngh-gold font-medium">{item.calories} kcal</p>
                            <p className="text-syngh-textMuted">P:{item.protein}g C:{item.carbs}g F:{item.fats}g</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Total Built Macros */}
          <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-syngh-text mb-3">Total Macro Summary (Built)</h3>
            <div className="grid grid-cols-4 gap-3 text-center">
              {[
                { label: "Total Calories", value: `${totalCalories} kcal`, target: plan.calories, color: "text-syngh-gold" },
                { label: "Total Protein", value: `${totalProtein}g`, target: plan.protein, color: "text-syngh-text" },
                { label: "Total Carbs", value: `${totalCarbs}g`, target: plan.carbs, color: "text-syngh-text" },
                { label: "Total Fats", value: `${totalFats}g`, target: plan.fats, color: "text-syngh-text" },
              ].map((m) => (
                <div key={m.label} className="bg-syngh-card border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">{m.label}</p>
                  <p className={`text-sm font-bold ${m.color}`}>{m.value}</p>
                  <p className="text-xs text-syngh-textMuted">target: {m.target}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}