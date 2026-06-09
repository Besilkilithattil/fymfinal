import { useState } from "react";
import { workoutLogs, trainerReviews, memberProgress } from "@/mocks/workoutPlans";

export default function TrainerReviewModal({
  assignment,
  onClose,
  onSave,
}: {
  assignment: { member: string; plan: string; memberPhoto: string } | null;
  onClose: () => void;
  onSave: (review: object) => void;
}) {
  const [formNotes, setFormNotes] = useState("");
  const [performanceNotes, setPerformanceNotes] = useState("");
  const [recommendedChanges, setRecommendedChanges] = useState("");
  const [increaseWeight, setIncreaseWeight] = useState("");
  const [decreaseWeight, setDecreaseWeight] = useState("");
  const [nextInstruction, setNextInstruction] = useState("");
  const [overallRating, setOverallRating] = useState(5);
  const [status, setStatus] = useState("Approved");

  if (!assignment) return null;

  const handleSave = () => {
    onSave({
      id: Date.now(),
      member: assignment.member,
      plan: assignment.plan,
      reviewDate: "2026-05-31",
      status,
      formNotes,
      performanceNotes,
      recommendedChanges,
      increaseWeight,
      decreaseWeight,
      nextInstruction,
      overallRating,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <h2 className="text-lg font-semibold text-white">Trainer Review</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          <div className="flex items-center gap-3 p-3 bg-syngh-bg border border-syngh-border rounded-lg">
            <div className="w-10 h-10 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-sm font-bold">
              {assignment.memberPhoto}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{assignment.member}</p>
              <p className="text-xs text-syngh-gold">{assignment.plan}</p>
            </div>
          </div>
          <div>
            <label className="block text-sm text-syngh-textMuted mb-2">Form Correction Notes</label>
            <textarea rows={2} value={formNotes} onChange={(e) => setFormNotes(e.target.value)} placeholder="Describe form corrections needed..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
          </div>
          <div>
            <label className="block text-sm text-syngh-textMuted mb-2">Performance Notes</label>
            <textarea rows={2} value={performanceNotes} onChange={(e) => setPerformanceNotes(e.target.value)} placeholder="Describe performance observation..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
          </div>
          <div>
            <label className="block text-sm text-syngh-textMuted mb-2">Recommended Changes</label>
            <textarea rows={2} value={recommendedChanges} onChange={(e) => setRecommendedChanges(e.target.value)} placeholder="What should be changed next session?" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-syngh-textMuted mb-2">Increase Weight</label>
              <input type="text" value={increaseWeight} onChange={(e) => setIncreaseWeight(e.target.value)} placeholder="e.g., Bench: 80kg to 85kg" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
            </div>
            <div>
              <label className="block text-sm text-syngh-textMuted mb-2">Decrease Weight</label>
              <input type="text" value={decreaseWeight} onChange={(e) => setDecreaseWeight(e.target.value)} placeholder="e.g., Deadlift: 120kg to 110kg" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-syngh-textMuted mb-2">Next Workout Instructions</label>
            <textarea rows={2} value={nextInstruction} onChange={(e) => setNextInstruction(e.target.value)} placeholder="What should the member do next session?" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-syngh-textMuted mb-2">Review Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                <option value="Approved">Approve</option>
                <option value="Needs Improvement">Needs Improvement</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-syngh-textMuted mb-2">Overall Rating</label>
              <div className="flex items-center gap-1 py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setOverallRating(star)} className={`text-xl ${star <= overallRating ? "text-syngh-gold" : "text-syngh-textMuted"}`}>
                    <i className={star <= overallRating ? "ri-star-fill" : "ri-star-line"} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">Save Review</button>
        </div>
      </div>
    </div>
  );
}