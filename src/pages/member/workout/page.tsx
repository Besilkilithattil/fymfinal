import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberWorkout } from "@/mocks/memberPortal";

export default function MemberWorkout() {
  const [activeDay, setActiveDay] = useState(memberWorkout.currentDay - 1);

  const currentDay = memberWorkout.schedule[activeDay];

  return (
    <MemberLayout title="Workout Plan" showBack>
      <div className="p-4 space-y-4">
        {/* Plan Info */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>{memberWorkout.planName}</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.2)", color: "#B8960B" }}>
              {memberWorkout.level}
            </span>
          </div>
          <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{memberWorkout.split}</p>
          <div className="flex items-center gap-2 mt-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(212, 175, 55, 0.08)", border: "1px solid rgba(212, 175, 55, 0.15)" }}>
              <i className="ri-user-star-line text-sm" style={{ color: "#B8960B" }} />
            </div>
            <div>
              <p className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>Assigned by {memberWorkout.assignedBy}</p>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{memberWorkout.assignedDate}</p>
            </div>
          </div>
        </div>

        {/* Day Selector */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {memberWorkout.schedule.map((day, index) => (
            <button
              key={day.day}
              onClick={() => setActiveDay(index)}
              className="flex flex-col items-center gap-1 py-2 px-3 rounded-xl min-w-[60px] transition-all"
              style={{
                background: activeDay === index ? "linear-gradient(135deg, #D4AF37, #B8960B)" : "var(--syngh-card)",
                border: activeDay === index ? "none" : "1px solid var(--syngh-border)",
              }}
            >
              <span className={`text-[10px] font-bold ${activeDay === index ? "text-white" : ""}`} style={{ color: activeDay === index ? undefined : "var(--syngh-text-muted)" }}>Day {day.day}</span>
              <span className={`text-[9px] text-center leading-tight ${activeDay === index ? "text-white/80" : ""}`} style={{ color: activeDay === index ? undefined : "var(--syngh-text-muted)" }}>
                {day.name.split(" - ")[0]}
              </span>
            </button>
          ))}
        </div>

        {/* Day Workout */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{currentDay.name}</h3>
            {activeDay === memberWorkout.currentDay - 1 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
                Today
              </span>
            )}
          </div>

          <div className="space-y-3">
            {currentDay.exercises.map((ex, index) => (
              <div key={index} className="p-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 flex items-center justify-center rounded-full text-[10px] font-bold text-white flex-shrink-0" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
                      {index + 1}
                    </span>
                    <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{ex.name}</span>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-2">
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Sets</p>
                    <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{ex.sets}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Reps</p>
                    <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{ex.reps}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Rest</p>
                    <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{ex.rest}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Weight</p>
                    <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{ex.weight}</p>
                  </div>
                </div>
                <p className="text-[10px] mt-2 italic" style={{ color: "var(--syngh-text-muted)" }}>{ex.instructions}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MemberLayout>
  );
}