import { useState, useEffect } from "react";

interface AddMeasurementModalProps {
  memberName: string;
  memberId: string;
  measuredBy: string;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export default function AddMeasurementModal({ memberName, memberId, measuredBy, onClose, onSubmit }: AddMeasurementModalProps) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [weight, setWeight] = useState(0);
  const [height, setHeight] = useState(0);
  const [bmi, setBmi] = useState(0);
  const [bodyFat, setBodyFat] = useState(0);
  const [chest, setChest] = useState(0);
  const [waist, setWaist] = useState(0);
  const [hips, setHips] = useState(0);
  const [leftArm, setLeftArm] = useState(0);
  const [rightArm, setRightArm] = useState(0);
  const [leftThigh, setLeftThigh] = useState(0);
  const [rightThigh, setRightThigh] = useState(0);
  const [shoulder, setShoulder] = useState(0);
  const [progressPhoto, setProgressPhoto] = useState("");
  const [trainerNote, setTrainerNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (weight > 0 && height > 0) {
      const hM = height / 100;
      const bmiValue = weight / (hM * hM);
      setBmi(parseFloat(bmiValue.toFixed(1)));
    } else {
      setBmi(0);
    }
  }, [weight, height]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!date) newErrors.date = "Measurement date is required";
    if (weight <= 0) newErrors.weight = "Weight is required";
    if (height <= 0) newErrors.height = "Height is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      date,
      weight,
      height,
      bmi,
      bodyFat,
      chest,
      waist,
      hips,
      leftArm,
      rightArm,
      leftThigh,
      rightThigh,
      shoulder,
      progressPhoto,
      trainerNote,
      measuredBy,
    });
  };

  const clearError = (field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleUpload = () => {
    setProgressPhoto("Progress_Photo.jpg");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-3xl my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
              <i className="ri-ruler-line text-amber-500 text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Add Measurement</h2>
              <p className="text-xs text-gray-500">{memberName} &middot; {memberId}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Member Info */}
          <div className="rounded-lg p-3 bg-gray-50 border border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-xs font-bold">
                {memberName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{memberName}</p>
                <p className="text-xs text-gray-500">{memberId} &middot; Measured by: {measuredBy}</p>
              </div>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Measurement Date <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={date}
              onChange={(e) => { setDate(e.target.value); clearError("date"); }}
              className={`syngh-input-3d w-full px-3 py-2 text-sm ${errors.date ? "border-red-400" : ""}`}
            />
            {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
          </div>

          {/* Weight, Height, BMI */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Weight (kg) <span className="text-red-500">*</span></label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={weight || ""}
                onChange={(e) => { setWeight(parseFloat(e.target.value) || 0); clearError("weight"); }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${errors.weight ? "border-red-400" : ""}`}
              />
              {errors.weight && <p className="text-xs text-red-500 mt-1">{errors.weight}</p>}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Height (cm) <span className="text-red-500">*</span></label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={height || ""}
                onChange={(e) => { setHeight(parseFloat(e.target.value) || 0); clearError("height"); }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${errors.height ? "border-red-400" : ""}`}
              />
              {errors.height && <p className="text-xs text-red-500 mt-1">{errors.height}</p>}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">BMI (Auto)</label>
              <input
                type="number"
                value={bmi || ""}
                readOnly
                className="syngh-input-3d w-full px-3 py-2 text-sm opacity-70 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Body Fat */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Body Fat %</label>
            <input
              type="number"
              step="0.1"
              min={0}
              max={100}
              value={bodyFat || ""}
              onChange={(e) => setBodyFat(parseFloat(e.target.value) || 0)}
              className="syngh-input-3d w-full px-3 py-2 text-sm"
            />
          </div>

          {/* Chest, Waist, Hips */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Chest (cm)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={chest || ""}
                onChange={(e) => setChest(parseFloat(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Waist (cm)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={waist || ""}
                onChange={(e) => setWaist(parseFloat(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Hips (cm)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={hips || ""}
                onChange={(e) => setHips(parseFloat(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Arms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Left Arm (cm)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={leftArm || ""}
                onChange={(e) => setLeftArm(parseFloat(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Right Arm (cm)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={rightArm || ""}
                onChange={(e) => setRightArm(parseFloat(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Thighs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Left Thigh (cm)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={leftThigh || ""}
                onChange={(e) => setLeftThigh(parseFloat(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Right Thigh (cm)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={rightThigh || ""}
                onChange={(e) => setRightThigh(parseFloat(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Shoulder */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Shoulder (cm)</label>
            <input
              type="number"
              step="0.1"
              min={0}
              value={shoulder || ""}
              onChange={(e) => setShoulder(parseFloat(e.target.value) || 0)}
              className="syngh-input-3d w-full px-3 py-2 text-sm"
            />
          </div>

          {/* Progress Photo */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Progress Photo</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={progressPhoto}
                readOnly
                placeholder="No photo uploaded"
                className="syngh-input-3d flex-1 px-3 py-2 text-sm opacity-70 cursor-not-allowed"
              />
              <button
                onClick={handleUpload}
                className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-upload-2-line mr-1" /> Upload
              </button>
            </div>
          </div>

          {/* Trainer Note */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Trainer Note</label>
            <textarea
              value={trainerNote}
              onChange={(e) => setTrainerNote(e.target.value)}
              placeholder="Enter trainer observations..."
              maxLength={500}
              rows={3}
              className="syngh-input-3d w-full px-3 py-2 text-sm resize-none"
            />
            <div className="text-right">
              <span className="text-xs text-gray-400">{trainerNote.length}/500</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white z-10">
          <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-medium rounded-lg syngh-btn-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-save-line mr-1" /> Save Measurement
          </button>
        </div>
      </div>
    </div>
  );
}