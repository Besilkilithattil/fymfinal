import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import { supabase } from "@/lib/supabase";
import {
  memberRenewals,
  memberFreezeReports,
  memberTransferHistory,
  memberGiftDays,
  memberPayments,
  memberAttendanceHistory,
  memberWorkoutPlans,
  memberDietPlans,
  memberMeasurements,
  memberDocuments,
  memberNotes,
  memberActivityLogs,
  memberInvoices,
} from "@/mocks/gymOwnerExtended";
import { memberAddOns, ptSessions, ptRatings } from "@/mocks/addons";
import { memberPosPurchases } from "@/mocks/posInventory";
import { giftDaysHistory, giftDaysSettings } from "@/mocks/giftDays";
import FreezeModal from "./components/FreezeModal";
import TransferModal from "./components/TransferModal";
import DoorAccessAlert from "./components/DoorAccessAlert";
import AddNoteModal from "./components/AddNoteModal";
import InvoiceModal from "./components/InvoiceModal";
import AddMeasurementModal from "./components/AddMeasurementModal";
import AddOnModal from "./components/AddOnModal";
import EditProfileModal from "./components/EditProfileModal";
import {
  referralHistory,
  referralSettings,
  referralNotifications,
  memberReferralCodes,
} from "@/mocks/referrals";
import { portalCredentials, getPortalBadge, getPortalStatusText } from "@/mocks/portalCredentials";
import { memberAuditData } from "@/mocks/gymOwnerExtended";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const getPlanBadgeClass = (plan: string) => {
  switch (plan) {
    case "Basic": return "plan-badge plan-badge-basic";
    case "Standard": return "plan-badge plan-badge-standard";
    case "Premium": return "plan-badge plan-badge-premium";
    case "VIP": return "plan-badge plan-badge-vip";
    case "PT Subscription": return "plan-badge plan-badge-pt";
    case "GroupX": return "plan-badge plan-badge-groupx";
    default: return "plan-badge plan-badge-basic";
  }
};

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case "active": return "badge-active";
    case "expiring": return "badge-expiring";
    case "expired": return "badge-expired";
    case "converted": return "badge-info";
    case "pending": return "badge-pending";
    case "paid": return "badge-paid";
    case "due": return "badge-due";
    case "cancelled": return "badge-cancelled";
    case "blocked": return "badge-cancelled";
    default: return "badge-muted";
  }
};

const profileTabs = [
  "Overview",
  "Client Portal Access",
  "Membership History",
  "Renewals",
  "Freeze History",
  "Transfer History",
  "Gift Days",
  "Referral Rewards",
  "Payments",
  "Invoices",
  "POS Purchases",
  "Attendance",
  "Workout Plan",
  "Diet Plan",
  "Measurements",
  "Add-ons",
  "PT Sessions",
  "Coach Ratings",
  "Documents",
  "Notes",
  "Activity Logs",
];

function getMemberAvatar(name: string, photo?: string) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className="member-avatar-photo profile"
        onError={(e) => {
          const target = e.target as HTMLImageElement;
          target.style.display = "none";
          const fallback = target.parentElement?.querySelector(".member-avatar-fallback.profile") as HTMLElement;
          if (fallback) fallback.style.display = "flex";
        }}
      />
    );
  }
  const colors = ["#D4AF37", "#B8960B", "#C08421", "#A8550F", "#16A34A", "#2563EB", "#7C3AED"];
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const bg = colors[name.length % colors.length];
  return (
    <div className="member-avatar-fallback profile" style={{ background: bg, display: "flex" }}>
      {initials}
    </div>
  );
}

function getMemberAvatarSmall(name: string, size = 36) {
  const colors = ["#D4AF37", "#B8960B", "#C08421", "#A8550F", "#16A34A", "#2563EB", "#7C3AED"];
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const bg = colors[name.length % colors.length];
  return (
    <div className="rounded-full flex items-center justify-center text-white font-bold border-2 border-white shadow-md" style={{ background: bg, width: size, height: size, fontSize: size > 40 ? 18 : 12 }}>
      {initials}
    </div>
  );
}

function getPriorityBadge(priority: string) {
  switch (priority) {
    case "Urgent": return { text: "Urgent", className: "badge-danger" };
    case "High": return { text: "High", className: "badge-warning" };
    case "Medium": return { text: "Medium", className: "badge-info" };
    case "Low": return { text: "Low", className: "badge-muted" };
    default: return { text: "Medium", className: "badge-info" };
  }
}

function getInvoiceStatusBadge(status: string) {
  switch (status) {
    case "Paid": return "badge-paid";
    case "Partial": return "badge-warning";
    case "Unpaid": return "badge-pending";
    case "Overdue": return "badge-danger";
    case "Cancelled": return "badge-cancelled";
    default: return "badge-muted";
  }
}

const getAddOnStatusBadge = (status: string) => {
  switch (status) {
    case "Active": return "badge-success";
    case "Expired": return "badge-danger";
    case "Completed": return "badge-paid";
    case "Paused": return "badge-warning";
    case "Cancelled": return "badge-cancelled";
    default: return "badge-muted";
  }
};

const getGiftDaysStatusBadge = (status: string) => {
  switch (status) {
    case "Applied": return "badge-paid";
    case "Pending": return "badge-pending";
    case "Not Eligible": return "badge-cancelled";
    case "Rejected": return "badge-danger";
    default: return "badge-muted";
  }
};

