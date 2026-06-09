import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberDiet } from "@/mocks/memberPortal";

export default function MemberDiet() {
  const [activeMeal, setActiveMeal] = useState(0);

  const currentMeal = memberDiet.meals[activeMeal];
  const totalProtein = currentMeal.items.reduce((sum, i) => sum + i.protein, 0);
  const totalCarbs = currentMeal.items.reduce((sum, i) => sum + i.carbs, 0);
  const totalFats = currentMeal.items.reduce((sum, i) => sum + i.fats, 0);
  const totalCalories = currentMeal.items.reduce((sum, i) => sum + i.calories, 0);

  return (
    <MemberLayout title="Diet Plan" showBack>
      <div className="p-4 space-y-4">
        {/* Plan Info */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>{memberDiet.planName}</h2>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
              <i className="ri-user-star-line text-sm" style={{ color: "#B8960B" }} />
            </div>
            <div>
              <p className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>By {memberDiet.assignedBy}</p>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{memberDiet.assignedDate}</p>
            </div>
          </div>
        </div>

        {/* Macros Summary */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Daily Targets</h3>
          <div className="grid grid-cols-4 gap-2">
            <div className="p-2 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Calories</p>
              <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{memberDiet.targetCalories}</p>
            </div>
            <div className="p-2 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Protein</p>
              <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{memberDiet.macros.protein}g</p>
            </div>
            <div className="p-2 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Carbs</p>
              <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{memberDiet.macros.carbs}g</p>
            </div>
            <div className="p-2 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Fats</p>
              <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{memberDiet.macros.fats}g</p>
            </div>
          </div>
        </div>

        {/* Meal Selector */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {memberDiet.meals.map((meal, index) => (
            <button
              key={index}
              onClick={() => setActiveMeal(index)}
              className="flex flex-col items-center gap-1 py-2 px-3 rounded-xl min-w-[80px] transition-all"
              style={{
                background: activeMeal === index ? "linear-gradient(135deg, #D4AF37, #B8960B)" : "var(--syngh-card)",
                border: activeMeal === index ? "none" : "1px solid var(--syngh-border)",
              }}
            >
              <span className={`text-[10px] font-bold ${activeMeal === index ? "text-white" : ""}`} style={{ color: activeMeal === index ? undefined : "var(--syngh-text-muted)" }}>{meal.name}</span>
              <span className={`text-[9px] ${activeMeal === index ? "text-white/80" : ""}`} style={{ color: activeMeal === index ? undefined : "var(--syngh-text-muted)" }}>{meal.time}</span>
            </button>
          ))}
        </div>

        {/* Meal Details */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{currentMeal.name}</h3>
            <span className="text-xs font-bold" style={{ color: "#B8960B" }}>{totalCalories} kcal</span>
          </div>

          <div className="space-y-3">
            {currentMeal.items.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex-1">
                  <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{item.name}</p>
                  <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{item.portion}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{item.calories} kcal</p>
                  <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>P:{item.protein} C:{item.carbs} F:{item.fats}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Calories</p>
                <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{totalCalories}</p>
              </div>
              <div>
                <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Protein</p>
                <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{totalProtein}g</p>
              </div>
              <div>
                <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Carbs</p>
                <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{totalCarbs}g</p>
              </div>
              <div>
                <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Fats</p>
                <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{totalFats}g</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MemberLayout>
  );
}