import { useState } from "react";
import type { StaffRequest } from "@/contexts/NotificationContext";

const requestTypes = ["Leave Request","Equipment Purchase","Expense Reimbursement","Inventory Restock","Shift Swap","Inventory Purchase Request","Cafe POS Stock/Purchase Request"];
const requestPriorities = ["High","Medium","Low"];

interface CreateRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<StaffRequest, "id" | "requestId" | "createdAt" | "updatedAt" | "read" | "approvedBy" | "approvedAt" | "rejectedBy" | "rejectedAt" | "rejectionReason" | "comments">) => void;
}

const staffOptions = [
  { id: "STF-002", name: "Jenny Santos", role: "Receptionist", photo: "JS" },
  { id: "STF-003", name: "Coach Mark", role: "Trainer", photo: "CM" },
  { id: "STF-004", name: "Coach Lisa", role: "Trainer", photo: "CL" },
  { id: "STF-005", name: "David Reyes", role: "Manager", photo: "DR" },
  { id: "STF-006", name: "Anna Lim", role: "Trainer", photo: "AL" },
  { id: "STF-010", name: "Marco Garcia", role: "Cafe Staff", photo: "MG" },
];

export default function CreateRequestModal({ open, onClose, onSubmit }: CreateRequestModalProps) {
  const [step, setStep] = useState(1);
  const [staffId, setStaffId] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffRole, setStaffRole] = useState("");
  const [staffPhoto, setStaffPhoto] = useState("");
  const [type, setType] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!open) return null;

  const selectedStaff = staffOptions.find((s) => s.id === staffId);

  const resetForm = () => {
    setStep(1);
    setStaffId("");
    setStaffName("");
    setStaffRole("");
    setStaffPhoto("");
    setType("");
    setSubject("");
    setDescription("");
    setPriority("Medium");
    setCategory("");
    setAmount("");
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleNext = () => {
    const errs: Record<string, string> = {};
    if (step === 1) {
      if (!staffId) errs.staff = "Please select a staff member";
    }
    if (step === 2) {
      if (!type) errs.type = "Please select request type";
      if (!subject.trim()) errs.subject = "Subject is required";
      if (!description.trim()) errs.description = "Description is required";
      if (description.length > 500) errs.description = "Max 500 characters";
    }
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      setStep(step + 1);
    }
  };

  const handleSubmit = () => {
    if (!selectedStaff) return;
    onSubmit({
      staffId: selectedStaff.id,
      staffName: selectedStaff.name,
      staffRole: selectedStaff.role,
      staffPhoto: selectedStaff.photo,
      type,
      subject: subject.trim(),
      description: description.trim(),
      priority,
      status: "Pending",
      category: category || type.split(" ")[0],
      branch: "Makati Main",
      amount: parseFloat(amount) || 0,
      attachments: [],
    });
    resetForm();
  };

  const handleBackdrop = (e: React.MouseEvent) => { if (e.target === e.currentTarget) handleClose(); };

  const categoryMap: Record<string, string> = {
    "Leave Request": "Leave",
    "Equipment Purchase": "Equipment",
    "Expense Reimbursement": "Expense",
    "Inventory Restock": "Inventory",
    "Shift Swap": "Schedule",
  };

  const isExpenseType = type === "Equipment Purchase" || type === "Expense Reimbursement" || type === "Inventory Restock";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={handleBackdrop}>
      <div
        className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg"
        style={{ boxShadow: "var(--syngh-shadow-lift)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Create Staff Request</h2>
            <p className="text-xs text-syngh-textDark mt-0.5">Step {step} of 3</p>
          </div>
          <button onClick={handleClose} className="w-9 h-9 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-4">
          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-1.5 rounded-full transition-all ${s <= step ? "bg-syngh-gold" : "bg-syngh-bg border border-syngh-border"}`}
              />
            ))}
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Step 1: Select Staff */}
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Who is this request for?</p>
              {staffOptions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setStaffId(s.id);
                    setStaffName(s.name);
                    setStaffRole(s.role);
                    setStaffPhoto(s.photo);
                  }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    staffId === s.id
                      ? "border-syngh-gold/50 bg-syngh-gold/5"
                      : "border-syngh-border bg-syngh-bg hover:border-syngh-gold/20"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-medium flex-shrink-0">
                    {s.photo}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{s.name}</p>
                    <p className="text-xs text-syngh-textDark">{s.role}</p>
                  </div>
                  {staffId === s.id && (
                    <i className="ri-checkbox-circle-fill text-syngh-gold ml-auto" />
                  )}
                </button>
              ))}
              {errors.staff && <p className="text-xs text-syngh-danger">{errors.staff}</p>}
            </div>
          )}

          {/* Step 2: Request Details */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Request Type</label>
                <select
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    setCategory(categoryMap[e.target.value] || "");
                  }}
                  className="w-full syngh-input-3d px-3 py-2.5 text-sm"
                >
                  <option value="">Select type...</option>
                  {requestTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {errors.type && <p className="text-xs text-syngh-danger mt-1">{errors.type}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief subject of the request"
                  className="w-full syngh-input-3d px-3 py-2.5 text-sm"
                />
                {errors.subject && <p className="text-xs text-syngh-danger mt-1">{errors.subject}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the request in detail..."
                  rows={4}
                  maxLength={500}
                  className="w-full syngh-input-3d px-3 py-2.5 text-sm resize-none"
                />
                <p className="text-[10px] text-syngh-textDark mt-1 text-right">{description.length}/500</p>
                {errors.description && <p className="text-xs text-syngh-danger mt-1">{errors.description}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Priority</label>
                <div className="flex gap-2">
                  {requestPriorities.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        priority === p
                          ? p === "High" ? "bg-syngh-danger/10 text-syngh-danger border border-syngh-danger/20"
                          : p === "Medium" ? "bg-syngh-warning/10 text-syngh-warning border border-syngh-warning/20"
                          : "bg-syngh-textDark/10 text-syngh-textDark border border-syngh-textDark/20"
                          : "bg-syngh-bg border border-syngh-border text-syngh-textMuted"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-4 bg-syngh-bg border border-syngh-border rounded-xl space-y-3">
                <div className="flex items-center gap-3 pb-3 border-b border-syngh-border">
                  <div className="w-10 h-10 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-medium">
                    {staffPhoto}
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{staffName}</p>
                    <p className="text-xs text-syngh-textDark">{staffRole}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-xs text-syngh-textDark">Type</span>
                    <span className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>{type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-syngh-textDark">Priority</span>
                    <span className={`text-xs font-medium ${priority === "High" ? "text-syngh-danger" : priority === "Medium" ? "text-syngh-warning" : "text-syngh-textDark"}`}>{priority}</span>
                  </div>
                  {isExpenseType && amount && (
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Amount</span>
                      <span className="text-xs font-semibold text-syngh-gold">₱{parseFloat(amount).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>

              {isExpenseType && (
                <div>
                  <label className="block text-xs font-medium text-syngh-textMuted mb-1.5">Amount (₱)</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    min="0"
                    className="w-full syngh-input-3d px-3 py-2.5 text-sm"
                  />
                </div>
              )}

              <div className="p-3 bg-syngh-gold/5 border border-syngh-gold/15 rounded-xl">
                <div className="flex items-start gap-2">
                  <i className="ri-information-line text-syngh-gold text-sm mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-syngh-gold mb-0.5">Ready to Submit</p>
                    <p className="text-[11px]" style={{ color: "var(--syngh-text-muted)" }}>
                      This request will be sent as "{subject}" and a notification will be instantly created for the Gym Owner.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-syngh-border flex items-center justify-between">
          {step > 1 ? (
            <button onClick={() => setStep(step - 1)} className="syngh-pill px-4 py-2 text-sm whitespace-nowrap">
              <i className="ri-arrow-left-s-line mr-1" /> Back
            </button>
          ) : <div />}
          <div className="flex items-center gap-2">
            <button onClick={handleClose} className="syngh-pill px-4 py-2 text-sm whitespace-nowrap">Cancel</button>
            {step < 3 ? (
              <button onClick={handleNext} className="syngh-btn-primary px-4 py-2 text-sm whitespace-nowrap">
                Next <i className="ri-arrow-right-s-line ml-1" />
              </button>
            ) : (
              <button onClick={handleSubmit} className="syngh-btn-primary px-4 py-2 text-sm whitespace-nowrap">
                <i className="ri-send-plane-line mr-1.5" /> Submit Request
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}