export default function MemberProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabQueryParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabQueryParam || "Overview");
  const { openModal: openSharedModal, memberPaymentsStore, memberActivityLogsStore, memberRenewalsStore, membersStore } = useSharedModals();

  // Load member from Supabase first, fall back to membersStore context
  const [member, setMember] = useState<Record<string, unknown> | null>(null);
  const [memberLoading, setMemberLoading] = useState(true);

  // Modal states
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showDoorAlert, setShowDoorAlert] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);
  const [showAddOnModal, setShowAddOnModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Data states (for dynamic updates)
  const [freezeHistoryData, setFreezeHistoryData] = useState([...memberFreezeReports]);
  const [transferHistoryData, setTransferHistoryData] = useState([...memberTransferHistory]);
  const [notesData, setNotesData] = useState([...memberNotes]);
  const [invoicesData, setInvoicesData] = useState([...memberInvoices]);
  const [measurementsData, setMeasurementsData] = useState([...memberMeasurements]);
  const [addOnsData, setAddOnsData] = useState([...memberAddOns]);
  const [ptSessionsData, setPtSessionsData] = useState([...ptSessions]);
  const [ptRatingsData, setPtRatingsData] = useState([...ptRatings]);
  const [referralsData, setReferralsData] = useState([...referralHistory]);

  // Portal access state
  const [showPortalPassword, setShowPortalPassword] = useState(false);
  const [showPortalDetails, setShowPortalDetails] = useState(false);
  const [portalToast, setPortalToast] = useState<string | null>(null);
  const [portalEnabledState, setPortalEnabledState] = useState<boolean | null>(null);

  useEffect(() => {
    async function loadMember() {
      try {
        let gymId: string | null = null;
        try {
          const stored = sessionStorage.getItem("gymOwnerGym");
          if (stored) {
            const parsed = JSON.parse(stored);
            gymId = parsed?.id != null ? String(parsed.id) : null;
          }
        } catch { void 0; }

        // Try fetching from Supabase by member_code AND gym_id
        const query = supabase.from("members").select("*").eq("member_code", id);
        if (gymId) query.eq("gym_id", gymId);
        const { data } = await query.maybeSingle();
        if (data) {
          setMember({
            id: (data.member_code as string) || `GFM-${(data.id as number) || 0}`,
            name: (data.name as string) || "",
            mobile: (data.mobile as string) || "",
            email: (data.email as string) || "",
            gender: (data.gender as string) || "Male",
            dob: (data.dob as string) || "",
            plan: (data.plan as string) || "Basic",
            membershipStatus: (data.membership_status as string) || "active",
            expiryDate: (data.expiry_date as string) || "",
            startDate: (data.start_date as string) || "",
            daysLeft: (data.days_left as number) || 0,
            paid: (data.paid as number) || 0,
            due: (data.due as number) || 0,
            totalAmount: (data.total_amount as number) || 0,
            paymentMode: (data.payment_mode as string) || "Cash",
            photo: (data.photo as string) || undefined,
            trainer: (data.trainer as string) || "",
            weight: (data.weight as number) || 0,
            height: (data.height as number) || 0,
            goal: (data.goal as string) || "Fitness",
            fitnessLevel: (data.fitness_level as string) || "Beginner",
            address: (data.address as string) || "",
            emergencyContact: (data.emergency_contact as string) || "",
            attendanceStatus: (data.attendance_status as string) || "active",
            tab: (data.tab as string) || "live",
            notes: (data.notes as string) || "",
          });
        } else {
          // Fallback to membersStore context
          const stored = membersStore.find((m) => m.id === id);
          if (stored) setMember(stored as unknown as Record<string, unknown>);
        }
      } catch {
        const stored = membersStore.find((m) => m.id === id);
        if (stored) setMember(stored as unknown as Record<string, unknown>);
      } finally {
        setMemberLoading(false);
      }
    }
    if (id) loadMember();
  }, [id, membersStore]);

  if (memberLoading) {
    return (
      <GymOwnerLayout title="Member Profile" subtitle="">
        <div className="text-center py-20">
          <div className="w-8 h-8 mx-auto mb-4 rounded-full border-2 border-syngh-gold border-t-transparent animate-spin" />
          <p className="text-sm text-syngh-text-muted">Loading member...</p>
        </div>
      </GymOwnerLayout>
    );
  }

  if (!member) {
    return (
      <GymOwnerLayout title="Member Profile" subtitle="">
        <div className="text-center py-20">
          <p className="text-lg text-syngh-text-muted">Member not found</p>
          <button onClick={() => navigate("/gym-owner/members")} className="mt-4 syngh-btn-primary px-4 py-2 text-sm">
            Back to Members
          </button>
        </div>
      </GymOwnerLayout>
    );
  }

  const currentRole = "Owner";

  const showPortalToastMsg = (msg: string) => {
    setPortalToast(msg);
    setTimeout(() => setPortalToast(null), 3500);
  };

  const referralHistoryList = referralsData.filter((r) => r.referrerId === member.id || r.referredId === member.id);
  const memberReferralCode = memberReferralCodes.find((r) => r.memberId === member.id);
  const memberReferralNotifications = referralNotifications.filter((n) => n.recipientId === member.id);
  const totalReferrals = referralHistoryList.filter((r) => r.referrerId === member.id).length;
  const convertedReferrals = referralHistoryList.filter((r) => r.referrerId === member.id && r.status === "Converted").length;
  const pendingReferrals = referralHistoryList.filter((r) => r.referrerId === member.id && r.status === "Pending").length;
  const referralGiftDaysEarned = referralHistoryList.filter((r) => r.referrerId === member.id && r.status === "Converted").reduce((sum, r) => sum + r.referrerGiftDaysEarned, 0);
  const unreferredAsNewMember = referralHistoryList.find((r) => r.referredId === member.id && r.status === "Converted");

  const handleReferralConvert = (referralId: number) => {
    setReferralsData((prev) =>
      prev.map((r) =>
        r.id === referralId
          ? { ...r, status: "Converted", convertedDate: new Date().toISOString().split("T")[0] }
          : r
      )
    );
    addActivityLog("Referral Converted", `Referral ID ${referralId} converted after first payment`, "System", "ri-share-line");
    addActivityLog("Reward Applied", `Referral reward applied - ${referralSettings.referrerGiftDays} days to referrer`, "System", "ri-gift-line");
  };

  const handleReferralCreated = (referralCode: string, referredName: string) => {
    const newReferral = {
      id: referralsData.length + 1,
      referrerId: member.id,
      referrerName: member.name,
      referredId: "PENDING",
      referredName,
      referredMobile: "",
      joinDate: "",
      invoiceNo: "",
      amountPaid: 0,
      referrerGiftDaysEarned: 0,
      newMemberGiftDaysEarned: 0,
      status: "Pending",
      referralCode,
      referralDate: new Date().toISOString().split("T")[0],
      convertedDate: "",
      approvedBy: "",
      note: "Referral code shared",
    };
    setReferralsData((prev) => [newReferral, ...prev]);
    addActivityLog("Referral Created", `Referral code shared with ${referredName}`, "System", "ri-share-line");
    setToast(`Referral created for ${referredName}`);
    setTimeout(() => setToast(null), 3000);
  };



  const renewals = memberRenewals.filter((r) => r.memberId === member.id);
  const freezeReports = freezeHistoryData.filter((f) => f.memberId === member.id);
  const transfers = transferHistoryData.filter((t) => t.fromMemberId === member.id || t.toMemberId === member.id);
  const giftDays = memberGiftDays.filter((g) => g.memberId === member.id);
  // Merge mock payments with any new ones from context store
  const allMemberPayments = [
    ...memberPaymentsStore.filter((p) => p.memberId === member.id),
    ...memberPayments.filter((p) => p.memberId === member.id && !memberPaymentsStore.some((s) => s.receiptNo === p.receiptNo)),
  ];
  const payments = allMemberPayments;

  // Merge mock activity logs with any new ones from context store
  const allActivityLogs = [
    ...memberActivityLogsStore.filter((l) => l.memberId === member.id),
    ...memberActivityLogs.filter((l) => l.memberId === member.id && !memberActivityLogsStore.some((s) => s.id === l.id)),
  ];

  const attendance = memberAttendanceHistory.filter((a) => a.memberId === member.id);
  const workoutPlans = memberWorkoutPlans.filter((w) => w.memberId === member.id);
  const dietPlans = memberDietPlans.filter((d) => d.memberId === member.id);
  const measurements = measurementsData.filter((m) => m.memberId === member.id);
  const documents = memberDocuments.filter((d) => d.memberId === member.id);
  const notes = notesData.filter((n) => n.memberId === member.id);
  const invoices = invoicesData.filter((i) => i.memberId === member.id);
  const activityLogs = allActivityLogs;

  const addOns = addOnsData.filter((a) => a.memberId === member.id);
  const ptSessionsList = ptSessionsData.filter((s) => s.memberId === member.id);
  const ratings = ptRatingsData.filter((r) => r.memberId === member.id);

  const activeAddOns = addOns.filter((a) => a.status === "Active");
  const ptAddOn = addOns.find((a) => a.type === "Personal Training" && a.status === "Active");
  const nextPTSession = ptSessionsList.find((s) => s.status === "Scheduled");

  const totalPaid = payments.reduce((s, p) => s + p.amount, 0);
  const totalDue = member.due;
  const lastCheckin = attendance[0]?.checkIn || "—";
  const retentionRisk = member.daysLeft <= 7 ? "High" : member.daysLeft <= 30 ? "Medium" : "Low";
  const retentionColor = member.daysLeft <= 7 ? "text-syngh-danger" : member.daysLeft <= 30 ? "text-syngh-warning" : "text-syngh-success";

  const latestMeasurement = measurements[0];
  const latestNote = notes[0];

  const topActions = [
    { label: "Edit Profile", icon: "ri-user-settings-line", color: "syngh-btn-primary", action: () => setShowEditProfileModal(true) },
    { label: "Renew", icon: "ri-refresh-line", color: "syngh-btn-secondary", action: () => openSharedModal("renew-membership", { memberId: member.id, memberName: member.name }) },
    { label: "Freeze", icon: "ri-snowflake-line", color: "syngh-btn-secondary", action: () => setShowFreezeModal(true) },
    { label: "Transfer", icon: "ri-exchange-line", color: "syngh-btn-secondary", action: () => setShowTransferModal(true) },
    { label: "Upgrade", icon: "ri-arrow-up-line", color: "syngh-btn-secondary", action: () => setToast("Upgrade form coming soon") },
    { label: "Add Add-on", icon: "ri-add-circle-line", color: "syngh-btn-secondary", action: () => setShowAddOnModal(true) },
    { label: "Assign Diet", icon: "ri-restaurant-line", color: "syngh-btn-secondary", action: () => openSharedModal("assign-diet", { memberName: member.name }) },
    { label: "Assign Workout", icon: "ri-heart-pulse-line", color: "syngh-btn-secondary", action: () => openSharedModal("assign-workout", { memberName: member.name }) },
    { label: "Add Measurement", icon: "ri-ruler-line", color: "syngh-btn-secondary", action: () => setShowMeasurementModal(true) },
    { label: "Receive Payment", icon: "ri-wallet-line", color: "syngh-btn-secondary", action: () => openSharedModal("receive-payment", { memberId: member.id, memberName: member.name }) },
    { label: "WhatsApp", icon: "ri-whatsapp-line", color: "syngh-btn-secondary", action: () => setToast("WhatsApp message sent") },
    { label: "Add Note", icon: "ri-sticky-note-line", color: "syngh-btn-secondary", action: () => setShowNoteModal(true) },
  ];

  // addActivityLog is now a no-op since we use memberActivityLogsStore from context.
  // Keep the function signature for backward compat with existing call sites.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const addActivityLog = (_action: string, _details: string, _staffName: string, _icon: string) => {
    // Logs are managed via SharedModalsContext.memberActivityLogsStore
  };

  const handleFreezeSubmit = (data: any) => {
    const newFreeze = {
      id: freezeHistoryData.length + 1,
      memberId: member.id,
      freezeStart: data.freezeStart,
      freezeEnd: data.freezeEnd,
      days: data.days,
      reason: data.reason,
      requestedBy: data.requestedBy,
      approvedBy: data.approvalRequired ? "" : data.requestedBy,
      status: data.approvalRequired ? "Pending" : "Active",
      documents: [data.requestLetterFile, data.supportingDocFile].filter(Boolean),
      doorAccessUsed: false,
      adjustedDays: 0,
    };
    setFreezeHistoryData((prev) => [newFreeze, ...prev]);
    addActivityLog("Freeze Requested", `${data.days}-day freeze - ${data.reason}`, data.requestedBy, "ri-snowflake-line");
    if (!data.approvalRequired) {
      addActivityLog("Freeze Approved", `Auto-approved ${data.days}-day freeze`, data.requestedBy, "ri-snowflake-line");
      addActivityLog("Access Stopped", "Door access disabled during freeze", "System", "ri-lock-line");
    }
    setShowFreezeModal(false);
    setToast("Freeze request submitted successfully");
    setTimeout(() => setToast(null), 3000);
  };

  const handleTransferSubmit = (data: any) => {
    const toMember = data.toMember;
    const newTransfer = {
      id: transferHistoryData.length + 1,
      fromMemberId: member.id,
      fromMemberName: member.name,
      toMemberId: toMember.id || "NEW",
      toMemberName: toMember.name || `${toMember.name} (New)`,
      transferDate: new Date().toISOString().split("T")[0],
      remainingDays: member.daysLeft,
      newExpiryDate: member.expiryDate,
      fee: data.feePaid ? 0 : 500,
      status: data.approvalRequired ? "Pending" : "Approved",
      approvedBy: data.approvalRequired ? "" : data.requestedBy,
      documents: [data.transferLetter, data.oldIdProof, data.newIdProof, data.agreementFile].filter(Boolean),
    };
    setTransferHistoryData((prev) => [newTransfer, ...prev]);
    addActivityLog("Transfer Requested", `Transfer to ${toMember.name || "New Member"}`, data.requestedBy, "ri-exchange-line");
    if (!data.approvalRequired) {
      addActivityLog("Transfer Approved", "Auto-approved transfer", data.requestedBy, "ri-exchange-line");
      addActivityLog("Access Stopped", "Old member access stopped after transfer", "System", "ri-lock-line");
      addActivityLog("Expiry Updated", "Expiry updated to transfer date", "Admin", "ri-calendar-line");
    }
    setShowTransferModal(false);
    setToast("Transfer request submitted successfully");
    setTimeout(() => setToast(null), 3000);
  };

  const handleDoorAccessResume = () => {
    addActivityLog("Freeze Resumed", "Membership resumed due to door access during freeze", "Manager", "ri-snowflake-line");
    addActivityLog("Access Restored", "Door access re-enabled", "System", "ri-lock-unlock-line");
    setToast("Membership resumed and access restored");
    setTimeout(() => setToast(null), 3000);
  };

  const handleDoorAccessCancel = () => {
    addActivityLog("Freeze Cancelled", "Freeze cancelled due to access violation", "Manager", "ri-snowflake-line");
    addActivityLog("Access Restored", "Full membership restored with penalty", "System", "ri-lock-unlock-line");
    setToast("Freeze cancelled and penalty applied");
    setTimeout(() => setToast(null), 3000);
  };

  const handleDoorAccessAdjust = () => {
    addActivityLog("Freeze Adjusted", "Adjusted by -5 days due to access violation", "Manager", "ri-snowflake-line");
    setToast("Freeze days adjusted");
    setTimeout(() => setToast(null), 3000);
  };

  const handleDoorAccessNote = () => {
    addActivityLog("Note Added", "Admin note: Door access detected during freeze", "Manager", "ri-sticky-note-line");
    setToast("Admin note added");
    setTimeout(() => setToast(null), 3000);
  };

  const handleNoteSubmit = (data: any) => {
    const newNote = {
      id: notesData.length + 1,
      memberId: member.id,
      date: new Date().toISOString().split("T")[0],
      staffName: data.createdBy,
      note: data.note,
      priority: data.priority,
      category: data.category,
      title: data.title,
      attachment: data.attachment,
      followUpDate: data.followUpDate,
      visibleTo: data.visibleTo,
      createdBy: data.createdBy,
      isImportant: data.isImportant,
    };
    setNotesData((prev) => [newNote, ...prev]);
    addActivityLog("Note Added", `${data.title} - ${data.category}`, data.createdBy, "ri-sticky-note-line");
    setShowNoteModal(false);
    setToast("Note added successfully");
    setTimeout(() => setToast(null), 3000);
  };

  const handleInvoiceSubmit = (data: any) => {
    const newInvoice = {
      id: invoicesData.length + 1,
      memberId: member.id,
      invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
      invoiceType: data.invoiceType,
      item: data.item,
      quantity: data.quantity,
      price: data.price,
      discount: data.discount,
      tax: data.tax,
      total: data.total,
      paid: data.paid,
      due: data.due,
      paymentMode: data.paymentMode,
      dueDate: data.dueDate,
      notes: data.notes,
      invoiceDate: data.invoiceDate,
      status: data.status,
    };
    setInvoicesData((prev) => [newInvoice, ...prev]);
    addActivityLog("Invoice Created", `${data.invoiceType} - ${data.item} - ${formatPeso(data.total)}`, data.createdBy, "ri-file-list-line");
    if (data.paid > 0) {
      addActivityLog("Payment Received", `${formatPeso(data.paid)} via ${data.paymentMode}`, data.createdBy, "ri-wallet-line");
    }
    setShowInvoiceModal(false);
    setToast(`Invoice created - ${data.status}`);
    setTimeout(() => setToast(null), 3000);
  };

  const handleMeasurementSubmit = (data: any) => {
    const newMeasurement = {
      id: measurementsData.length + 1,
      memberId: member.id,
      date: data.date,
      weight: data.weight,
      height: data.height,
      bmi: data.bmi,
      bodyFat: data.bodyFat,
      chest: data.chest,
      waist: data.waist,
      hips: data.hips,
      leftArm: data.leftArm,
      rightArm: data.rightArm,
      leftThigh: data.leftThigh,
      rightThigh: data.rightThigh,
      shoulder: data.shoulder,
      progressPhoto: data.progressPhoto,
      trainerNote: data.trainerNote,
      measuredBy: data.measuredBy,
    };
    setMeasurementsData((prev) => [newMeasurement, ...prev]);
    addActivityLog("Measurement Added", `Weight: ${data.weight}kg, BMI: ${data.bmi}`, data.measuredBy, "ri-ruler-line");
    setShowMeasurementModal(false);
    setToast("Measurement added successfully");
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddOnSubmit = (data: any) => {
    const newAddOn = {
      id: addOnsData.length + 1,
      memberId: member.id,
      addOnName: `${data.addOnType} - ${data.packageName}`,
      type: data.addOnType,
      packageName: data.packageName,
      startDate: data.startDate,
      expiryDate: data.expiryDate,
      totalSessions: data.totalSessions,
      usedSessions: 0,
      remainingSessions: data.totalSessions,
      assignedTrainer: data.assignedTrainer,
      status: "Active",
      price: data.price,
      discountPercent: data.discountPercent,
      discountAmount: data.discountAmount,
      tax: data.tax,
      netAmount: data.netAmount,
      paymentMode: data.paymentMode,
      notes: data.notes,
      processedBy: data.processedBy,
      createdDate: data.createdDate,
      invoiceNo: `ADD-${Date.now().toString().slice(-6)}`,
    };
    setAddOnsData((prev) => [newAddOn, ...prev]);
    addActivityLog("Add-on Added", `${data.addOnType} - ${data.packageName} - ${formatPeso(data.netAmount)}`, data.processedBy, "ri-add-circle-line");
    setShowAddOnModal(false);
    setToast("Add-on added successfully");
    setTimeout(() => setToast(null), 3000);
  };

  const handleEditProfileSubmit = (data: any) => {
    setMember((prev: Record<string, unknown>) => ({
      ...prev,
      name: data.name,
      mobile: data.mobile,
      email: data.email,
      gender: data.gender,
      dob: data.dob,
      address: data.address,
      emergencyContact: data.emergencyContact,
      goal: data.goal,
      fitnessLevel: data.fitnessLevel,
      weight: data.weight,
      height: data.height,
    }));
    addActivityLog("Profile Updated", `Profile updated by ${data.updatedBy}`, data.updatedBy, "ri-user-settings-line");
    setShowEditProfileModal(false);
    setToast("Profile updated successfully");
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <GymOwnerLayout
      title={member.name}
      subtitle={`Member ID: ${member.id}`}
      headerActions={
        <button onClick={() => navigate("/gym-owner/members")} className="syngh-pill flex items-center gap-2">
          <i className="ri-arrow-left-line" />
          Back
        </button>
      }
    >
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900 animate-in slide-in-from-right duration-300">
          <i className="ri-check-line text-green-500" />
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {/* Profile Card */}
        <div className="syngh-card-elevated p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left: Avatar */}
            <div className="flex-shrink-0">
              {getMemberAvatar(member.name, member.photo)}
            </div>

            {/* Center: Info */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Member ID</p>
                <span className="member-id-pill">{member.id}</span>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Mobile</p>
                <p className="text-sm font-medium text-syngh-text">{member.mobile}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Email</p>
                <p className="text-sm font-medium text-syngh-text">{member.email}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Gender</p>
                <p className="text-sm font-medium text-syngh-text">{member.gender}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Age</p>
                <p className="text-sm font-medium text-syngh-text">{member.dob ? new Date().getFullYear() - parseInt(member.dob.split("-")[0]) : "—"} yrs</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Address</p>
                <p className="text-sm font-medium text-syngh-text">{member.address}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Emergency Contact</p>
                <p className="text-sm font-medium text-syngh-text">{member.emergencyContact || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Current Plan</p>
                <span className={getPlanBadgeClass(member.plan)}>{member.plan}</span>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Status</p>
                <span className={getStatusBadgeClass(member.membershipStatus)}>{member.membershipStatus}</span>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Expiry</p>
                <p className="text-sm font-medium text-syngh-text">{member.expiryDate}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Days Left</p>
                <p className={`text-sm font-medium ${member.daysLeft <= 0 ? "text-syngh-danger" : "text-syngh-text"}`}>{member.daysLeft}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Due Amount</p>
                <p className={`text-sm font-medium ${member.due > 0 ? "text-syngh-danger" : "text-syngh-success"}`}>{formatPeso(member.due)}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Assigned Trainer</p>
                <p className="text-sm font-medium text-syngh-text">{member.trainer || "None"}</p>
              </div>
              <div>
                <p className="text-xs text-syngh-text-muted mb-1">Fitness Goal</p>
                <p className="text-sm font-medium text-syngh-text">{member.goal}</p>
              </div>
            </div>
          </div>

          {/* Top Action Buttons */}
          <div className="flex flex-wrap gap-2 mt-6 pt-5" style={{ borderTop: "1px solid var(--syngh-border)" } as React.CSSProperties}>
            {topActions.map((a) => (
              <button key={a.label} onClick={a.action} className={`${a.color} px-3 py-2 text-sm flex items-center gap-1.5`}>
                <i className={a.icon} />
                {a.label}
              </button>
            ))}
            <button onClick={() => setShowDoorAlert(true)} className="syngh-btn-secondary px-3 py-2 text-sm flex items-center gap-1.5">
              <i className="ri-door-open-line" />
              Simulate Door Alert
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {profileTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`syngh-tab ${activeTab === tab ? "active" : ""}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="syngh-card-elevated p-6 min-h-[300px]">
          {activeTab === "Overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Current Membership</p>
                  <p className="text-base font-bold text-syngh-text">{member.plan}</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Total Paid</p>
                  <p className="text-base font-bold text-syngh-success">{formatPeso(totalPaid)}</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Total Due</p>
                  <p className={`text-base font-bold ${totalDue > 0 ? "text-syngh-danger" : "text-syngh-success"}`}>{formatPeso(totalDue)}</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Attendance This Month</p>
                  <p className="text-base font-bold text-syngh-text">{attendance.filter((a) => a.date.startsWith("2026-05")).length} visits</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Last Check-in</p>
                  <p className="text-base font-bold text-syngh-text">{lastCheckin}</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Retention Risk</p>
                  <p className={`text-base font-bold ${retentionColor}`}>{retentionRisk}</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Body Progress</p>
                  <p className="text-base font-bold text-syngh-text">{member.weight}kg / {member.height}cm</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Trainer</p>
                  <p className="text-base font-bold text-syngh-text">{member.trainer || "—"}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <h3 className="text-sm font-semibold text-syngh-text mb-3 flex items-center gap-2">
                    <i className="ri-calendar-line text-syngh-gold" /> Membership Summary
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Start Date</span><span className="font-medium text-syngh-text">{member.startDate}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Expiry Date</span><span className="font-medium text-syngh-text">{member.expiryDate}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Total Amount</span><span className="font-medium text-syngh-text">{formatPeso(member.totalAmount)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Paid</span><span className="font-medium text-syngh-success">{formatPeso(member.paid)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Due</span><span className={`font-medium ${member.due > 0 ? "text-syngh-danger" : "text-syngh-success"}`}>{formatPeso(member.due)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Payment Mode</span><span className="font-medium text-syngh-text">{member.paymentMode}</span></div>
                  </div>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <h3 className="text-sm font-semibold text-syngh-text mb-3 flex items-center gap-2">
                    <i className="ri-heart-pulse-line text-syngh-gold" /> Health & Fitness
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Weight</span><span className="font-medium text-syngh-text">{member.weight} kg</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Height</span><span className="font-medium text-syngh-text">{member.height} cm</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">BMI</span><span className="font-medium text-syngh-text">{member.height > 0 ? ((member.weight / ((member.height / 100) ** 2)).toFixed(1)) : "N/A"}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Fitness Level</span><span className="font-medium text-syngh-text">{member.fitnessLevel}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Goal</span><span className="font-medium text-syngh-text">{member.goal}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Attendance</span><span className="font-medium text-syngh-text">{member.attendanceStatus}</span></div>
                  </div>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <h3 className="text-sm font-semibold text-syngh-text mb-3 flex items-center gap-2">
                    <i className="ri-add-circle-line text-syngh-gold" /> Add-ons Summary
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Active Add-ons</span><span className="font-medium text-syngh-text">{activeAddOns.length}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">PT Sessions Remaining</span><span className="font-medium text-syngh-text">{ptAddOn ? ptAddOn.remainingSessions : "—"}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Assigned Trainer</span><span className="font-medium text-syngh-text">{ptAddOn ? ptAddOn.assignedTrainer : (member.trainer || "—")}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Next PT Session</span><span className="font-medium text-syngh-text">{nextPTSession ? `${nextPTSession.sessionDate} ${nextPTSession.startTime}` : "—"}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-syngh-text-muted">Add-on Expiry</span><span className={`font-medium ${ptAddOn && ptAddOn.daysLeft <= 7 ? "text-syngh-danger" : "text-syngh-text"}`}>{ptAddOn ? ptAddOn.expiryDate : "—"}</span></div>
                  </div>
                </div>
              </div>

              {/* Audit Info */}
              {(() => {
                const audit = memberAuditData[member.id];
                if (!audit) return null;
                return (
                  <div className="rounded-xl p-4 sm:col-span-2 lg:col-span-3 lg:col-start-auto" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                    <h3 className="text-sm font-semibold text-syngh-text mb-3 flex items-center gap-2">
                      <i className="ri-file-list-3-line text-syngh-gold" /> Audit Information
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <p className="text-xs text-syngh-text-muted">Created By</p>
                        <p className="text-sm font-medium text-syngh-text">{audit.createdBy}</p>
                      </div>
                      <div>
                        <p className="text-xs text-syngh-text-muted">Created Date</p>
                        <p className="text-sm font-medium text-syngh-text">{audit.createdDate}</p>
                      </div>
                      <div>
                        <p className="text-xs text-syngh-text-muted">Last Updated By</p>
                        <p className="text-sm font-medium text-syngh-text">{audit.updatedBy}</p>
                      </div>
                      <div>
                        <p className="text-xs text-syngh-text-muted">Last Updated Date</p>
                        <p className="text-sm font-medium text-syngh-text">{audit.updatedDate}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Latest Measurement */}
              {latestMeasurement && (
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <h3 className="text-sm font-semibold text-syngh-text mb-3 flex items-center gap-2">
                    <i className="ri-ruler-line text-syngh-gold" /> Latest Measurement ({latestMeasurement.date})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                    <div className="text-center">
                      <p className="text-xs text-syngh-text-muted">Weight</p>
                      <p className="text-sm font-bold text-syngh-text">{latestMeasurement.weight}kg</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-syngh-text-muted">BMI</p>
                      <p className="text-sm font-bold text-syngh-text">{latestMeasurement.bmi}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-syngh-text-muted">Chest</p>
                      <p className="text-sm font-bold text-syngh-text">{latestMeasurement.chest}cm</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-syngh-text-muted">Waist</p>
                      <p className="text-sm font-bold text-syngh-text">{latestMeasurement.waist}cm</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-syngh-text-muted">Hips</p>
                      <p className="text-sm font-bold text-syngh-text">{latestMeasurement.hips}cm</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-syngh-text-muted">Body Fat</p>
                      <p className="text-sm font-bold text-syngh-text">{latestMeasurement.bodyFat}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-syngh-text-muted">L Arm</p>
                      <p className="text-sm font-bold text-syngh-text">{latestMeasurement.leftArm}cm</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-syngh-text-muted">R Arm</p>
                      <p className="text-sm font-bold text-syngh-text">{latestMeasurement.rightArm}cm</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "Client Portal Access" && (() => {
            const portal = portalCredentials.find((p) => p.memberId === member.id);
            const portalEnabled = portalEnabledState !== null ? portalEnabledState : (portal?.portalEnabled ?? false);

            if (!portal) {
              return (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
                    <i className="ri-error-warning-line text-amber-500 text-lg" />
                    <div>
                      <p className="text-sm font-medium text-amber-700">No Portal Account Found</p>
                      <p className="text-xs text-amber-600">This member does not have a client portal account yet. Create one to give them access.</p>
                    </div>
                  </div>
                  <button onClick={() => showPortalToastMsg("Portal account creation coming soon")} className="syngh-btn-primary px-4 py-2 text-sm flex items-center gap-2">
                    <i className="ri-user-add-line" /> Create Portal Account
                  </button>
                </div>
              );
            }

            const badge = getPortalBadge(portalEnabled, portal.passwordStatus);
            const statusText = getPortalStatusText(portalEnabled, portal.passwordStatus);

            return (
              <div className="space-y-6">
                {/* Portal Toast */}
                {portalToast && (
                  <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900">
                    <i className="ri-check-line text-green-500" />
                    {portalToast}
                  </div>
                )}

                {/* Status Banner */}
                <div className={`flex items-start gap-3 p-4 rounded-xl ${
                  !portalEnabled ? "bg-red-50 border border-red-200" :
                  portal.passwordStatus === "Temporary" ? "bg-amber-50 border border-amber-200" :
                  "bg-green-50 border border-green-200"
                }`}>
                  <i className={`text-lg mt-0.5 ${
                    !portalEnabled ? "ri-lock-line text-red-500" :
                    portal.passwordStatus === "Temporary" ? "ri-time-line text-amber-500" :
                    "ri-shield-check-line text-green-500"
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className={`text-sm font-semibold ${
                        !portalEnabled ? "text-red-700" :
                        portal.passwordStatus === "Temporary" ? "text-amber-700" :
                        "text-green-700"
                      }`}>{badge.label}</p>
                      <span className={badge.className}>{badge.label}</span>
                    </div>
                    <p className={`text-xs ${
                      !portalEnabled ? "text-red-600" :
                      portal.passwordStatus === "Temporary" ? "text-amber-600" :
                      "text-green-600"
                    }`}>{statusText}</p>
                  </div>
                </div>

                {/* Enable / Disable Toggle */}
                <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <div>
                    <p className="text-sm font-semibold text-syngh-text">Portal Status</p>
                    <p className="text-xs text-syngh-text-muted">Enable or disable member access to the client portal</p>
                  </div>
                  <button
                    onClick={() => {
                      setPortalEnabledState(!portalEnabled);
                      showPortalToastMsg(!portalEnabled ? "Portal access enabled." : "Portal access is disabled for this member.");
                    }}
                    className={`w-12 h-6 rounded-full transition-all flex-shrink-0 ${portalEnabled ? "bg-syngh-gold" : "bg-gray-300"}`}
                  >
                    <span className={`block w-5 h-5 rounded-full bg-white shadow transition-all ${portalEnabled ? "ml-6" : "ml-0.5"}`} />
                  </button>
                </div>

                {/* Login Credential Details */}
                <div className="rounded-xl p-5" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-syngh-text flex items-center gap-2">
                      <i className="ri-key-2-line text-syngh-gold" /> Login Credentials
                    </h3>
                    <button
                      onClick={() => setShowPortalDetails(!showPortalDetails)}
                      className="syngh-btn-sm flex items-center gap-1"
                    >
                      <i className={showPortalDetails ? "ri-eye-off-line" : "ri-eye-line"} />
                      {showPortalDetails ? "Hide" : "View Login Details"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Gym Code</p>
                      <p className="text-sm font-semibold text-syngh-text font-mono">{portal.gymCode}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Username</p>
                      <p className="text-sm font-semibold text-syngh-text font-mono">{portal.username}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Login Mobile</p>
                      <p className="text-sm font-semibold text-syngh-text">{portal.loginMobile}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Login Email</p>
                      <p className="text-sm font-semibold text-syngh-text">{portal.loginEmail || "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Password Status</p>
                      <span className={portal.passwordStatus === "Changed" ? "badge-membership-active" : "badge-warning"}>
                        {portal.passwordStatus}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Last Login</p>
                      <p className="text-sm font-semibold text-syngh-text">{portal.lastLogin || "Never"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Account Created</p>
                      <p className="text-sm font-semibold text-syngh-text">{portal.accountCreatedDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Welcome Email</p>
                      <span className={portal.welcomeEmailSent ? "badge-paid" : "badge-muted"}>
                        {portal.welcomeEmailSent ? `Sent ${portal.welcomeEmailSentAt}` : "Not Sent"}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted mb-1">Reset Count</p>
                      <p className="text-sm font-semibold text-syngh-text">{portal.resetCount}</p>
                    </div>
                  </div>

                  {/* Temporary Password */}
                  {showPortalDetails && (
                    <div className="mt-4 pt-4" style={{ borderTop: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                      {portal.passwordStatus === "Changed" ? (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
                          <i className="ri-information-line text-amber-500" />
                          <p className="text-sm text-amber-700">Password already changed by member. You can only reset it.</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs text-syngh-text-muted mb-1">Temporary Password</p>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-syngh-text font-mono">
                              {showPortalPassword ? portal.temporaryPassword : "••••••••"}
                            </p>
                            <button
                              onClick={() => setShowPortalPassword(!showPortalPassword)}
                              className="syngh-btn-icon"
                            >
                              <i className={showPortalPassword ? "ri-eye-off-line text-sm" : "ri-eye-line text-sm"} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    onClick={() => showPortalToastMsg("Temporary password has been reset.")}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" } as React.CSSProperties}
                  >
                    <i className="ri-refresh-line text-syngh-gold" /> Reset Temporary Password
                  </button>
                  <button
                    onClick={() => {
                      if (portal.passwordStatus === "Changed") {
                        showPortalToastMsg("Member has already changed password. You can only reset it.");
                      } else {
                        showPortalToastMsg("Password change form coming soon");
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" } as React.CSSProperties}
                  >
                    <i className="ri-lock-password-line text-syngh-gold" /> Change Password
                  </button>
                  <button
                    onClick={() => showPortalToastMsg("Login details sent successfully.")}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer"
                    style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" } as React.CSSProperties}
                  >
                    <i className="ri-mail-send-line text-syngh-gold" /> Send Login Email
                  </button>
                  <button
                    onClick={() => {
                      setPortalEnabledState(false);
                      showPortalToastMsg("Portal access is disabled for this member.");
                    }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer sm:col-span-2 lg:col-span-1"
                    style={{ background: "rgba(220, 38, 38, 0.06)", border: "1px solid rgba(220, 38, 38, 0.2)", color: "#DC2626" } as React.CSSProperties}
                  >
                    <i className="ri-forbid-line" /> Disable Portal Access
                  </button>
                </div>

                {/* Welcome Email Template Preview */}
                <div className="rounded-xl p-5" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <h3 className="text-sm font-semibold text-syngh-text mb-4 flex items-center gap-2">
                    <i className="ri-mail-line text-syngh-gold" /> Welcome Email Template
                  </h3>
                  <div className="rounded-lg p-4 text-xs font-mono space-y-1" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" } as React.CSSProperties}>
                    <p className="font-bold text-syngh-text">Subject: Welcome to Gold Fitness Manila - Your Client Portal Access</p>
                    <p>&nbsp;</p>
                    <p>Dear {member.name},</p>
                    <p>&nbsp;</p>
                    <p>Welcome to Gold Fitness Manila!</p>
                    <p>&nbsp;</p>
                    <p><span className="text-syngh-gold">Gym Name:</span> Gold Fitness Manila</p>
                    <p><span className="text-syngh-gold">Gym Code:</span> {portal.gymCode}</p>
                    <p><span className="text-syngh-gold">Member Name:</span> {member.name}</p>
                    <p><span className="text-syngh-gold">Username:</span> {portal.username}</p>
                    <p><span className="text-syngh-gold">Login Mobile:</span> {portal.loginMobile}</p>
                    <p><span className="text-syngh-gold">Temporary Password:</span> {showPortalDetails && portal.passwordStatus !== "Changed" ? portal.temporaryPassword : "[hidden]"}</p>
                    <p><span className="text-syngh-gold">Login Link:</span> https://syngh.app/member/login</p>
                    <p>&nbsp;</p>
                    <p className="italic">Please change your temporary password upon first login.</p>
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === "Membership History" && (
            <div className="space-y-3">
              <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-syngh-text">{member.plan}</span>
                  <span className="badge-active">Active</span>
                </div>
                <p className="text-xs text-syngh-text-muted">{member.startDate} - {member.expiryDate}</p>
                <p className="text-xs text-syngh-text-muted mt-1">{formatPeso(member.totalAmount)}</p>
              </div>
              {renewals.length === 0 && (
                <p className="text-sm text-syngh-text-muted text-center py-8">No previous memberships found</p>
              )}
            </div>
          )}

          {activeTab === "Renewals" && (() => {
            const allRenewals = [
              ...memberRenewalsStore.filter((r) => r.memberId === member.id),
              ...renewals
                .filter((r) => !memberRenewalsStore.some((s) => s.invoiceNo === r.receiptNo && s.memberId === member.id))
                .map((r) => ({
                  id: r.id,
                  memberId: r.memberId,
                  memberName: member.name,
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
                })),
            ];
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-syngh-text-muted">{allRenewals.length} renewal record(s)</p>
                  <button
                    onClick={() => openSharedModal("renew-membership", { memberId: member.id, memberName: member.name })}
                    className="px-4 py-2 text-sm font-semibold rounded-lg text-white flex items-center gap-2 whitespace-nowrap"
                    style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
                  >
                    <i className="ri-refresh-line" /> Renew Membership
                  </button>
                </div>
                <div className="syngh-table overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Old Plan</th>
                        <th>New Plan</th>
                        <th>Old Expiry</th>
                        <th>New Expiry</th>
                        <th>Amount</th>
                        <th>Discount</th>
                        <th>Paid</th>
                        <th>Due</th>
                        <th>Invoice No</th>
                        <th>Status</th>
                        <th>Processed By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allRenewals.length > 0 ? allRenewals.map((r) => (
                        <tr key={r.id}>
                          <td>{r.paymentDate || r.startDate}</td>
                          <td><span className={getPlanBadgeClass(r.oldPlan)}>{r.oldPlan}</span></td>
                          <td><span className={getPlanBadgeClass(r.newPlan)}>{r.newPlan}</span></td>
                          <td>{r.oldExpiry}</td>
                          <td className="font-medium text-syngh-gold">{r.newExpiry}</td>
                          <td>{formatPeso(r.netAmount || r.amount)}</td>
                          <td>{r.discount > 0 ? <span className="text-green-500">- {formatPeso(r.discount)}</span> : <span className="text-syngh-text-muted">—</span>}</td>
                          <td className="text-syngh-success">{formatPeso(r.paid)}</td>
                          <td className={r.due > 0 ? "text-syngh-danger" : "text-syngh-success"}>{formatPeso(r.due)}</td>
                          <td><span className="font-mono text-xs text-syngh-gold">{r.invoiceNo}</span></td>
                          <td>
                            <span className={
                              r.status === "Paid" ? "badge-paid" :
                              r.status === "Partial" ? "badge-warning" :
                              "badge-pending"
                            }>{r.status}</span>
                          </td>
                          <td>{r.renewedBy}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={12} className="text-center text-sm text-syngh-text-muted py-8">No renewal history found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {activeTab === "Freeze History" && (
            <div className="space-y-3">
              {freezeReports.length > 0 ? (
                <div className="syngh-table overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Days</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Requested By</th>
                        <th>Approved By</th>
                        <th>Documents</th>
                        <th>Door Access</th>
                        <th>Adjusted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {freezeReports.map((f) => (
                        <tr key={f.id}>
                          <td>{f.freezeStart}</td>
                          <td>{f.freezeEnd}</td>
                          <td>{f.days}</td>
                          <td>{f.reason}</td>
                          <td>
                            <span className={
                              f.status === "Active" ? "badge-membership-freeze" :
                              f.status === "Pending" ? "badge-pending" :
                              f.status === "Completed" ? "badge-paid" :
                              "badge-cancelled"
                            }>{f.status}</span>
                          </td>
                          <td>{f.requestedBy}</td>
                          <td>{f.approvedBy || "—"}</td>
                          <td>
                            <div className="flex flex-wrap gap-1">
                              {f.documents && f.documents.length > 0 ? f.documents.map((d: string, i: number) => (
                                <span key={i} className="badge-muted">{d}</span>
                              )) : <span className="text-xs text-syngh-text-muted">—</span>}
                            </div>
                          </td>
                          <td>
                            <span className={f.doorAccessUsed ? "badge-danger" : "badge-success"}>
                              {f.doorAccessUsed ? "Used" : "Blocked"}
                            </span>
                          </td>
                          <td>{f.adjustedDays !== 0 ? `${f.adjustedDays > 0 ? "+" : ""}${f.adjustedDays}d` : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No freeze history found</p>
              )}
            </div>
          )}

          {activeTab === "Transfer History" && (
            <div className="space-y-3">
              {transfers.length > 0 ? (
                <div className="syngh-table overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Transferred From</th>
                        <th>Transferred To</th>
                        <th>Transfer Date</th>
                        <th>Remaining Days</th>
                        <th>New Expiry</th>
                        <th>Fee</th>
                        <th>Status</th>
                        <th>Approved By</th>
                        <th>Documents</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transfers.map((t) => (
                        <tr key={t.id}>
                          <td>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-sm font-medium text-syngh-text">{t.fromMemberName}</span>
                              <span className="text-xs text-syngh-text-muted">{t.fromMemberId}</span>
                            </div>
                          </td>
                          <td>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-sm font-medium text-syngh-text">{t.toMemberName}</span>
                              <span className="text-xs text-syngh-text-muted">{t.toMemberId}</span>
                            </div>
                          </td>
                          <td>{t.transferDate}</td>
                          <td>{t.remainingDays}</td>
                          <td>{t.newExpiryDate}</td>
                          <td>{t.fee > 0 ? formatPeso(t.fee) : "—"}</td>
                          <td>
                            <span className={
                              t.status === "Approved" ? "badge-membership-transferred" :
                              t.status === "Pending" ? "badge-pending" :
                              "badge-cancelled"
                            }>{t.status}</span>
                          </td>
                          <td>{t.approvedBy || "—"}</td>
                          <td>
                            <div className="flex flex-wrap gap-1">
                              {t.documents && t.documents.length > 0 ? t.documents.map((d: string, i: number) => (
                                <span key={i} className="badge-muted">{d}</span>
                              )) : <span className="text-xs text-syngh-text-muted">—</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No transfer history found</p>
              )}
            </div>
          )}

          {activeTab === "Gift Days" && (
            <div className="space-y-6">
              {/* Gift Days Settings Warning */}
              {!giftDaysSettings.enabled && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <i className="ri-error-warning-line text-red-400 text-lg" />
                  <div>
                    <p className="text-sm font-medium text-red-400">Gift Days Disabled</p>
                    <p className="text-xs text-red-400/70">Gift Days Rewards module is currently disabled in settings. No new gift days will be calculated or awarded.</p>
                  </div>
                </div>
              )}

              {/* Summary Cards */}
              {(() => {
                const memberGiftDaysList = giftDaysHistory.filter((g) => g.memberId === member.id);
                const totalEarned = memberGiftDaysList.reduce((sum, g) => sum + g.giftDaysEarned, 0);
                const totalUsed = memberGiftDaysList.filter((g) => g.status === "Applied").reduce((sum, g) => sum + g.giftDaysEarned, 0);
                const pending = memberGiftDaysList.filter((g) => g.status === "Pending").reduce((sum, g) => sum + g.giftDaysEarned, 0);
                const currentBalance = totalEarned - totalUsed;
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                      <p className="text-xs text-syngh-text-muted mb-1">Total Earned</p>
                      <p className="text-xl font-bold text-syngh-gold">{totalEarned}</p>
                      <p className="text-xs text-syngh-text-muted">days</p>
                    </div>
                    <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                      <p className="text-xs text-syngh-text-muted mb-1">Total Used</p>
                      <p className="text-xl font-bold text-syngh-success">{totalUsed}</p>
                      <p className="text-xs text-syngh-text-muted">days applied</p>
                    </div>
                    <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                      <p className="text-xs text-syngh-text-muted mb-1">Pending</p>
                      <p className="text-xl font-bold text-syngh-warning">{pending}</p>
                      <p className="text-xs text-syngh-text-muted">awaiting approval</p>
                    </div>
                    <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                      <p className="text-xs text-syngh-text-muted mb-1">Current Balance</p>
                      <p className="text-xl font-bold text-white">{currentBalance}</p>
                      <p className="text-xs text-syngh-text-muted">available days</p>
                    </div>
                  </div>
                );
              })()}

              {/* Rule Info */}
              <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                <div className="flex items-start gap-3">
                  <i className="ri-information-line text-syngh-gold text-lg mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-syngh-text mb-1">Gift Days Rule</p>
                    <p className="text-xs text-syngh-text-muted">Earn 1 Gift Day for every {formatPeso(giftDaysSettings.amountPerGiftDay)} spent on eligible transactions. Only successful paid invoices count. Round down to whole days.</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="badge-muted">Max: {giftDaysSettings.maxGiftDaysPerInvoice} per invoice</span>
                      <span className="badge-muted">Max: {giftDaysSettings.maxGiftDaysPerMonth} per month</span>
                      <span className="badge-muted">{giftDaysSettings.autoApplyToExpiry ? "Auto-apply" : "Manual apply"}</span>
                      <span className="badge-muted">{giftDaysSettings.approvalRequired ? "Approval required" : "Auto-approved"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* History Table */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-syngh-text-muted">
                    {giftDaysHistory.filter((g) => g.memberId === member.id).length} record(s)
                  </p>
                </div>
                {giftDaysHistory.filter((g) => g.memberId === member.id).length > 0 ? (
                  <div className="syngh-table overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Invoice</th>
                          <th>Type</th>
                          <th>Amount Paid</th>
                          <th>Gift Days</th>
                          <th>Old Expiry</th>
                          <th>New Expiry</th>
                          <th>Status</th>
                          <th>Approved By</th>
                          <th>Note</th>
                        </tr>
                      </thead>
                      <tbody>
                        {giftDaysHistory.filter((g) => g.memberId === member.id).map((g) => (
                          <tr key={g.id}>
                            <td>{g.date}</td>
                            <td className="font-medium text-syngh-text">{g.invoiceNo}</td>
                            <td><span className="badge-info">{g.invoiceType}</span></td>
                            <td>{g.amountPaid > 0 ? formatPeso(g.amountPaid) : "—"}</td>
                            <td>
                              <span className={g.giftDaysEarned > 0 ? "badge-gold" : "badge-muted"}>
                                {g.giftDaysEarned > 0 ? `+${g.giftDaysEarned}` : g.giftDaysEarned}
                              </span>
                            </td>
                            <td>{g.oldExpiry}</td>
                            <td>{g.newExpiry}</td>
                            <td><span className={getGiftDaysStatusBadge(g.status)}>{g.status}</span></td>
                            <td>{g.approvedBy || "—"}</td>
                            <td>
                              <span className="text-xs text-syngh-text-muted truncate max-w-[150px]" title={g.note}>{g.note}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-syngh-text-muted text-center py-8">No gift days records found</p>
                )}
              </div>
            </div>
          )}

          {activeTab === "Referral Rewards" && (
            <div className="space-y-6">
              {!referralSettings.enabled && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <i className="ri-error-warning-line text-red-400 text-lg" />
                  <div>
                    <p className="text-sm font-medium text-red-400">Referral Rewards Disabled</p>
                    <p className="text-xs text-red-400/70">Referral Rewards module is currently disabled in settings.</p>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Total Referrals</p>
                  <p className="text-xl font-bold text-syngh-gold">{totalReferrals}</p>
                  <p className="text-xs text-syngh-text-muted">shared</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Converted</p>
                  <p className="text-xl font-bold text-syngh-success">{convertedReferrals}</p>
                  <p className="text-xs text-syngh-text-muted">successful</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Pending</p>
                  <p className="text-xl font-bold text-syngh-warning">{pendingReferrals}</p>
                  <p className="text-xs text-syngh-text-muted">awaiting</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <p className="text-xs text-syngh-text-muted mb-1">Gift Days Earned</p>
                  <p className="text-xl font-bold text-white">{referralGiftDaysEarned}</p>
                  <p className="text-xs text-syngh-text-muted">from referrals</p>
                </div>
              </div>
              {memberReferralCode && (
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-syngh-text flex items-center gap-2">
                      <i className="ri-share-line text-syngh-gold" /> Referral Code
                    </h3>
                    <span className="badge-gold">{memberReferralCode.referralCode}</span>
                  </div>
                  <p className="text-xs text-syngh-text-muted mb-2">{memberReferralCode.referralLink}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(memberReferralCode.referralLink);
                        setToast("Referral link copied!");
                        setTimeout(() => setToast(null), 3000);
                      }}
                      className="syngh-btn-sm flex items-center gap-2"
                    >
                      <i className="ri-file-copy-line" /> Copy Link
                    </button>
                    <button
                      onClick={() => {
                        setToast("Referral link shared!");
                        setTimeout(() => setToast(null), 3000);
                      }}
                      className="syngh-btn-sm flex items-center gap-2"
                    >
                      <i className="ri-share-forward-line" /> Share
                    </button>
                    <button
                      onClick={() => navigate("/gym-owner/refer-earn")}
                      className="syngh-btn-sm flex items-center gap-2"
                    >
                      <i className="ri-user-add-line" /> Refer & Earn
                    </button>
                  </div>
                </div>
              )}
              {unreferredAsNewMember && (
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <div className="flex items-start gap-3">
                    <i className="ri-gift-line text-syngh-gold text-lg mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-syngh-text">Welcome Bonus Received</p>
                      <p className="text-xs text-syngh-text-muted">You received {unreferredAsNewMember.newMemberGiftDaysEarned} Gift Days as a welcome bonus from referral.</p>
                      <p className="text-xs text-syngh-text-muted">Referred by: {unreferredAsNewMember.referrerName}</p>
                    </div>
                  </div>
                </div>
              )}
              {memberReferralNotifications.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-syngh-text">Notifications</h3>
                  {memberReferralNotifications.map((n) => (
                    <div key={n.id} className={`flex items-start gap-3 rounded-xl p-4 ${n.read ? "opacity-60" : ""}`} style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center bg-syngh-gold/10 border border-syngh-gold/20 text-syngh-gold flex-shrink-0">
                        <i className="ri-notification-3-line text-sm" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-syngh-text">{n.message}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-syngh-text-muted">{n.date}</span>
                          <span className="text-xs text-syngh-gold">{n.giftDaysEarned > 0 ? `+${n.giftDaysEarned} Gift Days` : ""}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-syngh-text-muted">{referralHistoryList.filter((r) => r.referrerId === member.id).length} referral record(s)</p>
                </div>
                {referralHistoryList.filter((r) => r.referrerId === member.id).length > 0 ? (
                  <div className="syngh-table overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th>Referral Date</th>
                          <th>Referred Member</th>
                          <th>Mobile</th>
                          <th>Join Date</th>
                          <th>Invoice</th>
                          <th>Amount</th>
                          <th>Gift Days</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {referralHistoryList.filter((r) => r.referrerId === member.id).map((r) => (
                          <tr key={r.id}>
                            <td>{r.referralDate}</td>
                            <td className="font-medium text-syngh-text">{r.referredName}</td>
                            <td>{r.referredMobile || "—"}</td>
                            <td>{r.joinDate || "—"}</td>
                            <td>{r.invoiceNo || "—"}</td>
                            <td>{r.amountPaid > 0 ? formatPeso(r.amountPaid) : "—"}</td>
                            <td>
                              <span className={r.referrerGiftDaysEarned > 0 ? "badge-gold" : "badge-muted"}>
                                {r.referrerGiftDaysEarned > 0 ? `+${r.referrerGiftDaysEarned}` : "—"}
                              </span>
                            </td>
                            <td>
                              <span className={
                                r.status === "Converted" ? "badge-paid" :
                                r.status === "Pending" ? "badge-pending" :
                                "badge-cancelled"
                              }>{r.status}</span>
                            </td>
                            <td>
                              <div className="flex items-center gap-1">
                                <button className="syngh-btn-icon view"><i className="ri-eye-line text-sm" /></button>
                                {r.status === "Pending" && (
                                  <button className="syngh-btn-icon edit" onClick={() => handleReferralConvert(r.id)}><i className="ri-check-line text-sm" /></button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-syngh-text-muted text-center py-8">No referral records found</p>
                )}
              </div>
              <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                <div className="flex items-start gap-3">
                  <i className="ri-information-line text-syngh-gold text-lg mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-syngh-text mb-1">Referral Rules</p>
                    <p className="text-xs text-syngh-text-muted">Referrer gets {referralSettings.referrerGiftDays} Gift Days, new member gets {referralSettings.newMemberGiftDays} Gift Days.</p>
                    <p className="text-xs text-syngh-text-muted">Minimum billing: {formatPeso(referralSettings.minimumBillingAmount)}. Link expires in {referralSettings.referralLinkExpiry} days.</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="badge-muted">New members only</span>
                      <span className="badge-muted">After first payment</span>
                      <span className="badge-muted">Once per member</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Payments" && (
            <div className="syngh-table overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Mode</th>
                    <th>Received By</th>
                    <th>Receipt</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.length > 0 ? payments.map((p) => (
                    <tr key={p.id}>
                      <td>{p.date}</td>
                      <td className="font-medium text-syngh-success">{formatPeso(p.amount)}</td>
                      <td>{(p as any).mode || (p as any).paymentMode || "—"}</td>
                      <td>{p.receivedBy}</td>
                      <td>{p.receiptNo}</td>
                      <td><span className="badge-paid">{p.status}</span></td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="text-center text-sm text-syngh-text-muted py-8">No payment records found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "Invoices" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-syngh-text-muted">{invoices.length} invoice(s) found</p>
                <button onClick={() => setShowInvoiceModal(true)} className="syngh-btn-sm">+ New Invoice</button>
              </div>
              {invoices.length > 0 ? (
                <div className="syngh-table overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Invoice No</th>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Total</th>
                        <th>Paid</th>
                        <th>Due</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((inv) => (
                        <tr key={inv.id}>
                          <td className="font-medium text-syngh-text">{inv.invoiceNo}</td>
                          <td>{inv.invoiceDate}</td>
                          <td><span className="badge-info">{inv.invoiceType}</span></td>
                          <td>{inv.item}</td>
                          <td>{inv.quantity}</td>
                          <td className="font-medium">{formatPeso(inv.total)}</td>
                          <td className="text-syngh-success">{formatPeso(inv.paid)}</td>
                          <td className={inv.due > 0 ? "text-syngh-danger" : "text-syngh-success"}>{formatPeso(inv.due)}</td>
                          <td><span className={getInvoiceStatusBadge(inv.status)}>{inv.status}</span></td>
                          <td>
                            <div className="flex items-center gap-1">
                              <button className="syngh-btn-icon view"><i className="ri-eye-line text-sm" /></button>
                              <button className="syngh-btn-icon print"><i className="ri-download-line text-sm" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No invoices found</p>
              )}
            </div>
          )}

          {activeTab === "POS Purchases" && (() => {
            const posPurchases = memberPosPurchases.filter((p) => p.memberId === member.id);
            const totalSpent = posPurchases.reduce((s, p) => s + p.amount, 0);
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                    <p className="text-xs text-syngh-text-muted mb-1">Total POS Spent</p>
                    <p className="text-xl font-bold text-syngh-gold">{formatPeso(totalSpent)}</p>
                    <p className="text-xs text-syngh-text-muted">{posPurchases.length} transactions</p>
                  </div>
                  <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                    <p className="text-xs text-syngh-text-muted mb-1">Avg Order Value</p>
                    <p className="text-xl font-bold text-syngh-text">{formatPeso(posPurchases.length > 0 ? Math.round(totalSpent / posPurchases.length) : 0)}</p>
                    <p className="text-xs text-syngh-text-muted">per transaction</p>
                  </div>
                  <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                    <p className="text-xs text-syngh-text-muted mb-1">Last Purchase</p>
                    <p className="text-xl font-bold text-syngh-text">{posPurchases[0]?.date || "—"}</p>
                    <p className="text-xs text-syngh-text-muted">{posPurchases[0]?.product || "No purchases yet"}</p>
                  </div>
                </div>
                {posPurchases.length > 0 ? (
                  <div className="syngh-table overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Product</th>
                          <th className="text-right">Qty</th>
                          <th className="text-right">Amount</th>
                          <th>Payment</th>
                          <th>Status</th>
                          <th>Receipt</th>
                          <th>Sold By</th>
                          <th className="text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {posPurchases.map((p) => (
                          <tr key={p.id}>
                            <td><span className="text-sm text-syngh-textMuted">{p.date}</span></td>
                            <td><p className="text-sm font-medium text-syngh-text">{p.product}</p></td>
                            <td className="text-right"><span className="text-sm text-syngh-text">{p.quantity}</span></td>
                            <td className="text-right"><span className="text-sm font-medium text-syngh-gold">{formatPeso(p.amount)}</span></td>
                            <td><span className="text-xs text-syngh-textMuted">{p.payment}</span></td>
                            <td>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                p.status === "Completed" ? "bg-syngh-success/10 text-syngh-success" :
                                p.status === "Refunded" ? "bg-syngh-warning/10 text-syngh-warning" :
                                "bg-syngh-danger/10 text-syngh-danger"
                              }`}>{p.status}</span>
                            </td>
                            <td><span className="text-xs text-syngh-gold font-mono">{p.receipt}</span></td>
                            <td><span className="text-xs text-syngh-textMuted">{p.soldBy}</span></td>
                            <td className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button className="syngh-btn-icon view w-7 h-7" title="View Invoice"><i className="ri-eye-line text-xs" /></button>
                                <button className="syngh-btn-icon w-7 h-7" title="Print Receipt"><i className="ri-printer-line text-xs" /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-syngh-text-muted text-center py-8">No POS purchases found for this member</p>
                )}
              </div>
            );
          })()}

          {activeTab === "Attendance" && (
            <div className="syngh-table overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Method</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.length > 0 ? attendance.map((a) => (
                    <tr key={a.id}>
                      <td>{a.date}</td>
                      <td>{a.checkIn}</td>
                      <td>{a.checkOut || "—"}</td>
                      <td><span className="badge-info">{a.method}</span></td>
                      <td>{a.duration || "—"}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="text-center text-sm text-syngh-text-muted py-8">No attendance records found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "Workout Plan" && (
            <div className="space-y-3">
              {workoutPlans.length > 0 ? workoutPlans.map((w) => (
                <div key={w.id} className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-syngh-text">{w.name}</span>
                    <span className="badge-info">{w.difficulty}</span>
                  </div>
                  <p className="text-xs text-syngh-text-muted mb-2">{w.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {w.exercises.map((e) => (
                      <span key={e} className="badge-muted">{e}</span>
                    ))}
                  </div>
                  <p className="text-xs text-syngh-text-muted mt-2">Assigned by {w.assignedBy} on {w.assignedDate}</p>
                </div>
              )) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No workout plan assigned</p>
              )}
            </div>
          )}

          {activeTab === "Diet Plan" && (
            <div className="space-y-3">
              {dietPlans.length > 0 ? dietPlans.map((d) => (
                <div key={d.id} className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-syngh-text">{d.name}</span>
                    <span className="badge-gold">{d.calories} kcal/day</span>
                  </div>
                  <p className="text-xs text-syngh-text-muted mb-2">{d.description}</p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs"><span className="text-syngh-text-muted">Protein</span><span className="text-syngh-text font-medium">{d.protein}g</span></div>
                    <div className="flex justify-between text-xs"><span className="text-syngh-text-muted">Carbs</span><span className="text-syngh-text font-medium">{d.carbs}g</span></div>
                    <div className="flex justify-between text-xs"><span className="text-syngh-text-muted">Fats</span><span className="text-syngh-text font-medium">{d.fats}g</span></div>
                  </div>
                  <p className="text-xs text-syngh-text-muted mt-2">Assigned by {d.assignedBy} on {d.assignedDate}</p>
                </div>
              )) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No diet plan assigned</p>
              )}
            </div>
          )}

          {activeTab === "Measurements" && (
            <div className="space-y-6">
              {/* Progress Chart */}
              {measurements.length > 1 && (
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <h3 className="text-sm font-semibold text-syngh-text mb-4 flex items-center gap-2">
                    <i className="ri-bar-chart-line text-syngh-gold" /> Body Progress Chart
                  </h3>
                  <div className="relative h-48 w-full">
                    <svg viewBox="0 0 600 180" className="w-full h-full">
                      {/* Grid lines */}
                      {[0, 1, 2, 3, 4].map((i) => (
                        <line key={i} x1="40" y1={20 + i * 35} x2="580" y2={20 + i * 35} stroke="#E5E7EB" strokeWidth="1" />
                      ))}
                      {/* Weight line */}
                      <polyline
                        fill="none"
                        stroke="#D4AF37"
                        strokeWidth="2"
                        points={measurements.slice(0, 6).reverse().map((m, i) => {
                          const x = 60 + i * 90;
                          const minW = Math.min(...measurements.map((m) => m.weight)) - 2;
                          const maxW = Math.max(...measurements.map((m) => m.weight)) + 2;
                          const y = 160 - ((m.weight - minW) / (maxW - minW)) * 140;
                          return `${x},${y}`;
                        }).join(" ")}
                      />
                      {/* Weight dots */}
                      {measurements.slice(0, 6).reverse().map((m, i) => {
                        const minW = Math.min(...measurements.map((m) => m.weight)) - 2;
                        const maxW = Math.max(...measurements.map((m) => m.weight)) + 2;
                        const x = 60 + i * 90;
                        const y = 160 - ((m.weight - minW) / (maxW - minW)) * 140;
                        return (
                          <g key={i}>
                            <circle cx={x} cy={y} r="4" fill="#D4AF37" />
                            <text x={x} y={y - 10} textAnchor="middle" fontSize="10" fill="#6B7280">{m.weight}kg</text>
                            <text x={x} y={175} textAnchor="middle" fontSize="10" fill="#9CA3AF">{m.date.slice(5)}</text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-syngh-gold" />
                      <span className="text-xs text-syngh-text-muted">Weight (kg)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Measurements Table */}
              <div className="syngh-table overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Weight</th>
                      <th>BMI</th>
                      <th>Chest</th>
                      <th>Waist</th>
                      <th>Hips</th>
                      <th>Body Fat</th>
                      <th>L Arm</th>
                      <th>R Arm</th>
                      <th>L Thigh</th>
                      <th>R Thigh</th>
                      <th>Shoulder</th>
                      <th>Photo</th>
                      <th>Note</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {measurements.length > 0 ? measurements.map((m) => (
                      <tr key={m.id}>
                        <td>{m.date}</td>
                        <td>{m.weight} kg</td>
                        <td>{m.bmi}</td>
                        <td>{m.chest ? `${m.chest} cm` : "—"}</td>
                        <td>{m.waist ? `${m.waist} cm` : "—"}</td>
                        <td>{m.hips ? `${m.hips} cm` : "—"}</td>
                        <td>{m.bodyFat ? `${m.bodyFat}%` : "—"}</td>
                        <td>{m.leftArm ? `${m.leftArm} cm` : "—"}</td>
                        <td>{m.rightArm ? `${m.rightArm} cm` : "—"}</td>
                        <td>{m.leftThigh ? `${m.leftThigh} cm` : "—"}</td>
                        <td>{m.rightThigh ? `${m.rightThigh} cm` : "—"}</td>
                        <td>{m.shoulder ? `${m.shoulder} cm` : "—"}</td>
                        <td>
                          {m.progressPhoto ? (
                            <span className="badge-info">{m.progressPhoto}</span>
                          ) : (
                            <span className="text-xs text-syngh-text-muted">—</span>
                          )}
                        </td>
                        <td>
                          {m.trainerNote ? (
                            <span className="text-xs text-syngh-text-muted truncate max-w-[100px]" title={m.trainerNote}>{m.trainerNote}</span>
                          ) : (
                            <span className="text-xs text-syngh-text-muted">—</span>
                          )}
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button className="syngh-btn-icon view"><i className="ri-eye-line text-sm" /></button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={15} className="text-center text-sm text-syngh-text-muted py-8">No measurement records found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Add-ons" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-syngh-text-muted">{addOns.length} add-on(s) found</p>
                <button onClick={() => setShowAddOnModal(true)} className="syngh-btn-sm">+ Add Add-on</button>
              </div>
              {addOns.length > 0 ? (
                <div className="syngh-table overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Add-on Name</th>
                        <th>Type</th>
                        <th>Start</th>
                        <th>Expiry</th>
                        <th>Sessions</th>
                        <th>Used</th>
                        <th>Remaining</th>
                        <th>Price</th>
                        <th>Discount</th>
                        <th>Net</th>
                        <th>Payment</th>
                        <th>Processed By</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {addOns.map((a) => (
                        <tr key={a.id}>
                          <td className="font-medium text-syngh-text">{a.addOnName}</td>
                          <td><span className="badge-info">{a.type}</span></td>
                          <td>{a.startDate}</td>
                          <td>{a.expiryDate}</td>
                          <td>{a.totalSessions || "—"}</td>
                          <td>{a.usedSessions || "—"}</td>
                          <td>{a.remainingSessions || "—"}</td>
                          <td className="font-medium">{formatPeso(a.price || 0)}</td>
                          <td>
                            {a.discountAmount > 0 ? (
                              <span className="text-green-500 text-xs">-{formatPeso(a.discountAmount)}</span>
                            ) : (
                              <span className="text-xs text-syngh-text-muted">—</span>
                            )}
                          </td>
                          <td className="font-medium text-syngh-gold">{formatPeso(a.netAmount || a.price || 0)}</td>
                          <td><span className="badge-muted text-xs">{a.paymentMode}</span></td>
                          <td className="text-xs">{a.processedBy || "—"}</td>
                          <td><span className={getAddOnStatusBadge(a.status)}>{a.status}</span></td>
                          <td>
                            <div className="flex items-center gap-1">
                              <button className="syngh-btn-icon view" title="View"><i className="ri-eye-line text-sm" /></button>
                              <button className="syngh-btn-icon edit" title="Renew" onClick={() => setToast("Renewal form coming soon")}><i className="ri-refresh-line text-sm" /></button>
                              <button className="syngh-btn-icon delete" title="Pause" onClick={() => setToast("Pause coming soon")}><i className="ri-pause-circle-line text-sm" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No add-ons found</p>
              )}

              {/* PT Package Card */}
              {ptAddOn && (
                <div className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <h3 className="text-sm font-semibold text-syngh-text mb-3 flex items-center gap-2">
                    <i className="ri-user-star-line text-syngh-gold" /> PT Package Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-syngh-text-muted">Package</p>
                      <p className="text-sm font-medium text-syngh-text">{ptAddOn.packageName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted">Trainer</p>
                      <p className="text-sm font-medium text-syngh-text">{ptAddOn.assignedTrainer}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted">Start Date</p>
                      <p className="text-sm font-medium text-syngh-text">{ptAddOn.startDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted">Expiry Date</p>
                      <p className="text-sm font-medium text-syngh-text">{ptAddOn.expiryDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted">Total Sessions</p>
                      <p className="text-sm font-medium text-syngh-text">{ptAddOn.totalSessions}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted">Used Sessions</p>
                      <p className="text-sm font-medium text-syngh-text">{ptAddOn.usedSessions}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted">Remaining</p>
                      <p className="text-sm font-medium text-syngh-text">{ptAddOn.remainingSessions}</p>
                    </div>
                    <div>
                      <p className="text-xs text-syngh-text-muted">Status</p>
                      <span className={getAddOnStatusBadge(ptAddOn.status)}>{ptAddOn.status}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "PT Sessions" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-syngh-text-muted">{ptSessionsList.length} session(s) found</p>
                <div className="flex gap-2">
                  <button onClick={() => navigate("/gym-owner/pt-redeem")} className="syngh-btn-sm flex items-center gap-2">
                    <i className="ri-qr-scan-line" /> Redeem Session
                  </button>
                </div>
              </div>
              {ptSessionsList.length > 0 ? (
                <div className="syngh-table overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Session #</th>
                        <th>Trainer</th>
                        <th>Type</th>
                        <th>Start</th>
                        <th>End</th>
                        <th>Exercises</th>
                        <th>Notes</th>
                        <th>Rating</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ptSessionsList.map((s) => (
                        <tr key={s.id}>
                          <td>{s.sessionDate}</td>
                          <td>{s.sessionNumber}</td>
                          <td>{s.trainerName}</td>
                          <td><span className="badge-info">{s.trainingType}</span></td>
                          <td>{s.startTime}</td>
                          <td>{s.endTime}</td>
                          <td>
                            <span className="text-xs text-syngh-text-muted truncate max-w-[120px]" title={s.exercises}>{s.exercises}</span>
                          </td>
                          <td>
                            <span className="text-xs text-syngh-text-muted truncate max-w-[120px]" title={s.trainerNotes}>{s.trainerNotes}</span>
                          </td>
                          <td>
                            {s.rated ? (
                              <div className="flex items-center gap-1">
                                <i className="ri-star-fill text-syngh-gold text-xs" />
                                <span className="text-sm">{s.rating}</span>
                              </div>
                            ) : (
                              <span className="badge-muted">Pending</span>
                            )}
                          </td>
                          <td>
                            <span className={s.status === "Completed" ? "badge-paid" : s.status === "Scheduled" ? "badge-pending" : "badge-muted"}>
                              {s.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No PT sessions found</p>
              )}
            </div>
          )}

          {activeTab === "Coach Ratings" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-syngh-text-muted">{ratings.length} rating(s) found</p>
                <button onClick={() => navigate("/gym-owner/member-rating")} className="syngh-btn-sm flex items-center gap-2">
                  <i className="ri-star-line" /> Submit Rating
                </button>
              </div>
              {ratings.length > 0 ? (
                <div className="space-y-3">
                  {ratings.map((r) => (
                    <div key={r.id} className="rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20">
                            <i className="ri-user-star-line text-syngh-gold" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-syngh-text">{r.trainerName}</p>
                            <p className="text-xs text-syngh-text-muted">{r.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <i key={star} className={`${star <= r.rating ? "ri-star-fill" : "ri-star-line"} text-syngh-gold text-sm`} />
                          ))}
                          <span className="text-sm font-medium text-syngh-text ml-1">{r.rating}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                        <div className="text-center rounded-lg bg-syngh-bg border border-syngh-border p-2">
                          <p className="text-xs text-syngh-text-muted">Service</p>
                          <p className="text-sm font-medium text-syngh-text">{r.serviceQuality}/5</p>
                        </div>
                        <div className="text-center rounded-lg bg-syngh-bg border border-syngh-border p-2">
                          <p className="text-xs text-syngh-text-muted">Punctuality</p>
                          <p className="text-sm font-medium text-syngh-text">{r.punctuality}/5</p>
                        </div>
                        <div className="text-center rounded-lg bg-syngh-bg border border-syngh-border p-2">
                          <p className="text-xs text-syngh-text-muted">Workout</p>
                          <p className="text-sm font-medium text-syngh-text">{r.workoutQuality}/5</p>
                        </div>
                        <div className="text-center rounded-lg bg-syngh-bg border border-syngh-border p-2">
                          <p className="text-xs text-syngh-text-muted">Communication</p>
                          <p className="text-sm font-medium text-syngh-text">{r.communication}/5</p>
                        </div>
                      </div>
                      <p className="text-sm text-syngh-text">{r.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No ratings yet</p>
              )}
            </div>
          )}

          {activeTab === "Documents" && (
            <div className="space-y-3">
              {documents.length > 0 ? documents.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-syngh-gold/10 border border-syngh-gold/20 text-syngh-gold">
                      <i className="ri-file-line text-lg" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-syngh-text">{d.name}</p>
                      <p className="text-xs text-syngh-text-muted">{d.type} &middot; {d.size}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="syngh-btn-icon view"><i className="ri-eye-line text-sm" /></button>
                    <button className="syngh-btn-icon print"><i className="ri-download-line text-sm" /></button>
                  </div>
                </div>
              )) : (
                <div className="space-y-3">
                  {["Member Photo", "ID Proof", "Signed Agreement", "Medical Form", "Payment Proof"].map((doc) => (
                    <div key={doc} className="flex items-center justify-between rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-syngh-gold/10 border border-syngh-gold/20 text-syngh-gold">
                          <i className="ri-file-line text-lg" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-syngh-text">{doc}</p>
                          <p className="text-xs text-syngh-text-muted">Not uploaded</p>
                        </div>
                      </div>
                      <button className="syngh-btn-sm">Upload</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "Notes" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-syngh-text-muted">{notes.length} note(s)</p>
                <button onClick={() => setShowNoteModal(true)} className="syngh-btn-sm">+ Add Note</button>
              </div>
              {notes.length > 0 ? (
                <div className="syngh-table overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Note</th>
                        <th>Attachment</th>
                        <th>Created By</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {notes.map((n) => {
                        const p = getPriorityBadge(n.priority);
                        return (
                          <tr key={n.id}>
                            <td>{n.date}</td>
                            <td className="font-medium text-syngh-text">{n.title}</td>
                            <td><span className="badge-muted">{n.category}</span></td>
                            <td><span className={p.className}>{p.text}</span></td>
                            <td>
                              <span className="text-sm text-syngh-text truncate max-w-[200px]" title={n.note}>{n.note}</span>
                            </td>
                            <td>
                              {n.attachment ? (
                                <span className="badge-info flex items-center gap-1"><i className="ri-attachment-line text-xs" /> {n.attachment}</span>
                              ) : (
                                <span className="text-xs text-syngh-text-muted">—</span>
                              )}
                            </td>
                            <td>{n.createdBy}</td>
                            <td>
                              <div className="flex items-center gap-1">
                                <button className="syngh-btn-icon view"><i className="ri-eye-line text-sm" /></button>
                                <button className="syngh-btn-icon edit"><i className="ri-edit-line text-sm" /></button>
                                <button className="syngh-btn-icon delete"><i className="ri-delete-bin-line text-sm" /></button>
                                <button className={`syngh-btn-icon ${n.isImportant ? "text-red-500" : "text-gray-400"}`}><i className={`${n.isImportant ? "ri-flag-fill" : "ri-flag-line"} text-sm`} /></button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No notes yet</p>
              )}
            </div>
          )}

          {activeTab === "Activity Logs" && (
            <div className="space-y-3">
              {activityLogs.length > 0 ? activityLogs.map((l) => (
                <div key={l.id} className="flex items-start gap-3 rounded-xl p-4" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" } as React.CSSProperties}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-syngh-gold/10 border border-syngh-gold/20 text-syngh-gold flex-shrink-0 mt-0.5">
                    <i className={`${l.icon} text-sm`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-syngh-text">{l.action}</p>
                    <p className="text-xs text-syngh-text-muted">{l.details}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-syngh-text-muted">{l.date}</span>
                      <span className="text-xs text-syngh-gold">{l.staffName}</span>
                    </div>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-syngh-text-muted text-center py-8">No activity logs yet</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showFreezeModal && (
        <FreezeModal
          member={member}
          currentRole={currentRole}
          onClose={() => setShowFreezeModal(false)}
          onSubmit={handleFreezeSubmit}
        />
      )}

      {showTransferModal && (
        <TransferModal
          member={member}
          currentRole={currentRole}
          onClose={() => setShowTransferModal(false)}
          onSubmit={handleTransferSubmit}
        />
      )}

      {showDoorAlert && (
        <DoorAccessAlert
          memberName={member.name}
          onResume={handleDoorAccessResume}
          onCancel={handleDoorAccessCancel}
          onAdjust={handleDoorAccessAdjust}
          onAddNote={handleDoorAccessNote}
          onClose={() => setShowDoorAlert(false)}
        />
      )}

      {showNoteModal && (
        <AddNoteModal
          memberName={member.name}
          memberId={member.id}
          createdBy={currentRole}
          onClose={() => setShowNoteModal(false)}
          onSubmit={handleNoteSubmit}
        />
      )}

      {showInvoiceModal && (
        <InvoiceModal
          memberName={member.name}
          memberId={member.id}
          createdBy={currentRole}
          onClose={() => setShowInvoiceModal(false)}
          onSubmit={handleInvoiceSubmit}
        />
      )}

      {showMeasurementModal && (
        <AddMeasurementModal
          memberName={member.name}
          memberId={member.id}
          measuredBy={member.trainer || "Coach"}
          onClose={() => setShowMeasurementModal(false)}
          onSubmit={handleMeasurementSubmit}
        />
      )}

      {showAddOnModal && (
        <AddOnModal
          memberName={member.name}
          memberId={member.id}
          memberExpiryDate={member.expiryDate}
          onClose={() => setShowAddOnModal(false)}
          onSubmit={handleAddOnSubmit}
        />
      )}

      {showEditProfileModal && (
        <EditProfileModal
          member={member}
          onClose={() => setShowEditProfileModal(false)}
          onSubmit={handleEditProfileSubmit}
        />
      )}
    </GymOwnerLayout>
  );
}