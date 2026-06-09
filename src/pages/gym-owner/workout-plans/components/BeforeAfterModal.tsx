import { beforeAfterResults } from "@/mocks/workoutPlans";

export default function BeforeAfterModal({
  result,
  onClose,
}: {
  result: typeof beforeAfterResults[0];
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div>
            <h2 className="text-lg font-semibold text-white">{result.member}</h2>
            <p className="text-sm text-syngh-gold">{result.plan} · {result.trainer}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="flex items-center gap-3 mb-2">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${result.goalAchieved ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"}`}>
              {result.goalAchieved ? "Goal Achieved" : "Goal Not Achieved"}
            </span>
            <span className="text-sm text-syngh-textMuted">{result.startDate} to {result.endDate}</span>
          </div>
          {/* Weight & Measurements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Start (Before)</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Weight</span>
                  <span className="text-white">{result.startWeight} kg</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Chest</span>
                  <span className="text-white">{result.startMeasurements.chest} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Waist</span>
                  <span className="text-white">{result.startMeasurements.waist} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Hips</span>
                  <span className="text-white">{result.startMeasurements.hips} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Arms</span>
                  <span className="text-white">{result.startMeasurements.arms} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Thighs</span>
                  <span className="text-white">{result.startMeasurements.thighs} cm</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-syngh-border">
                <p className="text-xs text-syngh-textMuted">Strength Baseline</p>
                <p className="text-sm text-white">{result.strengthBaseline}</p>
              </div>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
              <h3 className="text-sm font-semibold text-white mb-3">End (After)</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Weight</span>
                  <span className={`font-medium ${result.endWeight < result.startWeight ? "text-syngh-success" : result.endWeight > result.startWeight ? "text-syngh-gold" : "text-white"}`}>
                    {result.endWeight} kg {result.endWeight !== result.startWeight ? `(${result.endWeight > result.startWeight ? "+" : ""}${result.endWeight - result.startWeight}kg)` : ""}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Chest</span>
                  <span className="text-white">{result.endMeasurements.chest} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Waist</span>
                  <span className="text-white">{result.endMeasurements.waist} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Hips</span>
                  <span className="text-white">{result.endMeasurements.hips} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Arms</span>
                  <span className="text-white">{result.endMeasurements.arms} cm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-syngh-textMuted">Thighs</span>
                  <span className="text-white">{result.endMeasurements.thighs} cm</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-syngh-border">
                <p className="text-xs text-syngh-textMuted">Strength Final</p>
                <p className="text-sm text-white">{result.strengthFinal}</p>
              </div>
            </div>
          </div>
          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
            <p className="text-xs text-syngh-textMuted mb-1">Trainer Comments</p>
            <p className="text-sm text-white">{result.trainerComments}</p>
          </div>
          {result.memberTestimonial && (
            <div className="bg-syngh-gold/5 border border-syngh-gold/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <i className="ri-double-quotes-l text-syngh-gold text-lg" />
                <p className="text-xs text-syngh-textMuted">Member Testimonial</p>
              </div>
              <p className="text-sm text-white italic">{result.memberTestimonial}</p>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-syngh-border flex justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Close</button>
        </div>
      </div>
    </div>
  );
}