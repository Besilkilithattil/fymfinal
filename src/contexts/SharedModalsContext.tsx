import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { membersData, crmEnquiries, expenses, invoices, receipts, memberPayments, memberActivityLogs, memberRenewals } from "@/mocks/gymOwnerExtended";
import { crmLeads, crmFollowUps, crmCommunications, crmNotes, crmStageHistory, crmFiles } from "@/mocks/crm";
import { gymOwnerStats, recentMembers, recentEnquiries } from "@/mocks/gymOwner";
import { invoiceEditHistory, InvoiceEditEntry } from "@/mocks/invoiceEditHistory";
import { invoiceSystemLogs, InvoiceSystemLog } from "@/mocks/invoiceSystemLogs";
import { supabase } from "@/lib/supabase";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ModalType =
  | "add-member"
  | "add-enquiry"
  | "add-expense"
  | "create-invoice"
  | "receive-payment"
  | "sell-product"
  | "add-note"
  | "add-measurement"
  | "assign-workout"
  | "assign-diet"
  | "renew-membership"
  | "add-follow-up"
  | "change-stage"
  | "send-communication"
  | "bulk-communication"
  | "add-lead-note"
  | "convert-lead"
  | "bulk-assign-staff"
  | "bulk-change-stage"
  | "bulk-schedule-followup"
  | null;

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "warning" | "info";
}

export interface MemberRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  gender: string;
  dob: string;
  plan: string;
  membershipStatus: string;
  expiryDate: string;
  startDate: string;
  daysLeft: number;
  paid: number;
  due: number;
  totalAmount: number;
  paymentMode: string;
  photo?: string;
  trainer?: string;
  weight: number;
  height: number;
  goal: string;
  fitnessLevel: string;
  address?: string;
  emergencyContact?: string;
  attendanceStatus: string;
  tab: string;
  notes: string;
  gym_id?: string;
}

export interface EnquiryRecord {
  id: number;
  name: string;
  mobile: string;
  email: string;
  location: string;
  inquiryType: string;
  interestedIn: string;
  source: string;
  budget: string;
  preferredTime: string;
  assignedStaff: string;
  followUpDate: string;
  notes: string;
  stage: string;
}

export interface ExpenseRecord {
  id: number;
  date: string;
  category: string;
  description: string;
  amount: number;
  paymentMode: string;
  isFixed: boolean;
  addedBy: string;
}

export interface InvoiceRecord {
  id: number;
  invoiceNo: string;
  member: string;
  mobile: string;
  item: string;
  invoiceDate: string;
  dueDate: string;
  startDate?: string;
  expiryDate?: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paid: number;
  due: number;
  status: string;
}

export interface ReceiptRecord {
  id: number;
  receiptNo: string;
  invoiceNo: string;
  member: string;
  paymentDate: string;
  amount: number;
  paymentMode: string;
  receivedBy: string;
  status: string;
}

export interface MemberPaymentRecord {
  id: number;
  memberId: string;
  date: string;
  amount: number;
  mode: string;
  receivedBy: string;
  receiptNo: string;
  status: string;
}

export interface RenewalRecord {
  id: number;
  memberId: string;
  memberName: string;
  oldPlan: string;
  newPlan: string;
  oldExpiry: string;
  newExpiry: string;
  startDate: string;
  amount: number;
  discount: number;
  tax: number;
  netAmount: number;
  paid: number;
  due: number;
  paymentMode: string;
  paymentDate: string;
  referenceNo: string;
  invoiceNo: string;
  renewedBy: string;
  notes: string;
  status: string;
}

export interface MemberActivityLogRecord {
  id: number;
  memberId: string;
  date: string;
  action: string;
  details: string;
  staffName: string;
  icon: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  city: string;
  inquiryType: string;
  interestedIn: string;
  source: string;
  stage: string;
  status: string;
  assignedStaff: string;
  nextFollowUp: string;
  createdBy: string;
  createdDate: string;
  notes: string;
}

export interface FollowUpRecord {
  id: number;
  leadId: string;
  date: string;
  type: string;
  notes: string;
  nextFollowUpDate: string;
  temperature: string;
  stage: string;
  assignedStaff: string;
  attachment: string;
  createdBy: string;
  createdDate: string;
}

export interface CommunicationRecord {
  id: number;
  leadId: string;
  date: string;
  channel: string;
  subject: string;
  message: string;
  sentBy: string;
  deliveryStatus: string;
  leadResponse: string;
  template: string;
}

export interface LeadNoteRecord {
  id: number;
  leadId: string;
  date: string;
  content: string;
  createdBy: string;
  category: string;
  isImportant: boolean;
}

export interface StageHistoryRecord {
  id: number;
  leadId: string;
  date: string;
  oldStage: string;
  newStage: string;
  oldAssignedStaff: string;
  newAssignedStaff: string;
  oldInquiryType: string;
  newInquiryType: string;
  oldInterestedIn: string;
  newInterestedIn: string;
  oldSource: string;
  newSource: string;
  changedBy: string;
  reason: string;
}

export interface LeadFileRecord {
  id: number;
  leadId: string;
  name: string;
  type: string;
  size: string;
  uploadedDate: string;
  uploadedBy: string;
}

