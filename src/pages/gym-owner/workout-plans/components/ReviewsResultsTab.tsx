import { useState } from "react";
import { beforeAfterResults, trainerReviews } from "@/mocks/workoutPlans";

export default function ReviewsResultsTab({
  onViewBeforeAfter,
}: {
  onViewBeforeAfter: (result: typeof beforeAfterResults[0]) => void;
}) {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("results");

  const filteredResults = beforeAfterResults.filter((r) =>
    r.member.toLowerCase().includes(search.toLowerCase()) ||
    r.plan.toLowerCase().includes(search.toLowerCase())
  );

  const filteredReviews = trainerReviews.filter((r) =>
    r.member.toLowerCase().includes(search.toLowerCase()) ||
    r.plan.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab("results")}
              className={`px-3 py-2 rounded-lg text-sm border transition-all whitespace-nowrap ${tab === "results" ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/40" : "text-syngh-textMuted border-syngh-border hover:text-white"}`}
            >
              Before & After Results
            </button>
            <button
              onClick={() => setTab("reviews")}
              className={`px-3 py-2 rounded-lg text-sm border transition-all whitespace-nowrap ${tab === "reviews" ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/40" : "text-syngh-textMuted border-syngh-border hover:text-white"}`}
            >
              Trainer Reviews
            </button>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
            />
          </div>
        </div>
      </div>

      {tab === "results" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResults.map((r) => (
            <div key={r.id} className="bg-syngh-card border border-syngh-border rounded-lg p-5 hover:border-syngh-borderLight transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-sm font-bold">
                    {r.member.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{r.member}</h3>
                    <p className="text-xs text-syngh-gold">{r.plan}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${r.goalAchieved ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"}`}>
                  {r.goalAchieved ? "Goal Achieved" : "In Progress"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Start Weight</p>
                  <p className="text-sm font-medium text-white">{r.startWeight} kg</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">End Weight</p>
                  <p className="text-sm font-medium text-white">{r.endWeight} kg</p>
                </div>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 mb-3">
                <p className="text-xs text-syngh-textMuted mb-1">Strength Progress</p>
                <p className="text-sm text-white">{r.strengthBaseline} → {r.strengthFinal}</p>
              </div>
              <p className="text-xs text-syngh-textMuted mb-3">{r.trainerComments}</p>
              <button
                onClick={() => onViewBeforeAfter(r)}
                className="text-sm text-syngh-gold hover:text-syngh-goldLight transition-colors"
              >
                View Full Details
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-4">
          {filteredReviews.map((r) => (
            <div key={r.id} className="bg-syngh-card border border-syngh-border rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-sm font-bold">
                    {r.member.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{r.member}</h3>
                    <p className="text-xs text-syngh-gold">{r.plan} · {r.trainer}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${r.status === "Approved" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"}`}>
                  {r.status}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-text-muted mb-1">Form Notes</p>
                  <p className="text-sm text-white">{r.formNotes}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-text-muted mb-1">Performance Notes</p>
                  <p className="text-sm text-white">{r.performanceNotes}</p>
                </div>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 mb-3">
                <p className="text-xs text-syngh-text-muted mb-1">Recommended Changes</p>
                <p className="text-sm text-white">{r.recommendedChanges}</p>
                {r.increaseWeight && r.increaseWeight !== "None" && (
                  <p className="text-xs text-syngh-success mt-1">Increase: {r.increaseWeight}</p>
                )}
                {r.decreaseWeight && r.decreaseWeight !== "None" && (
                  <p className="text-xs text-syngh-danger mt-1">Decrease: {r.decreaseWeight}</p>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-syngh-textMuted">{r.reviewDate}</span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <i key={i} className={`${i < r.overallRating ? "ri-star-fill text-syngh-gold" : "ri-star-line text-syngh-textMuted"} text-sm`} />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}