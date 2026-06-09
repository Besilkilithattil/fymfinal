import { DashboardCard } from "@/components/feature/DashboardComponents";
import {
  workoutPlans,
  activeAssignments,
  planProductivity,
  workoutReports,
} from "@/mocks/workoutPlans";

export default function DashboardTab({
  onViewPlan,
  onViewMember,
  onViewReports,
}: {
  onViewPlan: (planId: number) => void;
  onViewMember: (memberId: string) => void;
  onViewReports: () => void;
}) {
  const totalPlans = workoutPlans.length;
  const assignedMembers = activeAssignments.filter((a) => a.status === "Active").length;
  const activeWorkouts = activeAssignments.filter((a) => a.status === "Active" && a.completionPercent > 0).length;
  const pendingReviews = planProductivity.pendingReviews.length;
  const mostUsed = [...workoutPlans].sort((a, b) => b.assignedMembers - a.assignedMembers)[0];
  const bestResult = planProductivity.bestResults[0];

  return (
    <div className="space-y-6">
      {/* Dashboard Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 syngh-stagger">
        <DashboardCard title="Total Plans" value={totalPlans} icon="ri-file-list-3-line" color="gold" />
        <DashboardCard title="Assigned Members" value={assignedMembers} icon="ri-user-follow-line" color="success" />
        <DashboardCard title="Active Workouts" value={activeWorkouts} icon="ri-run-line" color="info" />
        <DashboardCard title="Pending Reviews" value={pendingReviews} icon="ri-alert-line" color="danger" />
        <DashboardCard title="Most Used Plan" value={mostUsed.name} subtitle={`${mostUsed.assignedMembers} members`} icon="ri-fire-line" color="warning" />
        <DashboardCard title="Best Result Plan" value={bestResult.plan} subtitle={`${bestResult.member} - Score ${bestResult.score}`} icon="ri-trophy-line" color="gold" />
      </div>

      {/* Productivity Insights */}
      <div className="syngh-card-elevated p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-syngh-gold/8 border border-syngh-gold/20">
            <i className="ri-lightbulb-line text-syngh-gold text-lg" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-syngh-text">Plan Productivity Insights</h2>
            <p className="text-sm text-syngh-text-muted">Analytics on plan usage, completion, and results</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Most Assigned Plans */}
          <div className="bg-syngh-bg/50 border border-syngh-border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-syngh-text mb-3">Most Assigned Plans</h3>
            <div className="space-y-3">
              {planProductivity.mostAssigned.map((p, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="text-xs text-syngh-text-muted w-5">{idx + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-syngh-text">{p.plan}</span>
                      <span className="text-xs text-syngh-gold">{p.count} members</span>
                    </div>
                    <div className="w-full h-2 bg-syngh-bg rounded-full overflow-hidden">
                      <div className="h-full bg-syngh-gold rounded-full" style={{ width: `${p.completionRate}%` }} />
                    </div>
                    <span className="text-xs text-syngh-text-muted">{p.completionRate}% completion</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Best Transformations */}
          <div className="bg-syngh-bg/50 border border-syngh-border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-syngh-text mb-3">Best Transformation Results</h3>
            <div className="space-y-3">
              {planProductivity.bestResults.map((r, idx) => (
                <div key={idx} className="bg-syngh-card border border-syngh-border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-syngh-text">{r.member}</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-syngh-gold/10 text-syngh-gold">Score {r.score}</span>
                  </div>
                  <p className="text-xs text-syngh-gold mb-1">{r.plan}</p>
                  <p className="text-xs text-syngh-text-muted">{r.transformation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Low Completion Plans */}
          <div className="bg-syngh-bg/50 border border-syngh-border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-syngh-text mb-3">Plans with Low Completion</h3>
            <div className="space-y-2">
              {planProductivity.lowCompletion.map((p, idx) => (
                <div key={idx} className="bg-syngh-card border border-syngh-border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-syngh-text">{p.plan}</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-syngh-danger/10 text-syngh-danger">{p.completionRate}%</span>
                  </div>
                  <p className="text-xs text-syngh-text-muted mt-1">{p.reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Members Not Following */}
          <div className="bg-syngh-bg/50 border border-syngh-border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-syngh-text mb-3">Members Not Following Plan</h3>
            <div className="space-y-2">
              {planProductivity.notFollowing.map((m, idx) => (
                <div key={idx} className="bg-syngh-card border border-syngh-border rounded-lg p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-syngh-text">{m.member}</p>
                    <p className="text-xs text-syngh-gold">{m.plan}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-syngh-danger font-medium">{m.missedSessions} missed</p>
                    <p className="text-xs text-syngh-text-muted">Last: {m.lastWorkout}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Reviews */}
          <div className="bg-syngh-bg/50 border border-syngh-border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-syngh-text mb-3">Pending Trainer Reviews</h3>
            <div className="space-y-2">
              {planProductivity.pendingReviews.map((r, idx) => (
                <div key={idx} className="bg-syngh-card border border-syngh-border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-syngh-text">{r.member}</p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-syngh-warning/10 text-syngh-warning">Pending</span>
                  </div>
                  <p className="text-xs text-syngh-gold">{r.plan}</p>
                  <p className="text-xs text-syngh-text-muted">Workout: {r.workoutDate} · Submitted: {r.submittedAt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button onClick={onViewReports} className="syngh-btn-secondary text-sm px-4 py-2">
            <i className="ri-bar-chart-line" /> View Full Reports
          </button>
        </div>
      </div>
    </div>
  );
}