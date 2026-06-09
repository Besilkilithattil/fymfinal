import { useState } from "react";

const CURRENT_USER = "Admin";

interface MemberData {
  id: string;
  name: string;
  mobile: string;
  email: string;
  gender: string;
  dob: string;
  address: string;
  emergencyContact: string;
  goal: string;
  fitnessLevel: string;
  weight: number;
  height: number;
}

interface EditProfileModalProps {
  member: MemberData;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const genderOptions = ["Male", "Female", "Other", "Prefer not to say"];
const fitnessLevelOptions = ["Beginner", "Intermediate", "Advanced"];
const goalOptions = [
  "Muscle Gain",
  "Weight Loss",
  "Strength",
  "Toning",
  "Endurance",
  "Fat Loss",
  "Bodybuilding",
  "Fitness",
  "Yoga",
];

export default function EditProfileModal({
  member,
  onClose,
  onSubmit,
}: EditProfileModalProps) {
  const [name, setName] = useState(member.name);
  const [mobile, setMobile] = useState(member.mobile);
  const [email, setEmail] = useState(member.email);
  const [gender, setGender] = useState(member.gender);
  const [dob, setDob] = useState(member.dob || "");
  const [address, setAddress] = useState(member.address);
  const [emergencyContact, setEmergencyContact] = useState(
    member.emergencyContact || ""
  );
  const [goal, setGoal] = useState(member.goal);
  const [fitnessLevel, setFitnessLevel] = useState(member.fitnessLevel);
  const [weight, setWeight] = useState(member.weight || 0);
  const [height, setHeight] = useState(member.height || 0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!mobile.trim()) newErrors.mobile = "Mobile number is required";
    if (!email.trim()) newErrors.email = "Email is required";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Invalid email format";
    if (!gender) newErrors.gender = "Gender is required";
    if (!dob) newErrors.dob = "Date of birth is required";
    if (!address.trim()) newErrors.address = "Address is required";
    if (!goal.trim()) newErrors.goal = "Fitness goal is required";
    if (!fitnessLevel) newErrors.fitnessLevel = "Fitness level is required";
    if (weight <= 0) newErrors.weight = "Weight must be greater than 0";
    if (height <= 0) newErrors.height = "Height must be greater than 0";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      name,
      mobile,
      email,
      gender,
      dob,
      address,
      emergencyContact,
      goal,
      fitnessLevel,
      weight,
      height,
      updatedBy: CURRENT_USER,
      updatedDate: new Date().toISOString().split("T")[0],
    });
  };

  const clearError = (field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
              <i className="ri-user-settings-line text-amber-500 text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Edit Profile
              </h2>
              <p className="text-xs text-gray-500">
                {member.name} &middot; {member.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Name & Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                placeholder="Enter full name"
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.name ? "border-red-400" : ""
                }`}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  clearError("mobile");
                }}
                placeholder="e.g. 09171234567"
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.mobile ? "border-red-400" : ""
                }`}
              />
              {errors.mobile && (
                <p className="text-xs text-red-500 mt-1">{errors.mobile}</p>
              )}
            </div>
          </div>

          {/* Email & Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
                }}
                placeholder="e.g. john@example.com"
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.email ? "border-red-400" : ""
                }`}
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">{errors.email}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                value={gender}
                onChange={(e) => {
                  setGender(e.target.value);
                  clearError("gender");
                }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.gender ? "border-red-400" : ""
                }`}
              >
                {genderOptions.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              {errors.gender && (
                <p className="text-xs text-red-500 mt-1">{errors.gender}</p>
              )}
            </div>
          </div>

          {/* DOB & Emergency Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Date of Birth <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => {
                  setDob(e.target.value);
                  clearError("dob");
                }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.dob ? "border-red-400" : ""
                }`}
              />
              {errors.dob && (
                <p className="text-xs text-red-500 mt-1">{errors.dob}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Emergency Contact
              </label>
              <input
                type="tel"
                value={emergencyContact}
                onChange={(e) => {
                  setEmergencyContact(e.target.value);
                  clearError("emergencyContact");
                }}
                placeholder="e.g. 09179998888"
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">
              Address <span className="text-red-500">*</span>
            </label>
            <textarea
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                clearError("address");
              }}
              placeholder="Enter full address"
              maxLength={300}
              rows={2}
              className={`syngh-input-3d w-full px-3 py-2 text-sm resize-none ${
                errors.address ? "border-red-400" : ""
              }`}
            />
            {errors.address && (
              <p className="text-xs text-red-500 mt-1">{errors.address}</p>
            )}
            <div className="text-right">
              <span className="text-xs text-gray-400">
                {address.length}/300
              </span>
            </div>
          </div>

          {/* Fitness Goal & Fitness Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Fitness Goal <span className="text-red-500">*</span>
              </label>
              <select
                value={goal}
                onChange={(e) => {
                  setGoal(e.target.value);
                  clearError("goal");
                }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.goal ? "border-red-400" : ""
                }`}
              >
                {goalOptions.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              {errors.goal && (
                <p className="text-xs text-red-500 mt-1">{errors.goal}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Fitness Level <span className="text-red-500">*</span>
              </label>
              <select
                value={fitnessLevel}
                onChange={(e) => {
                  setFitnessLevel(e.target.value);
                  clearError("fitnessLevel");
                }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.fitnessLevel ? "border-red-400" : ""
                }`}
              >
                {fitnessLevelOptions.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              {errors.fitnessLevel && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.fitnessLevel}
                </p>
              )}
            </div>
          </div>

          {/* Weight & Height */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Weight (kg) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                step={0.1}
                value={weight || ""}
                onChange={(e) => {
                  setWeight(parseFloat(e.target.value) || 0);
                  clearError("weight");
                }}
                placeholder="e.g. 78"
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.weight ? "border-red-400" : ""
                }`}
              />
              {errors.weight && (
                <p className="text-xs text-red-500 mt-1">{errors.weight}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Height (cm) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                step={0.1}
                value={height || ""}
                onChange={(e) => {
                  setHeight(parseFloat(e.target.value) || 0);
                  clearError("height");
                }}
                placeholder="e.g. 175"
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.height ? "border-red-400" : ""
                }`}
              />
              {errors.height && (
                <p className="text-xs text-red-500 mt-1">{errors.height}</p>
              )}
            </div>
          </div>

          {/* Updated By — locked */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">
              Last Updated By
            </label>
            <input
              type="text"
              value={CURRENT_USER}
              readOnly
              className="syngh-input-3d w-full px-3 py-2 text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">
              Locked to current logged-in user
            </p>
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
            <i className="ri-save-line mr-1" /> Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}