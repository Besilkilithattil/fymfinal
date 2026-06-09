import { useState } from "react";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import { pipelineStages, staffList, crmTemplates } from "@/mocks/crm";
import { useMasterData } from "@/contexts/MasterDataContext";
import { ModalWrapper, Field, ModalFooter, inputCls } from "@/components/feature/SharedModals";

const CURRENT_USER = "Admin";

// ─── Add Follow-Up Modal ───────────────────────────────────────────────────

function AddFollowUpModal() {
  const { closeModal, modalContext, crmLeadsStore, addFollowUp, showToast } = useSharedModals();
  const leadId = modalContext.leadId as string;
  const lead = crmLeadsStore.find((l) => l.id === leadId);

  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    type: "Call",
    notes: "",
    nextFollowUpDate: "",
    temperature: "Warm",
    stage: lead?.stage || "new",
    assignedStaff: lead?.assignedStaff || "Admin",
    attachment: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!form.notes.trim()) { showToast("Notes are required.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      addFollowUp({
        leadId,
        date: form.date,
        type: form.type,
        notes: form.notes,
        nextFollowUpDate: form.nextFollowUpDate,
        temperature: form.temperature,
        stage: form.stage,
        assignedStaff: form.assignedStaff,
        attachment: form.attachment,
        createdBy: CURRENT_USER,
      });
      showToast("Follow-up added successfully.");
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Add Follow-Up" icon="ri-calendar-check-line" maxWidth="max-w-lg">
      {lead && (
        <div className="mb-4 rounded-xl p-3 border bg-syngh-bg border-syngh-border">
          <p className="text-sm font-semibold text-syngh-text">{lead.name}</p>
          <p className="text-xs text-syngh-text-muted">{lead.mobile} &middot; {lead.city}</p>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Follow-up Date" required>
          <input type="date" className={inputCls()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </Field>
        <Field label="Type" required>
          <select className={inputCls()} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {["Call","WhatsApp","Email","App Notification","Walk-in"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Next Follow-up Date">
          <input type="date" className={inputCls()} value={form.nextFollowUpDate} onChange={(e) => setForm({ ...form, nextFollowUpDate: e.target.value })} />
        </Field>
        <Field label="Lead Temperature">
          <select className={inputCls()} value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })}>
            <option>Hot</option><option>Warm</option><option>Cold</option>
          </select>
        </Field>
        <Field label="Stage">
          <select className={inputCls()} value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
            {pipelineStages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </Field>
        <Field label="Assigned Staff">
          <select className={inputCls()} value={form.assignedStaff} onChange={(e) => setForm({ ...form, assignedStaff: e.target.value })}>
            {staffList.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Discussion Notes" required>
            <textarea className={inputCls()} rows={4} maxLength={500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Enter discussion notes..." />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Attachment">
            <input className={inputCls()} value={form.attachment} onChange={(e) => setForm({ ...form, attachment: e.target.value })} placeholder="File name or URL (optional)" />
          </Field>
        </div>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Add Follow-Up" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Change Stage Modal ────────────────────────────────────────────────────

function ChangeStageModal() {
  const { closeModal, modalContext, crmLeadsStore, updateLead, addStageHistory, showToast } = useSharedModals();
  const { getValues } = useMasterData();
  const inquiryTypes = getValues("Inquiry Type");
  const leadSources = getValues("Lead Source");
  const leadId = modalContext.leadId as string;
  const lead = crmLeadsStore.find((l) => l.id === leadId);

  const [form, setForm] = useState({
    stage: lead?.stage || "new",
    inquiryType: lead?.inquiryType || "Membership",
    interestedIn: lead?.interestedIn || "",
    source: lead?.source || "",
    assignedStaff: lead?.assignedStaff || "Admin",
    nextFollowUp: lead?.nextFollowUp || "",
    status: lead?.status || "active",
    reason: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!form.reason.trim()) { showToast("Reason is required.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      if (lead) {
        addStageHistory({
          leadId,
          oldStage: lead.stage,
          newStage: form.stage,
          oldAssignedStaff: lead.assignedStaff,
          newAssignedStaff: form.assignedStaff,
          oldInquiryType: lead.inquiryType,
          newInquiryType: form.inquiryType,
          oldInterestedIn: lead.interestedIn,
          newInterestedIn: form.interestedIn,
          oldSource: lead.source,
          newSource: form.source,
          changedBy: CURRENT_USER,
          reason: form.reason,
        });
        updateLead(leadId, {
          stage: form.stage,
          inquiryType: form.inquiryType,
          interestedIn: form.interestedIn,
          source: form.source,
          assignedStaff: form.assignedStaff,
          nextFollowUp: form.nextFollowUp,
          status: form.status,
        });
      }
      showToast("Lead updated successfully.");
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Change Lead Details" icon="ri-exchange-line" maxWidth="max-w-lg">
      {lead && (
        <div className="mb-4 rounded-xl p-3 border bg-syngh-bg border-syngh-border">
          <p className="text-sm font-semibold text-syngh-text">{lead.name}</p>
          <p className="text-xs text-syngh-text-muted">Current Stage: {pipelineStages.find((s) => s.id === lead.stage)?.label || lead.stage}</p>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="New Stage" required>
          <select className={inputCls()} value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
            {pipelineStages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className={inputCls()} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option>active</option><option>blocked</option><option>inactive</option>
          </select>
        </Field>
        <Field label="Inquiry Type">
          <select className={inputCls()} value={form.inquiryType} onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}>
            {inquiryTypes.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Interested In">
          <select className={inputCls()} value={form.interestedIn} onChange={(e) => setForm({ ...form, interestedIn: e.target.value })}>
            {["Basic","Standard","Premium","VIP","PT Subscription","GroupX"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Source">
          <select className={inputCls()} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
            {leadSources.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Assigned Staff">
          <select className={inputCls()} value={form.assignedStaff} onChange={(e) => setForm({ ...form, assignedStaff: e.target.value })}>
            {staffList.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Next Follow-up Date">
          <input type="date" className={inputCls()} value={form.nextFollowUp} onChange={(e) => setForm({ ...form, nextFollowUp: e.target.value })} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Reason for Change" required>
            <textarea className={inputCls()} rows={3} maxLength={500} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Why is this change being made?" />
          </Field>
        </div>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Save Changes" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Send Communication Modal ─────────────────────────────────────────────

function SendCommunicationModal() {
  const { closeModal, modalContext, crmLeadsStore, addCommunication, showToast } = useSharedModals();
  const leadId = modalContext.leadId as string;
  const lead = crmLeadsStore.find((l) => l.id === leadId);

  const [form, setForm] = useState({
    channel: "Email",
    template: "",
    subject: "",
    message: "",
    schedule: "now",
    scheduleDate: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleTemplateChange = (templateName: string) => {
    const tpl = crmTemplates.find((t) => t.name === templateName);
    if (tpl) {
      setForm({
        ...form,
        template: templateName,
        channel: tpl.channel,
        subject: tpl.subject,
        message: tpl.body.replace(/\{\{name\}\}/g, lead?.name || "").replace(/\{\{plan\}\}/g, lead?.interestedIn || "").replace(/\{\{date\}\}/g, new Date().toISOString().split("T")[0]),
      });
    } else {
      setForm({ ...form, template: templateName });
    }
  };

  const handleSubmit = () => {
    if (!form.message.trim()) { showToast("Message is required.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      addCommunication({
        leadId,
        channel: form.channel,
        subject: form.subject,
        message: form.message,
        sentBy: CURRENT_USER,
        deliveryStatus: "Delivered",
        template: form.template,
      });
      showToast(`${form.channel} sent to ${lead?.name || "lead"}.`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Send Communication" icon="ri-send-plane-line" maxWidth="max-w-lg">
      {lead && (
        <div className="mb-4 rounded-xl p-3 border bg-syngh-bg border-syngh-border">
          <p className="text-sm font-semibold text-syngh-text">{lead.name}</p>
          <p className="text-xs text-syngh-text-muted">{lead.mobile} &middot; {lead.email}</p>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4">
        <Field label="Channel" required>
          <div className="flex flex-wrap gap-2">
            {["Email","App Notification","WhatsApp","SMS"].map((c) => (
              <button
                key={c}
                onClick={() => setForm({ ...form, channel: c })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap ${form.channel === c ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-syngh-bg text-syngh-text-muted border-syngh-border hover:text-syngh-text"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Template">
          <select className={inputCls()} value={form.template} onChange={(e) => handleTemplateChange(e.target.value)}>
            <option value="">Select template (optional)</option>
            {crmTemplates.map((t) => <option key={t.id} value={t.name}>{t.name} ({t.channel})</option>)}
          </select>
        </Field>
        {(form.channel === "Email" || form.channel === "App Notification") && (
          <Field label="Subject">
            <input className={inputCls()} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Subject line..." />
          </Field>
        )}
        <Field label="Message" required>
          <textarea className={inputCls()} rows={5} maxLength={500} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Enter your message..." />
        </Field>
        <Field label="Send Timing">
          <div className="flex flex-wrap gap-2">
            {["now","later"].map((s) => (
              <button
                key={s}
                onClick={() => setForm({ ...form, schedule: s })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap ${form.schedule === s ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-syngh-bg text-syngh-text-muted border-syngh-border hover:text-syngh-text"}`}
              >
                {s === "now" ? "Send Now" : "Schedule Later"}
              </button>
            ))}
          </div>
        </Field>
        {form.schedule === "later" && (
          <Field label="Schedule Date & Time">
            <input type="datetime-local" className={inputCls()} value={form.scheduleDate} onChange={(e) => setForm({ ...form, scheduleDate: e.target.value })} />
          </Field>
        )}
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel={form.schedule === "now" ? "Send Now" : "Schedule"} loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Bulk Communication Modal ───────────────────────────────────────────────

function BulkCommunicationModal() {
  const { closeModal, crmLeadsStore, bulkCommunicate, showToast } = useSharedModals();
  const { getValues } = useMasterData();
  const inquiryTypes = getValues("Inquiry Type");
  const leadSources = getValues("Lead Source");

  const [filters, setFilters] = useState({
    inquiryType: "",
    stage: "",
    source: "",
    assignedStaff: "",
    city: "",
    status: "",
  });
  const [form, setForm] = useState({
    channel: "Email",
    template: "",
    subject: "",
    message: "",
    schedule: "now",
  });
  const [submitting, setSubmitting] = useState(false);

  const filteredLeads = crmLeadsStore.filter((lead) => {
    if (filters.inquiryType && lead.inquiryType !== filters.inquiryType) return false;
    if (filters.stage && lead.stage !== filters.stage) return false;
    if (filters.source && lead.source !== filters.source) return false;
    if (filters.assignedStaff && lead.assignedStaff !== filters.assignedStaff) return false;
    if (filters.city && lead.city !== filters.city) return false;
    if (filters.status && lead.status !== filters.status) return false;
    return true;
  });

  const handleTemplateChange = (templateName: string) => {
    const tpl = crmTemplates.find((t) => t.name === templateName);
    if (tpl) {
      setForm({
        ...form,
        template: templateName,
        channel: tpl.channel,
        subject: tpl.subject,
        message: tpl.body,
      });
    } else {
      setForm({ ...form, template: templateName });
    }
  };

  const handleSubmit = () => {
    if (filteredLeads.length === 0) { showToast("No leads match the selected filters.", "error"); return; }
    if (!form.message.trim()) { showToast("Message is required.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      bulkCommunicate(
        filteredLeads.map((l) => l.id),
        {
          channel: form.channel,
          subject: form.subject,
          message: form.message,
          sentBy: CURRENT_USER,
          template: form.template,
        }
      );
      showToast(`Bulk ${form.channel} sent to ${filteredLeads.length} leads.`);
      setSubmitting(false);
      closeModal();
    }, 800);
  };

  return (
    <ModalWrapper title="Bulk Communication" icon="ri-mail-send-line" maxWidth="max-w-2xl">
      <div className="space-y-4">
        {/* Filters */}
        <div className="rounded-xl p-4 border bg-syngh-bg border-syngh-border">
          <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-filter-3-line" /> Filters</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Inquiry Type">
              <select className={inputCls()} value={filters.inquiryType} onChange={(e) => setFilters({ ...filters, inquiryType: e.target.value })}>
                <option value="">All</option>
                {inquiryTypes.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Stage">
              <select className={inputCls()} value={filters.stage} onChange={(e) => setFilters({ ...filters, stage: e.target.value })}>
                <option value="">All</option>
                {pipelineStages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="Source">
              <select className={inputCls()} value={filters.source} onChange={(e) => setFilters({ ...filters, source: e.target.value })}>
                <option value="">All</option>
                {leadSources.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Assigned Staff">
              <select className={inputCls()} value={filters.assignedStaff} onChange={(e) => setFilters({ ...filters, assignedStaff: e.target.value })}>
                <option value="">All</option>
                {staffList.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="City">
              <select className={inputCls()} value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })}>
                <option value="">All</option>
                {[...new Set(crmLeadsStore.map((l) => l.city))].map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select className={inputCls()} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
          </div>
          <div className="mt-3 px-3 py-2 rounded-lg bg-syngh-gold/5 border border-syngh-gold/20">
            <p className="text-xs font-medium text-syngh-gold">{filteredLeads.length} leads will receive this message</p>
          </div>
        </div>

        {/* Message */}
        <div className="rounded-xl p-4 border bg-syngh-bg border-syngh-border">
          <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-message-3-line" /> Message</h3>
          <div className="grid grid-cols-1 gap-3">
            <Field label="Channel" required>
              <div className="flex flex-wrap gap-2">
                {["Email","App Notification","WhatsApp","SMS"].map((c) => (
                  <button
                    key={c}
                    onClick={() => setForm({ ...form, channel: c })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap ${form.channel === c ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/30" : "bg-syngh-bg text-syngh-text-muted border-syngh-border hover:text-syngh-text"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Template">
              <select className={inputCls()} value={form.template} onChange={(e) => handleTemplateChange(e.target.value)}>
                <option value="">Select template (optional)</option>
                {crmTemplates.map((t) => <option key={t.id} value={t.name}>{t.name} ({t.channel})</option>)}
              </select>
            </Field>
            {(form.channel === "Email" || form.channel === "App Notification") && (
              <Field label="Subject">
                <input className={inputCls()} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Subject line..." />
              </Field>
            )}
            <Field label="Message" required>
              <textarea className={inputCls()} rows={5} maxLength={500} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Enter your message..." />
            </Field>
          </div>
        </div>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel={`Send to ${filteredLeads.length} Leads`} loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Add Lead Note Modal ───────────────────────────────────────────────────

function AddLeadNoteModal() {
  const { closeModal, modalContext, crmLeadsStore, addLeadNote, showToast } = useSharedModals();
  const leadId = modalContext.leadId as string;
  const lead = crmLeadsStore.find((l) => l.id === leadId);

  const [form, setForm] = useState({
    content: "",
    category: "General",
    isImportant: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!form.content.trim()) { showToast("Note content is required.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      addLeadNote({
        leadId,
        content: form.content,
        category: form.category,
        isImportant: form.isImportant,
        createdBy: CURRENT_USER,
      });
      showToast("Note added successfully.");
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Add Note" icon="ri-sticky-note-line" maxWidth="max-w-lg">
      {lead && (
        <div className="mb-4 rounded-xl p-3 border bg-syngh-bg border-syngh-border">
          <p className="text-sm font-semibold text-syngh-text">{lead.name}</p>
          <p className="text-xs text-syngh-text-muted">{lead.mobile}</p>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4">
        <Field label="Category">
          <select className={inputCls()} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["General","Trial","Upsell","Lost","Referral","Marketing","Scheduling","Payment","Special Instruction"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Note" required>
          <textarea className={inputCls()} rows={5} maxLength={500} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Enter note..." />
        </Field>
        <label className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border cursor-pointer">
          <input type="checkbox" className="w-4 h-4 accent-[#D4AF37]" checked={form.isImportant} onChange={(e) => setForm({ ...form, isImportant: e.target.checked })} />
          <span className="text-sm text-syngh-text font-medium">Mark as Important</span>
        </label>
      </div>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Add Note" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Convert Lead to Member Modal ──────────────────────────────────────────

function ConvertLeadModal() {
  const { closeModal, modalContext, crmLeadsStore, convertLeadToMember, showToast } = useSharedModals();
  const leadId = modalContext.leadId as string;
  const lead = crmLeadsStore.find((l) => l.id === leadId);

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    fullName: lead?.name || "",
    mobile: lead?.mobile || "",
    email: lead?.email || "",
    gender: "Male",
    dob: "",
    city: lead?.city || "",
    plan: lead?.interestedIn || "Basic",
    trainer: "",
    startDate: today,
    expiryDate: "",
    totalAmount: "",
    discount: "0",
    paid: "",
    due: "0",
    paymentMode: "Cash",
    weight: "",
    height: "",
    goal: "Fitness",
    fitnessLevel: "Beginner",
    emergencyName: "",
    emergencyMobile: "",
    address: "",
    notes: lead?.notes || "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (field: string, value: string) => {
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
  };

  const handleSubmit = () => {
    if (!form.fullName.trim() || !form.mobile.trim()) {
      showToast("Name and mobile are required.", "error");
      return;
    }
    if (!form.startDate || !form.expiryDate) {
      showToast("Start date and expiry date are required.", "error");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      const expiry = new Date(form.expiryDate);
      const now = new Date();
      const daysLeft = Math.max(0, Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
      const newMember = convertLeadToMember(
        leadId,
        {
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
          address: form.address,
          emergencyContact: `${form.emergencyName} — ${form.emergencyMobile}`,
          notes: form.notes,
        },
        CURRENT_USER
      );
      setSubmitting(false);
      if (newMember) {
        setSuccess(true);
        showToast(`${lead?.name} converted to member ${newMember.id}`);
        setTimeout(() => { closeModal(); setSuccess(false); }, 1800);
      }
    }, 800);
  };

  if (success) {
    return (
      <ModalWrapper title="Lead Converted" icon="ri-checkbox-circle-line" maxWidth="max-w-md">
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="w-16 h-16 rounded-full bg-green-100 border border-green-200 flex items-center justify-center">
            <i className="ri-check-line text-green-600 text-2xl" />
          </div>
          <p className="text-base font-semibold text-syngh-text">Lead Converted to Member!</p>
          <p className="text-sm text-syngh-text-muted">{lead?.name} is now a member.</p>
        </div>
      </ModalWrapper>
    );
  }

  return (
    <ModalWrapper title="Convert Lead to Member" icon="ri-user-add-line" maxWidth="max-w-2xl">
      {lead && (
        <div className="mb-4 rounded-xl p-3 border bg-syngh-bg border-syngh-border">
          <p className="text-sm font-semibold text-syngh-text">{lead.name}</p>
          <p className="text-xs text-syngh-text-muted">{lead.mobile} &middot; {lead.email} &middot; {lead.city}</p>
        </div>
      )}
      <div className="space-y-4">
        <div className="flex gap-1 mb-2 bg-syngh-bg rounded-lg p-1">
          {["Personal Info", "Membership", "Payment"].map((s, i) => (
            <div key={s} className="flex-1 py-2 rounded-md text-xs font-medium text-center whitespace-nowrap bg-white text-syngh-gold shadow-sm border border-syngh-border">
              {i + 1}. {s}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full Name" required>
            <input className={inputCls()} value={form.fullName} onChange={(e) => handleChange("fullName", e.target.value)} placeholder="Full name" />
          </Field>
          <Field label="Mobile" required>
            <input className={inputCls()} value={form.mobile} onChange={(e) => handleChange("mobile", e.target.value)} placeholder="0917XXXXXXX" />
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
          <Field label="City">
            <input className={inputCls()} value={form.city} onChange={(e) => handleChange("city", e.target.value)} placeholder="City" />
          </Field>
          <Field label="Address">
            <input className={inputCls()} value={form.address} onChange={(e) => handleChange("address", e.target.value)} placeholder="Full address" />
          </Field>
          <Field label="Emergency Contact Name">
            <input className={inputCls()} value={form.emergencyName} onChange={(e) => handleChange("emergencyName", e.target.value)} placeholder="Contact name" />
          </Field>
          <Field label="Emergency Contact Mobile">
            <input className={inputCls()} value={form.emergencyMobile} onChange={(e) => handleChange("emergencyMobile", e.target.value)} placeholder="0917XXXXXXX" />
          </Field>
        </div>

        <div className="border-t border-syngh-border pt-4">
          <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-vip-crown-line" /> Membership Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Plan">
              <select className={inputCls()} value={form.plan} onChange={(e) => handleChange("plan", e.target.value)}>
                {["Basic","Standard","Premium","VIP","PT Subscription","GroupX"].map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Trainer">
              <select className={inputCls()} value={form.trainer} onChange={(e) => handleChange("trainer", e.target.value)}>
                <option value="">None</option><option>Coach Mark</option><option>Coach Lisa</option>
              </select>
            </Field>
            <Field label="Start Date" required>
              <input type="date" className={inputCls()} value={form.startDate} onChange={(e) => handleChange("startDate", e.target.value)} />
            </Field>
            <Field label="Expiry Date" required>
              <input type="date" className={inputCls()} value={form.expiryDate} onChange={(e) => handleChange("expiryDate", e.target.value)} />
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
        </div>

        <div className="border-t border-syngh-border pt-4">
          <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-wallet-line" /> Payment</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Total Amount" required>
              <input type="number" className={inputCls()} value={form.totalAmount} onChange={(e) => handleChange("totalAmount", e.target.value)} placeholder="0" />
            </Field>
            <Field label="Discount">
              <input type="number" className={inputCls()} value={form.discount} onChange={(e) => handleChange("discount", e.target.value)} placeholder="0" />
            </Field>
            <Field label="Amount Paid" required>
              <input type="number" className={inputCls()} value={form.paid} onChange={(e) => handleChange("paid", e.target.value)} placeholder="0" />
            </Field>
            <Field label="Due Amount">
              <input type="number" className={inputCls()} value={form.due} readOnly style={{ color: parseFloat(form.due) > 0 ? "#EF4444" : undefined }} />
            </Field>
            <Field label="Payment Mode">
              <select className={inputCls()} value={form.paymentMode} onChange={(e) => handleChange("paymentMode", e.target.value)}>
                <option>Cash</option><option>GCash</option><option>Maya</option><option>Card</option><option>Bank Transfer</option>
              </select>
            </Field>
          </div>
        </div>

        <div className="border-t border-syngh-border pt-4">
          <h3 className="text-xs font-semibold text-syngh-gold mb-3 flex items-center gap-2 uppercase tracking-wide"><i className="ri-heart-pulse-line" /> Health</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Weight (kg)">
              <input type="number" className={inputCls()} value={form.weight} onChange={(e) => handleChange("weight", e.target.value)} placeholder="0" />
            </Field>
            <Field label="Height (cm)">
              <input type="number" className={inputCls()} value={form.height} onChange={(e) => handleChange("height", e.target.value)} placeholder="0" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Notes">
                <textarea className={inputCls()} rows={3} maxLength={500} value={form.notes} onChange={(e) => handleChange("notes", e.target.value)} placeholder="Any notes..." />
              </Field>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-syngh-border">
        <button onClick={closeModal} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
        <button onClick={handleSubmit} disabled={submitting} className="syngh-btn-primary px-5 py-2 text-sm disabled:opacity-60 flex items-center gap-2">
          {submitting ? <><i className="ri-loader-4-line animate-spin" /> Converting...</> : <><i className="ri-user-add-line" /> Convert to Member</>}
        </button>
      </div>
    </ModalWrapper>
  );
}

// ─── Bulk Assign Staff Modal ───────────────────────────────────────────────

function BulkAssignStaffModal() {
  const { closeModal, crmLeadsStore, updateLead, showToast } = useSharedModals();
  const [selectedStaff, setSelectedStaff] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!selectedStaff) { showToast("Please select a staff member.", "error"); return; }
    const now = new Date().toISOString().split("T")[0];
    setSubmitting(true);
    setTimeout(() => {
      crmLeadsStore.forEach((lead) => {
        if (lead.assignedStaff !== selectedStaff) {
          updateLead(lead.id, { assignedStaff: selectedStaff });
        }
      });
      showToast(`Assigned ${selectedStaff} to all leads.`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Bulk Assign Staff" icon="ri-user-add-line" maxWidth="max-w-md">
      <p className="text-xs text-syngh-text-muted mb-4">This will assign the selected staff to all leads in the current view.</p>
      <Field label="Select Staff" required>
        <select className={inputCls()} value={selectedStaff} onChange={(e) => setSelectedStaff(e.target.value)}>
          <option value="">Choose staff...</option>
          {staffList.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Assign Staff" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Bulk Change Stage Modal ───────────────────────────────────────────────

function BulkChangeStageModal() {
  const { closeModal, crmLeadsStore, updateLead, addStageHistory, showToast } = useSharedModals();
  const [newStage, setNewStage] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!newStage) { showToast("Please select a stage.", "error"); return; }
    if (!reason.trim()) { showToast("Reason is required.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      const now = new Date().toISOString().split("T")[0];
      crmLeadsStore.forEach((lead) => {
        if (lead.stage !== newStage) {
          addStageHistory({
            leadId: lead.id,
            oldStage: lead.stage,
            newStage,
            oldAssignedStaff: lead.assignedStaff,
            newAssignedStaff: lead.assignedStaff,
            oldInquiryType: lead.inquiryType,
            newInquiryType: lead.inquiryType,
            oldInterestedIn: lead.interestedIn,
            newInterestedIn: lead.interestedIn,
            oldSource: lead.source,
            newSource: lead.source,
            changedBy: CURRENT_USER,
            reason,
          });
          updateLead(lead.id, { stage: newStage });
        }
      });
      showToast(`Changed stage to ${pipelineStages.find((s) => s.id === newStage)?.label || newStage} for all leads.`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Bulk Change Stage" icon="ri-exchange-line" maxWidth="max-w-md">
      <p className="text-xs text-syngh-text-muted mb-4">This will change the stage for all leads in the current view.</p>
      <Field label="New Stage" required>
        <select className={inputCls()} value={newStage} onChange={(e) => setNewStage(e.target.value)}>
          <option value="">Select stage...</option>
          {pipelineStages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </Field>
      <Field label="Reason" required>
        <textarea className={inputCls()} rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is this change being made?" />
      </Field>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Change Stage" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── Bulk Schedule Follow-up Modal ─────────────────────────────────────────

function BulkScheduleFollowUpModal() {
  const { closeModal, crmLeadsStore, addFollowUp, showToast } = useSharedModals();
  const [followUpDate, setFollowUpDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!followUpDate) { showToast("Please select a follow-up date.", "error"); return; }
    setSubmitting(true);
    setTimeout(() => {
      crmLeadsStore.forEach((lead) => {
        addFollowUp({
          leadId: lead.id,
          date: new Date().toISOString().split("T")[0],
          type: "Call",
          notes: notes || `Scheduled follow-up for ${followUpDate}`,
          nextFollowUpDate: followUpDate,
          temperature: "Warm",
          stage: lead.stage,
          assignedStaff: lead.assignedStaff,
          createdBy: CURRENT_USER,
        });
      });
      showToast(`Follow-up scheduled for ${followUpDate} on all leads.`);
      setSubmitting(false);
      closeModal();
    }, 600);
  };

  return (
    <ModalWrapper title="Bulk Schedule Follow-up" icon="ri-calendar-check-line" maxWidth="max-w-md">
      <p className="text-xs text-syngh-text-muted mb-4">This will schedule a follow-up for all leads in the current view.</p>
      <Field label="Follow-up Date" required>
        <input type="date" className={inputCls()} value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
      </Field>
      <Field label="Notes">
        <textarea className={inputCls()} rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes for the follow-up..." />
      </Field>
      <ModalFooter onCancel={closeModal} onConfirm={handleSubmit} confirmLabel="Schedule Follow-up" loading={submitting} />
    </ModalWrapper>
  );
}

// ─── CRM Modals Renderer ───────────────────────────────────────────────────

export function CrmModalsRenderer() {
  const { activeModal } = useSharedModals();
  return (
    <>
      {activeModal === "add-follow-up" && <AddFollowUpModal />}
      {activeModal === "change-stage" && <ChangeStageModal />}
      {activeModal === "send-communication" && <SendCommunicationModal />}
      {activeModal === "bulk-communication" && <BulkCommunicationModal />}
      {activeModal === "add-lead-note" && <AddLeadNoteModal />}
      {activeModal === "convert-lead" && <ConvertLeadModal />}
      {activeModal === "bulk-assign-staff" && <BulkAssignStaffModal />}
      {activeModal === "bulk-change-stage" && <BulkChangeStageModal />}
      {activeModal === "bulk-schedule-followup" && <BulkScheduleFollowUpModal />}
    </>
  );
}