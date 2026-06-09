import { useState } from "react";
import { dietPlans, dietMembersList, dietTrainersList } from "@/mocks/dietPlans";

export default function AssignDietModal({
  isOpen,
  onClose,
  onAssign,
  preselectedPlan,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAssign: (data: Record<string, unknown>) => void;
  preselectedPlan?: typeof dietPlans[0] | null;
}) {
  const [form, setForm] = useState({
    memberId: "",
    planId: preselectedPlan ? String(preselectedPlan.id) : "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
    trainerId: "STF-003",
    goalTarget: "",
    beforeMeasurement: true,
    progressPhoto: true,
    appAccess: true,
    reviewRequired: true,
  });
  const [toast, setToast] = useState("");

  if (!isOpen) return null;

  const update = (key: string, value: unknown) => setForm((f) => ({ ...f, [key]: value }));
  const selectedPlan = dietPlans.find((p) => p.id === Number(form.planId));
  const selectedMember = dietMembersList.find((m) => m.id === form.memberId);
  const selectedTrainer = dietTrainersList.find((t) => t.id === form.trainerId);

  const handleAssign = () => {
    if (!form.memberId) { setToast("Please select a member"); return; }
    if (!form.planId) { setToast("Please select a diet plan"); return; }
    if (!form.startDate || !form.endDate) { setToast("Please set start and end dates"); return; }
    onAssign({
      ...form,
      member: selectedMember?.name,
      plan: selectedPlan?.name,
      trainer: selectedTrainer?.name,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="w-full max-w-2xl bg-syngh-card border border-syngh-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-syngh-border flex-shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-syngh-text">Assign Diet Plan</h2>
            <p className="text-xs text-syngh-textMuted">Assign a diet plan to a member</p>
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

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Member + Plan */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-syngh-text">Assignment Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Select Member *</label>
                <select value={form.memberId} onChange={(e) => update("memberId", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  <option value="">-- Select Member --</option>
                  {dietMembersList.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Select Diet Plan *</label>
                <select value={form.planId} onChange={(e) => update("planId", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  <option value="">-- Select Plan --</option>
                  {dietPlans.filter((p) => p.status === "Active").map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Start Date *</label>
                <input type="date" value={form.startDate} onChange={(e) => update("startDate", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-1 block">End Date *</label>
                <input type="date" value={form.endDate} onChange={(e) => update("endDate", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Assigned Trainer/Coach</label>
                <select value={form.trainerId} onChange={(e) => update("trainerId", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  {dietTrainersList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-syngh-textMuted mb-1 block">Goal Target</label>
                <input value={form.goalTarget} onChange={(e) => update("goalTarget", e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="e.g. Lose 5kg in 6 weeks" />
              </div>
            </div>
          </div>

          {/* Selected Plan Info */}
          {selectedPlan && (
            <div className="bg-syngh-bg border border-syngh-border rounded-xl p-4">
              <h3 className="text-xs font-semibold text-syngh-textMuted uppercase mb-3">Selected Plan Preview</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="text-center">
                  <p className="text-xs text-syngh-textMuted">Calories</p>
                  <p className="text-sm font-bold text-syngh-gold">{selectedPlan.calories} kcal</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-syngh-textMuted">Protein</p>
                  <p className="text-sm font-bold text-syngh-text">{selectedPlan.protein}g</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-syngh-textMuted">Carbs</p>
                  <p className="text-sm font-bold text-syngh-text">{selectedPlan.carbs}g</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-syngh-textMuted">Fats</p>
                  <p className="text-sm font-bold text-syngh-text">{selectedPlan.fats}g</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted mt-2">{selectedPlan.description}</p>
            </div>
          )}

          {/* Options */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-syngh-text">Assignment Options</h3>
            {[
              { key: "beforeMeasurement", label: "Before Measurement Required", desc: "Require body measurements before starting" },
              { key: "progressPhoto", label: "Progress Photo Required", desc: "Require weekly progress photos" },
              { key: "appAccess", label: "Member App Access", desc: "Allow member to view and log meals in app" },
              { key: "reviewRequired", label: "Trainer Review Required", desc: "Trainer reviews food logs regularly" },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-start justify-between p-3 bg-syngh-bg border border-syngh-border rounded-lg">
                <div>
                  <p className="text-sm font-medium text-syngh-text">{label}</p>
                  <p className="text-xs text-syngh-textMuted">{desc}</p>
                </div>
                <button
                  onClick={() => update(key, !form[key as keyof typeof form])}
                  className={`w-10 h-5 rounded-full transition-all flex-shrink-0 cursor-pointer ${form[key as keyof typeof form] ? "bg-syngh-gold" : "bg-syngh-border"}`}
                >
                  <span className={`block w-4 h-4 rounded-full bg-white shadow transition-all ${form[key as keyof typeof form] ? "ml-5" : "ml-0.5"}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between p-5 border-t border-syngh-border flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-text transition-colors cursor-pointer">Cancel</button>
          <button onClick={handleAssign} className="px-6 py-2 text-sm font-medium text-syngh-dark rounded-lg cursor-pointer whitespace-nowrap" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
            Assign Diet Plan
          </button>
        </div>
      </div>
    </div>
  );
}