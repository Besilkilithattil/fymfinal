import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import ExportActions from "@/components/feature/ExportActions";
import NoRecordsForGym from "@/components/feature/NoRecordsForGym";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import { membersData } from "@/mocks/gymOwnerExtended";
import { supabase } from "@/lib/supabase";
import FreezeModal from "@/pages/gym-owner/member-profile/components/FreezeModal";
import TransferModal from "@/pages/gym-owner/member-profile/components/TransferModal";
import InvoiceModal from "@/pages/gym-owner/member-profile/components/InvoiceModal";
import AddMeasurementModal from "@/pages/gym-owner/member-profile/components/AddMeasurementModal";
import AddNoteModal from "@/pages/gym-owner/member-profile/components/AddNoteModal";
import AddOnModal from "@/pages/gym-owner/member-profile/components/AddOnModal";

const formatPeso = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(amount);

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

const getMembershipStatusBadgeClass = (status: string) => {
  switch (status) {
    case "active": return "badge-membership-active";
    case "inactive": return "badge-membership-inactive";
    case "expired": return "badge-membership-expired";
    case "blocked": return "badge-membership-freeze";
    case "transferred": return "badge-membership-transferred";
    case "expiring": return "badge-membership-expiring";
    default: return "badge-membership-inactive";
  }
};

const getMembershipStatusLabel = (status: string) => {
  switch (status) {
    case "active": return "Active";
    case "inactive": return "Inactive";
    case "expired": return "Expired";
    case "blocked": return "Freezed";
    case "transferred": return "Transferred";
    case "expiring": return "Expiring Soon";
    default: return status;
  }
};

const getDaysBadgeClass = (days: number, status: string) => {
  if (status === "blocked") return "days-pill-purple";
  if (days <= 0) return "days-pill-red";
  if (days <= 30) return "days-pill-orange";
  if (days <= 60) return "days-pill-blue";
  return "days-pill-green";
};

const getAmountPaidClass = (paid: number) => paid > 0 ? "amount-paid" : "amount-zero";

const getDueColorClass = (due: number, dueDate?: string) => {
  if (due <= 0) return "amount-zero";
  if (!dueDate) return "amount-due";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dueD = new Date(dueDate); dueD.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((dueD.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays > 7) return "due-green";
  if (diffDays >= 0) return "due-orange";
  return "due-red";
};

const getDueLabel = (due: number, dueDate?: string) => {
  if (due <= 0 || !dueDate) return "";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dueD = new Date(dueDate); dueD.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((dueD.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 ? `${diffDays}d left` : `${Math.abs(diffDays)}d overdue`;
};

function getMemberAvatar(name: string, photo?: string) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className="member-avatar-photo"
        onError={(e) => {
          const target = e.target as HTMLImageElement;
          target.style.display = "none";
          const fallback = target.parentElement?.querySelector(".member-avatar-fallback") as HTMLElement;
          if (fallback) fallback.style.display = "flex";
        }}
      />
    );
  }
  const colors = ["#D4AF37", "#B8960B", "#C08421", "#A8550F", "#16A34A", "#2563EB", "#7C3AED"];
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const bg = colors[name.length % colors.length];
  return (
    <div className="member-avatar-fallback" style={{ background: bg, display: "flex" }}>
      {initials}
    </div>
  );
}

const actionMenuItems = [
  { label: "View Profile", icon: "ri-eye-line" },
  { label: "Portal Access", icon: "ri-key-2-line" },
  { label: "Reset Password", icon: "ri-lock-password-line" },
  { label: "Renew", icon: "ri-refresh-line" },
  { label: "Freeze", icon: "ri-snowflake-line" },
  { label: "Transfer", icon: "ri-exchange-line" },
  { label: "Upgrade Plan", icon: "ri-arrow-up-line" },
  { label: "Assign Diet", icon: "ri-restaurant-line" },
  { label: "Assign Workout", icon: "ri-heart-pulse-line" },
  { label: "Add Measurement", icon: "ri-ruler-line" },
  { label: "Create Invoice", icon: "ri-file-list-line" },
  { label: "Receive Payment", icon: "ri-wallet-line" },
  { label: "WhatsApp", icon: "ri-whatsapp-line" },
  { label: "Add Note", icon: "ri-sticky-note-line" },
];

interface SortState {
  column: string | null;
  direction: "asc" | "desc";
}

