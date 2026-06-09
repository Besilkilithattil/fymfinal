import { useState, useEffect } from "react";
import { staffRoles, staffDepartments, staffSpecializations, staffGyms, permissionModules, permissionActions, type StaffRecord } from "@/mocks/staffData";

const steps = [
  { id: 1, label: "Personal Details" },
  { id: 2, label: "Work Details" },
  { id: 3, label: "Login Access" },
  { id: 4, label: "Permissions" },
  { id: 5, label: "Salary Structure" },
  { id: 6, label: "Documents" },
];

const commissionBasedOnOptions = [
  "New Member Sales",
  "Renewals",
  "PT Sales",
  "GroupX Sales",
  "Cafe Sales",
  "Product Sales",
];

interface AddStaffModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (staff: Record<string, unknown>) => void;
  editStaff?: StaffRecord;
}

export default function AddStaffModal({ open, onClose, onSave, editStaff }: AddStaffModalProps) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({
    name: "",
    mobile: "",
    email: "",
    gender: "Male",
    dob: "",
    address: "",
    emergencyContact: "",
    socialFacebook: "",
    socialInstagram: "",
    socialTiktok: "",
    socialYoutube: "",
    staffType: "Full Time",
    role: "Trainer",
    assignedGym: "Gold Fitness Manila",
    assignedBranch: "Makati Main",
    joiningDate: new Date().toISOString().split("T")[0],
    employmentStatus: "Active",
    department: "Training",
    specialization: "",
    username: "",
    createPassword: "",
    hasLogin: true,
    forcePasswordChange: true,
    permissions: {} as Record<string, Record<string, boolean>>,
    salaryType: "Fixed + Commission",
    fixedSalary: 20000,
    commissionType: "Percentage",
    commissionRate: 10,
    commissionBasedOn: ["New Member Sales"],
    targetRule: "No Target",
    targetAmount: 0,
    targetCount: 0,
    targetCommissionRate: 0,
    payoutCycle: "Monthly",
    documents: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      if (editStaff) {
        setForm({
          name: editStaff.name,
          mobile: editStaff.mobile,
          email: editStaff.email,
          gender: editStaff.gender,
          dob: editStaff.dob,
          address: editStaff.address,
          emergencyContact: editStaff.emergencyContact,
          socialFacebook: editStaff.social.facebook,
          socialInstagram: editStaff.social.instagram,
          socialTiktok: editStaff.social.tiktok,
          socialYoutube: editStaff.social.youtube,
          staffType: editStaff.staffType,
          role: editStaff.role,
          assignedGym: editStaff.assignedGym,
          assignedBranch: editStaff.assignedBranch,
          joiningDate: editStaff.joiningDate,
          employmentStatus: editStaff.employmentStatus,
          department: editStaff.department,
          specialization: editStaff.specialization,
          username: editStaff.username,
          createPassword: "",
          hasLogin: editStaff.hasLogin,
          forcePasswordChange: editStaff.forcePasswordChange,
          permissions: editStaff.permissions,
          salaryType: editStaff.salaryType,
          fixedSalary: editStaff.fixedSalary,
          commissionType: editStaff.commissionType,
          commissionRate: editStaff.commissionRate,
          commissionBasedOn: editStaff.commissionBasedOn,
          targetRule: editStaff.targetRule,
          targetAmount: editStaff.targetAmount,
          targetCount: editStaff.targetCount,
          targetCommissionRate: editStaff.targetCommissionRate,
          payoutCycle: editStaff.payoutCycle,
          documents: [],
        });
      } else {
        setForm({
          name: "",
          mobile: "",
          email: "",
          gender: "Male",
          dob: "",
          address: "",
          emergencyContact: "",
          socialFacebook: "",
          socialInstagram: "",
          socialTiktok: "",
          socialYoutube: "",
          staffType: "Full Time",
          role: "Trainer",
          assignedGym: "Gold Fitness Manila",
          assignedBranch: "Makati Main",
          joiningDate: new Date().toISOString().split("T")[0],
          employmentStatus: "Active",
          department: "Training",
          specialization: "",
          username: "",
          createPassword: "",
          hasLogin: true,
          forcePasswordChange: true,
          permissions: {} as Record<string, Record<string, boolean>>,
          salaryType: "Fixed + Commission",
          fixedSalary: 20000,
          commissionType: "Percentage",
          commissionRate: 10,
          commissionBasedOn: ["New Member Sales"],
          targetRule: "No Target",
          targetAmount: 0,
          targetCount: 0,
          targetCommissionRate: 0,
          payoutCycle: "Monthly",
          documents: [],
        });
      }
      setStep(1);
      setErrors({});
      setSaving(false);
    }
  }, [open, editStaff]);

  const updateField = (key: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updatePermission = (module: string, action: string, checked: boolean) => {
    setForm((prev) => {
      const perms = (prev.permissions as Record<string, Record<string, boolean>>) || {};
      const mod = { ...(perms[module] || {}) };
      mod[action] = checked;
      return { ...prev, permissions: { ...perms, [module]: mod } };
    });
  };

  const validateStep = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!form.name || (form.name as string).trim() === "") e.name = "Full name is required";
      if (!form.mobile || (form.mobile as string).trim() === "") e.mobile = "Mobile is required";
      if (!form.email || (form.email as string).trim() === "") e.email = "Email is required";
      if (!form.dob) e.dob = "Date of birth is required";
    }
    if (s === 2) {
      if (!form.role) e.role = "Role is required";
      if (!form.joiningDate) e.joiningDate = "Joining date is required";
    }
    if (s === 3) {
      if (form.hasLogin) {
        if (!editStaff && (!form.createPassword || (form.createPassword as string).trim() === "")) e.createPassword = "Password is required";
        if ((form.createPassword as string).trim() && (form.createPassword as string).trim().length < 8) e.createPassword = "Password must be at least 8 characters";
      }
    }
    if (s === 5) {
      if (form.salaryType === "Fixed Salary" || form.salaryType === "Fixed + Commission") {
        if (!form.fixedSalary || (form.fixedSalary as number) <= 0) e.fixedSalary = "Fixed salary is required";
      }
      if (form.salaryType === "Commission Only" || form.salaryType === "Fixed + Commission") {
        if (!form.commissionRate || (form.commissionRate as number) <= 0) e.commissionRate = "Commission rate is required";
        const cbo = form.commissionBasedOn as string[];
        if (!cbo || cbo.length === 0) e.commissionBasedOn = "Select at least one commission basis";
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (validateStep(step)) setStep((s) => Math.min(s + 1, 6));
  };
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const submit = async () => {
    if (saving) return;
    if (validateStep(step)) {
      setSaving(true);
      try {
        await Promise.resolve(onSave(form));
      } finally {
        setSaving(false);
      }
    }
  };

  if (!open) return null;

  const roleColor = (role: string) => {
    const map: Record<string, string> = {
      "Gym Owner": "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20",
      Manager: "bg-syngh-info/10 text-syngh-info border-syngh-info/20",
      Receptionist: "bg-syngh-success/10 text-syngh-success border-syngh-success/20",
      Trainer: "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
      "Cafe Staff": "bg-pink-500/10 text-pink-400 border-pink-500/20",
      Accountant: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
      Cleaner: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
      "Support Staff": "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
    };
    return map[role] || "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-3xl my-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>
            {editStaff ? "Edit Staff / Trainer" : "Add Staff / Trainer"}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-4 border-b border-syngh-border overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {steps.map((s, i) => (
              <div key={s.id} className="flex items-center gap-2 shrink-0">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold border shrink-0 ${
                    step === s.id
                      ? "bg-syngh-gold text-syngh-bg border-syngh-gold"
                      : step > s.id
                      ? "bg-syngh-gold/20 text-syngh-gold border-syngh-gold/30"
                      : "bg-syngh-bg text-syngh-textDark border-syngh-border"
                  }`}
                >
                  {step > s.id ? <i className="ri-check-line" /> : s.id}
                </div>
                <span
                  className={`text-xs font-medium whitespace-nowrap ${
                    step === s.id ? "text-syngh-gold" : "text-syngh-textDark"
                  }`}
                >
                  {s.label}
                </span>
                {i < steps.length - 1 && (
                  <div className={`w-6 h-0.5 rounded-full shrink-0 ${step > s.id ? "bg-syngh-gold/40" : "bg-syngh-border"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-4 overflow-y-auto max-h-[60vh]">
          {/* Step 1: Personal Details */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex justify-center mb-4">
                <div className="w-20 h-20 rounded-full bg-syngh-bg border border-syngh-border flex items-center justify-center cursor-pointer hover:border-syngh-gold/30 transition-colors">
                  <i className="ri-camera-line text-syngh-textDark text-xl" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm text-syngh-textMuted mb-1">Full Name</label>
                  <input
                    type="text"
                    value={form.name as string}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                  />
                  {errors.name && <p className="text-xs text-syngh-danger mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Mobile</label>
                  <input
                    type="tel"
                    value={form.mobile as string}
                    onChange={(e) => updateField("mobile", e.target.value)}
                    placeholder="0917XXXXXXX"
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                  />
                  {errors.mobile && <p className="text-xs text-syngh-danger mt-1">{errors.mobile}</p>}
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email as string}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="email@goldfitness.ph"
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                  />
                  {errors.email && <p className="text-xs text-syngh-danger mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Gender</label>
                  <select
                    value={form.gender as string}
                    onChange={(e) => updateField("gender", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={form.dob as string}
                    onChange={(e) => updateField("dob", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  />
                  {errors.dob && <p className="text-xs text-syngh-danger mt-1">{errors.dob}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm text-syngh-textMuted mb-1">Address</label>
                  <textarea
                    value={form.address as string}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="Enter full address"
                    rows={2}
                    maxLength={500}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Emergency Contact</label>
                  <input
                    type="tel"
                    value={form.emergencyContact as string}
                    onChange={(e) => updateField("emergencyContact", e.target.value)}
                    placeholder="0917XXXXXXX"
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm text-syngh-textMuted mb-2">Social Handles</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 flex items-center justify-center text-syngh-textDark">
                        <i className="ri-facebook-circle-line text-sm" />
                      </span>
                      <input
                        type="text"
                        value={form.socialFacebook as string}
                        onChange={(e) => updateField("socialFacebook", e.target.value)}
                        placeholder="Facebook"
                        className="flex-1 px-3 py-2 syngh-input-3d text-sm placeholder-syngh-textDark"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 flex items-center justify-center text-syngh-textDark">
                        <i className="ri-instagram-line text-sm" />
                      </span>
                      <input
                        type="text"
                        value={form.socialInstagram as string}
                        onChange={(e) => updateField("socialInstagram", e.target.value)}
                        placeholder="Instagram"
                        className="flex-1 px-3 py-2 syngh-input-3d text-sm placeholder-syngh-textDark"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 flex items-center justify-center text-syngh-textDark">
                        <i className="ri-tiktok-line text-sm" />
                      </span>
                      <input
                        type="text"
                        value={form.socialTiktok as string}
                        onChange={(e) => updateField("socialTiktok", e.target.value)}
                        placeholder="TikTok"
                        className="flex-1 px-3 py-2 syngh-input-3d text-sm placeholder-syngh-textDark"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 flex items-center justify-center text-syngh-textDark">
                        <i className="ri-youtube-line text-sm" />
                      </span>
                      <input
                        type="text"
                        value={form.socialYoutube as string}
                        onChange={(e) => updateField("socialYoutube", e.target.value)}
                        placeholder="YouTube"
                        className="flex-1 px-3 py-2 syngh-input-3d text-sm placeholder-syngh-textDark"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Work Details */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Staff Type</label>
                  <select
                    value={form.staffType as string}
                    onChange={(e) => updateField("staffType", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    <option>Full Time</option>
                    <option>Part Time</option>
                    <option>Contract</option>
                    <option>Intern</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Role</label>
                  <select
                    value={form.role as string}
                    onChange={(e) => updateField("role", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    {staffRoles.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                  {errors.role && <p className="text-xs text-syngh-danger mt-1">{errors.role}</p>}
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Assigned Gym</label>
                  <select
                    value={form.assignedGym as string}
                    onChange={(e) => updateField("assignedGym", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    {staffGyms.map((g) => (
                      <option key={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Assigned Branch</label>
                  <select
                    value={form.assignedBranch as string}
                    onChange={(e) => updateField("assignedBranch", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    {staffGyms[0].branches.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={form.joiningDate as string}
                    onChange={(e) => updateField("joiningDate", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  />
                  {errors.joiningDate && <p className="text-xs text-syngh-danger mt-1">{errors.joiningDate}</p>}
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Employment Status</label>
                  <select
                    value={form.employmentStatus as string}
                    onChange={(e) => updateField("employmentStatus", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>On Leave</option>
                    <option>Terminated</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Department</label>
                  <select
                    value={form.department as string}
                    onChange={(e) => updateField("department", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    {staffDepartments.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Specialization</label>
                  <select
                    value={form.specialization as string}
                    onChange={(e) => updateField("specialization", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    <option value="">Select specialization</option>
                    {staffSpecializations.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${roleColor(form.role as string)}`}>
                  {form.role as string}
                </span>
                <span className="text-xs text-syngh-textDark">Preview badge</span>
              </div>
            </div>
          )}

          {/* Step 3: Login Access */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-syngh-bg border border-syngh-border rounded-lg">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.hasLogin as boolean}
                    onChange={(e) => updateField("hasLogin", e.target.checked)}
                    className="w-4 h-4 accent-syngh-gold"
                  />
                  <span className="text-sm" style={{ color: "var(--syngh-text)" }}>Enable Login Access</span>
                </label>
              </div>
              {form.hasLogin && (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-syngh-gold/5 border border-syngh-gold/20">
                    <label className="block text-sm text-syngh-textMuted mb-2">Login Email</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                        <i className="ri-mail-line text-sm" />
                      </span>
                      <input
                        type="email"
                        value={form.email as string}
                        disabled
                        className="w-full pl-9 pr-4 py-2.5 bg-syngh-bg/50 border border-syngh-border rounded-lg text-sm text-syngh-textDark cursor-not-allowed"
                      />
                    </div>
                    <p className="text-xs text-syngh-textMuted mt-1.5">
                      <i className="ri-information-line text-xs mr-1" />
                      Staff will log in using their email address. Set this in Step 1.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm text-syngh-textMuted mb-1">
                      Create Password *
                      <span className="text-xs text-syngh-textDark ml-1">(min. 8 characters)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                        <i className="ri-key-2-line text-sm" />
                      </span>
                      <input
                        type="text"
                        value={form.createPassword as string}
                        onChange={(e) => updateField("createPassword", e.target.value)}
                        placeholder="Enter a secure password"
                        className="w-full pl-9 pr-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                      />
                    </div>
                    {errors.createPassword && <p className="text-xs text-syngh-danger mt-1">{errors.createPassword}</p>}
                    <p className="text-xs text-syngh-textMuted mt-1.5">
                      <i className="ri-information-line text-xs mr-1" />
                      This password is encrypted and cannot be viewed after creation. Staff can change it later.
                    </p>
                  </div>
                  <div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.forcePasswordChange as boolean}
                        onChange={(e) => updateField("forcePasswordChange", e.target.checked)}
                        className="w-4 h-4 accent-syngh-gold"
                      />
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>
                        Force password change on first login
                      </span>
                    </label>
                  </div>
                </div>
              )}
              {!form.hasLogin && (
                <div className="p-4 bg-syngh-bg border border-syngh-border rounded-lg">
                  <p className="text-sm text-syngh-textDark">
                    Staff will not have login access. They can be tracked for attendance, salary, and activity logs.
                    Login can be enabled later from the staff profile.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Permissions */}
          {step === 4 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-syngh-textDark">Configure module permissions</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const all: Record<string, Record<string, boolean>> = {};
                      permissionModules.forEach((m) => {
                        all[m.key] = {};
                        permissionActions.forEach((a) => { all[m.key][a.key] = true; });
                      });
                      setForm((prev) => ({ ...prev, permissions: all }));
                    }}
                    className="text-xs text-syngh-gold hover:underline"
                  >
                    Grant All
                  </button>
                  <button
                    onClick={() => {
                      const all: Record<string, Record<string, boolean>> = {};
                      permissionModules.forEach((m) => {
                        all[m.key] = {};
                        permissionActions.forEach((a) => { all[m.key][a.key] = false; });
                      });
                      setForm((prev) => ({ ...prev, permissions: all }));
                    }}
                    className="text-xs text-syngh-danger hover:underline"
                  >
                    Revoke All
                  </button>
                </div>
              </div>
              <div className="syngh-card-elevated overflow-hidden max-h-80 overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-syngh-bg/50 border-b border-syngh-border sticky top-0">
                    <tr>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-2">Module</th>
                      {permissionActions.map((a) => (
                        <th key={a.key} className="text-center text-xs font-medium text-syngh-textMuted px-2 py-2">
                          {a.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-syngh-border">
                    {permissionModules.map((m) => (
                      <tr key={m.key} className="hover:bg-syngh-cardHover/50 transition-colors">
                        <td className="px-4 py-2 text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>
                          {m.label}
                        </td>
                        {permissionActions.map((a) => {
                          const perms = (form.permissions as Record<string, Record<string, boolean>>) || {};
                          const checked = perms[m.key]?.[a.key] || false;
                          return (
                            <td key={a.key} className="px-2 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => updatePermission(m.key, a.key, e.target.checked)}
                                className="w-4 h-4 accent-syngh-gold cursor-pointer"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Step 5: Salary Structure */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Salary Type</label>
                  <select
                    value={form.salaryType as string}
                    onChange={(e) => updateField("salaryType", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    <option>Fixed Salary</option>
                    <option>Fixed + Commission</option>
                    <option>Commission Only</option>
                  </select>
                </div>
                {(form.salaryType === "Fixed Salary" || form.salaryType === "Fixed + Commission") && (
                  <div>
                    <label className="block text-sm text-syngh-textMuted mb-1">Fixed Salary (₱)</label>
                    <input
                      type="number"
                      value={form.fixedSalary as number}
                      onChange={(e) => updateField("fixedSalary", Number(e.target.value))}
                      placeholder="0"
                      className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                    />
                    {errors.fixedSalary && <p className="text-xs text-syngh-danger mt-1">{errors.fixedSalary}</p>}
                  </div>
                )}
                {(form.salaryType === "Commission Only" || form.salaryType === "Fixed + Commission") && (
                  <>
                    <div>
                      <label className="block text-sm text-syngh-textMuted mb-1">Commission Type</label>
                      <select
                        value={form.commissionType as string}
                        onChange={(e) => updateField("commissionType", e.target.value)}
                        className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                      >
                        <option>Fixed Amount</option>
                        <option>Percentage</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-syngh-textMuted mb-1">
                        {form.commissionType === "Percentage" ? "Commission Rate (%)" : "Commission Amount (₱)"}
                      </label>
                      <input
                        type="number"
                        value={form.commissionRate as number}
                        onChange={(e) => updateField("commissionRate", Number(e.target.value))}
                        placeholder="0"
                        className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                      />
                      {errors.commissionRate && <p className="text-xs text-syngh-danger mt-1">{errors.commissionRate}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm text-syngh-textMuted mb-2">Commission Based On</label>
                      <div className="flex flex-wrap gap-2">
                        {commissionBasedOnOptions.map((opt) => {
                          const selected = ((form.commissionBasedOn as string[]) || []).includes(opt);
                          return (
                            <button
                              key={opt}
                              onClick={() => {
                                const arr = (form.commissionBasedOn as string[]) || [];
                                if (selected) {
                                  updateField("commissionBasedOn", arr.filter((a) => a !== opt));
                                } else {
                                  updateField("commissionBasedOn", [...arr, opt]);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                                selected
                                  ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20"
                                  : "bg-syngh-bg text-syngh-textDark border-syngh-border hover:border-syngh-textDark"
                              }`}
                            >
                              {selected && <i className="ri-check-line mr-1" />}
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {errors.commissionBasedOn && <p className="text-xs text-syngh-danger mt-1">{errors.commissionBasedOn}</p>}
                    </div>
                    <div>
                      <label className="block text-sm text-syngh-textMuted mb-1">Target Rule</label>
                      <select
                        value={form.targetRule as string}
                        onChange={(e) => updateField("targetRule", e.target.value)}
                        className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                      >
                        <option>No Target</option>
                        <option>Commission after target amount</option>
                        <option>Commission after target count</option>
                      </select>
                    </div>
                    {form.targetRule !== "No Target" && (
                      <div>
                        <label className="block text-sm text-syngh-textMuted mb-1">
                          {form.targetRule === "Commission after target amount" ? "Target Amount (₱)" : "Target Count"}
                        </label>
                        <input
                          type="number"
                          value={form.targetRule === "Commission after target amount" ? (form.targetAmount as number) : (form.targetCount as number)}
                          onChange={(e) => {
                            if (form.targetRule === "Commission after target amount") {
                              updateField("targetAmount", Number(e.target.value));
                            } else {
                              updateField("targetCount", Number(e.target.value));
                            }
                          }}
                          placeholder="0"
                          className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                        />
                      </div>
                    )}
                    {form.targetRule !== "No Target" && (
                      <div>
                        <label className="block text-sm text-syngh-textMuted mb-1">Commission Rate After Target (%)</label>
                        <input
                          type="number"
                          value={form.targetCommissionRate as number}
                          onChange={(e) => updateField("targetCommissionRate", Number(e.target.value))}
                          placeholder="0"
                          className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                        />
                      </div>
                    )}
                  </>
                )}
                <div>
                  <label className="block text-sm text-syngh-textMuted mb-1">Payout Cycle</label>
                  <select
                    value={form.payoutCycle as string}
                    onChange={(e) => updateField("payoutCycle", e.target.value)}
                    className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                  >
                    <option>Daily</option>
                    <option>Weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Documents */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {["Upload ID", "Employment Agreement", "Resume", "Certificates", "NBI / Police Clearance", "Other Documents"].map(
                  (doc) => (
                    <div key={doc} className="flex items-center gap-3 p-3 bg-syngh-bg border border-syngh-border rounded-lg">
                      <div className="w-10 h-10 rounded-lg bg-syngh-gold/10 flex items-center justify-center text-syngh-gold">
                        <i className="ri-file-upload-line" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{doc}</p>
                        <p className="text-xs text-syngh-textDark">Click to upload</p>
                      </div>
                      <i className="ri-add-circle-line text-syngh-gold cursor-pointer" />
                    </div>
                  )
                )}
              </div>
              <p className="text-xs text-syngh-textDark">
                Document uploads are simulated. In production, files will be stored securely.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-syngh-border flex items-center justify-between">
          <div>
            <span className="text-xs text-syngh-textDark">
              Step {step} of {steps.length}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button onClick={back} className="syngh-pill px-4 py-2 text-sm whitespace-nowrap">
                Back
              </button>
            )}
            {step < 6 && (
              <button onClick={next} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors whitespace-nowrap">
                Next
              </button>
            )}
            {step === 6 && (
              <button
                onClick={submit}
                disabled={saving}
                className={`px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
                  saving ? "opacity-60 cursor-not-allowed" : "hover:bg-syngh-goldDark"
                }`}
              >
                {saving && <i className="ri-loader-4-line animate-spin" />}
                {saving ? "Saving..." : editStaff ? "Save Changes" : "Add Staff"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}