import { useState } from "react";
import { workoutPlans, membersList, trainersList } from "@/mocks/workoutPlans";

export default function AssignPlanModal({
  isOpen,
  onClose,
  preselectedPlan,
  onAssign,
}: {
  isOpen: boolean;
  onClose: () => void;
  preselectedPlan: typeof workoutPlans[0] | null;
  onAssign: (assignment: object) => void;
}) {
  const [memberId, setMemberId] = useState("MEM-001");
  const [planId, setPlanId] = useState(preselectedPlan?.id || 1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [trainer, setTrainer] = useState("STF-003");
  const [goalTarget, setGoalTarget] = useState("");
  const [beforeMeasurement, setBeforeMeasurement] = useState(true);
  const [progressPhoto, setProgressPhoto] = useState(true);
  const [appAccess, setAppAccess] = useState(true);
  const [trainerReview, setTrainerReview] = useState(true);

  const handleAssign = () => {
    const plan = workoutPlans.find((p) => p.id === planId);
    const member = membersList.find((m) => m.id === memberId);
    const trainerObj = trainersList.find((t) => t.id === trainer);
    onAssign({
      id: Date.now(),
      memberId,
      member: member?.name || "",
      memberPhoto: member?.photo || "",
      planId,
      plan: plan?.name || "",
      trainer: trainerObj?.name || "",
      trainerId: trainer,
      startDate,
      endDate,
      goalTarget,
      beforeMeasurement,
      progressPhoto,
      appAccess,
      trainerReview,
      status: "Active",
      completionPercent: 0,
      workoutsCompleted: 0,
      totalWorkouts: 0,
      lastWorkout: "-",
      nextReview: "-",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <h2 className="text-lg font-semibold text-white">Assign Workout Plan</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 grid grid-cols-1 gap-4 max-h-[60vh] overflow-y-auto">
          <div>
            <label className="block text-sm text-syngh-textMuted mb-2">Select Member</label>
            <select value={memberId} onChange={(e) => setMemberId(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
              {membersList.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-syngh-textMuted mb-2">Select Plan</label>
            <select value={planId} onChange={(e) => setPlanId(Number(e.target.value))} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
              {workoutPlans.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-syngh-textMuted mb-2">Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
            </div>
            <div>
              <label className="block text-sm text-syngh-textMuted mb-2">End Date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-syngh-textMuted mb-2">Assigned Trainer</label>
            <select value={trainer} onChange={(e) => setTrainer(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
              {trainersList.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-syngh-textMuted mb-2">Goal Target</label>
            <input type="text" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} placeholder="e.g., Lose 5kg in 4 weeks" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center gap-2 text-sm text-syngh-text">
              <input type="checkbox" checked={beforeMeasurement} onChange={(e) => setBeforeMeasurement(e.target.checked)} className="w-4 h-4 accent-syngh-gold" />
              Before Measurement Required
            </label>
            <label className="flex items-center gap-2 text-sm text-syngh-text">
              <input type="checkbox" checked={progressPhoto} onChange={(e) => setProgressPhoto(e.target.checked)} className="w-4 h-4 accent-syngh-gold" />
              Progress Photo Required
            </label>
            <label className="flex items-center gap-2 text-sm text-syngh-text">
              <input type="checkbox" checked={appAccess} onChange={(e) => setAppAccess(e.target.checked)} className="w-4 h-4 accent-syngh-gold" />
              Member App Access
            </label>
            <label className="flex items-center gap-2 text-sm text-syngh-text">
              <input type="checkbox" checked={trainerReview} onChange={(e) => setTrainerReview(e.target.checked)} className="w-4 h-4 accent-syngh-gold" />
              Trainer Review Required
            </label>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Cancel</button>
          <button onClick={handleAssign} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">Assign Plan</button>
        </div>
      </div>
    </div>
  );
}