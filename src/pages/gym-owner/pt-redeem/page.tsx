import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { memberAddOns, ptSessions } from "@/mocks/addons";
import { membersData } from "@/mocks/gymOwnerExtended";

const trainingTypes = [
  "Strength Training",
  "Fat Loss",
  "Muscle Building",
  "Mobility",
  "Glutes",
  "Core",
  "Cardio Conditioning",
  "Rehabilitation",
  "Custom",
];

export default function PTRedeemPage() {
  const [scanMode, setScanMode] = useState(true);
  const [scannedMemberId, setScannedMemberId] = useState("");
  const [member, setMember] = useState<any>(null);
  const [activeAddOn, setActiveAddOn] = useState<any>(null);
  const [warning, setWarning] = useState("");
  const [sessionForm, setSessionForm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Session form state
  const [trainingType, setTrainingType] = useState("Strength Training");
  const [exercises, setExercises] = useState("");
  const [weightsUsed, setWeightsUsed] = useState("");
  const [setsReps, setSetsReps] = useState("");
  const [trainerNotes, setTrainerNotes] = useState("");
  const [memberProgress, setMemberProgress] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const handleScan = () => {
    if (!scannedMemberId.trim()) {
      setWarning("Please enter a member ID or scan QR code.");
      return;
    }
    const foundMember = membersData.find((m) => m.id === scannedMemberId);
    if (!foundMember) {
      setWarning("Member not found.");
      return;
    }

    const addOns = memberAddOns.filter((a) => a.memberId === scannedMemberId && a.type === "Personal Training");
    const active = addOns.find((a) => a.status === "Active" && a.remainingSessions > 0);
    const expired = addOns.find((a) => a.status === "Expired");

    if (!addOns.length) {
      setWarning("No active PT sessions available.");
      setMember(foundMember);
      setActiveAddOn(null);
      return;
    }

    if (expired && !active) {
      setWarning("PT package expired.");
      setMember(foundMember);
      setActiveAddOn(null);
      return;
    }

    if (active && active.remainingSessions <= 0) {
      setWarning("No remaining sessions.");
      setMember(foundMember);
      setActiveAddOn(null);
      return;
    }

    if (active) {
      setMember(foundMember);
      setActiveAddOn(active);
      setWarning("");
      setSessionForm(true);
      const now = new Date();
      setStartTime(now.toTimeString().slice(0, 5));
    }
  };

  const handleSubmitSession = () => {
    if (!activeAddOn || !member) return;
    const newSession = {
      id: ptSessions.length + 1,
      memberId: member.id,
      memberName: member.name,
      trainerId: "TR-001",
      trainerName: "Coach Mark",
      addOnId: activeAddOn.id,
      packageName: activeAddOn.packageName,
      sessionNumber: activeAddOn.usedSessions + 1,
      sessionDate: new Date().toISOString().split("T")[0],
      startTime,
      endTime,
      trainingType,
      exercises,
      weightsUsed,
      setsReps,
      trainerNotes,
      memberProgress,
      photo: "",
      status: "Completed",
      rating: 0,
      rated: false,
    };
    ptSessions.unshift(newSession);
    activeAddOn.usedSessions += 1;
    activeAddOn.remainingSessions -= 1;
    if (activeAddOn.remainingSessions === 0) {
      activeAddOn.status = "Completed";
    }
    setToast("Session completed. Member notified to rate coach.");
    setSessionForm(false);
    setScanMode(true);
    setScannedMemberId("");
    setMember(null);
    setActiveAddOn(null);
    setTimeout(() => setToast(null), 4000);
  };

  const reset = () => {
    setScanMode(true);
    setScannedMemberId("");
    setMember(null);
    setActiveAddOn(null);
    setWarning("");
    setSessionForm(false);
  };

  return (
    <GymOwnerLayout title="PT Session Redeem" subtitle="Scan member QR to redeem personal training session">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900 animate-in slide-in-from-right duration-300">
          <i className="ri-check-line text-green-500" />
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {!sessionForm ? (
          <div className="syngh-card-elevated p-6 max-w-xl mx-auto">
            <div className="text-center mb-6">
              <div className="w-20 h-20 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20 mx-auto mb-4">
                <i className="ri-qr-scan-line text-syngh-gold text-3xl" />
              </div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Scan Member QR Code</h2>
              <p className="text-sm text-syngh-text-muted mt-1">Scan or enter member ID to check PT eligibility</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Member ID</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={scannedMemberId}
                    onChange={(e) => { setScannedMemberId(e.target.value); setWarning(""); }}
                    placeholder="Enter member ID or scan QR..."
                    className="flex-1 syngh-input-3d px-4 py-2.5"
                    onKeyDown={(e) => e.key === "Enter" && handleScan()}
                  />
                  <button onClick={handleScan} className="syngh-btn-primary px-4 py-2 text-sm flex items-center gap-2 whitespace-nowrap">
                    <i className="ri-qr-scan-line" /> Scan
                  </button>
                </div>
              </div>

              {warning && (
                <div className="rounded-lg p-4 bg-red-50 border border-red-200">
                  <div className="flex items-center gap-2">
                    <i className="ri-error-warning-line text-red-500" />
                    <p className="text-sm font-medium text-red-700">{warning}</p>
                  </div>
                  {member && (
                    <div className="mt-3 pt-3 border-t border-red-200">
                      <p className="text-sm text-red-600">Member: {member.name}</p>
                      <p className="text-sm text-red-600">Plan: {member.plan}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="text-center">
                <p className="text-xs text-syngh-text-muted">Or use quick select for demo</p>
                <div className="flex flex-wrap gap-2 justify-center mt-2">
                  {["GFM-2024-001", "GFM-2024-002", "GFM-2024-003", "GFM-2024-007", "GFM-2024-012"].map((id) => (
                    <button
                      key={id}
                      onClick={() => { setScannedMemberId(id); setWarning(""); }}
                      className="px-3 py-1.5 rounded-lg bg-syngh-bg border border-syngh-border text-xs text-syngh-text hover:border-syngh-gold/50 transition-colors cursor-pointer"
                    >
                      {id}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="syngh-card-elevated p-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-green-500/10 border border-green-500/20">
                  <i className="ri-check-double-line text-green-500 text-lg" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>PT Session Form</h2>
                  <p className="text-xs text-syngh-text-muted">{member?.name} &middot; {activeAddOn?.packageName} &middot; Session {activeAddOn?.usedSessions + 1} of {activeAddOn?.totalSessions}</p>
                </div>
              </div>
              <button onClick={reset} className="syngh-pill px-3 py-1.5 text-xs">
                <i className="ri-close-line mr-1" /> Cancel
              </button>
            </div>

            {/* Green confirmation */}
            <div className="rounded-lg p-4 bg-green-50 border border-green-200 mb-6">
              <div className="flex items-center gap-2">
                <i className="ri-check-line text-green-500" />
                <p className="text-sm font-medium text-green-700">PT add-on valid. {activeAddOn?.remainingSessions} session(s) remaining.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-syngh-text-muted mb-2">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full syngh-input-3d px-4 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-sm text-syngh-text-muted mb-2">End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full syngh-input-3d px-4 py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Training Type</label>
                <select
                  value={trainingType}
                  onChange={(e) => setTrainingType(e.target.value)}
                  className="w-full syngh-input-3d px-4 py-2.5"
                >
                  {trainingTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Exercises Performed</label>
                <textarea
                  value={exercises}
                  onChange={(e) => setExercises(e.target.value)}
                  placeholder="List exercises separated by commas..."
                  rows={2}
                  className="w-full syngh-input-3d px-4 py-2.5 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-syngh-text-muted mb-2">Weights Used</label>
                  <input
                    type="text"
                    value={weightsUsed}
                    onChange={(e) => setWeightsUsed(e.target.value)}
                    placeholder="e.g., 80kg, 100kg"
                    className="w-full syngh-input-3d px-4 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-sm text-syngh-text-muted mb-2">Sets / Reps</label>
                  <input
                    type="text"
                    value={setsReps}
                    onChange={(e) => setSetsReps(e.target.value)}
                    placeholder="e.g., 4x8, 3x10"
                    className="w-full syngh-input-3d px-4 py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Trainer Notes</label>
                <textarea
                  value={trainerNotes}
                  onChange={(e) => setTrainerNotes(e.target.value)}
                  placeholder="Enter observations..."
                  rows={2}
                  className="w-full syngh-input-3d px-4 py-2.5 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm text-syngh-text-muted mb-2">Member Progress Note</label>
                <textarea
                  value={memberProgress}
                  onChange={(e) => setMemberProgress(e.target.value)}
                  placeholder="Member's feedback or progress..."
                  rows={2}
                  className="w-full syngh-input-3d px-4 py-2.5 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <button className="px-3 py-2 rounded-lg bg-syngh-bg border border-syngh-border text-xs text-syngh-text hover:border-syngh-gold/50 transition-colors cursor-pointer">
                  <i className="ri-camera-line mr-1" /> Upload Photo
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-syngh-border">
              <button onClick={reset} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button onClick={handleSubmitSession} className="syngh-btn-primary px-4 py-2 text-sm flex items-center gap-2">
                <i className="ri-check-line" /> Complete Session
              </button>
            </div>
          </div>
        )}
      </div>
    </GymOwnerLayout>
  );
}