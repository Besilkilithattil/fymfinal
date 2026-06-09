import { useState } from "react";
import { foodLogs } from "@/mocks/dietPlans";

const statusColors: Record<string, string> = {
  Completed: "bg-syngh-success/10 text-syngh-success",
  Skipped: "bg-syngh-danger/10 text-syngh-danger",
  Replaced: "bg-syngh-warning/10 text-syngh-warning",
  "Cheat Meal": "bg-orange-500/10 text-orange-500",
};

const energyStars = (level: number) =>
  Array.from({ length: 5 }, (_, i) => (
    <i key={i} className={`${i < level ? "ri-star-fill" : "ri-star-line"} text-xs ${i < level ? "text-syngh-gold" : "text-syngh-textDark"}`} />
  ));

export default function MemberFoodLogsTab({
  onViewLog,
}: {
  onViewLog?: (log: typeof foodLogs[0]) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expandedLog, setExpandedLog] = useState<number | null>(null);

  const filtered = foodLogs.filter((l) => {
    const matchesSearch = l.member.toLowerCase().includes(search.toLowerCase()) || l.plan.toLowerCase().includes(search.toLowerCase()) || l.mealName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search food logs..." className="pl-9 pr-4 py-2 syngh-input-3d text-sm w-full sm:w-60" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              {["All", "Completed", "Skipped", "Replaced", "Cheat Meal"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <span className="text-sm text-syngh-textMuted">{filtered.length} logs</span>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((log) => (
          <div key={log.id} className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div
              className="flex items-center gap-4 p-4 cursor-pointer hover:bg-syngh-bg/30 transition-colors"
              onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
            >
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                <div>
                  <p className="text-xs text-syngh-textMuted">Member</p>
                  <p className="text-sm font-medium text-syngh-text">{log.member}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Meal</p>
                  <p className="text-sm text-syngh-text">{log.mealName} · {log.mealTime}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Date</p>
                  <p className="text-sm text-syngh-text">{log.logDate}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Calories</p>
                  <p className="text-sm text-syngh-gold font-medium">{log.totalCalories} kcal</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Energy</p>
                  <div className="flex items-center gap-0.5">{energyStars(log.energyLevel)}</div>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Status</p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[log.status] || "bg-syngh-info/10 text-syngh-info"}`}>
                    {log.status}
                  </span>
                </div>
              </div>
              <i className={`${expandedLog === log.id ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"} text-syngh-textMuted text-lg flex-shrink-0`} />
            </div>

            {expandedLog === log.id && (
              <div className="border-t border-syngh-border p-4 bg-syngh-bg/30">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Food Items */}
                  <div className="lg:col-span-2 space-y-2">
                    <h4 className="text-xs font-semibold text-syngh-textMuted uppercase tracking-wide">Food Items Consumed</h4>
                    {log.status === "Skipped" ? (
                      <p className="text-sm text-syngh-danger italic">Meal skipped</p>
                    ) : log.foodItems.length === 0 ? (
                      <p className="text-sm text-syngh-textMuted italic">No items logged</p>
                    ) : (
                      log.foodItems.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-syngh-card border border-syngh-border rounded-lg p-3">
                          <div>
                            <p className="text-sm font-medium text-syngh-text">{item.name}</p>
                            <p className="text-xs text-syngh-textMuted">{item.quantity}</p>
                          </div>
                          <div className="text-right text-xs text-syngh-textMuted">
                            <span className="text-syngh-gold font-medium">{item.calories} kcal</span>
                            <p>P:{item.protein}g C:{item.carbs}g F:{item.fats}g</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Macro Summary + Notes */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-syngh-textMuted uppercase tracking-wide">Macro Summary</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: "Calories", value: `${log.totalCalories} kcal`, color: "text-syngh-gold" },
                        { label: "Protein", value: `${log.totalProtein}g`, color: "text-syngh-text" },
                        { label: "Carbs", value: `${log.totalCarbs}g`, color: "text-syngh-text" },
                        { label: "Fats", value: `${log.totalFats}g`, color: "text-syngh-text" },
                      ].map((m) => (
                        <div key={m.label} className="bg-syngh-card border border-syngh-border rounded-lg p-2 text-center">
                          <p className="text-xs text-syngh-textMuted">{m.label}</p>
                          <p className={`text-sm font-bold ${m.color}`}>{m.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-syngh-textMuted">Hunger Level</span>
                        <div className="flex gap-0.5">{Array.from({ length: 5 }, (_, i) => <i key={i} className={`${i < log.hungerLevel ? "ri-checkbox-circle-fill" : "ri-checkbox-circle-line"} text-xs ${i < log.hungerLevel ? "text-syngh-gold" : "text-syngh-textDark"}`} />)}</div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-syngh-textMuted">Energy Level</span>
                        <div className="flex gap-0.5">{energyStars(log.energyLevel)}</div>
                      </div>
                    </div>
                    {log.notes && (
                      <div className="bg-syngh-card border border-syngh-border rounded-lg p-3">
                        <p className="text-xs text-syngh-textMuted mb-1">Member Notes</p>
                        <p className="text-sm text-syngh-text">{log.notes}</p>
                      </div>
                    )}
                    <p className="text-xs text-syngh-textMuted">Submitted: {log.submittedAt}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-syngh-textMuted bg-syngh-card border border-syngh-border rounded-lg">
            <i className="ri-book-2-line text-4xl mb-3 block" />
            <p className="text-sm">No food logs found</p>
          </div>
        )}
      </div>
    </div>
  );
}