export default function MembersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabParam || "all");
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();
  const { openModal, membersStore, showToast } = useSharedModals();

  // Row selection
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  // Sorting
  const [sort, setSort] = useState<SortState>({ column: null, direction: "asc" });

  // Modal states
  const [selectedMemberForModal, setSelectedMemberForModal] = useState<typeof membersData[0] | null>(null);
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showAddOnModal, setShowAddOnModal] = useState(false);

  // Advanced filters
  const [planFilter, setPlanFilter] = useState("");
  const [trainerFilter, setTrainerFilter] = useState("");
  const [dueFilter, setDueFilter] = useState("");
  const [startDateFrom, setStartDateFrom] = useState("");
  const [startDateTo, setStartDateTo] = useState("");
  const [expiryDateFrom, setExpiryDateFrom] = useState("");
  const [expiryDateTo, setExpiryDateTo] = useState("");
  const [daysMin, setDaysMin] = useState("");
  const [daysMax, setDaysMax] = useState("");

  // Supabase-loaded members
  const [dbMembers, setDbMembers] = useState<typeof membersData>([]);
  const [dbLoading, setDbLoading] = useState(true);

  // Load members from Supabase on mount
  useEffect(() => {
    async function loadMembers() {
      try {
        let gymId: string | null = null;
        try {
          const stored = sessionStorage.getItem("gymOwnerGym");
          if (stored) {
            const parsed = JSON.parse(stored);
            gymId = parsed?.id != null ? String(parsed.id) : null;
          }
        } catch { void 0; }

        if (!gymId) {
          setDbLoading(false);
          return;
        }

        const { data } = await supabase.from("members").select("*").eq("gym_id", gymId).order("created_at", { ascending: false });
        if (data && data.length > 0) {
          const mapped = data.map((m: Record<string, unknown>) => ({
            id: (m.member_code as string) || `GFM-${(m.id as number) || 0}`,
            name: (m.name as string) || "",
            mobile: (m.mobile as string) || "",
            email: (m.email as string) || "",
            gender: (m.gender as string) || "Male",
            dob: (m.dob as string) || "",
            plan: (m.plan as string) || "Basic",
            membershipStatus: (m.membership_status as string) || "active",
            expiryDate: (m.expiry_date as string) || "",
            startDate: (m.start_date as string) || "",
            daysLeft: (m.days_left as number) || 0,
            paid: (m.paid as number) || 0,
            due: (m.due as number) || 0,
            totalAmount: (m.total_amount as number) || 0,
            paymentMode: (m.payment_mode as string) || "Cash",
            photo: (m.photo as string) || undefined,
            trainer: (m.trainer as string) || "",
            weight: (m.weight as number) || 0,
            height: (m.height as number) || 0,
            goal: (m.goal as string) || "Fitness",
            fitnessLevel: (m.fitness_level as string) || "Beginner",
            address: (m.address as string) || "",
            emergencyContact: (m.emergency_contact as string) || "",
            attendanceStatus: (m.attendance_status as string) || "active",
            tab: (m.tab as string) || "live",
            notes: (m.notes as string) || "",
          }));
          setDbMembers(mapped);
        }
      } catch {
        // fallback to empty
      } finally {
        setDbLoading(false);
      }
    }
    loadMembers();
  }, []);

  // Merge context store (in-memory additions) with DB members (persisted) — filtered by gym
  const allMembers = useMemo(() => {
    const merged = [...dbMembers];
    // Get current gym ID for filtering in-memory store members
    let gymId: string | null = null;
    try {
      const stored = sessionStorage.getItem("gymOwnerGym");
      if (stored) {
        const parsed = JSON.parse(stored);
        gymId = parsed?.id != null ? String(parsed.id) : null;
      }
    } catch { void 0; }

    // Only include members from the in-memory store that belong to THIS gym
    for (const sm of membersStore) {
      if (!merged.find((m) => m.id === sm.id)) {
        // Only show if this in-memory member belongs to the current gym
        if (!gymId || !(sm as any).gym_id || String((sm as any).gym_id) === gymId) {
          merged.unshift(sm as typeof membersData[0]);
        }
      }
    }
    return merged;
  }, [dbMembers, membersStore]);

  const statusTabs = [
    { id: "all", label: "All Members", icon: "ri-team-line", count: allMembers.length, filter: () => true },
    { id: "active", label: "Active", icon: "ri-user-follow-line", count: allMembers.filter((m) => m.membershipStatus === "active" || m.membershipStatus === "expiring").length, filter: (m: typeof membersData[0]) => m.membershipStatus === "active" || m.membershipStatus === "expiring" },
    { id: "inactive", label: "Inactive", icon: "ri-user-unfollow-line", count: allMembers.filter((m) => m.membershipStatus === "inactive").length, filter: (m: typeof membersData[0]) => m.membershipStatus === "inactive" },
    { id: "freeze", label: "Freeze", icon: "ri-snowflake-line", count: allMembers.filter((m) => m.membershipStatus === "blocked").length, filter: (m: typeof membersData[0]) => m.membershipStatus === "blocked" },
    { id: "expired", label: "Expired", icon: "ri-time-line", count: allMembers.filter((m) => m.membershipStatus === "expired").length, filter: (m: typeof membersData[0]) => m.membershipStatus === "expired" },
  ];

  const activeFilter = statusTabs.find((t) => t.id === activeTab)?.filter || (() => true);

  const uniquePlans = useMemo(() => Array.from(new Set(allMembers.map((m) => m.plan))), [allMembers]);
  const uniqueTrainers = useMemo(() => Array.from(new Set(allMembers.map((m) => m.trainer).filter(Boolean))), [allMembers]);

  const filtered = useMemo(() => {
    let result = allMembers.filter((member) => {
      const matchesTab = activeFilter(member as typeof membersData[0]);
      const matchesSearch =
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.mobile.includes(search) ||
        member.id.toLowerCase().includes(search.toLowerCase());
      const matchesPlan = planFilter ? member.plan === planFilter : true;
      const matchesTrainer = trainerFilter ? member.trainer === trainerFilter : true;
      const matchesDue = dueFilter === "has-due" ? member.due > 0 : dueFilter === "no-due" ? member.due <= 0 : true;
      const matchesStart = (() => {
        if (!startDateFrom && !startDateTo) return true;
        const d = new Date(member.startDate);
        if (startDateFrom && d < new Date(startDateFrom)) return false;
        if (startDateTo && d > new Date(startDateTo)) return false;
        return true;
      })();
      const matchesExpiry = (() => {
        if (!expiryDateFrom && !expiryDateTo) return true;
        const d = new Date(member.expiryDate);
        if (expiryDateFrom && d < new Date(expiryDateFrom)) return false;
        if (expiryDateTo && d > new Date(expiryDateTo)) return false;
        return true;
      })();
      const matchesDays = (() => {
        if (!daysMin && !daysMax) return true;
        const min = daysMin ? parseInt(daysMin) : -Infinity;
        const max = daysMax ? parseInt(daysMax) : Infinity;
        return member.daysLeft >= min && member.daysLeft <= max;
      })();
      return matchesTab && matchesSearch && matchesPlan && matchesTrainer && matchesDue && matchesStart && matchesExpiry && matchesDays;
    });

    if (sort.column) {
      result = [...result].sort((a, b) => {
        let cmp = 0;
        switch (sort.column) {
          case "name":
            cmp = a.name.localeCompare(b.name);
            break;
          case "startDate":
            cmp = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
            break;
          case "expiryDate":
            cmp = new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
            break;
          case "daysLeft":
            cmp = a.daysLeft - b.daysLeft;
            break;
          case "paidDue":
            cmp = (a.due - a.paid) - (b.due - b.paid);
            break;
        }
        return sort.direction === "asc" ? cmp : -cmp;
      });
    }

    return result;
  }, [allMembers, activeFilter, search, planFilter, trainerFilter, dueFilter, startDateFrom, startDateTo, expiryDateFrom, expiryDateTo, daysMin, daysMax, sort]);

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleSort = (column: string) => {
    setSort((prev) => {
      if (prev.column === column) {
        return { column, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { column, direction: "asc" };
    });
  };

  const getSortIcon = (column: string) => {
    if (sort.column !== column) return <i className="ri-arrow-up-down-line text-xs opacity-40" />;
    return sort.direction === "asc" ? <i className="ri-arrow-up-line text-xs text-syngh-gold" /> : <i className="ri-arrow-down-line text-xs text-syngh-gold" />;
  };

  const handleMenuAction = (label: string, member: typeof membersData[0]) => {
    setOpenMenuId(null);
    setSelectedMemberForModal(member);
    if (label === "View Profile") { navigate(`/gym-owner/member/${member.id}`); return; }
    if (label === "Portal Access") { navigate(`/gym-owner/member/${member.id}?tab=Client Portal Access`); return; }
    if (label === "Reset Password") { showToast(`Temporary password reset for ${member.name}`, "success"); return; }
    if (label === "Renew") { openModal("renew-membership", { memberId: member.id, memberName: member.name }); return; }
    if (label === "Freeze") { setShowFreezeModal(true); return; }
    if (label === "Transfer") { setShowTransferModal(true); return; }
    if (label === "Upgrade Plan") { showToast(`Upgrade form coming soon for ${member.name}`, "info"); return; }
    if (label === "Assign Diet") { openModal("assign-diet", { memberName: member.name }); return; }
    if (label === "Assign Workout") { openModal("assign-workout", { memberName: member.name }); return; }
    if (label === "Add Measurement") { setShowMeasurementModal(true); return; }
    if (label === "Create Invoice") { setShowInvoiceModal(true); return; }
    if (label === "Receive Payment") { openModal("receive-payment", { memberId: member.id, memberName: member.name }); return; }
    if (label === "WhatsApp") { window.open(`https://wa.me/${member.mobile.replace(/^0/, "63")}`, "_blank"); return; }
    if (label === "Add Note") { setShowNoteModal(true); return; }
  };

  const clearFilters = () => {
    setPlanFilter("");
    setTrainerFilter("");
    setDueFilter("");
    setStartDateFrom("");
    setStartDateTo("");
    setExpiryDateFrom("");
    setExpiryDateTo("");
    setDaysMin("");
    setDaysMax("");
    setSearch("");
  };

  const activeFilterCount = [planFilter, trainerFilter, dueFilter, startDateFrom, startDateTo, expiryDateFrom, expiryDateTo, daysMin, daysMax].filter(Boolean).length;

  const headerActions = (
    <button onClick={() => openModal("add-member")} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
      <i className="ri-user-add-line" />
      Add Member
    </button>
  );

  const breadcrumbLabel = statusTabs.find((t) => t.id === activeTab)?.label || "All Members";

  // Modal submit handlers
  const handleFreezeSubmit = (data: any) => {
    setShowFreezeModal(false);
    showToast(`Freeze request submitted for ${selectedMemberForModal?.name}`, "success");
  };

  const handleTransferSubmit = (data: any) => {
    setShowTransferModal(false);
    showToast(`Transfer request submitted for ${selectedMemberForModal?.name}`, "success");
  };

  const handleInvoiceSubmit = (data: any) => {
    setShowInvoiceModal(false);
    showToast(`Invoice created for ${selectedMemberForModal?.name}`, "success");
  };

  const handleMeasurementSubmit = (data: any) => {
    setShowMeasurementModal(false);
    showToast(`Measurement added for ${selectedMemberForModal?.name}`, "success");
  };

  const handleNoteSubmit = (data: any) => {
    setShowNoteModal(false);
    showToast(`Note added for ${selectedMemberForModal?.name}`, "success");
  };

  const handleAddOnSubmit = (data: any) => {
    setShowAddOnModal(false);
    showToast(`Add-on added for ${selectedMemberForModal?.name}`, "success");
  };

  return (
    <GymOwnerLayout title="Members" subtitle="Manage all gym members" headerActions={headerActions}>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <button onClick={() => navigate("/gym-owner")} className="text-syngh-text-muted hover:text-syngh-gold transition-colors">Dashboard</button>
          <i className="ri-arrow-right-s-line text-syngh-text-muted text-xs" />
          <span className="text-syngh-gold font-medium">Members</span>
          <i className="ri-arrow-right-s-line text-syngh-text-muted text-xs" />
          <span className="text-syngh-gold font-medium">{breadcrumbLabel}</span>
        </div>

        {/* Status Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`syngh-tab-counter flex flex-col items-center gap-1.5 ${activeTab === tab.id ? "active" : ""}`}
            >
              <span className="tab-icon w-8 h-8 flex items-center justify-center rounded-lg">
                <i className={tab.icon} />
              </span>
              <span className="text-lg font-bold count">{tab.count}</span>
              <span className="text-xs whitespace-nowrap label">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="syngh-filter-bar">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-text-dark">
                <i className="ri-search-line text-sm" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, mobile, or member ID..."
                className="syngh-input-3d pl-9 pr-4 py-2 w-full"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`syngh-pill flex items-center gap-2 ${showFilters ? "gold" : ""}`}
              >
                <i className="ri-filter-3-line" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-syngh-gold text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">{activeFilterCount}</span>
                )}
              </button>
              <ExportActions
                moduleName="Members"
                recordName="Members Report"
                data={filtered as unknown as Record<string, unknown>[]}
                fileName="members_report"
                variant="btn"
              />
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" style={{ borderTop: "1px solid var(--syngh-border)" }}>
              <div>
                <label className="text-xs text-syngh-text-muted mb-1 block">Plan</label>
                <select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} className="syngh-input-3d w-full px-3 py-2 text-sm">
                  <option value="">All Plans</option>
                  {uniquePlans.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-syngh-text-muted mb-1 block">Trainer</label>
                <select value={trainerFilter} onChange={(e) => setTrainerFilter(e.target.value)} className="syngh-input-3d w-full px-3 py-2 text-sm">
                  <option value="">All Trainers</option>
                  {uniqueTrainers.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-syngh-text-muted mb-1 block">Due Amount</label>
                <select value={dueFilter} onChange={(e) => setDueFilter(e.target.value)} className="syngh-input-3d w-full px-3 py-2 text-sm">
                  <option value="">All</option>
                  <option value="has-due">Has Due</option>
                  <option value="no-due">No Due</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-syngh-text-muted mb-1 block">Days Left Range</label>
                <div className="flex items-center gap-2">
                  <input type="number" value={daysMin} onChange={(e) => setDaysMin(e.target.value)} placeholder="Min" className="syngh-input-3d w-full px-3 py-2 text-sm" />
                  <span className="text-syngh-text-muted text-xs">-</span>
                  <input type="number" value={daysMax} onChange={(e) => setDaysMax(e.target.value)} placeholder="Max" className="syngh-input-3d w-full px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs text-syngh-text-muted mb-1 block">Start Date From</label>
                <input type="date" value={startDateFrom} onChange={(e) => setStartDateFrom(e.target.value)} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs text-syngh-text-muted mb-1 block">Start Date To</label>
                <input type="date" value={startDateTo} onChange={(e) => setStartDateTo(e.target.value)} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs text-syngh-text-muted mb-1 block">Expiry Date From</label>
                <input type="date" value={expiryDateFrom} onChange={(e) => setExpiryDateFrom(e.target.value)} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs text-syngh-text-muted mb-1 block">Expiry Date To</label>
                <input type="date" value={expiryDateTo} onChange={(e) => setExpiryDateTo(e.target.value)} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button onClick={clearFilters} className="syngh-pill flex items-center gap-2 text-sm">
                  <i className="ri-refresh-line" />
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-syngh-text-muted">
            {dbLoading ? "Loading members..." : <>Showing <span className="font-semibold text-syngh-text">{filtered.length}</span> of <span className="font-semibold text-syngh-text">{allMembers.length}</span> members</>}
          </p>
        </div>

        {/* Table */}
        <div className="members-table-container">
          <div className="overflow-x-auto">
            <table className="w-full members-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>ID & Plan</th>
                  <th className="cursor-pointer select-none" onClick={() => handleSort("name")}>
                    <div className="flex items-center gap-1">Member {getSortIcon("name")}</div>
                  </th>
                  <th>Status</th>
                  <th className="cursor-pointer select-none" onClick={() => handleSort("startDate")}>
                    <div className="flex items-center gap-1">Start {getSortIcon("startDate")}</div>
                  </th>
                  <th className="cursor-pointer select-none" onClick={() => handleSort("expiryDate")}>
                    <div className="flex items-center gap-1">Expiry {getSortIcon("expiryDate")}</div>
                  </th>
                  <th className="cursor-pointer select-none text-right" onClick={() => handleSort("daysLeft")}>
                    <div className="flex items-center justify-end gap-1">Days {getSortIcon("daysLeft")}</div>
                  </th>
                  <th className="cursor-pointer select-none text-right" onClick={() => handleSort("paidDue")}>
                    <div className="flex items-center justify-end gap-1">Paid / Due {getSortIcon("paidDue")}</div>
                  </th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((member) => (
                  <tr
                    key={member.id}
                    className={`cursor-pointer group ${selectedRowId === member.id ? "selected-row" : ""}`}
                    onClick={() => setSelectedRowId(member.id)}
                  >
                    <td>
                      <div className="relative w-[52px] h-[52px]" onClick={(e) => { e.stopPropagation(); navigate(`/gym-owner/member/${member.id}`); }}>
                        {getMemberAvatar(member.name, member.photo)}
                      </div>
                    </td>
                    <td>
                      <div className="member-col-stacked">
                        <span className="member-id-pill">{member.id}</span>
                        <span className={getPlanBadgeClass(member.plan)}>{member.plan}</span>
                      </div>
                    </td>
                    <td>
                      <div className="member-col-stacked">
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/gym-owner/member/${member.id}`); }} className="member-name-link">{member.name}</button>
                        <span className="member-mobile-text">{member.mobile}</span>
                      </div>
                    </td>
                    <td>
                      <span className={getMembershipStatusBadgeClass(member.membershipStatus)}>
                        <i className="ri-circle-fill text-[8px]" />
                        {getMembershipStatusLabel(member.membershipStatus)}
                      </span>
                    </td>
                    <td><span className="text-sm text-syngh-text-muted whitespace-nowrap">{member.startDate}</span></td>
                    <td><span className="text-sm text-syngh-text-muted whitespace-nowrap">{member.expiryDate}</span></td>
                    <td className="text-right">
                      <span className={`days-pill ${getDaysBadgeClass(member.daysLeft, member.membershipStatus)}`}>{member.daysLeft}</span>
                    </td>
                    <td className="text-right">
                      <div className="member-col-stacked items-end">
                        <span className={getAmountPaidClass(member.paid)}>{formatPeso(member.paid)}</span>
                        <span className={getDueColorClass(member.due, (member as any).dueDate)}>
                          {formatPeso(member.due)}
                          <span className="due-label">{getDueLabel(member.due, (member as any).dueDate)}</span>
                        </span>
                      </div>
                    </td>
                    <td className="text-center relative">
                      <div className="flex items-center justify-center">
                        <button
                          className="members-action-btn"
                          onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === member.id ? null : member.id); }}
                        >
                          <i className="ri-more-2-fill text-base" />
                        </button>
                        {openMenuId === member.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setOpenMenuId(null)} />
                            <div className="members-action-menu">
                              <div className="members-action-menu-header">
                                <p className="text-xs font-semibold text-syngh-gold truncate">{member.name}</p>
                              </div>
                              {actionMenuItems.map((item) => (
                                <button
                                  key={item.label}
                                  className="members-action-menu-item"
                                  onClick={(e) => { e.stopPropagation(); handleMenuAction(item.label, member as typeof membersData[0]); }}
                                >
                                  <i className={item.icon} />
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* No Records Empty State */}
        {!dbLoading && filtered.length === 0 && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <i className="ri-inbox-line text-sm" style={{ color: "var(--syngh-text-muted)" }} />
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text-muted)" }}>Empty State Example</span>
            </div>
            <NoRecordsForGym
              message="No records found for this gym"
              action={{ label: "Add Member", onClick: () => openModal("add-member") }}
            />
          </div>
        )}

        {/* Modals */}
        {showFreezeModal && selectedMemberForModal && (
          <FreezeModal
            member={selectedMemberForModal}
            currentRole="Owner"
            onClose={() => setShowFreezeModal(false)}
            onSubmit={handleFreezeSubmit}
          />
        )}
        {showTransferModal && selectedMemberForModal && (
          <TransferModal
            member={selectedMemberForModal}
            currentRole="Owner"
            onClose={() => setShowTransferModal(false)}
            onSubmit={handleTransferSubmit}
          />
        )}
        {showInvoiceModal && selectedMemberForModal && (
          <InvoiceModal
            memberName={selectedMemberForModal.name}
            memberId={selectedMemberForModal.id}
            createdBy="Owner"
            onClose={() => setShowInvoiceModal(false)}
            onSubmit={handleInvoiceSubmit}
          />
        )}
        {showMeasurementModal && selectedMemberForModal && (
          <AddMeasurementModal
            memberName={selectedMemberForModal.name}
            memberId={selectedMemberForModal.id}
            measuredBy={selectedMemberForModal.trainer || "Coach"}
            onClose={() => setShowMeasurementModal(false)}
            onSubmit={handleMeasurementSubmit}
          />
        )}
        {showNoteModal && selectedMemberForModal && (
          <AddNoteModal
            memberName={selectedMemberForModal.name}
            memberId={selectedMemberForModal.id}
            createdBy="Owner"
            onClose={() => setShowNoteModal(false)}
            onSubmit={handleNoteSubmit}
          />
        )}
        {showAddOnModal && selectedMemberForModal && (
          <AddOnModal
            memberName={selectedMemberForModal.name}
            memberId={selectedMemberForModal.id}
            onClose={() => setShowAddOnModal(false)}
            onSubmit={handleAddOnSubmit}
          />
        )}
      </div>
    </GymOwnerLayout>
  );
}