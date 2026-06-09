import { beforeAfterDietResults } from "@/mocks/dietPlans";

type Result = typeof beforeAfterDietResults[0];

export default function DietBeforeAfterModal({
  result,
  onClose,
}: {
  result: Result;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="w-full max-w-3xl bg-syngh-card border border-syngh-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-syngh-border flex-shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-syngh-text">Before &amp; After Results</h2>
            <p className="text-xs text-syngh-textMuted">{result.member} · {result.plan}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${result.goalAchieved ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"}`}>
              {result.goalAchieved ? "Goal Achieved" : "In Progress"}
            </span>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-text cursor-pointer">
              <i className="ri-close-line text-lg" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Weight Comparison */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4 text-center">
              <p className="text-xs text-syngh-textMuted mb-1">Start Weight</p>
              <p className="text-2xl font-bold text-syngh-text">{result.startWeight}kg</p>
              <p className="text-xs text-syngh-textMuted">{result.startDate}</p>
            </div>
            <div className="bg-syngh-gold/5 border border-syngh-gold/20 rounded-xl p-4 text-center">
              <p className="text-xs text-syngh-textMuted mb-1">Change</p>
              <p className={`text-2xl font-bold ${result.endWeight < result.startWeight ? "text-syngh-success" : "text-syngh-gold"}`}>
                {result.endWeight < result.startWeight ? "-" : "+"}{Math.abs(result.endWeight - result.startWeight)}kg
              </p>
              <p className="text-xs text-syngh-textMuted">total change</p>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4 text-center">
              <p className="text-xs text-syngh-textMuted mb-1">End Weight</p>
              <p className={`text-2xl font-bold ${result.endWeight < result.startWeight ? "text-syngh-success" : "text-syngh-gold"}`}>{result.endWeight}kg</p>
              <p className="text-xs text-syngh-textMuted">{result.endDate}</p>
            </div>
          </div>

          {/* Diet Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4 text-center">
              <p className="text-xs text-syngh-textMuted mb-1">Meal Compliance</p>
              <p className="text-xl font-bold text-syngh-gold">{result.mealCompliance}</p>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4 text-center">
              <p className="text-xs text-syngh-textMuted mb-1">Avg Cal/Day</p>
              <p className="text-xl font-bold text-syngh-text">{result.avgWeeklyCalories}</p>
            </div>
            <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4 text-center">
              <p className="text-xs text-syngh-textMuted mb-1">Protein Target %</p>
              <p className="text-xl font-bold text-syngh-success">{result.proteinTargetAchieved}%</p>
            </div>
          </div>

          {/* Measurements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
              <h3 className="text-xs font-semibold text-syngh-textMuted uppercase mb-3">Body Measurements</h3>
              <div className="space-y-2">
                {Object.keys(result.startMeasurements).map((key) => {
                  const start = result.startMeasurements[key as keyof typeof result.startMeasurements];
                  const end = result.endMeasurements[key as keyof typeof result.endMeasurements];
                  const diff = end - start;
                  return (
                    <div key={key} className="flex items-center justify-between text-sm">
                      <span className="text-syngh-textMuted capitalize">{key}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-syngh-textMuted text-xs">{start}cm →</span>
                        <span className="text-syngh-text font-medium">{end}cm</span>
                        <span className={`text-xs font-medium ${diff < 0 ? "text-syngh-success" : diff > 0 ? "text-syngh-gold" : "text-syngh-textMuted"}`}>
                          {diff !== 0 ? (diff > 0 ? "+" : "") + diff + "cm" : "="}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {/* Trainer Comments */}
              <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
                <h3 className="text-xs font-semibold text-syngh-textMuted uppercase mb-2">Trainer Comments</h3>
                <p className="text-sm text-syngh-text">{result.trainerComments}</p>
                <p className="text-xs text-syngh-gold mt-2">— {result.trainer}</p>
              </div>

              {/* Member Testimonial */}
              {result.memberTestimonial && (
                <div className="bg-syngh-gold/5 border border-syngh-gold/20 rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-syngh-textMuted uppercase mb-2">Member Testimonial</h3>
                  <p className="text-sm text-syngh-text italic">"{result.memberTestimonial}"</p>
                  <p className="text-xs text-syngh-textMuted mt-2">— {result.member}</p>
                </div>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-syngh-textMuted uppercase mb-3">Plan Timeline</h3>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-xs text-syngh-textMuted">Start</p>
                <p className="text-sm font-medium text-syngh-text">{result.startDate}</p>
              </div>
              <div className="flex-1 h-0.5 bg-syngh-border rounded-full relative">
                <div className="h-full bg-syngh-gold rounded-full" style={{ width: "100%" }} />
              </div>
              <div className="text-center">
                <p className="text-xs text-syngh-textMuted">End</p>
                <p className="text-sm font-medium text-syngh-text">{result.endDate}</p>
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-syngh-textMuted">Photos: {result.startPhoto ? "✓ Before" : "—"}</span>
              <span className="text-xs text-syngh-textMuted">{result.endPhoto ? "✓ After" : "—"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}