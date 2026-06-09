import { useState } from "react";

interface FoodItem {
  name: string;
  quantity: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  notes: string;
  alternatives: string[];
}

interface Meal {
  name: string;
  time: string;
  targetMacro: string;
  foodItems: FoodItem[];
}

interface PlanForm {
  name: string;
  goal: string;
  dietType: string;
  level: string;
  duration: string;
  calories: string;
  protein: string;
  carbs: string;
  fats: string;
  createdBy: string;
  description: string;
  status: string;
}

const initialPlan: PlanForm = {
  name: "", goal: "Fat Loss", dietType: "Balanced", level: "Beginner",
  duration: "4 Weeks", calories: "2000", protein: "150", carbs: "200", fats: "70",
  createdBy: "Coach Mark", description: "", status: "Active",
};

const initialMeal: Meal = { name: "", time: "8:00 AM", targetMacro: "", foodItems: [] };
const initialFoodItem: FoodItem = { name: "", quantity: "", calories: 0, protein: 0, carbs: 0, fats: 0, notes: "", alternatives: [] };

export default function CreateDietPlanModal({
  isOpen,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (plan: PlanForm & { meals: Meal[] }) => void;
}) {
  const [step, setStep] = useState(1);
  const [plan, setPlan] = useState<PlanForm>(initialPlan);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [toast, setToast] = useState("");

  if (!isOpen) return null;

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const updatePlan = (key: keyof PlanForm, value: string) => setPlan((p) => ({ ...p, [key]: value }));

  const addMeal = () => setMeals((m) => [...m, { ...initialMeal, name: `Meal ${m.length + 1}` }]);
  const removeMeal = (idx: number) => setMeals((m) => m.filter((_, i) => i !== idx));
  const updateMeal = (idx: number, key: keyof Meal, value: string) => setMeals((m) => m.map((ml, i) => i === idx ? { ...ml, [key]: value } : ml));

  const addFoodItem = (mealIdx: number) => setMeals((m) => m.map((ml, i) => i === mealIdx ? { ...ml, foodItems: [...ml.foodItems, { ...initialFoodItem }] } : ml));
  const removeFoodItem = (mealIdx: number, foodIdx: number) => setMeals((m) => m.map((ml, i) => i === mealIdx ? { ...ml, foodItems: ml.foodItems.filter((_, j) => j !== foodIdx) } : ml));
  const updateFoodItem = (mealIdx: number, foodIdx: number, key: keyof FoodItem, value: string | number) => {
    setMeals((m) => m.map((ml, i) => i === mealIdx ? {
      ...ml,
      foodItems: ml.foodItems.map((fi, j) => j === foodIdx ? { ...fi, [key]: value } : fi),
    } : ml));
  };

  const handleSave = () => {
    if (!plan.name.trim()) { showToast("Please enter a plan name"); return; }
    onSave({ ...plan, meals });
    setStep(1); setPlan(initialPlan); setMeals([]);
    onClose();
  };

  const totalMealCalories = meals.reduce((sum, m) => sum + m.foodItems.reduce((s, f) => s + (f.calories || 0), 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="w-full max-w-4xl bg-syngh-card border border-syngh-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-syngh-border flex-shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-syngh-text">Create Diet Plan</h2>
            <p className="text-xs text-syngh-textMuted">Step {step} of 3</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {[1, 2, 3].map((s) => (
                <div key={s} className={`w-8 h-1.5 rounded-full transition-all ${step >= s ? "bg-syngh-gold" : "bg-syngh-border"}`} />
              ))}
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-text transition-colors cursor-pointer">
              <i className="ri-close-line text-lg" />
            </button>
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div className="mx-5 mt-3 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-syngh-danger/10 border border-syngh-danger/20 text-syngh-danger text-sm flex-shrink-0">
            <i className="ri-error-warning-line" /> {toast}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-syngh-text">Basic Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Plan Name *</label>
                  <input value={plan.name} onChange={(e) => updatePlan("name", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="e.g. High Protein Lean Gain" />
                </div>
                <div>
                  <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Goal</label>
                  <select value={plan.goal} onChange={(e) => updatePlan("goal", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                    {["Fat Loss", "Muscle Gain", "Maintenance", "High Protein", "Low Carb", "Vegetarian", "Diabetic Friendly", "Custom"].map((g) => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Diet Type</label>
                  <select value={plan.dietType} onChange={(e) => updatePlan("dietType", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                    {["Balanced", "High Protein", "Low Carb", "Keto", "Vegetarian", "Vegan", "Mediterranean", "Custom"].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Level</label>
                  <select value={plan.level} onChange={(e) => updatePlan("level", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                    {["Beginner", "Intermediate", "Advanced", "Hardcore"].map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Duration</label>
                  <select value={plan.duration} onChange={(e) => updatePlan("duration", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                    {["2 Weeks", "4 Weeks", "6 Weeks", "8 Weeks", "10 Weeks", "12 Weeks", "16 Weeks", "Ongoing"].map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <h3 className="text-sm font-semibold text-syngh-text pt-2">Macro Targets (Daily)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {(["calories", "protein", "carbs", "fats"] as const).map((key) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-syngh-textMuted mb-1 block capitalize">{key === "calories" ? "Calories (kcal)" : `${key} (g)`}</label>
                    <input type="number" value={plan[key]} onChange={(e) => updatePlan(key, e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Created By / Trainer</label>
                  <select value={plan.createdBy} onChange={(e) => updatePlan("createdBy", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                    {["Coach Mark", "Coach Lisa", "Anna Lim"].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Status</label>
                  <select value={plan.status} onChange={(e) => updatePlan("status", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                    {["Active", "Draft", "Archived"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Description</label>
                  <textarea value={plan.description} onChange={(e) => updatePlan("description", e.target.value)} rows={3} className="w-full px-3 py-2 syngh-input-3d text-sm resize-none" placeholder="Brief description of this diet plan..." />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-syngh-text">Meal Builder</h3>
                  <p className="text-xs text-syngh-textMuted">Daily target: {plan.calories} kcal | Built: {totalMealCalories} kcal</p>
                </div>
                <button onClick={addMeal} className="flex items-center gap-2 px-3 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm hover:bg-syngh-gold/20 transition-all whitespace-nowrap cursor-pointer">
                  <i className="ri-add-line" /> Add Meal
                </button>
              </div>

              {meals.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed border-syngh-border rounded-xl text-syngh-textMuted">
                  <i className="ri-restaurant-2-line text-4xl mb-3 block" />
                  <p className="text-sm">No meals yet. Click "Add Meal" to start building.</p>
                </div>
              )}

              {meals.map((meal, mealIdx) => (
                <div key={mealIdx} className="bg-syngh-bg border border-syngh-border rounded-xl p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-syngh-text">Meal {mealIdx + 1}</h4>
                    <button onClick={() => removeMeal(mealIdx)} className="text-syngh-danger text-xs hover:underline cursor-pointer">Remove</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Meal Name</label>
                      <input value={meal.name} onChange={(e) => updateMeal(mealIdx, "name", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="e.g. Breakfast" />
                    </div>
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Meal Time</label>
                      <input value={meal.time} onChange={(e) => updateMeal(mealIdx, "time", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="e.g. 8:00 AM" />
                    </div>
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Target Macro</label>
                      <input value={meal.targetMacro} onChange={(e) => updateMeal(mealIdx, "targetMacro", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="e.g. Protein + Carbs" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-syngh-textMuted">Food Items ({meal.foodItems.length})</span>
                      <button onClick={() => addFoodItem(mealIdx)} className="text-xs text-syngh-gold hover:underline cursor-pointer">+ Add Food Item</button>
                    </div>
                    {meal.foodItems.map((fi, foodIdx) => (
                      <div key={foodIdx} className="bg-syngh-card border border-syngh-border rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-syngh-text">Food Item {foodIdx + 1}</span>
                          <button onClick={() => removeFoodItem(mealIdx, foodIdx)} className="text-xs text-syngh-danger hover:underline cursor-pointer">Remove</button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div className="sm:col-span-2">
                            <label className="text-xs text-syngh-textMuted mb-1 block">Food Name</label>
                            <input value={fi.name} onChange={(e) => updateFoodItem(mealIdx, foodIdx, "name", e.target.value)} className="w-full px-2 py-1.5 syngh-input-3d text-xs" placeholder="e.g. Chicken breast" />
                          </div>
                          <div>
                            <label className="text-xs text-syngh-textMuted mb-1 block">Quantity</label>
                            <input value={fi.quantity} onChange={(e) => updateFoodItem(mealIdx, foodIdx, "quantity", e.target.value)} className="w-full px-2 py-1.5 syngh-input-3d text-xs" placeholder="e.g. 200g" />
                          </div>
                          <div>
                            <label className="text-xs text-syngh-textMuted mb-1 block">Calories</label>
                            <input type="number" value={fi.calories} onChange={(e) => updateFoodItem(mealIdx, foodIdx, "calories", Number(e.target.value))} className="w-full px-2 py-1.5 syngh-input-3d text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-syngh-textMuted mb-1 block">Protein (g)</label>
                            <input type="number" value={fi.protein} onChange={(e) => updateFoodItem(mealIdx, foodIdx, "protein", Number(e.target.value))} className="w-full px-2 py-1.5 syngh-input-3d text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-syngh-textMuted mb-1 block">Carbs (g)</label>
                            <input type="number" value={fi.carbs} onChange={(e) => updateFoodItem(mealIdx, foodIdx, "carbs", Number(e.target.value))} className="w-full px-2 py-1.5 syngh-input-3d text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-syngh-textMuted mb-1 block">Fats (g)</label>
                            <input type="number" value={fi.fats} onChange={(e) => updateFoodItem(mealIdx, foodIdx, "fats", Number(e.target.value))} className="w-full px-2 py-1.5 syngh-input-3d text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-syngh-textMuted mb-1 block">Notes</label>
                            <input value={fi.notes} onChange={(e) => updateFoodItem(mealIdx, foodIdx, "notes", e.target.value)} className="w-full px-2 py-1.5 syngh-input-3d text-xs" placeholder="Optional notes" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-syngh-text">Review &amp; Confirm</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-semibold text-syngh-textMuted uppercase">Plan Details</h4>
                  {[
                    ["Name", plan.name],
                    ["Goal", plan.goal],
                    ["Diet Type", plan.dietType],
                    ["Level", plan.level],
                    ["Duration", plan.duration],
                    ["Created By", plan.createdBy],
                    ["Status", plan.status],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-syngh-textMuted">{k}</span>
                      <span className="text-syngh-text font-medium">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-semibold text-syngh-textMuted uppercase">Daily Macro Targets</h4>
                  {[
                    ["Calories", `${plan.calories} kcal`],
                    ["Protein", `${plan.protein}g`],
                    ["Carbs", `${plan.carbs}g`],
                    ["Fats", `${plan.fats}g`],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-syngh-textMuted">{k}</span>
                      <span className="text-syngh-gold font-medium">{v}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-syngh-border">
                    <div className="flex justify-between text-sm">
                      <span className="text-syngh-textMuted">Meals</span>
                      <span className="text-syngh-text font-medium">{meals.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-syngh-textMuted">Built Calories</span>
                      <span className="text-syngh-text font-medium">{totalMealCalories} kcal</span>
                    </div>
                  </div>
                </div>
              </div>
              {plan.description && (
                <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
                  <h4 className="text-xs font-semibold text-syngh-textMuted uppercase mb-2">Description</h4>
                  <p className="text-sm text-syngh-text">{plan.description}</p>
                </div>
              )}
              {meals.length > 0 && (
                <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
                  <h4 className="text-xs font-semibold text-syngh-textMuted uppercase mb-3">Meals Summary</h4>
                  <div className="space-y-2">
                    {meals.map((m, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-syngh-text">{m.name || `Meal ${i + 1}`} · {m.time}</span>
                        <span className="text-syngh-textMuted">{m.foodItems.length} items · {m.foodItems.reduce((s, f) => s + f.calories, 0)} kcal</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-5 border-t border-syngh-border flex-shrink-0">
          <button onClick={() => step > 1 ? setStep(step - 1) : onClose()} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-text transition-colors cursor-pointer">
            {step === 1 ? "Cancel" : "Back"}
          </button>
          {step < 3 ? (
            <button onClick={() => { if (step === 1 && !plan.name.trim()) { showToast("Please enter a plan name"); return; } setStep(step + 1); }} className="px-6 py-2 text-sm font-medium text-syngh-dark rounded-lg cursor-pointer whitespace-nowrap" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
              Next
            </button>
          ) : (
            <button onClick={handleSave} className="px-6 py-2 text-sm font-medium text-syngh-dark rounded-lg cursor-pointer whitespace-nowrap" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
              Save Diet Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}