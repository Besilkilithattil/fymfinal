import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberFeedback } from "@/mocks/memberPortal";

export default function MemberFeedback() {
  const [activeTab, setActiveTab] = useState<"gym" | "trainer" | "complaint" | "suggestion">("gym");
  const [gymRating, setGymRating] = useState({ cleanliness: 0, equipment: 0, staff: 0, atmosphere: 0 });
  const [gymComment, setGymComment] = useState("");
  const [trainerRating, setTrainerRating] = useState({ rating: 0, service: 0, punctuality: 0, workout: 0, communication: 0 });
  const [trainerComment, setTrainerComment] = useState("");
  const [selectedTrainer, setSelectedTrainer] = useState("Coach Mark Reyes");
  const [complaintSubject, setComplaintSubject] = useState("");
  const [complaintMessage, setComplaintMessage] = useState("");
  const [suggestionSubject, setSuggestionSubject] = useState("");
  const [suggestionMessage, setSuggestionMessage] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const StarInput = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} onClick={() => onChange(star)} className="w-6 h-6 flex items-center justify-center">
          <i className={`${star <= value ? "ri-star-fill" : "ri-star-line"} text-lg`} style={{ color: star <= value ? "#D4AF37" : "var(--syngh-border-light)" }} />
        </button>
      ))}
    </div>
  );

  const handleSubmit = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
    if (activeTab === "gym") {
      setGymRating({ cleanliness: 0, equipment: 0, staff: 0, atmosphere: 0 });
      setGymComment("");
    } else if (activeTab === "trainer") {
      setTrainerRating({ rating: 0, service: 0, punctuality: 0, workout: 0, communication: 0 });
      setTrainerComment("");
    } else if (activeTab === "complaint") {
      setComplaintSubject("");
      setComplaintMessage("");
    } else {
      setSuggestionSubject("");
      setSuggestionMessage("");
    }
  };

  return (
    <MemberLayout title="Feedback" showBack>
      <div className="p-4 space-y-4">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {(["gym", "trainer", "complaint", "suggestion"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${activeTab === tab ? "text-white" : ""}`}
              style={activeTab === tab ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
            >
              {tab === "gym" ? "Rate Gym" : tab === "trainer" ? "Rate Trainer" : tab === "complaint" ? "Complaint" : "Suggestion"}
            </button>
          ))}
        </div>

        {/* Rate Gym */}
        {activeTab === "gym" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Cleanliness</span>
                  <StarInput value={gymRating.cleanliness} onChange={(v) => setGymRating({ ...gymRating, cleanliness: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Equipment</span>
                  <StarInput value={gymRating.equipment} onChange={(v) => setGymRating({ ...gymRating, equipment: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Staff</span>
                  <StarInput value={gymRating.staff} onChange={(v) => setGymRating({ ...gymRating, staff: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Atmosphere</span>
                  <StarInput value={gymRating.atmosphere} onChange={(v) => setGymRating({ ...gymRating, atmosphere: v })} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: "var(--syngh-text-muted)" }}>Comment</label>
                  <textarea
                    value={gymComment}
                    onChange={(e) => setGymComment(e.target.value)}
                    placeholder="Share your experience..."
                    maxLength={500}
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                    rows={3}
                  />
                  <p className="text-[10px] text-right mt-1" style={{ color: "var(--syngh-text-muted)" }}>{gymComment.length}/500</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              className="w-full py-3.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
            >
              Submit Gym Rating
            </button>
          </div>
        )}

        {/* Rate Trainer */}
        {activeTab === "trainer" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="mb-4">
                <label className="block text-xs font-medium mb-2" style={{ color: "var(--syngh-text-muted)" }}>Select Trainer</label>
                <select
                  value={selectedTrainer}
                  onChange={(e) => setSelectedTrainer(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                >
                  <option>Coach Mark Reyes</option>
                  <option>Coach Sarah Lim</option>
                  <option>Coach Anna Garcia</option>
                </select>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Overall Rating</span>
                  <StarInput value={trainerRating.rating} onChange={(v) => setTrainerRating({ ...trainerRating, rating: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Service Quality</span>
                  <StarInput value={trainerRating.service} onChange={(v) => setTrainerRating({ ...trainerRating, service: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Punctuality</span>
                  <StarInput value={trainerRating.punctuality} onChange={(v) => setTrainerRating({ ...trainerRating, punctuality: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Workout Quality</span>
                  <StarInput value={trainerRating.workout} onChange={(v) => setTrainerRating({ ...trainerRating, workout: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Communication</span>
                  <StarInput value={trainerRating.communication} onChange={(v) => setTrainerRating({ ...trainerRating, communication: v })} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: "var(--syngh-text-muted)" }}>Comment</label>
                  <textarea
                    value={trainerComment}
                    onChange={(e) => setTrainerComment(e.target.value)}
                    placeholder="Share your feedback..."
                    maxLength={500}
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                    rows={3}
                  />
                  <p className="text-[10px] text-right mt-1" style={{ color: "var(--syngh-text-muted)" }}>{trainerComment.length}/500</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              className="w-full py-3.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
            >
              Submit Trainer Rating
            </button>
          </div>
        )}

        {/* Complaint */}
        {activeTab === "complaint" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: "var(--syngh-text-muted)" }}>Subject</label>
                  <input
                    type="text"
                    value={complaintSubject}
                    onChange={(e) => setComplaintSubject(e.target.value)}
                    placeholder="What is this about?"
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: "var(--syngh-text-muted)" }}>Message</label>
                  <textarea
                    value={complaintMessage}
                    onChange={(e) => setComplaintMessage(e.target.value)}
                    placeholder="Describe your complaint in detail..."
                    maxLength={500}
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                    rows={5}
                  />
                  <p className="text-[10px] text-right mt-1" style={{ color: "var(--syngh-text-muted)" }}>{complaintMessage.length}/500</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              className="w-full py-3.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
            >
              Submit Complaint
            </button>
          </div>
        )}

        {/* Suggestion */}
        {activeTab === "suggestion" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: "var(--syngh-text-muted)" }}>Subject</label>
                  <input
                    type="text"
                    value={suggestionSubject}
                    onChange={(e) => setSuggestionSubject(e.target.value)}
                    placeholder="What is your suggestion about?"
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: "var(--syngh-text-muted)" }}>Message</label>
                  <textarea
                    value={suggestionMessage}
                    onChange={(e) => setSuggestionMessage(e.target.value)}
                    placeholder="Describe your suggestion..."
                    maxLength={500}
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                    rows={5}
                  />
                  <p className="text-[10px] text-right mt-1" style={{ color: "var(--syngh-text-muted)" }}>{suggestionMessage.length}/500</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              className="w-full py-3.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
            >
              Submit Suggestion
            </button>
          </div>
        )}

        {/* Past Feedback */}
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Past Feedback</h3>
          <div className="space-y-3">
            {memberFeedback.gymRatings.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Gym Rating</span>
                  <span className="text-xs font-bold" style={{ color: "#B8960B" }}>{r.cleanliness} stars</span>
                </div>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{r.date}</p>
                <p className="text-xs mt-1" style={{ color: "var(--syngh-text)" }}>{r.comment}</p>
              </div>
            ))}
            {memberFeedback.trainerRatings.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{r.trainer}</span>
                  <span className="text-xs font-bold" style={{ color: "#B8960B" }}>{r.rating} stars</span>
                </div>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{r.date}</p>
                <p className="text-xs mt-1" style={{ color: "var(--syngh-text)" }}>{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <i className="ri-check-double-line text-emerald-600" />
          <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Submitted successfully!</span>
        </div>
      )}
    </MemberLayout>
  );
}