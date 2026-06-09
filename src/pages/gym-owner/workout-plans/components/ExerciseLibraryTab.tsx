import { useState } from "react";
import { exerciseLibrary } from "@/mocks/workoutPlans";

const levelColors: Record<string, string> = {
  Beginner: "bg-syngh-success/10 text-syngh-success",
  Intermediate: "bg-syngh-warning/10 text-syngh-warning",
  Advanced: "bg-syngh-danger/10 text-syngh-danger",
  Hardcore: "bg-syngh-info/10 text-syngh-info",
};

export default function ExerciseLibraryTab({
  onViewExercise,
}: {
  onViewExercise: (exercise: typeof exerciseLibrary[0]) => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("All");
  const [selectedEquipment, setSelectedEquipment] = useState("All");

  const filteredExercises = exerciseLibrary.filter((e) => {
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.muscleGroup.toLowerCase().includes(search.toLowerCase());
    const matchesMuscle = selectedMuscle === "All" || e.muscleGroup === selectedMuscle;
    const matchesEquipment = selectedEquipment === "All" || e.equipment === selectedEquipment;
    return matchesSearch && matchesMuscle && matchesEquipment;
  });

  const muscleGroups = ["All", ...Array.from(new Set(exerciseLibrary.map((e) => e.muscleGroup)))];
  const equipmentTypes = ["All", ...Array.from(new Set(exerciseLibrary.map((e) => e.equipment)))];

  return (
    <div className="space-y-4">
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exercises..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
              />
            </div>
            <select
              value={selectedMuscle}
              onChange={(e) => setSelectedMuscle(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              {muscleGroups.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              value={selectedEquipment}
              onChange={(e) => setSelectedEquipment(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              {equipmentTypes.map((eq) => (
                <option key={eq} value={eq}>{eq}</option>
              ))}
            </select>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg hover:bg-syngh-gold/20 transition-all whitespace-nowrap">
            <i className="ri-add-line" /> Add Exercise
          </button>
        </div>
      </div>
      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Exercise</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Muscle Group</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Equipment</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Level</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Sets x Reps</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Rest</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredExercises.map((e) => (
                <tr key={e.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-white whitespace-nowrap">{e.name}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{e.muscleGroup}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{e.equipment}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${levelColors[e.level] || levelColors.Beginner}`}>
                      {e.level}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{e.sets} x {e.reps}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{e.restTime}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => onViewExercise(e)}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all"
                      >
                        <i className="ri-eye-line text-sm" />
                      </button>
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all">
                        <i className="ri-pencil-line text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}