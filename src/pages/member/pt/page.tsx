import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberPT } from "@/mocks/memberPortal";

export default function MemberPT() {
  const [activeTab, setActiveTab] = useState<"package" | "history">("package");
  const [ratingSession, setRatingSession] = useState<number | null>(null);
  const [rating, setRating] = useState(0);
  const [service, setService] = useState(0);
  const [punctuality, setPunctuality] = useState(0);
  const [workout, setWorkout] = useState(0);
  const [communication, setCommunication] = useState(0);
  const [comment, setComment] = useState("");
  const [ratedSessions, setRatedSessions] = useState<number[]>([]);

  const handleSubmitRating = () => {
    if (ratingSession === null) return;
    setRatedSessions([...ratedSessions, ratingSession]);
    setRatingSession(null);
    setRating(0);
    setService(0);
    setPunctuality(0);
    setWorkout(0);
    setCommunication(0);
    setComment("");
  };

  const StarInput = ({ value, onChange, size = "text-lg" }: { value: number; onChange: (v: number) => void; size?: string }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} onClick={() => onChange(star)} className="w-6 h-6 flex items-center justify-center">
          <i className={`${star <= value ? "ri-star-fill" : "ri-star-line"} ${size}`} style={{ color: star <= value ? "#D4AF37" : "var(--syngh-border-light)" }} />
        </button>
      ))}
    </div>
  );

  return (
    <MemberLayout title="PT Sessions" showBack>
      <div className="p-4 space-y-4">
        {/* Active Package */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>{memberPT.activePackage.name}</h2>
            <span className="badge-active text-[10px] px-2 py-0.5">{memberPT.activePackage.status}</span>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
              {memberPT.activePackage.trainer.charAt(6)}
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{memberPT.activePackage.trainer}</p>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{memberPT.activePackage.trainingType}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="p-2 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Total</p>
              <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{memberPT.activePackage.totalSessions}</p>
            </div>
            <div className="p-2 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Used</p>
              <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{memberPT.activePackage.usedSessions}</p>
            </div>
            <div className="p-2 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Remaining</p>
              <p className="text-sm font-bold" style={{ color: "#B8960B" }}>{memberPT.activePackage.remainingSessions}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Start Date</span>
              <span className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>{memberPT.activePackage.startDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Expiry Date</span>
              <span className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>{memberPT.activePackage.expiryDate}</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="w-full h-2 rounded-full" style={{ background: "var(--syngh-input-bg)" }}>
              <div
                className="h-2 rounded-full"
                style={{ width: `${(memberPT.activePackage.usedSessions / memberPT.activePackage.totalSessions) * 100}%`, background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
              />
            </div>
            <p className="text-[10px] mt-1 text-center" style={{ color: "var(--syngh-text-muted)" }}>
              {memberPT.activePackage.usedSessions} of {memberPT.activePackage.totalSessions} sessions used
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("package")}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${activeTab === "package" ? "text-white" : ""}`}
            style={activeTab === "package" ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
          >
            Session History
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${activeTab === "history" ? "text-white" : ""}`}
            style={activeTab === "history" ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
          >
            Past Ratings
          </button>
        </div>

        {activeTab === "package" && (
          <div className="space-y-3">
            {memberPT.sessionHistory.map((session) => {
              const isRated = ratedSessions.includes(session.id) || session.rated;
              return (
                <div key={session.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 flex items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
                        {session.sessionNumber}
                      </span>
                      <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Session #{session.sessionNumber}</span>
                    </div>
                    <span className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{session.date}</span>
                  </div>
                  <p className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>{session.type}</p>
                  <p className="text-[10px] mt-0.5" style={{ color: "var(--syngh-text-muted)" }}>{session.startTime} - {session.endTime}</p>
                  <p className="text-[10px] mt-1" style={{ color: "var(--syngh-text-muted)" }}>Exercises: {session.exercises.join(", ")}</p>
                  <p className="text-[10px] mt-1 italic" style={{ color: "var(--syngh-text-muted)" }}>{session.notes}</p>
                  <div className="flex items-center justify-between mt-3">
                    {isRated ? (
                      <div className="flex items-center gap-1">
                        <i className="ri-star-fill text-sm" style={{ color: "#D4AF37" }} />
                        <span className="text-sm font-bold" style={{ color: "#B8960B" }}>{session.rating || rating}</span>
                        <span className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>Rated</span>
                      </div>
                    ) : (
                      <span className="text-[10px] badge-pending px-2 py-0.5">Pending Rating</span>
                    )}
                    {!isRated && (
                      <button
                        onClick={() => setRatingSession(session.id)}
                        className="px-3 py-1.5 rounded-lg text-[10px] font-semibold text-white"
                        style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
                      >
                        Rate Coach
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-3">
            {memberPT.sessionHistory.filter((s) => s.rated || ratedSessions.includes(s.id)).map((session) => (
              <div key={session.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Session #{session.sessionNumber}</span>
                  <div className="flex items-center gap-1">
                    <i className="ri-star-fill text-sm" style={{ color: "#D4AF37" }} />
                    <span className="text-sm font-bold" style={{ color: "#B8960B" }}>{session.rating || 5}</span>
                  </div>
                </div>
                <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{session.date} · {session.trainer}</p>
                <p className="text-xs mt-1" style={{ color: "var(--syngh-text)" }}>{session.type}</p>
              </div>
            ))}
            {memberPT.sessionHistory.filter((s) => s.rated || ratedSessions.includes(s.id)).length === 0 && (
              <div className="p-8 text-center rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>No ratings yet. Rate your coach after each session!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Rating Modal */}
      {ratingSession !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-[430px] p-4 rounded-t-[24px]" style={{ background: "var(--syngh-card)", borderTop: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>Rate Your Coach</h3>
              <button onClick={() => setRatingSession(null)} className="w-8 h-8 flex items-center justify-center">
                <i className="ri-close-line text-lg" style={{ color: "var(--syngh-text-muted)" }} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--syngh-text)" }}>Overall Rating</p>
                <StarInput value={rating} onChange={setRating} size="text-xl" />
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--syngh-text)" }}>Service Quality</p>
                <StarInput value={service} onChange={setService} />
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--syngh-text)" }}>Punctuality</p>
                <StarInput value={punctuality} onChange={setPunctuality} />
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--syngh-text)" }}>Workout Quality</p>
                <StarInput value={workout} onChange={setWorkout} />
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--syngh-text)" }}>Communication</p>
                <StarInput value={communication} onChange={setCommunication} />
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--syngh-text)" }}>Comment</p>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your feedback..."
                  maxLength={500}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                  rows={3}
                />
                <p className="text-[10px] text-right mt-1" style={{ color: "var(--syngh-text-muted)" }}>{comment.length}/500</p>
              </div>
              <button
                onClick={handleSubmitRating}
                disabled={rating === 0}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all"
                style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)", opacity: rating === 0 ? 0.5 : 1 }}
              >
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </MemberLayout>
  );
}