export interface SharedStats {
  totalMembers: number;
  liveMembers: number;
  expiredMembers: number;
  expiringSoon: number;
  activeEnquiries: number;
  followUpsToday: number;
  monthlyExpenses: number;
  totalCollection: number;
  dueAmount: number;
  cafeSales: number;
  estimatedProfit: number;
  todayAttendance: number;
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface SharedModalsContextType {
  // Modal state
  activeModal: ModalType;
  modalContext: Record<string, unknown>;
  openModal: (type: ModalType, ctx?: Record<string, unknown>) => void;
  closeModal: () => void;

  // Shared data store
  membersStore: MemberRecord[];
  enquiriesStore: EnquiryRecord[];
  expensesStore: ExpenseRecord[];
  invoicesStore: InvoiceRecord[];
  receiptsStore: ReceiptRecord[];
  memberPaymentsStore: MemberPaymentRecord[];
  memberActivityLogsStore: MemberActivityLogRecord[];
  stats: SharedStats;

  // CRM data stores
  crmLeadsStore: LeadRecord[];
  crmFollowUpsStore: FollowUpRecord[];
  crmCommunicationsStore: CommunicationRecord[];
  crmNotesStore: LeadNoteRecord[];
  crmStageHistoryStore: StageHistoryRecord[];
  crmFilesStore: LeadFileRecord[];

  // Actions
  addMember: (data: Partial<MemberRecord>) => MemberRecord;
  addEnquiry: (data: Partial<EnquiryRecord>) => EnquiryRecord;
  addExpense: (data: Partial<ExpenseRecord>) => ExpenseRecord;
  createInvoice: (data: Partial<InvoiceRecord>) => InvoiceRecord;
  receivePayment: (data: {
    invoiceId: number;
    amount: number;
    mode: string;
    paymentDate?: string;
    receivedBy?: string;
    notes?: string;
    memberId?: string;
    memberName?: string;
  }) => void;
  renewMembership: (data: {
    memberId: string;
    newPlan: string;
    newPlanDuration: string;
    startDate: string;
    expiryDate: string;
    amount: number;
    discount: number;
    discountReason?: string;
    tax: number;
    netAmount: number;
    amountPaid: number;
    paymentMode: string;
    paymentDate: string;
    referenceNo?: string;
    renewedBy: string;
    notes?: string;
  }) => RenewalRecord;
  memberRenewalsStore: RenewalRecord[];
  addMemberActivityLog: (memberId: string, action: string, details: string, staffName: string, icon: string) => void;

  // CRM Actions
  updateLead: (leadId: string, data: Partial<LeadRecord>) => void;
  addFollowUp: (data: Partial<FollowUpRecord>) => FollowUpRecord;
  addCommunication: (data: Partial<CommunicationRecord>) => CommunicationRecord;
  addLeadNote: (data: Partial<LeadNoteRecord>) => LeadNoteRecord;
  addStageHistory: (data: Partial<StageHistoryRecord>) => StageHistoryRecord;
  addLeadFile: (data: Partial<LeadFileRecord>) => LeadFileRecord;
  bulkCommunicate: (leadIds: string[], data: Partial<CommunicationRecord>) => void;
  convertLeadToMember: (leadId: string, memberData: Partial<MemberRecord>, convertedBy: string) => MemberRecord | null;

  // Invoice history & logs
  invoiceEditHistoryStore: InvoiceEditEntry[];
  invoiceSystemLogsStore: InvoiceSystemLog[];
  editInvoice: (invoiceId: number, changes: Partial<InvoiceRecord>, extra: {
    reason: string;
    editedBy: string;
    editedByRole: string;
    oldItem: string;
    newItem: string;
    oldAmount: number;
    newAmount: number;
    oldStartDate: string;
    newStartDate: string;
    oldExpiry: string;
    newExpiry: string;
  }) => void;
  addInvoiceSystemLog: (log: Partial<InvoiceSystemLog>) => void;

  // Toast
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage["type"]) => void;
  dismissToast: (id: string) => void;
}

// ─── Initial data (mutable copies from mock) ─────────────────────────────────

const formatPeso = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);

function extractPlanName(item: string): string {
  const plans = ["Basic", "Standard", "Premium", "VIP", "PT Subscription", "GroupX"];
  for (const plan of plans) {
    if (item.includes(plan)) return plan;
  }
  return "Basic";
}

const initialStats: SharedStats = {
  totalMembers: gymOwnerStats.totalMembers,
  liveMembers: gymOwnerStats.liveMembers,
  expiredMembers: gymOwnerStats.expiredMembers,
  expiringSoon: gymOwnerStats.expiringSoon,
  activeEnquiries: gymOwnerStats.activeEnquiries,
  followUpsToday: gymOwnerStats.followUpsToday,
  monthlyExpenses: gymOwnerStats.monthlyExpenses,
  totalCollection: gymOwnerStats.totalCollection,
  dueAmount: gymOwnerStats.dueAmount,
  cafeSales: gymOwnerStats.cafeSales,
  estimatedProfit: gymOwnerStats.estimatedProfit,
  todayAttendance: gymOwnerStats.todayAttendance,
};

// ─── Provider ────────────────────────────────────────────────────────────────

const SharedModalsContext = createContext<SharedModalsContextType | undefined>(undefined);

