import { useState, useCallback } from "react";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import { useMasterData } from "@/contexts/MasterDataContext";
import { membersData, crmEnquiries, membershipPlans } from "@/mocks/gymOwnerExtended";
import { planMaster } from "@/mocks/settings";
import { posProducts } from "@/mocks/posInventory";
import { CrmModalsRenderer } from "@/pages/gym-owner/enquiries/components/CrmModals";

const formatPeso = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);

// ─── Current logged-in user (immutable across all modules) ───────────────
const CURRENT_USER = "Admin";

// ─── Toast Renderer ───────────────────────────────────────────────────────────

export function SharedToasts() {
  const { toasts, dismissToast } = useSharedModals();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white border shadow-lg text-sm pointer-events-auto animate-in slide-in-from-right duration-200"
          style={{ borderColor: toast.type === "error" ? "#FCA5A5" : toast.type === "warning" ? "#FCD34D" : "#BBF7D0" }}
        >
          <i
            className={`text-base ${
              toast.type === "error" ? "ri-error-warning-line text-red-500" :
              toast.type === "warning" ? "ri-alert-line text-amber-500" :
              "ri-check-line text-green-500"
            }`}
          />
          <span className="text-gray-800">{toast.message}</span>
          <button
            onClick={() => dismissToast(toast.id)}
            className="ml-1 w-5 h-5 flex items-center justify-center rounded text-gray-400 hover:text-gray-600 transition-colors"
          >
            <i className="ri-close-line text-xs" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Add Member Modal ─────────────────────────────────────────────────────────

function AddMemberModal() {
  const { closeModal, addMember, showToast } = useSharedModals();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    fullName: "", mobile: "", email: "", gender: "Male", dob: "",
    plan: "Basic", trainer: "", startDate: "", expiryDate: "",
    totalAmount: "", discount: "0", paid: "", due: "0", dueDate: "",
    paymentMode: "Cash", weight: "", height: "", goal: "Fitness",
    fitnessLevel: "Beginner", emergencyName: "", emergencyMobile: "",
    createPortalAccess: true, sendWelcomeEmail: true, notes: "",
  });

  const handleChange = (field: string, value: string | boolean) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (["totalAmount", "discount", "paid"].includes(field)) {
        const total = parseFloat(next.totalAmount || "0");
        const disc = parseFloat(next.discount || "0");
        const paidAmt = parseFloat(next.paid || "0");
        next.due = String(Math.max(0, total - disc - paidAmt));
      }
      return next;
    });
    if (errors[field]) setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.fullName.trim()) errs.fullName = "Required";
    if (!form.mobile.trim()) errs.mobile = "Required";
    if (!form.startDate.trim()) errs.startDate = "Required";
    if (!form.expiryDate.trim()) errs.expiryDate = "Required";
    if (!form.totalAmount.trim()) errs.totalAmount = "Required";
    if (!form.paid.trim()) errs.paid = "Required";
    if (!form.emergencyName.trim()) errs.emergencyName = "Required";
    if (!form.emergencyMobile.trim()) errs.emergencyMobile = "Required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSubmitting(true);
    setTimeout(() => {
      const today = new Date();
      const expiry = new Date(form.expiryDate);
      const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      addMember({
        name: form.fullName,
        mobile: form.mobile,
        email: form.email,
        gender: form.gender,
        dob: form.dob,
        plan: form.plan,
        trainer: form.trainer,
        startDate: form.startDate,
        expiryDate: form.expiryDate,
        daysLeft,
        totalAmount: parseFloat(form.totalAmount || "0"),
        paid: parseFloat(form.paid || "0"),
        due: parseFloat(form.due || "0"),
        paymentMode: form.paymentMode,
        weight: parseFloat(form.weight || "0"),
        height: parseFloat(form.height || "0"),
        goal: form.goal,
        fitnessLevel: form.fitnessLevel,
        notes: form.notes,
      });
      setSubmitting(false);
      setSuccess(true);
      showToast(
        form.createPortalAccess && form.sendWelcomeEmail
          ? `${form.fullName} added. Welcome email sent.`
          : `${form.fullName} added successfully.`
      );
      setTimeout(() => { closeModal(); setSuccess(false); }, 1500);
    }, 700);
  };

  return (
    <ModalWrapper title="Add New Member" icon="ri-user-add-line">
      {success ? (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="w-16 h-16 rounded-full bg-green-100 border border-green-200 flex items-center justify-center">
            <i className="ri-check-line text-green-600 text-2xl" />
          </div>
          <p className="text-base font-semibold text-syngh-text">Member Added!</p>
          <p className="text-sm text-syngh-text-muted">{form.fullName} has been registered.</p>
        </div>
      ) : (
        <>
          {/* Step tabs */}
          <div className="flex gap-1 mb-6 bg-syngh-bg rounded-lg p-1">
            {["Personal", "Membership", "Payment", "Health"].map((s, i) => (
              <button
                key={s}
                onClick={() => setStep(i + 1)}
                className={`flex-1 py-2 rounded-md text-xs font-medium transition-all whitespace-nowrap ${step === i + 1 ? "bg-white text-syngh-gold shadow-sm border border-syngh-border" : "text-syngh-text-muted hover:text-syngh-text"}`}
              >
                {s}
              </button>
            ))}
          </div>

          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full Name" required error={errors.fullName}>
                <input className={inputCls(errors.fullName)} value={form.fullName} onChange={(e) => handleChange("fullName", e.target.value)} placeholder="Full name" />
              </Field>
              <Field label="Mobile" required error={errors.mobile}>
                <input className={inputCls(errors.mobile)} value={form.mobile} onChange={(e) => handleChange("mobile", e.target.value)} placeholder="0917XXXXXXX" />
              </Field>
              <Field label="Email">
                <input className={inputCls()} value={form.email} onChange={(e) => handleChange("email", e.target.value)} placeholder="email@example.com" />
              </Field>
              <Field label="Gender">
                <select className={inputCls()} value={form.gender} onChange={(e) => handleChange("gender", e.target.value)}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </Field>
              <Field label="Date of Birth">
                <input type="date" className={inputCls()} value={form.dob} onChange={(e) => handleChange("dob", e.target.value)} />
              </Field>
              <Field label="Emergency Contact Name" required error={errors.emergencyName}>
                <input className={inputCls(errors.emergencyName)} value={form.emergencyName} onChange={(e) => handleChange("emergencyName", e.target.value)} placeholder="Contact name" />
              </Field>
              <Field label="Emergency Contact Mobile" required error={errors.emergencyMobile}>
                <input className={inputCls(errors.emergencyMobile)} value={form.emergencyMobile} onChange={(e) => handleChange("emergencyMobile", e.target.value)} placeholder="0917XXXXXXX" />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Plan">
                <select className={inputCls()} value={form.plan} onChange={(e) => handleChange("plan", e.target.value)}>
                  <option>Basic</option><option>Standard</option><option>Premium</option><option>VIP</option><option>PT Subscription</option><option>GroupX</option>
                </select>
              </Field>
              <Field label="Trainer">
                <select className={inputCls()} value={form.trainer} onChange={(e) => handleChange("trainer", e.target.value)}>
                  <option value="">None</option><option>Coach Mark</option><option>Coach Lisa</option>
                </select>
              </Field>
              <Field label="Start Date" required error={errors.startDate}>
                <input type="date" className={inputCls(errors.startDate)} value={form.startDate} onChange={(e) => handleChange("startDate", e.target.value)} />
              </Field>
              <Field label="Expiry Date" required error={errors.expiryDate}>
                <input type="date" className={inputCls(errors.expiryDate)} value={form.expiryDate} onChange={(e) => handleChange("expiryDate", e.target.value)} />
              </Field>
              <Field label="Goal">
                <select className={inputCls()} value={form.goal} onChange={(e) => handleChange("goal", e.target.value)}>
                  {["Fitness","Weight Loss","Muscle Gain","Fat Loss","Strength","Toning","Endurance","Bodybuilding"].map((g) => <option key={g}>{g}</option>)}
                </select>
              </Field>
              <Field label="Fitness Level">
                <select className={inputCls()} value={form.fitnessLevel} onChange={(e) => handleChange("fitnessLevel", e.target.value)}>
                  <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                </select>
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Total Amount" required error={errors.totalAmount}>
                <input type="number" className={inputCls(errors.totalAmount)} value={form.totalAmount} onChange={(e) => handleChange("totalAmount", e.target.value)} placeholder="0" />
              </Field>
              <Field label="Discount">
                <input type="number" className={inputCls()} value={form.discount} onChange={(e) => handleChange("discount", e.target.value)} placeholder="0" />
              </Field>
              <Field label="Amount Paid" required error={errors.paid}>
                <input type="number" className={inputCls(errors.paid)} value={form.paid} onChange={(e) => handleChange("paid", e.target.value)} placeholder="0" />
              </Field>
              <Field label="Due Amount">
                <input type="number" className={inputCls()} value={form.due} readOnly style={{ color: parseFloat(form.due) > 0 ? "#EF4444" : undefined }} />
              </Field>
              <Field label="Due Date">
                <input type="date" className={inputCls()} value={form.dueDate} onChange={(e) => handleChange("dueDate", e.target.value)} />
              </Field>
              <Field label="Payment Mode">
                <select className={inputCls()} value={form.paymentMode} onChange={(e) => handleChange("paymentMode", e.target.value)}>
                  <option>Cash</option><option>GCash</option><option>Maya</option><option>Card</option><option>Bank Transfer</option>
                </select>
              </Field>
              <div className="sm:col-span-2 flex flex-col gap-2">
                <label className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-[#D4AF37]" checked={form.createPortalAccess} onChange={(e) => handleChange("createPortalAccess", e.target.checked)} />
                  <span className="text-sm text-syngh-text font-medium">Create Client Portal Access</span>
                </label>
                {form.createPortalAccess && (
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 accent-[#D4AF37]" checked={form.sendWelcomeEmail} onChange={(e) => handleChange("sendWelcomeEmail", e.target.checked)} />
                    <span className="text-sm text-syngh-text font-medium">Send Welcome Email with Login Details</span>
                  </label>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Weight (kg)">
                <input type="number" className={inputCls()} value={form.weight} onChange={(e) => handleChange("weight", e.target.value)} placeholder="0" />
              </Field>
              <Field label="Height (cm)">
                <input type="number" className={inputCls()} value={form.height} onChange={(e) => handleChange("height", e.target.value)} placeholder="0" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Staff Notes">
                  <textarea className={inputCls()} rows={3} maxLength={500} value={form.notes} onChange={(e) => handleChange("notes", e.target.value)} placeholder="Any notes..." />
                </Field>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-6 pt-4 border-t border-syngh-border">
            <div className="flex gap-2">
              {step > 1 && (
                <button onClick={() => setStep(step - 1)} className="syngh-pill px-4 py-2 text-sm">
                  <i className="ri-arrow-left-line mr-1" /> Back
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={closeModal} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              {step < 4 ? (
                <button onClick={() => setStep(step + 1)} className="syngh-btn-primary px-5 py-2 text-sm">
                  Next <i className="ri-arrow-right-line ml-1" />
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={submitting} className="syngh-btn-primary px-5 py-2 text-sm disabled:opacity-60 flex items-center gap-2">
                  {submitting ? <><i className="ri-loader-4-line animate-spin" /> Saving...</> : <><i className="ri-user-add-line" /> Add Member</>}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </ModalWrapper>
  );
}

// ─── Add Enquiry Modal ────────────────────────────────────────────────────────

function AddEnquiryModal() {
  const { closeModal, addEnquiry, showToast } = useSharedModals();
  const { getValues } = useMasterData();

  const inquiryTypeOptions = getValues("Inquiry Type");
  const leadSourceOptions = getValues("Lead Source");
  const staffOptions = getValues("Staff Role");

  const [form, setForm] = useState({
    name: "", mobile: "", email: "", location: "",
    inquiryType: inquiryTypeOptions[0] || "Membership",
    source: leadSourceOptions.find((s) => s === "Walk-in") || leadSourceOptions[0] || "Walk-in",
    budget: "5000-10000", preferredTime: "Morning",
    assignedStaff: "Admin", followUpDate: "", notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!form.name.trim() || !form.mobile.trim()) {
      showToast("Name and mobile are required.", "error");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      addEnquiry({ ...form });
      showToast(`Enquiry added for ${form.name}`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Add New Enquiry" icon="ri-customer-service-line">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Full Name" required>
          <input className={inputCls()} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter name" />
        </Field>
        <Field label="Mobile" required>
          <input className={inputCls()} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="0917XXXXXXX" />
        </Field>
        <Field label="Email">
          <input type="email" className={inputCls()} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
        </Field>
        <Field label="Location">
          <input className={inputCls()} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City" />
        </Field>
        <Field label="Inquiry Type">
          <select className={inputCls()} value={form.inquiryType} onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}>
            {inquiryTypeOptions.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Source">
          <select className={inputCls()} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
            {leadSourceOptions.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Budget">
          <select className={inputCls()} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })}>
            {["5000-10000","10000-15000","15000-25000","25000+","50000+"].map((b) => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="Preferred Time">
          <select className={inputCls()} value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}>
            <option>Morning</option><option>Afternoon</option><option>Evening</option>
          </select>
        </Field>
        <Field label="Assigned Staff">
          <select className={inputCls()} value={form.assignedStaff} onChange={(e) => setForm({ ...form, assignedStaff: e.target.value })}>
            <option>Admin</option><option>Coach Mark</option><option>Coach Lisa</option><option>Manager</option>
          </select>
        </Field>
        <Field label="Follow-up Date">
          <input type="date" className={inputCls()} value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Notes">
            <textarea className={inputCls()} rows={3} maxLength={500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Add notes..." />
          </Field>
        </div>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Add Enquiry" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Add Expense Modal ────────────────────────────────────────────────────────

function AddExpenseModal() {
  const { closeModal, addExpense, showToast } = useSharedModals();
  const { getValues } = useMasterData();
  const expenseCategoryOptions = getValues("Expense Category");
  const paymentModeOptions = getValues("Payment Mode");

  const [form, setForm] = useState({
    category: expenseCategoryOptions.find((c) => c === "Miscellaneous") || expenseCategoryOptions[0] || "Miscellaneous",
    description: "", amount: "",
    date: new Date().toISOString().split("T")[0],
    paymentMode: paymentModeOptions.find((p) => p === "Cash") || paymentModeOptions[0] || "Cash",
    isFixed: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!form.description.trim() || !form.amount.trim()) {
      showToast("Description and amount are required.", "error");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      addExpense({ ...form, amount: parseFloat(form.amount), addedBy: "Admin" });
      showToast(`Expense of ${formatPeso(parseFloat(form.amount))} added.`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  const categories = expenseCategoryOptions.length > 0 ? expenseCategoryOptions : ["Rent","Salary","Electricity","Internet","Repairs","Marketing","Cleaning","Equipment","Inventory Purchase","Miscellaneous"];

  return (
    <ModalWrapper title="Add Expense" icon="ri-file-list-3-line" maxWidth="max-w-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Category">
          <select className={inputCls()} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Date">
          <input type="date" className={inputCls()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Description" required>
            <input className={inputCls()} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Expense description" />
          </Field>
        </div>
        <Field label="Amount (PHP)" required>
          <input type="number" className={inputCls()} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0" />
        </Field>
        <Field label="Payment Mode">
          <select className={inputCls()} value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}>
            {paymentModeOptions.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <label className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-[#D4AF37]" checked={form.isFixed} onChange={(e) => setForm({ ...form, isFixed: e.target.checked })} />
            <span className="text-sm text-syngh-text font-medium">Fixed (recurring monthly expense)</span>
          </label>
        </div>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Add Expense" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Create Invoice Modal ─────────────────────────────────────────────────────

function CreateInvoiceModal() {
  const { closeModal, createInvoice, showToast, membersStore } = useSharedModals();
  const [form, setForm] = useState({
    member: "", mobile: "", item: "", subtotal: "",
    discount: "0", tax: "0", paid: "", dueDate: "",
    invoiceDate: new Date().toISOString().split("T")[0],
  });
  const [submitting, setSubmitting] = useState(false);

  const total = Math.max(0,
    (parseFloat(form.subtotal || "0")) -
    (parseFloat(form.discount || "0")) +
    (parseFloat(form.tax || "0"))
  );
  const due = Math.max(0, total - parseFloat(form.paid || "0"));

  const handleMemberSelect = (name: string) => {
    const m = membersStore.find((mem) => mem.name === name);
    setForm({ ...form, member: name, mobile: m?.mobile || "" });
  };

  const handleSubmit = () => {
    if (!form.member.trim() || !form.item.trim() || !form.subtotal.trim()) {
      showToast("Member, item, and subtotal are required.", "error");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      createInvoice({
        member: form.member,
        mobile: form.mobile,
        item: form.item,
        subtotal: parseFloat(form.subtotal || "0"),
        discount: parseFloat(form.discount || "0"),
        tax: parseFloat(form.tax || "0"),
        paid: parseFloat(form.paid || "0"),
        dueDate: form.dueDate,
        invoiceDate: form.invoiceDate,
      });
      showToast(`Invoice created for ${form.member}`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Create Invoice" icon="ri-file-list-3-line">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Field label="Member" required>
            <select className={inputCls()} value={form.member} onChange={(e) => handleMemberSelect(e.target.value)}>
              <option value="">Select member</option>
              {membersStore.slice(0, 20).map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Item Description" required>
            <input className={inputCls()} value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} placeholder="e.g. Premium Membership - 6 Months" />
          </Field>
        </div>
        <Field label="Subtotal" required>
          <input type="number" className={inputCls()} value={form.subtotal} onChange={(e) => setForm({ ...form, subtotal: e.target.value })} placeholder="0" />
        </Field>
        <Field label="Discount">
          <input type="number" className={inputCls()} value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} placeholder="0" />
        </Field>
        <Field label="Tax">
          <input type="number" className={inputCls()} value={form.tax} onChange={(e) => setForm({ ...form, tax: e.target.value })} placeholder="0" />
        </Field>
        <Field label="Amount Paid">
          <input type="number" className={inputCls()} value={form.paid} onChange={(e) => setForm({ ...form, paid: e.target.value })} placeholder="0" />
        </Field>
        <Field label="Invoice Date">
          <input type="date" className={inputCls()} value={form.invoiceDate} onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })} />
        </Field>
        <Field label="Due Date">
          <input type="date" className={inputCls()} value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        </Field>
        <div className="sm:col-span-2 rounded-xl p-4 bg-syngh-bg border border-syngh-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-syngh-text-muted">Total</span>
            <span className="font-bold text-syngh-gold">{formatPeso(total)}</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-syngh-text-muted">Due</span>
            <span className={`font-semibold ${due > 0 ? "text-red-500" : "text-green-500"}`}>{formatPeso(due)}</span>
          </div>
        </div>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Create Invoice" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Receive Payment Modal ────────────────────────────────────────────────────

function ReceivePaymentModal() {
  const { closeModal, receivePayment, showToast, invoicesStore, membersStore, modalContext, openModal } = useSharedModals();

  const contextMemberId = modalContext.memberId as string | undefined;
  const contextMemberName = modalContext.memberName as string | undefined;
  const contextInvoiceId = modalContext.invoiceId as number | undefined;

  // Find pre-selected member from context
  const preSelectedMember = contextMemberId
    ? membersStore.find((m) => m.id === contextMemberId)
    : contextMemberName
    ? membersStore.find((m) => m.name === contextMemberName)
    : undefined;

  // Get invoices for this member (unpaid or partial only)
  const memberPendingInvoices = invoicesStore.filter((inv) => {
    if (inv.due <= 0) return false;
    if (inv.status === "Cancelled") return false;
    if (preSelectedMember) {
      return inv.member === preSelectedMember.name ||
             inv.member === contextMemberName;
    }
    // No member context — show all pending
    return true;
  });

  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number>(
    contextInvoiceId && invoicesStore.find((i) => i.id === contextInvoiceId && i.due > 0)
      ? contextInvoiceId
      : memberPendingInvoices.length === 1
      ? memberPendingInvoices[0].id
      : 0
  );
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [receivedBy] = useState(CURRENT_USER);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ receiptNo: string; amount: number } | null>(null);

  const selectedInvoice = invoicesStore.find((i) => i.id === selectedInvoiceId);
  const noPendingInvoice = memberPendingInvoices.length === 0;

  const remainingDue = selectedInvoice ? selectedInvoice.due : 0;
  const amountNum = parseFloat(paymentAmount || "0");

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!selectedInvoiceId) errs.invoice = "Please select an invoice.";
    if (!paymentAmount.trim() || amountNum <= 0) errs.amount = "Payment amount cannot be zero.";
    else if (amountNum > remainingDue) errs.amount = `Amount cannot exceed remaining due (${formatPeso(remainingDue)}).`;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSubmitting(true);
    setTimeout(() => {
      const receiptNo = `RCP-${Date.now().toString().slice(-6)}`;
      receivePayment({
        invoiceId: selectedInvoiceId,
        amount: amountNum,
        mode: paymentMode,
        paymentDate,
        receivedBy,
        notes,
        memberId: preSelectedMember?.id || "",
        memberName: preSelectedMember?.name || selectedInvoice?.member || "",
      });
      setSubmitting(false);
      setSuccess({ receiptNo, amount: amountNum });
      showToast(`Payment of ${formatPeso(amountNum)} received successfully.`);
      setTimeout(() => closeModal(), 2200);
    }, 700);
  };

  if (success) {
    return (
      <ModalWrapper title="Payment Received" icon="ri-checkbox-circle-line" maxWidth="max-w-md">
        <div className="flex flex-col items-center gap-4 py-8">
          <div className="w-16 h-16 rounded-full bg-green-100 border border-green-200 flex items-center justify-center">
            <i className="ri-check-line text-green-600 text-3xl" />
          </div>
          <p className="text-lg font-bold text-syngh-text">{formatPeso(success.amount)} Received!</p>
          <p className="text-sm text-syngh-text-muted">Receipt {success.receiptNo} has been created.</p>
          <div className="w-full rounded-xl p-4 bg-syngh-bg border border-syngh-border text-sm space-y-1">
            <div className="flex justify-between"><span className="text-syngh-text-muted">Member</span><span className="font-medium text-syngh-text">{preSelectedMember?.name || selectedInvoice?.member}</span></div>
            <div className="flex justify-between"><span className="text-syngh-text-muted">Amount</span><span className="font-bold text-syngh-success">{formatPeso(success.amount)}</span></div>
            <div className="flex justify-between"><span className="text-syngh-text-muted">Mode</span><span className="text-syngh-text">{paymentMode}</span></div>
            <div className="flex justify-between"><span className="text-syngh-text-muted">Date</span><span className="text-syngh-text">{paymentDate}</span></div>
          </div>
        </div>
      </ModalWrapper>
    );
  }

  return (
    <ModalWrapper title="Receive Payment" icon="ri-wallet-line" maxWidth="max-w-xl">
      <div className="space-y-4">

        {/* Member Info Panel */}
        {preSelectedMember && (
          <div className="rounded-xl p-4 border bg-syngh-bg border-syngh-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0" style={{ background: "#D4AF37" }}>
                {preSelectedMember.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-syngh-text">{preSelectedMember.name}</p>
                <p className="text-xs text-syngh-text-muted">{preSelectedMember.id} &middot; {preSelectedMember.mobile}</p>
              </div>
              {preSelectedMember.due > 0 && (
                <div className="text-right">
                  <p className="text-xs text-syngh-text-muted">Total Due</p>
                  <p className="text-sm font-bold text-red-500">{formatPeso(preSelectedMember.due)}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* No pending invoice alert */}
        {noPendingInvoice && (
          <div className="rounded-xl p-4 bg-amber-50 border border-amber-200 flex items-start gap-3">
            <i className="ri-error-warning-line text-amber-500 text-lg flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-700">No Pending Invoice Found</p>
              <p className="text-xs text-amber-600 mt-0.5">
                {preSelectedMember
                  ? `${preSelectedMember.name} has no unpaid or partially paid invoices.`
                  : "No pending invoices found."}
              </p>
            </div>
          </div>
        )}

        {!noPendingInvoice && (
          <>
            {/* Invoice selector */}
            <Field label="Pending Invoice" required error={errors.invoice}>
              <select
                className={inputCls(errors.invoice)}
                value={selectedInvoiceId}
                onChange={(e) => { setSelectedInvoiceId(parseInt(e.target.value)); setPaymentAmount(""); }}
              >
                <option value={0}>Select an invoice...</option>
                {memberPendingInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoiceNo} — {inv.item} — Due: {formatPeso(inv.due)}
                  </option>
                ))}
              </select>
            </Field>

            {/* Invoice Details Panel */}
            {selectedInvoice && (
              <div className="rounded-xl p-4 bg-syngh-bg border border-syngh-border text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-syngh-text-muted">Invoice No</p>
                    <p className="font-mono font-semibold text-syngh-gold text-xs">{selectedInvoice.invoiceNo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-syngh-text-muted">Invoice Type</p>
                    <p className="font-medium text-syngh-text">{selectedInvoice.item.split(" - ")[0]}</p>
                  </div>
                  <div>
                    <p className="text-xs text-syngh-text-muted">Invoice Total</p>
                    <p className="font-bold text-syngh-text">{formatPeso(selectedInvoice.total)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-syngh-text-muted">Already Paid</p>
                    <p className="font-medium text-green-500">{formatPeso(selectedInvoice.paid)}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-syngh-text-muted">Remaining Due</p>
                    <p className="text-lg font-bold text-red-500">{formatPeso(selectedInvoice.due)}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Field label="Payment Amount (PHP)" required error={errors.amount}>
                  <input
                    type="number"
                    className={inputCls(errors.amount)}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder={selectedInvoice ? `Max: ${selectedInvoice.due}` : "0"}
                    max={selectedInvoice?.due}
                  />
                </Field>
                {selectedInvoice && paymentAmount && amountNum > 0 && amountNum <= remainingDue && (
                  <p className="text-xs mt-1">
                    After payment: <span className={amountNum >= remainingDue ? "text-green-500 font-medium" : "text-amber-500 font-medium"}>
                      {amountNum >= remainingDue ? "Invoice will be marked Paid ✓" : `Remaining: ${formatPeso(remainingDue - amountNum)} — Invoice will be Partial`}
                    </span>
                  </p>
                )}
              </div>
              <Field label="Payment Mode">
                <select className={inputCls()} value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                  <option>Cash</option><option>GCash</option><option>Maya</option><option>Card</option><option>Bank Transfer</option>
                </select>
              </Field>
              <Field label="Payment Date">
                <input type="date" className={inputCls()} value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
              </Field>
              <Field label="Received By">
                <input className={inputCls()} value={receivedBy} readOnly style={{ opacity: 0.7 }} />
              </Field>
              <Field label="Notes">
                <input className={inputCls()} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional note..." maxLength={200} />
              </Field>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-syngh-border">
        <button onClick={closeModal} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
        {noPendingInvoice ? (
          <button
            onClick={() => { closeModal(); openModal("create-invoice", { member: preSelectedMember?.name || "", memberId: preSelectedMember?.id || "" }); }}
            className="syngh-btn-primary px-5 py-2 text-sm flex items-center gap-2"
          >
            <i className="ri-file-list-3-line" /> Create Invoice
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting || !selectedInvoiceId || noPendingInvoice}
            className="syngh-btn-primary px-5 py-2 text-sm disabled:opacity-60 flex items-center gap-2"
          >
            {submitting ? <><i className="ri-loader-4-line animate-spin" /> Processing...</> : <><i className="ri-wallet-line" /> Receive Payment</>}
          </button>
        )}
      </div>
    </ModalWrapper>
  );
}

// ─── Sell Product (Quick Sale) Modal ─────────────────────────────────────────

function SellProductModal() {
  const { closeModal, showToast } = useSharedModals();
  const [cart, setCart] = useState<Array<{ id: number; name: string; price: number; qty: number }>>([]);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [submitting, setSubmitting] = useState(false);

  const addItem = (p: typeof posProducts[0]) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === p.id);
      if (existing) return prev.map((i) => i.id === p.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { id: p.id, name: p.name, price: p.price, qty: 1 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) => prev.map((i) => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i).filter((i) => i.qty > 0));
  };

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const handleCheckout = () => {
    if (cart.length === 0) { showToast("Cart is empty.", "warning"); return; }
    setSubmitting(true);
    setTimeout(() => {
      showToast(`Sale of ${formatPeso(total)} completed via ${paymentMode}.`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Quick Sale" icon="ri-shopping-bag-line">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Products */}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-syngh-text-muted mb-3">Popular items</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
            {posProducts.slice(0, 18).map((p) => {
              const inCart = cart.find((i) => i.id === p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => addItem(p)}
                  className="relative flex flex-col items-start gap-1 p-3 rounded-xl border border-syngh-border text-left hover:border-syngh-gold/50 transition-all"
                  style={{ background: "var(--syngh-input-bg)" }}
                >
                  {inCart && (
                    <span className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center bg-syngh-gold text-syngh-bg text-xs font-bold rounded-full">{inCart.qty}</span>
                  )}
                  <p className="text-xs font-medium text-syngh-text leading-tight line-clamp-2">{p.name}</p>
                  <p className="text-xs font-bold text-syngh-gold">{formatPeso(p.price)}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart */}
        <div className="lg:w-64 flex-shrink-0 flex flex-col gap-3">
          <p className="text-xs text-syngh-text-muted">Cart ({cart.reduce((s, i) => s + i.qty, 0)} items)</p>
          <div className="flex-1 space-y-2 max-h-48 overflow-y-auto">
            {cart.length === 0 && <p className="text-xs text-syngh-text-muted text-center py-4">Empty</p>}
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-2 text-xs">
                <div className="flex-1 min-w-0">
                  <p className="text-syngh-text truncate">{item.name}</p>
                  <p className="text-syngh-gold">{formatPeso(item.price)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 rounded bg-syngh-bg border border-syngh-border text-syngh-text-muted hover:text-syngh-gold flex items-center justify-center"><i className="ri-subtract-line" /></button>
                  <span className="w-5 text-center text-syngh-text">{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 rounded bg-syngh-bg border border-syngh-border text-syngh-text-muted hover:text-syngh-gold flex items-center justify-center"><i className="ri-add-line" /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-syngh-border pt-3 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-syngh-text-muted">Total</span>
              <span className="font-bold text-syngh-gold">{formatPeso(total)}</span>
            </div>
            <Field label="Payment">
              <div className="flex flex-wrap gap-1 mt-1">
                {["Cash","GCash","Maya","Card"].map((m) => (
                  <button key={m} onClick={() => setPaymentMode(m)} className={`flex-1 py-1.5 text-xs rounded-lg border transition-all ${paymentMode === m ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "text-syngh-text-muted border-syngh-border hover:text-syngh-text"}`}>{m}</button>
                ))}
              </div>
            </Field>
            <button onClick={handleCheckout} disabled={submitting || cart.length === 0} className="w-full py-2.5 syngh-btn-primary text-sm disabled:opacity-60">
              {submitting ? <><i className="ri-loader-4-line animate-spin mr-1" />Processing...</> : "Checkout"}
            </button>
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
}

// ─── Assign Workout Modal ────────────────────────────────────────────────────

function AssignWorkoutModal() {
  const { closeModal, showToast, modalContext } = useSharedModals();
  const [form, setForm] = useState({
    member: (modalContext.memberName as string) || "",
    plan: "Beginner Full Body",
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
    trainerNotes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const plans = ["Beginner Full Body","Muscle Builder 12-Week","Strength & Power","Bodybuilding Pro","Yoga & Flexibility","HIIT Cardio Blast","Fat Burner 8-Week"];

  const handleSubmit = () => {
    if (!form.member) { showToast("Please select a member.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      showToast(`Workout plan assigned to ${form.member}.`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Assign Workout Plan" icon="ri-heart-pulse-line" maxWidth="max-w-lg">
      <div className="space-y-4">
        <Field label="Member" required>
          <select className={inputCls()} value={form.member} onChange={(e) => setForm({ ...form, member: e.target.value })}>
            <option value="">Select member</option>
            {membersData.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
          </select>
        </Field>
        <Field label="Workout Plan" required>
          <select className={inputCls()} value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
            {plans.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Start Date">
            <input type="date" className={inputCls()} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </Field>
          <Field label="End Date">
            <input type="date" className={inputCls()} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </Field>
        </div>
        <Field label="Trainer Notes">
          <textarea className={inputCls()} rows={3} maxLength={500} value={form.trainerNotes} onChange={(e) => setForm({ ...form, trainerNotes: e.target.value })} placeholder="Notes for the trainer..." />
        </Field>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Assign Plan" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Assign Diet Modal ────────────────────────────────────────────────────────

function AssignDietModal() {
  const { closeModal, showToast, modalContext } = useSharedModals();
  const [form, setForm] = useState({
    member: (modalContext.memberName as string) || "",
    plan: "Weight Loss 1600",
    calories: "1600",
    protein: "120",
    carbs: "150",
    fats: "55",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const plans = [
    { name: "Weight Loss 1600", calories: "1600", protein: "120", carbs: "150", fats: "55" },
    { name: "Weight Loss 1500", calories: "1500", protein: "110", carbs: "140", fats: "50" },
    { name: "Muscle Gain 3000", calories: "3200", protein: "200", carbs: "350", fats: "90" },
    { name: "Strength Fuel 2800", calories: "2800", protein: "180", carbs: "320", fats: "75" },
    { name: "Bodybuilder Diet 3500", calories: "3500", protein: "250", carbs: "400", fats: "95" },
    { name: "Maintenance 2200", calories: "2200", protein: "160", carbs: "250", fats: "65" },
  ];

  const handlePlanChange = (planName: string) => {
    const p = plans.find((pl) => pl.name === planName);
    if (p) setForm({ ...form, plan: planName, calories: p.calories, protein: p.protein, carbs: p.carbs, fats: p.fats });
  };

  const handleSubmit = () => {
    if (!form.member) { showToast("Please select a member.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      showToast(`Diet plan assigned to ${form.member}.`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Assign Diet Plan" icon="ri-restaurant-line" maxWidth="max-w-lg">
      <div className="space-y-4">
        <Field label="Member" required>
          <select className={inputCls()} value={form.member} onChange={(e) => setForm({ ...form, member: e.target.value })}>
            <option value="">Select member</option>
            {membersData.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
          </select>
        </Field>
        <Field label="Diet Plan" required>
          <select className={inputCls()} value={form.plan} onChange={(e) => handlePlanChange(e.target.value)}>
            {plans.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Calories", field: "calories", unit: "kcal" },
            { label: "Protein", field: "protein", unit: "g" },
            { label: "Carbs", field: "carbs", unit: "g" },
            { label: "Fats", field: "fats", unit: "g" },
          ].map(({ label, field, unit }) => (
            <Field key={field} label={`${label} (${unit})`}>
              <input
                type="number"
                className={inputCls()}
                value={form[field as keyof typeof form] as string}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              />
            </Field>
          ))}
        </div>
        <Field label="Notes">
          <textarea className={inputCls()} rows={3} maxLength={500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Diet notes..." />
        </Field>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Assign Diet" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Renew Membership Modal ───────────────────────────────────────────────────

function RenewMembershipModal() {
  const { closeModal, modalContext, membersStore, renewMembership, showToast } = useSharedModals();

  const contextMemberId = modalContext.memberId as string | undefined;
  const contextMemberName = modalContext.memberName as string | undefined;
  const contextPlanName = modalContext.planName as string | undefined;

  const preSelectedMember = contextMemberId
    ? membersStore.find((m) => m.id === contextMemberId)
    : contextMemberName
    ? membersStore.find((m) => m.name === contextMemberName)
    : undefined;

  // Member selection state for when no member is pre-selected
  const [selectedMemberId, setSelectedMemberId] = useState<string>(preSelectedMember?.id || "");
  const activeMember = preSelectedMember || membersStore.find((m) => m.id === selectedMemberId);

  const today = new Date().toISOString().split("T")[0];

  const isActive = activeMember && (activeMember.membershipStatus === "active" || activeMember.membershipStatus === "expiring");
  const isExpired = activeMember && (activeMember.membershipStatus === "expired" || activeMember.membershipStatus === "inactive");
  const isBlocked = activeMember && activeMember.membershipStatus === "blocked";

  // Plan info helper
  const getPlanInfo = (planName: string) => {
    const mp = membershipPlans.find((p) => p.name === planName);
    const pm = planMaster.find((p) => p.name === planName);
    return { mp, pm };
  };

  const parseDurationDays = (duration: string): number => {
    if (duration.includes("12")) return 365;
    if (duration.includes("6")) return 183;
    if (duration.includes("3")) return 92;
    if (duration.includes("1 Month") || duration.includes("1 month")) return 30;
    if (duration.includes("1 Day") || duration.includes("1 day")) return 1;
    return 180;
  };

  const calcExpiryDate = (startDateStr: string, durationStr: string): string => {
    const days = parseDurationDays(durationStr);
    const d = new Date(startDateStr);
    d.setDate(d.getDate() + days - 1);
    return d.toISOString().split("T")[0];
  };

  const addOneDay = (dateStr: string): string => {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  };

  const defaultStartDate = isActive && activeMember?.expiryDate
    ? addOneDay(activeMember.expiryDate)
    : today;

  const defaultPlanName = contextPlanName || activeMember?.plan || membershipPlans[0]?.name || "Basic";
  const { mp: defaultMp } = getPlanInfo(defaultPlanName);
  const defaultDuration = defaultMp?.duration || "6 Months";
  const defaultExpiry = calcExpiryDate(defaultStartDate, defaultDuration);

  // Payment type: "monthly" | "onetime"
  type PaymentType = "monthly" | "onetime";
  const [selectedPlan, setSelectedPlan] = useState(defaultPlanName);
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [expiryDate, setExpiryDate] = useState(defaultExpiry);

  // Payment type selection
  const { mp: selMp, pm: selPm } = getPlanInfo(selectedPlan);
  const planPaymentOptions = (selMp as any)?.paymentOptions;
  const hasMonthly = planPaymentOptions?.enableMonthlyPayment && (planPaymentOptions?.monthlyAmount || 0) > 0;
  const hasOneTime = planPaymentOptions?.enableOneTimePayment !== false;

  const [paymentType, setPaymentType] = useState<PaymentType>(hasMonthly ? "monthly" : "onetime");

  const monthlyAmount = planPaymentOptions?.monthlyAmount || 0;
  const monthlyPayments = planPaymentOptions?.numberOfMonthlyPayments || 1;
  const oneTimeFinal = planPaymentOptions?.finalOneTimePrice || selMp?.price || 0;
  const oneTimeRegular = planPaymentOptions?.oneTimeRegularPrice || selMp?.price || 0;
  const oneTimeDiscount = planPaymentOptions?.oneTimeDiscount || 0;
  const planDuration = selMp?.duration || "6 Months";

  // Amount based on payment type
  const baseAmount = paymentType === "monthly" ? monthlyAmount : oneTimeFinal;

  const [discount, setDiscount] = useState(0);
  const [discountReason, setDiscountReason] = useState("");
  const netAmount = Math.max(0, baseAmount - discount);

  // Payment method
  const MONTHLY_METHODS = ["Credit Card"];
  const ONE_TIME_METHODS = ["Cash", "GCash", "Maya", "Bank Transfer", "Card"];
  const availableMethods = paymentType === "monthly" ? MONTHLY_METHODS : ONE_TIME_METHODS;

  const [paymentMode, setPaymentMode] = useState(paymentType === "monthly" ? "Credit Card" : "Cash");
  const [paymentDate, setPaymentDate] = useState(today);
  const [referenceNo, setReferenceNo] = useState("");
  const [renewedBy] = useState(CURRENT_USER);
  const [notes, setNotes] = useState("");
  const [amountPaid, setAmountPaid] = useState(netAmount);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ newExpiry: string; invoiceNo: string; plan: string } | null>(null);

  const handlePaymentTypeChange = (type: PaymentType) => {
    setPaymentType(type);
    setPaymentMode(type === "monthly" ? "Credit Card" : "Cash");
    setDiscount(0);
    const amt = type === "monthly" ? monthlyAmount : oneTimeFinal;
    setAmountPaid(amt);
  };

  const handleMemberChange = (memberId: string) => {
    setSelectedMemberId(memberId);
    const member = membersStore.find((m) => m.id === memberId);
    if (!member) return;
    const isMemberActive = member.membershipStatus === "active" || member.membershipStatus === "expiring";
    const newStartDate = isMemberActive && member.expiryDate ? addOneDay(member.expiryDate) : today;
    const plan = contextPlanName || member.plan || membershipPlans[0]?.name || "Basic";
    const { mp } = getPlanInfo(plan);
    const dur = mp?.duration || "6 Months";
    const newExpiry = calcExpiryDate(newStartDate, dur);
    const po = (mp as any)?.paymentOptions;
    const hasM = po?.enableMonthlyPayment && (po?.monthlyAmount || 0) > 0;
    const defType: PaymentType = hasM ? "monthly" : "onetime";
    const amt = defType === "monthly" ? (po?.monthlyAmount || 0) : (po?.finalOneTimePrice || mp?.price || 0);
    setSelectedPlan(plan);
    setStartDate(newStartDate);
    setExpiryDate(newExpiry);
    setPaymentType(defType);
    setPaymentMode(defType === "monthly" ? "Credit Card" : "Cash");
    setDiscount(0);
    setDiscountReason("");
    setAmountPaid(amt);
    setErrors({});
  };

  const handlePlanChange = (plan: string) => {
    setSelectedPlan(plan);
    const { mp } = getPlanInfo(plan);
    const dur = mp?.duration || "6 Months";
    const newExpiry = calcExpiryDate(startDate, dur);
    setExpiryDate(newExpiry);
    const po = (mp as any)?.paymentOptions;
    const hasM = po?.enableMonthlyPayment && (po?.monthlyAmount || 0) > 0;
    const defType: PaymentType = hasM ? "monthly" : "onetime";
    const amt = defType === "monthly" ? (po?.monthlyAmount || 0) : (po?.finalOneTimePrice || mp?.price || 0);
    setPaymentType(defType);
    setPaymentMode(defType === "monthly" ? "Credit Card" : "Cash");
    setDiscount(0);
    setDiscountReason("");
    setAmountPaid(amt);
  };

  const handleStartDateChange = (date: string) => {
    setStartDate(date);
    const { mp } = getPlanInfo(selectedPlan);
    const dur = mp?.duration || "6 Months";
    setExpiryDate(calcExpiryDate(date, dur));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!activeMember) errs.member = "Please select a member.";
    if (!selectedPlan) errs.plan = "Please select a plan.";
    if (netAmount < 0) errs.amount = "Amount cannot be negative.";
    if (amountPaid < 0) errs.amountPaid = "Amount paid cannot be negative.";
    if (amountPaid > netAmount) errs.amountPaid = `Cannot exceed net amount (${formatPeso(netAmount)}).`;
    if (!startDate) errs.startDate = "Start date required.";
    if (!expiryDate) errs.expiryDate = "Expiry date required.";
    if (isBlocked) errs.blocked = "Cannot renew a blocked member.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (!activeMember) { showToast("No member selected.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      const result = renewMembership({
        memberId: activeMember.id,
        newPlan: selectedPlan,
        newPlanDuration: planDuration,
        startDate,
        expiryDate,
        amount: baseAmount,
        discount,
        discountReason,
        tax: 0,
        netAmount,
        amountPaid,
        paymentMode,
        paymentDate,
        referenceNo,
        renewedBy,
        notes,
      });
      setSubmitting(false);
      setSuccess({ newExpiry: expiryDate, invoiceNo: result.invoiceNo, plan: selectedPlan });
      showToast(`Membership renewed successfully! New expiry: ${expiryDate}`);
    }, 800);
  };

  if (success) {
    return (
      <ModalWrapper title="Membership Renewed" icon="ri-checkbox-circle-line" maxWidth="max-w-md">
        <div className="flex flex-col items-center gap-4 py-8">
          <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #D4AF37, #F5D76E)" }}>
            <i className="ri-check-line text-white text-4xl" />
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-syngh-text">Membership Renewed!</p>
            <p className="text-sm text-syngh-text-muted mt-1">{activeMember?.name}</p>
          </div>
          <div className="w-full rounded-xl p-4 border text-sm space-y-2" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
            <div className="flex justify-between"><span className="text-syngh-text-muted">New Plan</span><span className="font-semibold text-syngh-gold">{success.plan}</span></div>
            <div className="flex justify-between"><span className="text-syngh-text-muted">Payment Type</span><span className="font-semibold text-syngh-text">{paymentType === "monthly" ? "Monthly Recurring" : "One-Time"}</span></div>
            <div className="flex justify-between"><span className="text-syngh-text-muted">New Expiry Date</span><span className="font-bold text-syngh-text">{success.newExpiry}</span></div>
            <div className="flex justify-between"><span className="text-syngh-text-muted">Invoice</span><span className="font-mono text-syngh-gold text-xs">{success.invoiceNo}</span></div>
            <div className="flex justify-between"><span className="text-syngh-text-muted">Amount Paid</span><span className="font-bold text-syngh-success">{formatPeso(amountPaid)}</span></div>
            {paymentType === "monthly" && (
              <>
                <div className="flex justify-between"><span className="text-syngh-text-muted">Remaining Payments</span><span className="font-medium text-syngh-text">{monthlyPayments - 1} more</span></div>
                <div className="flex justify-between"><span className="text-syngh-text-muted">Recurring Status</span><span className="font-semibold text-emerald-600">Active</span></div>
              </>
            )}
          </div>
          <button onClick={closeModal} className="syngh-btn-primary px-8 py-2.5 text-sm">Done</button>
        </div>
      </ModalWrapper>
    );
  }

  return (
    <ModalWrapper title="Renew Membership" icon="ri-refresh-line" maxWidth="max-w-2xl">
      <div className="space-y-4">
        {/* Blocked warning */}
        {isBlocked && (
          <div className="rounded-xl p-4 flex items-start gap-3" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <i className="ri-forbid-line text-red-500 text-lg flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-600">Blocked Member</p>
              <p className="text-xs text-red-500 mt-0.5">This member is currently blocked. Renewal is not allowed.</p>
            </div>
          </div>
        )}

        {/* Member Selector */}
        {!preSelectedMember && (
          <div className="rounded-xl p-4 border" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide">
              <i className="ri-user-search-line" /> Select Member
            </h3>
            <Field label="Member" required error={errors.member}>
              <select className={inputCls(errors.member)} value={selectedMemberId} onChange={(e) => handleMemberChange(e.target.value)}>
                <option value="">Choose a member...</option>
                {membersStore.filter((m) => m.membershipStatus !== "blocked").sort((a, b) => a.name.localeCompare(b.name)).map((m) => (
                  <option key={m.id} value={m.id}>{m.name} — {m.id} — {m.plan} — {m.membershipStatus}</option>
                ))}
              </select>
            </Field>
          </div>
        )}

        {/* Member Info Card */}
        {activeMember && (
          <div className="rounded-xl p-4 border" style={{ background: "linear-gradient(135deg, rgba(212,175,55,0.06) 0%, rgba(212,175,55,0.02) 100%)", border: "1px solid rgba(212,175,55,0.2)" }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
                {activeMember.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-syngh-text">{activeMember.name}</p>
                <p className="text-xs text-syngh-text-muted">{activeMember.id} &middot; {activeMember.mobile}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {[
                { label: "Current Plan", value: activeMember.plan, cls: "text-syngh-gold" },
                { label: "Status", value: activeMember.membershipStatus, cls: isBlocked ? "text-red-500" : isExpired ? "text-red-400" : "text-green-500" },
                { label: "Expiry", value: activeMember.expiryDate, cls: "text-syngh-text" },
                { label: "Days Left", value: String(activeMember.daysLeft), cls: activeMember.daysLeft <= 0 ? "text-red-500" : activeMember.daysLeft <= 30 ? "text-amber-500" : "text-green-500" },
              ].map(({ label, value, cls }) => (
                <div key={label} className="rounded-lg p-2 text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                  <p className="text-syngh-text-muted">{label}</p>
                  <p className={`font-bold mt-0.5 capitalize ${cls}`}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No member selected */}
        {!activeMember && (
          <div className="rounded-xl p-6 text-center border" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
            <i className="ri-user-search-line text-3xl mb-2" style={{ color: "var(--syngh-text-muted)" }} />
            <p className="text-sm text-syngh-text-muted">Select a member above to see their details and renewal options.</p>
          </div>
        )}

        {isActive && (
          <div className="rounded-xl p-3 flex items-start gap-2.5" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.2)" }}>
            <i className="ri-information-line text-green-500 text-base flex-shrink-0 mt-0.5" />
            <p className="text-xs text-green-600"><strong>Active Member:</strong> New membership starts the day after current expiry ({addOneDay(activeMember?.expiryDate || today)}).</p>
          </div>
        )}

        {isExpired && (
          <div className="rounded-xl p-3 flex items-start gap-2.5" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)" }}>
            <i className="ri-information-line text-amber-500 text-base flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-600"><strong>Expired Member:</strong> Select the renewal start date below.</p>
          </div>
        )}

        {/* Plan + Dates */}
        <div className="rounded-xl p-4 border" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", opacity: activeMember ? 1 : 0.6, pointerEvents: activeMember ? "auto" : "none" }}>
          <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-vip-crown-line" /> Plan Selection</h3>
          <Field label="Select Plan" required error={errors.plan}>
            <select className={inputCls(errors.plan)} value={selectedPlan} onChange={(e) => handlePlanChange(e.target.value)}>
              {membershipPlans.map((p) => <option key={p.name} value={p.name}>{p.name} — {p.duration}</option>)}
            </select>
          </Field>
          {selMp && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
              {[
                { label: "Duration", value: selMp.duration },
                { label: "One-Time Price", value: formatPeso(oneTimeFinal) },
                { label: "Monthly", value: hasMonthly ? `${formatPeso(monthlyAmount)}/mo` : "N/A" },
                { label: "Freezable", value: selPm?.freezeSettings?.freezable ? `Yes` : "No" },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-lg p-2 text-center" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                  <p className="text-[10px] text-syngh-text-muted">{label}</p>
                  <p className="text-xs font-semibold text-syngh-text mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Renewal Dates */}
        <div className="rounded-xl p-4 border" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", opacity: activeMember ? 1 : 0.6, pointerEvents: activeMember ? "auto" : "none" }}>
          <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-calendar-line" /> Renewal Dates</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={isExpired ? "Renewal Start Date" : "Start Date (Auto)"} error={errors.startDate}>
              <input type="date" className={inputCls(errors.startDate)} value={startDate} readOnly={!isExpired} onChange={(e) => isExpired && handleStartDateChange(e.target.value)} style={!isExpired ? { opacity: 0.7 } : {}} />
            </Field>
            <Field label="New Expiry Date" error={errors.expiryDate}>
              <input type="date" className={inputCls(errors.expiryDate)} value={expiryDate} readOnly style={{ opacity: 0.7 }} />
            </Field>
          </div>
        </div>

        {/* Payment Type Selection */}
        {activeMember && (
          <div className="rounded-xl p-4 border" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-coins-line" /> Payment Type</h3>
            <div className="grid grid-cols-1 gap-3">
              {hasMonthly && (
                <button
                  type="button"
                  onClick={() => handlePaymentTypeChange("monthly")}
                  className="flex items-start gap-3 px-4 py-3 rounded-xl text-left transition-all cursor-pointer"
                  style={{ background: paymentType === "monthly" ? "rgba(212,175,55,0.08)" : "var(--syngh-bg)", border: paymentType === "monthly" ? "2px solid rgba(212,175,55,0.4)" : "1px solid var(--syngh-border)" }}
                >
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.2)" }}>
                    <i className="ri-calendar-line text-lg" style={{ color: "#B8960B" }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-syngh-text">Pay Monthly (Recurring)</p>
                      {paymentType === "monthly" && <i className="ri-check-line" style={{ color: "#B8960B" }} />}
                    </div>
                    <p className="text-base font-bold" style={{ color: "#B8960B" }}>{formatPeso(monthlyAmount)} <span className="text-xs font-normal text-syngh-text-muted">/ month</span></p>
                    <p className="text-xs text-syngh-text-muted">{monthlyPayments} payments &middot; Total {formatPeso(monthlyAmount * monthlyPayments)}</p>
                    <p className="text-xs mt-1 text-amber-500 font-medium"><i className="ri-bank-card-line mr-1" />Credit Card only &middot; Auto-billed monthly</p>
                  </div>
                </button>
              )}
              {hasOneTime && (
                <button
                  type="button"
                  onClick={() => handlePaymentTypeChange("onetime")}
                  className="flex items-start gap-3 px-4 py-3 rounded-xl text-left transition-all cursor-pointer"
                  style={{ background: paymentType === "onetime" ? "rgba(212,175,55,0.08)" : "var(--syngh-bg)", border: paymentType === "onetime" ? "2px solid rgba(212,175,55,0.4)" : "1px solid var(--syngh-border)" }}
                >
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.2)" }}>
                    <i className="ri-money-cny-circle-line text-lg" style={{ color: "#B8960B" }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-syngh-text">Pay One-Time</p>
                      {paymentType === "onetime" && <i className="ri-check-line" style={{ color: "#B8960B" }} />}
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-base font-bold text-syngh-text">{formatPeso(oneTimeFinal)}</p>
                      {oneTimeDiscount > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-emerald-700 bg-emerald-50 border border-emerald-200">Save {oneTimeDiscount}%</span>}
                    </div>
                    {oneTimeDiscount > 0 && <p className="text-xs line-through text-syngh-text-muted">{formatPeso(oneTimeRegular)}</p>}
                    <p className="text-xs text-syngh-text-muted mt-0.5">Cash &middot; GCash &middot; Maya &middot; Card &middot; Bank Transfer</p>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Payment Method */}
        {activeMember && (
          <div className="rounded-xl p-4 border" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-syngh-gold flex items-center gap-2 uppercase tracking-wide"><i className="ri-wallet-line" /> Payment Method</h3>
              {paymentType === "monthly" && (
                <span className="text-[10px] px-2 py-1 rounded-lg text-amber-500" style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)" }}>
                  <i className="ri-lock-line mr-1" />Recurring requires Credit Card
                </span>
              )}
            </div>
            <div className="space-y-2">
              {availableMethods.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMode(method)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer"
                  style={{ background: paymentMode === method ? "rgba(212,175,55,0.06)" : "var(--syngh-bg)", border: paymentMode === method ? "2px solid rgba(212,175,55,0.3)" : "1px solid var(--syngh-border)" }}
                >
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg" style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.15)" }}>
                    <i className={`${method === "GCash" ? "ri-wallet-3-line" : method === "Maya" ? "ri-bank-card-line" : method === "Credit Card" || method === "Card" ? "ri-mastercard-line" : method === "Cash" ? "ri-cash-line" : "ri-bank-line"} text-sm`} style={{ color: "#B8960B" }} />
                  </div>
                  <span className="text-sm font-medium text-syngh-text flex-1">{method}</span>
                  <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ border: paymentMode === method ? "2px solid #D4AF37" : "2px solid var(--syngh-border)" }}>
                    {paymentMode === method && <div className="w-2 h-2 rounded-full" style={{ background: "#D4AF37" }} />}
                  </div>
                </button>
              ))}
            </div>
            {(paymentMode === "Cash" || paymentMode === "Bank Transfer") && (
              <div className="mt-3 flex items-start gap-3 p-3 rounded-xl" style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.25)" }}>
                <i className="ri-alarm-warning-line text-amber-500 text-lg flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-500">Membership will activate only after payment is verified by staff.</p>
              </div>
            )}
          </div>
        )}

        {/* Discount + Notes */}
        {activeMember && (
          <div className="rounded-xl p-4 border" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
            <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-price-tag-3-line" /> Pricing & Notes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg p-3 border" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-text-muted mb-0.5">Amount Due</p>
                <p className="text-lg font-bold" style={{ color: "#B8960B" }}>{formatPeso(baseAmount)}</p>
                <p className="text-xs text-syngh-text-muted">{paymentType === "monthly" ? `Monthly: ${formatPeso(monthlyAmount)} / month` : "One-time full payment"}</p>
              </div>
              <Field label="Admin Discount (PHP)">
                <input type="number" className={inputCls()} value={discount} min={0} max={baseAmount} onChange={(e) => { const v = Math.min(parseFloat(e.target.value) || 0, baseAmount); setDiscount(v); setAmountPaid(Math.max(0, baseAmount - v)); }} />
              </Field>
              {discount > 0 && (
                <div className="sm:col-span-2">
                  <Field label="Discount Reason">
                    <input className={inputCls()} value={discountReason} onChange={(e) => setDiscountReason(e.target.value)} placeholder="e.g. Loyalty, promo..." />
                  </Field>
                </div>
              )}
              <Field label="Payment Date">
                <input type="date" className={inputCls()} value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
              </Field>
              <Field label="Reference Number">
                <input className={inputCls()} value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} placeholder="Ref / transaction no." />
              </Field>
              <Field label="Processed By">
                <input className={inputCls()} value={renewedBy} readOnly style={{ opacity: 0.7 }} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Notes">
                  <textarea className={inputCls()} rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." />
                </Field>
              </div>
            </div>
            {/* Summary */}
            <div className="mt-3 rounded-lg p-3 border" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
              <div className="flex justify-between text-sm mb-1"><span className="text-syngh-text-muted">Base Amount</span><span className="text-syngh-text">{formatPeso(baseAmount)}</span></div>
              {discount > 0 && <div className="flex justify-between text-sm mb-1"><span className="text-syngh-text-muted">Discount</span><span className="text-green-500">- {formatPeso(discount)}</span></div>}
              <div className="flex justify-between text-sm font-bold border-t pt-1" style={{ borderColor: "var(--syngh-border)" }}>
                <span className="text-syngh-text">Net Amount</span>
                <span className="text-syngh-gold text-base">{formatPeso(netAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-syngh-border">
        <button onClick={closeModal} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
        <button
          onClick={handleSubmit}
          disabled={submitting || isBlocked === true || !activeMember}
          className="px-5 py-2.5 text-sm font-semibold rounded-lg disabled:opacity-60 flex items-center gap-2 text-white whitespace-nowrap"
          style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)", boxShadow: "0 2px 12px rgba(212,175,55,0.3)" }}
        >
          {submitting ? <><i className="ri-loader-4-line animate-spin" /> Processing...</> : <><i className="ri-refresh-line" /> Renew Membership</>}
        </button>
      </div>
    </ModalWrapper>
  );
}

// ─── Global Shared Modals Renderer ───────────────────────────────────────────

export function SharedModalsRenderer() {
  const { activeModal } = useSharedModals();
  return (
    <>
      <SharedToasts />
      {activeModal === "add-member" && <AddMemberModal />}
      {activeModal === "add-enquiry" && <AddEnquiryModal />}
      {activeModal === "add-expense" && <AddExpenseModal />}
      {activeModal === "create-invoice" && <CreateInvoiceModal />}
      {activeModal === "receive-payment" && <ReceivePaymentModal />}
      {activeModal === "sell-product" && <SellProductModal />}
      {activeModal === "assign-workout" && <AssignWorkoutModal />}
      {activeModal === "assign-diet" && <AssignDietModal />}
      {activeModal === "renew-membership" && <RenewMembershipModal />}
      <CrmModalsRenderer />
    </>
  );
}

// ─── Shared sub-components ────────────────────────────────────────────────────

export function ModalWrapper({
  title,
  icon,
  children,
  maxWidth = "max-w-2xl",
}: {
  title: string;
  icon: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  const { closeModal } = useSharedModals();
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto"
      style={{ background: "var(--syngh-overlay)", backdropFilter: "blur(4px)" } as React.CSSProperties}
    >
      <div className={`syngh-modal w-full ${maxWidth} my-6`}>
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{ borderBottom: "1px solid var(--syngh-border)" } as React.CSSProperties}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B8960B] text-white shadow-md">
              <i className={`${icon} text-lg`} />
            </div>
            <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>{title}</h2>
          </div>
          <button onClick={closeModal} className="syngh-btn-icon">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--syngh-text)" }}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export function ModalFooter({ onCancel, onConfirm, confirmLabel, loading }: { onCancel: () => void; onConfirm: () => void; confirmLabel: string; loading?: boolean }) {
  return (
    <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-syngh-border">
      <button onClick={onCancel} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
      <button onClick={onConfirm} disabled={loading} className="syngh-btn-primary px-5 py-2 text-sm disabled:opacity-60 flex items-center gap-2">
        {loading ? <><i className="ri-loader-4-line animate-spin" />Saving...</> : confirmLabel}
      </button>
    </div>
  );
}

export const inputCls = (error?: string) =>
  `syngh-input-3d w-full px-4 py-2.5 text-sm ${error ? "border-red-400" : ""}`;

import { ReactNode } from "react";