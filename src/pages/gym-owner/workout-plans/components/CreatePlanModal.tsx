import { useState } from "react";
import { workoutPlans, exerciseLibrary, membersList, trainersList } from "@/mocks/workoutPlans";

export default function CreatePlanModal({
  isOpen,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (plan: typeof workoutPlans[0]) => void;
}) {
  const [step, setStep] = useState(1);
  const [planName, setPlanName] = useState("");
  const [goal, setGoal] = useState("Fat Loss");
  const [level, setLevel] = useState("Beginner");
  const [category, setCategory] = useState("Fat Loss");
  const [duration, setDuration] = useState("4 Weeks");
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [estimatedTime, setEstimatedTime] = useState("45 min");
  const [equipment, setEquipment] = useState("");
  const [trainer, setTrainer] = useState("STF-003");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Active");
  const [days, setDays] = useState<Array<{ day: string; name: string; targetMuscle: string; exercises: Array<{ exerciseId: number; name: string; sets: number; reps: string; rest: string; notes: string }> }>>([]);

  const goals = ["Fat Loss", "Muscle Gain", "Strength", "Glutes", "Core", "Mobility", "Athletic Performance", "Rehabilitation"];
  const levels = ["Beginner", "Intermediate", "Advanced", "Hardcore"];
  const durations = ["4 Weeks", "6 Weeks", "8 Weeks", "10 Weeks", "12 Weeks"];
  const daysOptions = [2, 3, 4, 5, 6];
  const timeOptions = ["30 min", "35 min", "40 min", "45 min", "50 min", "55 min", "60 min", "75 min", "90 min"];

  const addDay = () => {
    setDays([...days, { day: `Day ${days.length + 1}`, name: "", targetMuscle: "", exercises: [] }]);
  };

  const updateDay = (index: number, field: string, value: string) => {
    const newDays = [...days];
    newDays[index] = { ...newDays[index], [field]: value };
    setDays(newDays);
  };

  const addExerciseToDay = (dayIndex: number) => {
    const newDays = [...days];
    newDays[dayIndex].exercises.push({ exerciseId: 1, name: exerciseLibrary[0].name, sets: 3, reps: "10", rest: "60s", notes: "" });
    setDays(newDays);
  };

  const updateExercise = (dayIndex: number, exIndex: number, field: string, value: string | number) => {
    const newDays = [...days];
    const exercise = { ...newDays[dayIndex].exercises[exIndex] };
    if (field === "exerciseId") {
      const exId = Number(value);
      const ex = exerciseLibrary.find((e) => e.id === exId);
      exercise.exerciseId = exId;
      exercise.name = ex?.name || "";
    } else {
      (exercise as Record<string, unknown>)[field] = value;
    }
    newDays[dayIndex].exercises[exIndex] = exercise;
    setDays(newDays);
  };

  const removeExercise = (dayIndex: number, exIndex: number) => {
    const newDays = [...days];
    newDays[dayIndex].exercises.splice(exIndex, 1);
    setDays(newDays);
  };

  const removeDay = (index: number) => {
    const newDays = days.filter((_, i) => i !== index);
    setDays(newDays.map((d, i) => ({ ...d, day: `Day ${i + 1}` })));
  };

  const handleSave = () => {
    const newPlan: typeof workoutPlans[0] = {
      id: workoutPlans.length + 1,
      name: planName,
      level,
      goal,
      category,
      duration,
      daysPerWeek,
      estimatedTime,
      equipment,
      createdBy: trainersList.find((t) => t.id === trainer)?.name || "",
      trainerId: trainer,
      description,
      status,
      assignedMembers: 0,
      createdAt: "2026-05-31",
      days,
    };
    onSave(newPlan);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-3xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <h2 className="text-lg font-semibold text-white">Create Workout Plan</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {/* Stepper */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setStep(s)}
                  className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-all ${
                    step === s ? "bg-syngh-gold text-white" : step > s ? "bg-syngh-gold/20 text-syngh-gold" : "bg-syngh-bg text-syngh-textMuted"
                  }`}
                >
                  {s}
                </button>
                <span className={`text-sm ${step === s ? "text-syngh-gold font-medium" : "text-syngh-textMuted"}`}>
                  {s === 1 ? "Basic Info" : s === 2 ? "Workout Builder" : "Review"}
                </span>
                {s < 3 && <div className="w-6 h-px bg-syngh-border" />}
              </div>
            ))}
          </div>

          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Plan Name</label>
                <input type="text" value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="e.g., Beginner Fat Burner" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Goal</label>
                <select value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {goals.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Level</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {levels.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {goals.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Duration</label>
                <select value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {durations.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Days Per Week</label>
                <select value={daysPerWeek} onChange={(e) => setDaysPerWeek(Number(e.target.value))} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {daysOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Estimated Workout Time</label>
                <select value={estimatedTime} onChange={(e) => setEstimatedTime(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {timeOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Equipment Needed</label>
                <input type="text" value={equipment} onChange={(e) => setEquipment(e.target.value)} placeholder="e.g., Barbell, Dumbbell" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Trainer / Creator</label>
                <select value={trainer} onChange={(e) => setTrainer(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {trainersList.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Description</label>
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the workout plan..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Workout Days</h3>
                <button onClick={addDay} className="flex items-center gap-2 px-3 py-2 text-sm bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg hover:bg-syngh-gold/20 transition-all">
                  <i className="ri-add-line" /> Add Day
                </button>
              </div>
              {days.length === 0 && (
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-6 text-center">
                  <p className="text-sm text-syngh-textMuted">No workout days added yet. Click "Add Day" to start building your plan.</p>
                </div>
              )}
              {days.map((day, dayIndex) => (
                <div key={dayIndex} className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-syngh-gold">{day.day}</span>
                      <input type="text" value={day.name} onChange={(e) => updateDay(dayIndex, "name", e.target.value)} placeholder="Day Name" className="px-3 py-1.5 syngh-input-3d text-sm w-40" />
                      <input type="text" value={day.targetMuscle} onChange={(e) => updateDay(dayIndex, "targetMuscle", e.target.value)} placeholder="Target Muscle" className="px-3 py-1.5 syngh-input-3d text-sm w-40" />
                    </div>
                    <button onClick={() => removeDay(dayIndex)} className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-danger hover:bg-syngh-danger/10 transition-all">
                      <i className="ri-delete-bin-line text-sm" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {day.exercises.map((ex, exIndex) => (
                      <div key={exIndex} className="grid grid-cols-1 sm:grid-cols-6 gap-2 items-center bg-syngh-card rounded-lg p-2">
                        <select
                          value={ex.exerciseId}
                          onChange={(e) => updateExercise(dayIndex, exIndex, "exerciseId", Number(e.target.value))}
                          className="px-3 py-1.5 syngh-input-3d text-sm sm:col-span-2"
                        >
                          {exerciseLibrary.map((el) => (
                            <option key={el.id} value={el.id}>{el.name}</option>
                          ))}
                        </select>
                        <input type="number" value={ex.sets} onChange={(e) => updateExercise(dayIndex, exIndex, "sets", Number(e.target.value))} placeholder="Sets" className="px-3 py-1.5 syngh-input-3d text-sm" />
                        <input type="text" value={ex.reps} onChange={(e) => updateExercise(dayIndex, exIndex, "reps", e.target.value)} placeholder="Reps" className="px-3 py-1.5 syngh-input-3d text-sm" />
                        <input type="text" value={ex.rest} onChange={(e) => updateExercise(dayIndex, exIndex, "rest", e.target.value)} placeholder="Rest" className="px-3 py-1.5 syngh-input-3d text-sm" />
                        <button onClick={() => removeExercise(dayIndex, exIndex)} className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-danger hover:bg-syngh-danger/10 transition-all">
                          <i className="ri-delete-bin-line text-sm" />
                        </button>
                      </div>
                    ))}
                    <button onClick={() => addExerciseToDay(dayIndex)} className="text-sm text-syngh-gold hover:text-syngh-goldLight transition-colors">
                      <i className="ri-add-line" /> Add Exercise
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                <h3 className="text-sm font-semibold text-white mb-2">Plan Summary</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-syngh-textMuted">Name:</span> <span className="text-white">{planName}</span></div>
                  <div><span className="text-syngh-textMuted">Goal:</span> <span className="text-syngh-gold">{goal}</span></div>
                  <div><span className="text-syngh-textMuted">Level:</span> <span className="text-white">{level}</span></div>
                  <div><span className="text-syngh-textMuted">Duration:</span> <span className="text-white">{duration}</span></div>
                  <div><span className="text-syngh-textMuted">Days/Week:</span> <span className="text-white">{daysPerWeek}</span></div>
                  <div><span className="text-syngh-textMuted">Est. Time:</span> <span className="text-white">{estimatedTime}</span></div>
                  <div><span className="text-syngh-textMuted">Equipment:</span> <span className="text-white">{equipment || "None specified"}</span></div>
                  <div><span className="text-syngh-textMuted">Status:</span> <span className="text-white">{status}</span></div>
                </div>
                <p className="text-sm text-syngh-textMuted mt-3">{description}</p>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                <h3 className="text-sm font-semibold text-white mb-2">Workout Days ({days.length})</h3>
                {days.map((day, idx) => (
                  <div key={idx} className="mb-2">
                    <p className="text-sm text-syngh-gold font-medium">{day.day}: {day.name} ({day.targetMuscle})</p>
                    <p className="text-xs text-syngh-textMuted">{day.exercises.length} exercises</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-syngh-border flex justify-between">
          <div>
            {step > 1 && (
              <button onClick={() => setStep(step - 1)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">
                Back
              </button>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">
              Cancel
            </button>
            {step < 3 ? (
              <button onClick={() => setStep(step + 1)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">
                Next
              </button>
            ) : (
              <button onClick={handleSave} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">
                Create Plan
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}