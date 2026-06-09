import { feedbackAnalytics } from "@/mocks/feedback";

export default function FeedbackAnalytics() {
  const maxRating = Math.max(...feedbackAnalytics.ratingDistribution.map((r) => r.count));
  const maxCategory = Math.max(...feedbackAnalytics.categoryBreakdown.map((c) => c.count));
  const maxWeekly = Math.max(...feedbackAnalytics.weeklyTrend.map((w) => w.total));

  return (
    <div className="space-y-6">
      {/* Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rating Distribution */}
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Rating Distribution</h3>
          <div className="space-y-3">
            {feedbackAnalytics.ratingDistribution.map((r) => (
              <div key={r.rating} className="flex items-center gap-3">
                <div className="w-16 flex items-center gap-1 shrink-0">
                  <span className="text-sm text-syngh-text font-medium">{r.rating}</span>
                  <i className="ri-star-fill text-syngh-gold text-xs" />
                </div>
                <div className="flex-1 h-6 bg-syngh-bg rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-syngh-gold/60 transition-all"
                    style={{ width: `${(r.count / maxRating) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right text-sm text-syngh-text-muted">{r.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Status Breakdown</h3>
          <div className="space-y-3">
            {feedbackAnalytics.statusBreakdown.map((s) => (
              <div key={s.status} className="flex items-center gap-3">
                <span className="w-20 text-sm text-syngh-text-muted shrink-0">{s.status}</span>
                <div className="flex-1 h-6 bg-syngh-bg rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${(s.count / 30) * 100}%`, backgroundColor: s.color }}
                  />
                </div>
                <span className="w-8 text-right text-sm text-syngh-text font-medium">{s.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Source Breakdown */}
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Feedback Source</h3>
          <div className="space-y-3">
            {feedbackAnalytics.sourceBreakdown.map((s) => (
              <div key={s.source} className="flex items-center gap-3">
                <span className="w-20 text-sm text-syngh-text-muted shrink-0">{s.source}</span>
                <div className="flex-1 h-6 bg-syngh-bg rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-syngh-info/60 transition-all"
                    style={{ width: `${(s.count / 22) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right text-sm text-syngh-text font-medium">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Category Breakdown</h3>
          <div className="space-y-3">
            {feedbackAnalytics.categoryBreakdown.map((c) => (
              <div key={c.category} className="flex items-center gap-3">
                <span className="w-32 text-sm text-syngh-text-muted truncate shrink-0">{c.category}</span>
                <div className="flex-1 h-6 bg-syngh-bg rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-syngh-gold/60 transition-all"
                    style={{ width: `${(c.count / maxCategory) * 100}%` }}
                  />
                </div>
                <span className="w-6 text-right text-sm text-syngh-text font-medium">{c.count}</span>
                <div className="w-12 flex items-center gap-0.5">
                  <i className="ri-star-fill text-syngh-gold text-[10px]" />
                  <span className="text-xs text-syngh-text-muted">{c.avgRating}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Trend */}
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Weekly Trend</h3>
          <div className="flex items-end gap-4 h-48 pt-4">
            {feedbackAnalytics.weeklyTrend.map((w) => (
              <div key={w.week} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col gap-1">
                  <div
                    className="w-full bg-syngh-gold/60 rounded-t-sm transition-all"
                    style={{ height: `${(w.total / maxWeekly) * 140}px` }}
                  />
                </div>
                <span className="text-xs text-syngh-text-muted">{w.week}</span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-syngh-text-muted">{w.total}</span>
                  <span className="text-syngh-success">{w.resolved}</span>
                  <span className="text-syngh-danger">{w.complaints}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs">
            <span className="flex items-center gap-1 text-syngh-text-muted">
              <span className="w-2 h-2 rounded-sm bg-syngh-gold/60" /> Total
            </span>
            <span className="flex items-center gap-1 text-syngh-success">
              <span className="w-2 h-2 rounded-sm bg-syngh-success" /> Resolved
            </span>
            <span className="flex items-center gap-1 text-syngh-danger">
              <span className="w-2 h-2 rounded-sm bg-syngh-danger" /> Complaints
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Common Complaints */}
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Most Common Complaints</h3>
          <div className="space-y-3">
            {feedbackAnalytics.mostCommonComplaints.map((c, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-6 h-6 flex items-center justify-center rounded-full bg-syngh-danger/8 text-syngh-danger text-xs font-medium shrink-0">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm text-syngh-text">{c.issue}</span>
                <span className="px-2 py-1 rounded-full bg-syngh-danger/8 text-syngh-danger text-xs font-medium">
                  {c.count} reports
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Positive Comments */}
        <div className="syngh-card-elevated p-5">
          <h3 className="text-sm font-semibold text-syngh-text mb-4">Top Positive Comments</h3>
          <div className="space-y-3">
            {feedbackAnalytics.positiveComments.map((c, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-6 h-6 flex items-center justify-center rounded-full bg-syngh-success/8 text-syngh-success text-xs font-medium shrink-0">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm text-syngh-text">{c.comment}</span>
                <span className="px-2 py-1 rounded-full bg-syngh-success/8 text-syngh-success text-xs font-medium">
                  {c.count} mentions
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}