import { useState } from "react";
import { activeDietAssignments } from "@/mocks/dietPlans";

type Assignment = typeof activeDietAssignments[0];

export default function DietTrainerReviewModal({
  assignment,
  onClose,
  onSave,
}: {
  assignment: Assignment;
  onClose: () => void;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [form, setForm] = useState({
    mealNotes: "",
    performanceNotes: "",
    recommendedChanges: "",
    calorieAdjustment: "+0",
    proteinAdjustment: "+0",
    nextInstruction: "",
    overallRating: 5,
    status: "Approved" as "Approved" | "Needs Improvement",
  });
  const [toast, setToast] = useState("");

  const update = (key: string, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    if (!form.mealNotes.trim()) { setToast("Please add meal notes"); return; }
    onSave({ ...form, assignmentId: assignment.id, memberId: assignment.memberId, reviewDate: new Date().toISOString().split("T")[0] });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="w-full max-w-2xl bg-syngh-card border border-syngh-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-syngh-border flex-shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-syngh-text">Diet Review</h2>
            <p className="text-xs text-syngh-textMuted">{assignment.member} · {assignment.plan}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-text cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {toast && (
          <div className="mx-5 mt-3 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-syngh-danger/10 border border-syngh-danger/20 text-syngh-danger text-sm flex-shrink-0">
            <i className="ri-error-warning-line" /> {toast}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Summary Banner */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Compliance", value: `${assignment.completionPercent}%`, color: "text-syngh-gold" },
              { label: "Meals Logged", value: `${assignment.mealsLogged}/${assignment.totalMeals}`, color: "text-syngh-text" },
              { label: "Last Log", value: assignment.lastLog, color: "text-syngh-text" },
            ].map((s) => (
              <div key={s.label} className="bg-syngh-bg border border-syngh-border rounded-xl p-3 text-center">
                <p className="text-xs text-syngh-textMuted">{s.label}</p>
                <p className={`text-sm font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Review Form */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Meal Notes *</label>
              <textarea value={form.mealNotes} onChange={(e) => update("mealNotes", e.target.value)} rows={3} className="w-full px-3 py-2 syngh-input-3d text-sm resize-none" placeholder="Comment on meal quality, portion sizes, food choices..." />
            </div>
            <div>
              <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Performance Notes</label>
              <textarea value={form.performanceNotes} onChange={(e) => update("performanceNotes", e.target.value)} rows={2} className="w-full px-3 py-2 syngh-input-3d text-sm resize-none" placeholder="Weight progress, energy levels, body composition changes..." />
            </div>
            <div>
              <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Recommended Changes</label>
              <textarea value={form.recommendedChanges} onChange={(e) => update("recommendedChanges", e.target.value)} rows={2} className="w-full px-3 py-2 syngh-input-3d text-sm resize-none" placeholder="Suggest food swaps, timing changes, portion adjustments..." />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Calorie Adjustment</label>
                <select value={form.calorieAdjustment} onChange={(e) => update("calorieAdjustment", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  {["+0", "+100", "+200", "+300", "-100", "-200", "-300"].map((v) => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Protein Adjustment</label>
                <select value={form.proteinAdjustment} onChange={(e) => update("proteinAdjustment", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  {["+0", "+5", "+10", "+15", "+20", "-5", "-10"].map((v) => <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Next Instruction</label>
              <textarea value={form.nextInstruction} onChange={(e) => update("nextInstruction", e.target.value)} rows={2} className="w-full px-3 py-2 syngh-input-3d text-sm resize-none" placeholder="Specific guidance for next week or period..." />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-2 block">Overall Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => update("overallRating", star)} className="cursor-pointer">
                      <i className={`${star <= form.overallRating ? "ri-star-fill" : "ri-star-line"} text-xl ${star <= form.overallRating ? "text-syngh-gold" : "text-syngh-textDark"} transition-colors`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-2 block">Review Status</label>
                <div className="flex gap-2">
                  {(["Approved", "Needs Improvement"] as const).map((s) => (
                    <button key={s} onClick={() => update("status", s)} className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${form.status === s ? s === "Approved" ? "bg-syngh-success/10 text-syngh-success border border-syngh-success/30" : "bg-syngh-danger/10 text-syngh-danger border border-syngh-danger/30" : "text-syngh-textMuted border border-syngh-border"}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-5 border-t border-syngh-border flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-text transition-colors cursor-pointer">Cancel</button>
          <button onClick={handleSave} className="px-6 py-2 text-sm font-medium text-syngh-dark rounded-lg cursor-pointer whitespace-nowrap" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
            Save Review
          </button>
        </div>
      </div>
    </div>
  );
}