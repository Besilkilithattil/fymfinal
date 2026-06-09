import { workoutPlans, exerciseLibrary } from "@/mocks/workoutPlans";

const levelColors: Record<string, string> = {
  Beginner: "bg-syngh-success/10 text-syngh-success",
  Intermediate: "bg-syngh-warning/10 text-syngh-warning",
  Advanced: "bg-syngh-danger/10 text-syngh-danger",
  Hardcore: "bg-syngh-info/10 text-syngh-info",
};

export default function PlanDetailModal({
  plan,
  onClose,
  onAssign,
}: {
  plan: typeof workoutPlans[0];
  onClose: () => void;
  onAssign: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-heart-pulse-line text-syngh-gold text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{plan.name}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${levelColors[plan.level] || levelColors.Beginner}`}>{plan.level}</span>
                <span className="text-xs text-syngh-gold">{plan.goal}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
              <p className="text-xs text-syngh-textMuted">Duration</p>
              <p className="text-sm font-medium text-white">{plan.duration}</p>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
              <p className="text-xs text-syngh-textMuted">Days/Week</p>
              <p className="text-sm font-medium text-white">{plan.daysPerWeek}</p>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
              <p className="text-xs text-syngh-textMuted">Est. Time</p>
              <p className="text-sm font-medium text-white">{plan.estimatedTime}</p>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
              <p className="text-xs text-syngh-textMuted">Assigned</p>
              <p className="text-sm font-medium text-white">{plan.assignedMembers} members</p>
            </div>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
            <p className="text-xs text-syngh-textMuted mb-1">Equipment</p>
            <p className="text-sm text-white">{plan.equipment}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
            <p className="text-xs text-syngh-textMuted mb-1">Description</p>
            <p className="text-sm text-white">{plan.description}</p>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
            <p className="text-xs text-syngh-textMuted mb-1">Created By</p>
            <p className="text-sm text-white">{plan.createdBy}</p>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Workout Days</h3>
            {plan.days.map((day, idx) => (
              <div key={idx} className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-semibold text-syngh-gold">{day.day}</span>
                  <span className="text-sm font-medium text-white">{day.name}</span>
                  <span className="text-xs text-syngh-textMuted">({day.targetMuscle})</span>
                </div>
                <div className="space-y-2">
                  {day.exercises.map((ex, exIdx) => (
                    <div key={exIdx} className="flex items-center justify-between py-2 border-b border-syngh-border last:border-0">
                      <div>
                        <p className="text-sm font-medium text-white">{ex.name}</p>
                        {ex.notes && <p className="text-xs text-syngh-textMuted">{ex.notes}</p>}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-syngh-gold">{ex.sets} sets × {ex.reps}</p>
                        <p className="text-xs text-syngh-textMuted">Rest: {ex.rest}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Close</button>
          <button onClick={onAssign} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">Assign to Member</button>
        </div>
      </div>
    </div>
  );
}