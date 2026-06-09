import { useState } from "react";
import { dietReviews, beforeAfterDietResults } from "@/mocks/dietPlans";

const statusColors: Record<string, string> = {
  Approved: "bg-syngh-success/10 text-syngh-success",
  "Needs Improvement": "bg-syngh-danger/10 text-syngh-danger",
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={`${i < rating ? "ri-star-fill" : "ri-star-line"} text-xs ${i < rating ? "text-syngh-gold" : "text-syngh-textDark"}`} />
      ))}
    </div>
  );
}

export default function DietReviewsTab({
  onViewBeforeAfter,
}: {
  onViewBeforeAfter: (r: typeof beforeAfterDietResults[0]) => void;
}) {
  const [activeSubTab, setActiveSubTab] = useState<"reviews" | "results">("reviews");

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex gap-1 p-1 bg-syngh-bg border border-syngh-border rounded-xl w-fit">
        <button onClick={() => setActiveSubTab("reviews")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeSubTab === "reviews" ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/30" : "text-syngh-textMuted hover:text-syngh-text"}`}>
          Trainer Reviews
        </button>
        <button onClick={() => setActiveSubTab("results")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeSubTab === "results" ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/30" : "text-syngh-textMuted hover:text-syngh-text"}`}>
          Before &amp; After Results
        </button>
      </div>

      {activeSubTab === "reviews" && (
        <div className="space-y-4">
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-syngh-border">
                  {["Member", "Plan", "Trainer", "Date", "Status", "Rating", "Meal Notes", "Performance", "Adjustments", "Next Instruction"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-syngh-textMuted whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {dietReviews.map((r) => (
                  <tr key={r.id} className="hover:bg-syngh-bg/30 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-syngh-text whitespace-nowrap">{r.member}</td>
                    <td className="px-4 py-3 text-sm text-syngh-text whitespace-nowrap">{r.plan}</td>
                    <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{r.trainer}</td>
                    <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{r.reviewDate}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[r.status] || "bg-syngh-info/10 text-syngh-info"}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3"><StarRating rating={r.overallRating} /></td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textMuted max-w-[160px] line-clamp-2" title={r.mealNotes}>{r.mealNotes}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textMuted max-w-[160px] line-clamp-2" title={r.performanceNotes}>{r.performanceNotes}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs space-y-1">
                        {r.calorieAdjustment !== "+0" && (
                          <div className={r.calorieAdjustment.startsWith("-") ? "text-syngh-danger" : "text-syngh-success"}>
                            Cal: {r.calorieAdjustment} kcal
                          </div>
                        )}
                        {r.proteinAdjustment !== "+0" && (
                          <div className={r.proteinAdjustment.startsWith("-") ? "text-syngh-danger" : "text-syngh-success"}>
                            Protein: {r.proteinAdjustment}g
                          </div>
                        )}
                        {r.calorieAdjustment === "+0" && r.proteinAdjustment === "+0" && (
                          <span className="text-syngh-textMuted">No changes</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-syngh-textMuted max-w-[160px] line-clamp-2" title={r.nextInstruction}>{r.nextInstruction}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {dietReviews.length === 0 && (
              <div className="text-center py-12 text-syngh-textMuted">
                <i className="ri-star-line text-4xl mb-3 block" />
                <p className="text-sm">No reviews yet</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === "results" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {beforeAfterDietResults.map((r) => (
            <div key={r.id} className="bg-syngh-card border border-syngh-border rounded-xl p-5 hover:border-syngh-borderLight transition-all">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-syngh-text">{r.member}</h3>
                  <p className="text-xs text-syngh-gold">{r.plan}</p>
                  <p className="text-xs text-syngh-textMuted">By {r.trainer}</p>
                </div>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${r.goalAchieved ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"}`}>
                  {r.goalAchieved ? "Goal Achieved" : "In Progress"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted mb-1">Start Weight</p>
                  <p className="text-base font-bold text-syngh-text">{r.startWeight}kg</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted mb-1">End Weight</p>
                  <p className={`text-base font-bold ${r.endWeight < r.startWeight ? "text-syngh-success" : "text-syngh-gold"}`}>{r.endWeight}kg</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-2">
                  <p className="text-xs text-syngh-textMuted">Compliance</p>
                  <p className="text-sm font-bold text-syngh-gold">{r.mealCompliance}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-2">
                  <p className="text-xs text-syngh-textMuted">Avg Cal/day</p>
                  <p className="text-sm font-bold text-syngh-text">{r.avgWeeklyCalories}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-2">
                  <p className="text-xs text-syngh-textMuted">Protein Hit%</p>
                  <p className="text-sm font-bold text-syngh-success">{r.proteinTargetAchieved}%</p>
                </div>
              </div>

              {r.memberTestimonial && (
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 mb-4">
                  <p className="text-xs text-syngh-textMuted mb-1">Member Testimonial</p>
                  <p className="text-xs text-syngh-text italic">"{r.memberTestimonial}"</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-syngh-border">
                <span className="text-xs text-syngh-textMuted">{r.startDate} → {r.endDate}</span>
                <button
                  onClick={() => onViewBeforeAfter(r)}
                  className="text-xs text-syngh-gold hover:text-syngh-goldLight transition-colors cursor-pointer"
                >
                  View Full Results
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}