export function SharedModalsProvider({ children }: { children: ReactNode }) {
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [modalContext, setModalContext] = useState<Record<string, unknown>>();

  const [membersStore, setMembersStore] = useState<MemberRecord[]>([...membersData] as MemberRecord[]);
  const [enquiriesStore, setEnquiriesStore] = useState<EnquiryRecord[]>([...crmEnquiries]);
  const [expensesStore, setExpensesStore] = useState<ExpenseRecord[]>([...expenses]);
  const [invoicesStore, setInvoicesStore] = useState<InvoiceRecord[]>([...invoices]);
  const [receiptsStore, setReceiptsStore] = useState<ReceiptRecord[]>([...receipts]);
  const [stats, setStats] = useState<SharedStats>(initialStats);

  const [memberPaymentsStore, setMemberPaymentsStore] = useState<MemberPaymentRecord[]>([...memberPayments]);
  const [memberActivityLogsStore, setMemberActivityLogsStore] = useState<MemberActivityLogRecord[]>([...memberActivityLogs]);
  const [memberRenewalsStore, setMemberRenewalsStore] = useState<RenewalRecord[]>(
    memberRenewals.map((r) => ({
      id: r.id,
      memberId: r.memberId,
      memberName: membersData.find((m) => m.id === r.memberId)?.name || r.memberId,
      oldPlan: r.plan,
      newPlan: r.plan,
      oldExpiry: r.startDate,
      newExpiry: r.expiryDate,
      startDate: r.startDate,
      amount: r.amount,
      discount: 0,
      tax: 0,
      netAmount: r.amount,
      paid: r.paid,
      due: r.due,
      paymentMode: "Cash",
      paymentDate: r.startDate,
      referenceNo: "",
      invoiceNo: r.receiptNo,
      renewedBy: r.renewedBy,
      notes: "",
      status: r.due > 0 ? "Partial" : "Paid",
    }))
  );

  // CRM stores
  const [crmLeadsStore, setCrmLeadsStore] = useState<LeadRecord[]>([...crmLeads]);
  const [crmFollowUpsStore, setCrmFollowUpsStore] = useState<FollowUpRecord[]>([...crmFollowUps]);
  const [crmCommunicationsStore, setCrmCommunicationsStore] = useState<CommunicationRecord[]>([...crmCommunications]);
  const [crmNotesStore, setCrmNotesStore] = useState<LeadNoteRecord[]>([...crmNotes]);
  const [crmStageHistoryStore, setCrmStageHistoryStore] = useState<StageHistoryRecord[]>([...crmStageHistory]);
  const [crmFilesStore, setCrmFilesStore] = useState<LeadFileRecord[]>([...crmFiles]);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [invoiceEditHistoryStore, setInvoiceEditHistoryStore] = useState<InvoiceEditEntry[]>([...invoiceEditHistory]);
  const [invoiceSystemLogsStore, setInvoiceSystemLogsStore] = useState<InvoiceSystemLog[]>([...invoiceSystemLogs]);

  // ── Modal controls ──────────────────────────────────────────────────────────

  const openModal = useCallback((type: ModalType, ctx: Record<string, unknown> = {}) => {
    setActiveModal(type);
    setModalContext(ctx);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
    setModalContext({});
  }, []);

  // ── Toast ───────────────────────────────────────────────────────────────────

  const showToast = useCallback((message: string, type: ToastMessage["type"] = "success") => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Add Member ──────────────────────────────────────────────────────────────

  const addMember = useCallback((data: Partial<MemberRecord>): MemberRecord => {
    const nextId = `GFM-${Date.now().toString().slice(-6)}`;
    const today = new Date().toISOString().split("T")[0];

    // Get gym ID for this session first
    let gymId: string | null = null;
    try {
      const stored = sessionStorage.getItem("gymOwnerGym");
      if (stored) {
        const parsed = JSON.parse(stored);
        gymId = parsed?.id != null ? String(parsed.id) : null;
      }
    } catch { void 0; }

    const newMember: MemberRecord = {
      id: nextId,
      name: data.name || "",
      mobile: data.mobile || "",
      email: data.email || "",
      gender: data.gender || "Male",
      dob: data.dob || "",
      plan: data.plan || "Basic",
      membershipStatus: "active",
      expiryDate: data.expiryDate || "",
      startDate: data.startDate || today,
      daysLeft: data.daysLeft ?? 180,
      paid: data.paid ?? 0,
      due: data.due ?? 0,
      totalAmount: data.totalAmount ?? 0,
      paymentMode: data.paymentMode || "Cash",
      photo: data.photo,
      trainer: data.trainer || "",
      weight: data.weight ?? 0,
      height: data.height ?? 0,
      goal: data.goal || "Fitness",
      fitnessLevel: data.fitnessLevel || "Beginner",
      address: data.address || "",
      emergencyContact: data.emergencyContact || "",
      attendanceStatus: "active",
      tab: "live",
      notes: data.notes || "",
      gym_id: gymId || undefined,
    };

    setMembersStore((prev) => [newMember, ...prev]);
    setStats((prev) => ({
      ...prev,
      totalMembers: prev.totalMembers + 1,
      liveMembers: prev.liveMembers + 1,
      totalCollection: prev.totalCollection + newMember.paid,
      dueAmount: prev.dueAmount + newMember.due,
    }));

    // Persist to Supabase
    if (gymId) {
      supabase.from("members").insert({
        member_code: nextId,
        name: newMember.name,
        mobile: newMember.mobile,
        email: newMember.email,
        gender: newMember.gender,
        dob: newMember.dob,
        plan: newMember.plan,
        membership_status: newMember.membershipStatus,
        expiry_date: newMember.expiryDate,
        start_date: newMember.startDate,
        days_left: newMember.daysLeft,
        paid: newMember.paid,
        due: newMember.due,
        total_amount: newMember.totalAmount,
        payment_mode: newMember.paymentMode,
        trainer: newMember.trainer,
        weight: newMember.weight,
        height: newMember.height,
        goal: newMember.goal,
        fitness_level: newMember.fitnessLevel,
        address: newMember.address,
        emergency_contact: newMember.emergencyContact,
        attendance_status: newMember.attendanceStatus,
        tab: newMember.tab,
        notes: newMember.notes,
        gym_id: gymId,
      }).then(({ error }) => {
        if (error) console.error("Failed to save member:", error);
      });

      // Also create a sales_transactions record for payment tracking
      supabase.from("sales_transactions").insert({
        member: newMember.name,
        mobile: newMember.mobile,
        plan_type: newMember.plan,
        amount: newMember.totalAmount,
        paid: newMember.paid,
        due: newMember.due,
        status: newMember.due > 0 ? (newMember.paid > 0 ? "Partial" : "Due") : "Paid",
        payment_mode: newMember.paymentMode,
        sale_type: "Membership",
        sold_by: "Admin",
        date: today,
        gym_id: gymId,
      }).then(({ error }) => {
        if (error) console.error("Failed to save sales transaction:", error);
      });
    }

    return newMember;
  }, []);

  // ── Add Enquiry ─────────────────────────────────────────────────────────────

  const addEnquiry = useCallback((data: Partial<EnquiryRecord>): EnquiryRecord => {
    const newEnquiry: EnquiryRecord = {
      id: Date.now(),
      name: data.name || "",
      mobile: data.mobile || "",
      email: data.email || "",
      location: data.location || "",
      inquiryType: data.inquiryType || "Membership",
      interestedIn: data.interestedIn || "Basic",
      source: data.source || "Walk-in",
      budget: data.budget || "5000-10000",
      preferredTime: data.preferredTime || "Morning",
      assignedStaff: data.assignedStaff || "Admin",
      followUpDate: data.followUpDate || "",
      notes: data.notes || "",
      stage: "new",
    };
    setEnquiriesStore((prev) => [newEnquiry, ...prev]);
    setStats((prev) => ({
      ...prev,
      activeEnquiries: prev.activeEnquiries + 1,
    }));
    return newEnquiry;
  }, []);

  // ── Add Expense ─────────────────────────────────────────────────────────────

  const addExpense = useCallback((data: Partial<ExpenseRecord>): ExpenseRecord => {
    const today = new Date().toISOString().split("T")[0];
    const newExpense: ExpenseRecord = {
      id: Date.now(),
      date: data.date || today,
      category: data.category || "Miscellaneous",
      description: data.description || "",
      amount: data.amount ?? 0,
      paymentMode: data.paymentMode || "Cash",
      isFixed: data.isFixed ?? false,
      addedBy: data.addedBy || "Admin",
    };
    setExpensesStore((prev) => [newExpense, ...prev]);
    setStats((prev) => ({
      ...prev,
      monthlyExpenses: prev.monthlyExpenses + newExpense.amount,
      estimatedProfit: Math.max(0, prev.estimatedProfit - newExpense.amount),
    }));
    return newExpense;
  }, []);

  // ── Create Invoice ──────────────────────────────────────────────────────────

  const createInvoice = useCallback((data: Partial<InvoiceRecord>): InvoiceRecord => {
    const today = new Date().toISOString().split("T")[0];
    const invoiceNo = `INV-${Date.now().toString().slice(-6)}`;
    const subtotal = data.subtotal ?? 0;
    const discount = data.discount ?? 0;
    const tax = data.tax ?? 0;
    const total = subtotal - discount + tax;
    const paid = data.paid ?? 0;
    const due = Math.max(0, total - paid);
    const newInvoice: InvoiceRecord = {
      id: Date.now(),
      invoiceNo,
      member: data.member || "",
      mobile: data.mobile || "",
      item: data.item || "",
      invoiceDate: data.invoiceDate || today,
      dueDate: data.dueDate || today,
      subtotal,
      discount,
      tax,
      total,
      paid,
      due,
      status: due > 0 ? (paid > 0 ? "Partial" : "Unpaid") : "Paid",
    };
    setInvoicesStore((prev) => [newInvoice, ...prev]);
    setStats((prev) => ({
      ...prev,
      totalCollection: prev.totalCollection + paid,
      dueAmount: prev.dueAmount + due,
    }));
    return newInvoice;
  }, []);

  // ── Receive Payment ─────────────────────────────────────────────────────────

  const receivePayment = useCallback((data: {
    invoiceId: number;
    amount: number;
    mode: string;
    paymentDate?: string;
    receivedBy?: string;
    notes?: string;
    memberId?: string;
    memberName?: string;
  }) => {
    const today = new Date().toISOString().split("T")[0];
    const { invoiceId, amount, mode, paymentDate = today, receivedBy = "Admin", notes = "", memberId = "", memberName = "" } = data;

    let foundInvoice: InvoiceRecord | null = null;

    setInvoicesStore((prev) => {
      const inv = prev.find((i) => i.id === invoiceId);
      if (!inv) return prev;
      foundInvoice = inv;
      const newPaid = inv.paid + amount;
      const newDue = Math.max(0, inv.total - newPaid);
      return prev.map((i) => (i.id === invoiceId ? { ...i, paid: newPaid, due: newDue, status: newDue === 0 ? "Paid" : "Partial" } : i));
    });

    if (foundInvoice) {
      const newReceipt: ReceiptRecord = {
        id: Date.now(),
        receiptNo: `RCP-${Date.now().toString().slice(-6)}`,
        invoiceNo: foundInvoice.invoiceNo,
        member: foundInvoice.member,
        paymentDate,
        amount,
        paymentMode: mode,
        receivedBy,
        status: "Completed",
      };
      setReceiptsStore((prev) => [newReceipt, ...prev]);

      const m = membersStore.find((mem) => mem.name === foundInvoice!.member || mem.id === memberId);
      const actualMemberId = memberId || m?.id || foundInvoice.member;

      const newPayment: MemberPaymentRecord = {
        id: Date.now(),
        memberId: actualMemberId,
        date: paymentDate,
        amount,
        mode,
        receivedBy,
        receiptNo: newReceipt.receiptNo,
        status: "Completed",
      };
      setMemberPaymentsStore((prev) => [newPayment, ...prev]);

      const newActivityLog: MemberActivityLogRecord = {
        id: Date.now(),
        memberId: actualMemberId,
        date: paymentDate,
        action: "Payment Received",
        details: `${formatPeso(amount)} via ${mode}${notes ? ` — ${notes}` : ""}`,
        staffName: receivedBy,
        icon: "ri-wallet-line",
      };
      setMemberActivityLogsStore((prev) => [newActivityLog, ...prev]);

      setStats((prev) => ({
        ...prev,
        totalCollection: prev.totalCollection + amount,
        dueAmount: Math.max(0, prev.dueAmount - amount),
      }));
    }
  }, [membersStore]);

  // ── Renew Membership ──────────────────────────────────────────────────────

  const renewMembership = useCallback((data: {
    memberId: string;
    newPlan: string;
    newPlanDuration: string;
    startDate: string;
    expiryDate: string;
    amount: number;
    discount: number;
    discountReason?: string;
    tax: number;
    netAmount: number;
    amountPaid: number;
    paymentMode: string;
    paymentDate: string;
    referenceNo?: string;
    renewedBy: string;
    notes?: string;
  }): RenewalRecord => {
    const { memberId, newPlan, startDate, expiryDate, amount, discount, tax, netAmount, amountPaid, paymentMode, paymentDate, referenceNo = "", renewedBy, notes = "", discountReason = "" } = data;
    const member = membersStore.find((m) => m.id === memberId);
    const oldPlan = member?.plan || "";
    const oldExpiry = member?.expiryDate || "";
    const due = Math.max(0, netAmount - amountPaid);
    const invoiceNo = `INV-${Date.now().toString().slice(-6)}`;
    const receiptNo = `RCP-${Date.now().toString().slice(-6)}`;

    const newRenewal: RenewalRecord = {
      id: Date.now(),
      memberId,
      memberName: member?.name || memberId,
      oldPlan,
      newPlan,
      oldExpiry,
      newExpiry: expiryDate,
      startDate,
      amount,
      discount,
      tax,
      netAmount,
      paid: amountPaid,
      due,
      paymentMode,
      paymentDate,
      referenceNo,
      invoiceNo,
      renewedBy,
      notes: discountReason ? `${notes} | Discount reason: ${discountReason}`.trim().replace(/^\|/, "") : notes,
      status: due > 0 ? (amountPaid > 0 ? "Partial" : "Unpaid") : "Paid",
    };

    setMemberRenewalsStore((prev) => [newRenewal, ...prev]);

    // Update member record — new plan, expiry, status
    setMembersStore((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const today = new Date();
        const expiry = new Date(expiryDate);
        const daysLeft = Math.max(0, Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
        const status = daysLeft <= 0 ? "expired" : daysLeft <= 30 ? "expiring" : "active";
        return {
          ...m,
          plan: newPlan,
          expiryDate,
          startDate,
          daysLeft,
          membershipStatus: status,
          paid: m.paid + amountPaid,
          due: m.due + due,
          totalAmount: m.totalAmount + netAmount,
        };
      })
    );

    // Create invoice
    const newInvoice: InvoiceRecord = {
      id: Date.now() + 1,
      invoiceNo,
      member: member?.name || "",
      mobile: member?.mobile || "",
      item: `${newPlan} Membership Renewal`,
      invoiceDate: paymentDate,
      dueDate: expiryDate,
      subtotal: amount,
      discount,
      tax,
      total: netAmount,
      paid: amountPaid,
      due,
      status: due > 0 ? (amountPaid > 0 ? "Partial" : "Unpaid") : "Paid",
    };
    setInvoicesStore((prev) => [newInvoice, ...prev]);

    // Create receipt if payment made
    if (amountPaid > 0) {
      const newReceipt: ReceiptRecord = {
        id: Date.now() + 2,
        receiptNo,
        invoiceNo,
        member: member?.name || "",
        paymentDate,
        amount: amountPaid,
        paymentMode,
        receivedBy: renewedBy,
        status: "Completed",
      };
      setReceiptsStore((prev) => [newReceipt, ...prev]);

      const newPayment: MemberPaymentRecord = {
        id: Date.now() + 3,
        memberId,
        date: paymentDate,
        amount: amountPaid,
        mode: paymentMode,
        receivedBy: renewedBy,
        receiptNo,
        status: "Completed",
      };
      setMemberPaymentsStore((prev) => [newPayment, ...prev]);
    }

    // Activity log
    const activityLog: MemberActivityLogRecord = {
      id: Date.now() + 4,
      memberId,
      date: paymentDate,
      action: "Membership Renewed",
      details: `${oldPlan} → ${newPlan} | New expiry: ${expiryDate} | ${formatPeso(netAmount)} via ${paymentMode}`,
      staffName: renewedBy,
      icon: "ri-refresh-line",
    };
    setMemberActivityLogsStore((prev) => [activityLog, ...prev]);

    // Update dashboard stats
    setStats((prev) => ({
      ...prev,
      totalCollection: prev.totalCollection + amountPaid,
      dueAmount: prev.dueAmount + due,
    }));

    return newRenewal;
  }, [membersStore]);

  // ── Add Member Activity Log ────────────────────────────────────────────────

  const addMemberActivityLog = useCallback((memberId: string, action: string, details: string, staffName: string, icon: string) => {
    const newLog: MemberActivityLogRecord = {
      id: Date.now(),
      memberId,
      date: new Date().toISOString().split("T")[0],
      action,
      details,
      staffName,
      icon,
    };
    setMemberActivityLogsStore((prev) => [newLog, ...prev]);
  }, []);

  // ── CRM Actions ───────────────────────────────────────────────────────────

  const updateLead = useCallback((leadId: string, data: Partial<LeadRecord>) => {
    setCrmLeadsStore((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, ...data } : lead))
    );
  }, []);

  const addFollowUp = useCallback((data: Partial<FollowUpRecord>): FollowUpRecord => {
    const newFollowUp: FollowUpRecord = {
      id: Date.now(),
      leadId: data.leadId || "",
      date: data.date || new Date().toISOString().split("T")[0],
      type: data.type || "Call",
      notes: data.notes || "",
      nextFollowUpDate: data.nextFollowUpDate || "",
      temperature: data.temperature || "Warm",
      stage: data.stage || "",
      assignedStaff: data.assignedStaff || "Admin",
      attachment: data.attachment || "",
      createdBy: data.createdBy || "Admin",
      createdDate: data.createdDate || new Date().toISOString().split("T")[0],
    };
    setCrmFollowUpsStore((prev) => [newFollowUp, ...prev]);
    // Update lead's next follow-up and stage if provided
    if (newFollowUp.leadId && newFollowUp.nextFollowUpDate) {
      setCrmLeadsStore((prev) =>
        prev.map((lead) =>
          lead.id === newFollowUp.leadId
            ? { ...lead, nextFollowUp: newFollowUp.nextFollowUpDate, stage: newFollowUp.stage || lead.stage }
            : lead
        )
      );
    }
    return newFollowUp;
  }, []);

  const addCommunication = useCallback((data: Partial<CommunicationRecord>): CommunicationRecord => {
    const newComm: CommunicationRecord = {
      id: Date.now(),
      leadId: data.leadId || "",
      date: data.date || new Date().toISOString().split("T")[0],
      channel: data.channel || "Email",
      subject: data.subject || "",
      message: data.message || "",
      sentBy: data.sentBy || "Admin",
      deliveryStatus: data.deliveryStatus || "Delivered",
      leadResponse: data.leadResponse || "",
      template: data.template || "",
    };
    setCrmCommunicationsStore((prev) => [newComm, ...prev]);
    return newComm;
  }, []);

  const addLeadNote = useCallback((data: Partial<LeadNoteRecord>): LeadNoteRecord => {
    const newNote: LeadNoteRecord = {
      id: Date.now(),
      leadId: data.leadId || "",
      date: data.date || new Date().toISOString().split("T")[0],
      content: data.content || "",
      createdBy: data.createdBy || "Admin",
      category: data.category || "General",
      isImportant: data.isImportant ?? false,
    };
    setCrmNotesStore((prev) => [newNote, ...prev]);
    return newNote;
  }, []);

  const addStageHistory = useCallback((data: Partial<StageHistoryRecord>): StageHistoryRecord => {
    const newHistory: StageHistoryRecord = {
      id: Date.now(),
      leadId: data.leadId || "",
      date: data.date || new Date().toISOString().split("T")[0],
      oldStage: data.oldStage || "",
      newStage: data.newStage || "",
      oldAssignedStaff: data.oldAssignedStaff || "",
      newAssignedStaff: data.newAssignedStaff || "",
      oldInquiryType: data.oldInquiryType || "",
      newInquiryType: data.newInquiryType || "",
      oldInterestedIn: data.oldInterestedIn || "",
      newInterestedIn: data.newInterestedIn || "",
      oldSource: data.oldSource || "",
      newSource: data.newSource || "",
      changedBy: data.changedBy || "Admin",
      reason: data.reason || "",
    };
    setCrmStageHistoryStore((prev) => [newHistory, ...prev]);
    return newHistory;
  }, []);

  const addLeadFile = useCallback((data: Partial<LeadFileRecord>): LeadFileRecord => {
    const newFile: LeadFileRecord = {
      id: Date.now(),
      leadId: data.leadId || "",
      name: data.name || "",
      type: data.type || "PDF",
      size: data.size || "",
      uploadedDate: data.uploadedDate || new Date().toISOString().split("T")[0],
      uploadedBy: data.uploadedBy || "Admin",
    };
    setCrmFilesStore((prev) => [newFile, ...prev]);
    return newFile;
  }, []);

  const bulkCommunicate = useCallback((leadIds: string[], data: Partial<CommunicationRecord>) => {
    const now = new Date().toISOString().split("T")[0];
    const newComms: CommunicationRecord[] = leadIds.map((leadId) => ({
      id: Date.now() + Math.random(),
      leadId,
      date: data.date || now,
      channel: data.channel || "Email",
      subject: data.subject || "",
      message: data.message || "",
      sentBy: data.sentBy || "Admin",
      deliveryStatus: "Delivered",
      leadResponse: "",
      template: data.template || "",
    }));
    setCrmCommunicationsStore((prev) => [...newComms, ...prev]);
  }, []);

  const convertLeadToMember = useCallback((leadId: string, memberData: Partial<MemberRecord>, convertedBy: string): MemberRecord | null => {
    const lead = crmLeadsStore.find((l) => l.id === leadId);
    if (!lead) return null;

    // Create member
    const newMember = addMember(memberData);

    // Mark lead as joined
    setCrmLeadsStore((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: "joined", status: "active" } : l))
    );

    // Add stage history
    addStageHistory({
      leadId,
      oldStage: lead.stage,
      newStage: "joined",
      oldAssignedStaff: lead.assignedStaff,
      newAssignedStaff: lead.assignedStaff,
      oldInquiryType: lead.inquiryType,
      newInquiryType: lead.inquiryType,
      oldInterestedIn: lead.interestedIn,
      newInterestedIn: lead.interestedIn,
      oldSource: lead.source,
      newSource: lead.source,
      changedBy: convertedBy,
      reason: `Converted to Member — ${newMember.id}`,
    });

    // Add follow-up note
    addFollowUp({
      leadId,
      date: new Date().toISOString().split("T")[0],
      type: "Walk-in",
      notes: `Lead converted to member. Member ID: ${newMember.id}`,
      temperature: "Hot",
      stage: "joined",
      assignedStaff: lead.assignedStaff,
      createdBy: convertedBy,
    });

    return newMember;
  }, [crmLeadsStore, addMember, addStageHistory, addFollowUp]);

  // ── Edit Invoice ────────────────────────────────────────────────────────────

  const editInvoice = useCallback((invoiceId: number, changes: Partial<InvoiceRecord>, extra: {
    reason: string;
    editedBy: string;
    editedByRole: string;
    oldItem: string;
    newItem: string;
    oldAmount: number;
    newAmount: number;
    oldStartDate: string;
    newStartDate: string;
    oldExpiry: string;
    newExpiry: string;
  }) => {
    const { reason, editedBy, editedByRole, oldItem, newItem, oldAmount, newAmount, oldStartDate, newStartDate, oldExpiry, newExpiry } = extra;
    const now = new Date().toISOString().split("T")[0] + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    const inv = invoicesStore.find((i) => i.id === invoiceId);
    if (!inv) return;

    const invoiceNo = inv.invoiceNo;
    const memberName = inv.member;

    // Update invoice
    const updated = { ...inv, ...changes };
    const newTotal = (updated.subtotal ?? inv.subtotal) - (updated.discount ?? inv.discount) + (updated.tax ?? inv.tax);
    const newDue = Math.max(0, newTotal - (updated.paid ?? inv.paid));
    const newStatus = newDue === 0 ? "Paid" : (updated.paid ?? inv.paid) > 0 ? "Partial" : "Unpaid";

    setInvoicesStore((prev) =>
      prev.map((i) => (i.id === invoiceId ? { ...updated, total: newTotal, due: newDue, status: newStatus } : i))
    );

    // Update member profile if plan/dates changed (only for membership items)
    const isMembershipItem = (item: string) => {
      const plans = ["Basic", "Standard", "Premium", "VIP", "GroupX", "PT Subscription"];
      return plans.some((p) => item.includes(p));
    };

    if (changes.startDate !== undefined || changes.expiryDate !== undefined || changes.item !== undefined) {
      if (isMembershipItem(newItem)) {
        setMembersStore((prev) => {
          const member = prev.find((m) => m.name === memberName);
          if (!member) return prev;

          const newPlan = changes.item ? extractPlanName(changes.item) : member.plan;
          const newStartDate = changes.startDate ?? member.startDate;
          const newExpiryDate = changes.expiryDate ?? member.expiryDate;

          const daysLeft = Math.max(0, Math.ceil((new Date(newExpiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)));
          const membershipStatus = daysLeft <= 0 ? "expired" : daysLeft <= 30 ? "expiring" : "active";
          const tab = newPlan === "VIP" ? "vip" : newPlan === "PT Subscription" ? "pt" : newPlan === "GroupX" ? "groupx" : membershipStatus === "expired" ? "expired" : "live";

          return prev.map((m) => {
            if (m.name !== memberName) return m;
            return {
              ...m,
              plan: newPlan,
              startDate: newStartDate,
              expiryDate: newExpiryDate,
              daysLeft,
              membershipStatus,
              tab,
            };
          });
        });

        // Add to membership history
        const member = membersStore.find((m) => m.name === memberName);
        if (member) {
          const newRenewal: RenewalRecord = {
            id: Date.now(),
            memberId: member.id,
            memberName: member.name,
            oldPlan: member.plan,
            newPlan: extractPlanName(changes.item ?? inv.item),
            oldExpiry: member.expiryDate,
            newExpiry: changes.expiryDate ?? member.expiryDate,
            startDate: changes.startDate ?? member.startDate,
            amount: changes.subtotal ?? inv.subtotal,
            discount: changes.discount ?? inv.discount,
            tax: changes.tax ?? inv.tax,
            netAmount: newTotal,
            paid: changes.paid ?? inv.paid,
            due: newDue,
            paymentMode: "Cash",
            paymentDate: new Date().toISOString().split("T")[0],
            referenceNo: "",
            invoiceNo: invoiceNo,
            renewedBy: editedBy,
            notes: `Invoice edited: ${reason}`,
            status: newDue > 0 ? (changes.paid ?? inv.paid) > 0 ? "Partial" : "Unpaid" : "Paid",
          };
          setMemberRenewalsStore((prev) => [newRenewal, ...prev]);
        }
      }
    }

    // Add edit history
    const newEntry: InvoiceEditEntry = {
      id: Date.now(),
      invoiceId,
      invoiceNo,
      editedAt: now,
      editedBy,
      editedByRole,
      reason,
      oldItem,
      newItem,
      oldAmount,
      newAmount,
      oldStartDate,
      newStartDate,
      oldExpiry,
      newExpiry,
    };
    setInvoiceEditHistoryStore((prev) => [newEntry, ...prev]);

    // Add system log / audit log
    const newLog: InvoiceSystemLog = {
      id: Date.now(),
      dateTime: now,
      gym: "Gold Fitness Manila",
      userName: editedBy,
      role: editedByRole,
      invoiceNo,
      action: "Invoice Edited",
      details: `Item: ${oldItem} → ${newItem} | Amount: ${oldAmount} → ${newAmount} | Start: ${oldStartDate} → ${newStartDate} | Expiry: ${oldExpiry} → ${newExpiry} | Reason: ${reason}`,
      ipAddress: "203.177.12.45",
      device: "Chrome / Windows",
      status: "Success",
    };
    setInvoiceSystemLogsStore((prev) => [newLog, ...prev]);
  }, [invoicesStore, membersStore]);

  const addInvoiceSystemLog = useCallback((log: Partial<InvoiceSystemLog>) => {
    const now = new Date().toISOString().split("T")[0] + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const newLog: InvoiceSystemLog = {
      id: Date.now(),
      dateTime: now,
      gym: "Gold Fitness Manila",
      userName: log.userName || "System",
      role: log.role || "System",
      invoiceNo: log.invoiceNo || "",
      action: log.action || "Invoice Viewed",
      details: log.details || "",
      ipAddress: log.ipAddress || "203.177.12.45",
      device: log.device || "Chrome / Windows",
      status: log.status || "Success",
    };
    setInvoiceSystemLogsStore((prev) => [newLog, ...prev]);
  }, []);

  return (
    <SharedModalsContext.Provider
      value={{
        activeModal,
        modalContext,
        openModal,
        closeModal,
        membersStore,
        enquiriesStore,
        expensesStore,
        invoicesStore,
        receiptsStore,
        memberPaymentsStore,
        memberActivityLogsStore,
        stats,
        memberRenewalsStore,
        invoiceEditHistoryStore,
        invoiceSystemLogsStore,
        editInvoice,
        addInvoiceSystemLog,
        addMember,
        addEnquiry,
        addExpense,
        createInvoice,
        receivePayment,
        renewMembership,
        addMemberActivityLog,
        // CRM
        crmLeadsStore,
        crmFollowUpsStore,
        crmCommunicationsStore,
        crmNotesStore,
        crmStageHistoryStore,
        crmFilesStore,
        updateLead,
        addFollowUp,
        addCommunication,
        addLeadNote,
        addStageHistory,
        addLeadFile,
        bulkCommunicate,
        convertLeadToMember,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </SharedModalsContext.Provider>
  );
}

export function useSharedModals(): SharedModalsContextType {
  const ctx = useContext(SharedModalsContext);
  if (!ctx) throw new Error("useSharedModals must be used within SharedModalsProvider");
  return ctx;
}