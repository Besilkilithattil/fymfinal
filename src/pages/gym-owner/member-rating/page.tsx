import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { ptSessions, ptRatings } from "@/mocks/addons";

export default function MemberRatingPage() {
  const navigate = useNavigate();
  const [pendingSessions, setPendingSessions] = useState(ptSessions.filter((s) => !s.rated && s.status === "Completed"));
  const [ratingSession, setRatingSession] = useState<any>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Rating form state
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [serviceQuality, setServiceQuality] = useState(0);
  const [punctuality, setPunctuality] = useState(0);
  const [workoutQuality, setWorkoutQuality] = useState(0);
  const [communication, setCommunication] = useState(0);
  const [comment, setComment] = useState("");

  const handleRate = (session: any) => {
    setRatingSession(session);
    setRating(0);
    setHoverRating(0);
    setServiceQuality(0);
    setPunctuality(0);
    setWorkoutQuality(0);
    setCommunication(0);
    setComment("");
  };

  const handleSubmitRating = () => {
    if (!ratingSession) return;
    const newRating = {
      id: ptRatings.length + 1,
      sessionId: ratingSession.id,
      memberId: ratingSession.memberId,
      memberName: ratingSession.memberName,
      trainerId: ratingSession.trainerId,
      trainerName: ratingSession.trainerName,
      rating,
      serviceQuality,
      punctuality,
      workoutQuality,
      communication,
      comment,
      date: new Date().toISOString().split("T")[0],
    };
    ptRatings.unshift(newRating);
    const session = ptSessions.find((s) => s.id === ratingSession.id);
    if (session) {
      session.rating = rating;
      session.rated = true;
    }
    setPendingSessions((prev) => prev.filter((s) => s.id !== ratingSession.id));
    setRatingSession(null);
    setToast("Rating submitted successfully. Thank you for your feedback!");
    setTimeout(() => setToast(null), 4000);
  };

  const StarInput = ({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm text-syngh-text-muted">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => onChange(star)}
            className="w-8 h-8 flex items-center justify-center cursor-pointer"
          >
            <i className={`${star <= value ? "ri-star-fill" : "ri-star-line"} text-syngh-gold text-lg`} />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <GymOwnerLayout title="Rate Your Coach" subtitle="Submit feedback for completed personal training sessions">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900 animate-in slide-in-from-right duration-300">
          <i className="ri-check-line text-green-500" />
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {!ratingSession ? (
          <>
            {pendingSessions.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>
                    <i className="ri-star-line text-syngh-gold mr-2" />
                    Pending Ratings
                  </h2>
                  <span className="badge-gold">{pendingSessions.length} pending</span>
                </div>
                {pendingSessions.map((session) => (
                  <div key={session.id} className="syngh-card-elevated p-5">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20">
                          <i className="ri-user-star-line text-syngh-gold text-lg" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>
                            {session.trainerName}
                          </p>
                          <p className="text-xs text-syngh-text-muted">
                            {session.sessionDate} &middot; {session.trainingType} &middot; Session {session.sessionNumber}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRate(session)}
                        className="syngh-btn-primary px-4 py-2 text-sm flex items-center gap-2 whitespace-nowrap"
                      >
                        <i className="ri-star-line" /> Rate Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="syngh-card-elevated p-8 text-center">
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20 mx-auto mb-4">
                  <i className="ri-star-fill text-syngh-gold text-2xl" />
                </div>
                <h3 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>All Caught Up!</h3>
                <p className="text-sm text-syngh-text-muted mt-2">
                  You have rated all your completed personal training sessions.
                </p>
              </div>
            )}

            {/* Past Ratings */}
            {ptRatings.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>
                  <i className="ri-history-line text-syngh-gold mr-2" />
                  Your Past Ratings
                </h2>
                {ptRatings.map((r) => (
                  <div key={r.id} className="syngh-card-elevated p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20">
                          <i className="ri-user-star-line text-syngh-gold" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>{r.trainerName}</p>
                          <p className="text-xs text-syngh-text-muted">{r.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i key={star} className={`${star <= r.rating ? "ri-star-fill" : "ri-star-line"} text-syngh-gold text-sm`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-syngh-text-muted mt-2">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="syngh-card-elevated p-6 max-w-xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
                <i className="ri-star-line text-syngh-gold text-lg" />
              </div>
              <div>
                <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Rate Your Session</h2>
                <p className="text-xs text-syngh-text-muted">
                  {ratingSession.trainerName} &middot; {ratingSession.sessionDate} &middot; {ratingSession.trainingType}
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Overall Rating */}
              <div>
                <label className="block text-sm font-medium text-syngh-text mb-2">Overall Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="w-10 h-10 flex items-center justify-center cursor-pointer"
                    >
                      <i className={`${star <= (hoverRating || rating) ? "ri-star-fill" : "ri-star-line"} text-syngh-gold text-2xl`} />
                    </button>
                  ))}
                  <span className="text-sm font-medium text-syngh-text ml-2">
                    {rating > 0 ? ["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating] : ""}
                  </span>
                </div>
              </div>

              <div className="space-y-3 p-4 rounded-lg bg-syngh-bg border border-syngh-border">
                <StarInput value={serviceQuality} onChange={setServiceQuality} label="Service Quality" />
                <StarInput value={punctuality} onChange={setPunctuality} label="Trainer Punctuality" />
                <StarInput value={workoutQuality} onChange={setWorkoutQuality} label="Workout Quality" />
                <StarInput value={communication} onChange={setCommunication} label="Communication" />
              </div>

              <div>
                <label className="block text-sm font-medium text-syngh-text mb-2">Comment</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this trainer..."
                  rows={3}
                  maxLength={500}
                  className="w-full syngh-input-3d px-4 py-2.5 resize-none"
                />
                <div className="text-right">
                  <span className="text-xs text-syngh-text-muted">{comment.length}/500</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-syngh-border">
              <button onClick={() => setRatingSession(null)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button
                onClick={handleSubmitRating}
                disabled={rating === 0}
                className="syngh-btn-primary px-4 py-2 text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className="ri-send-plane-line" /> Submit Rating
              </button>
            </div>
          </div>
        )}
      </div>
    </GymOwnerLayout>
  );
}