import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import { pipelineStages, staffList } from "@/mocks/crm";
import { useMasterData } from "@/contexts/MasterDataContext";

const today = new Date().toISOString().split("T")[0];

function getStageBadge(stageId: string) {
  const stage = pipelineStages.find((s) => s.id === stageId);
  return stage || { label: stageId, color: "#9CA3AF", bg: "#F9FAFB" };
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function isFollowUpDelayed(dateStr: string) {
  if (!dateStr) return false;
  return dateStr < today;
}

function isFollowUpToday(dateStr: string) {
  return dateStr === today;
}

function isFollowUpFuture(dateStr: string) {
  if (!dateStr) return false;
  return dateStr > today;
}

function getFollowUpBadge(dateStr: string) {
  if (!dateStr) return { label: "No follow-up", color: "#9CA3AF", bg: "#F9FAFB" };
  if (isFollowUpToday(dateStr)) return { label: "Today", color: "#F59E0B", bg: "#FFF7ED" };
  if (isFollowUpDelayed(dateStr)) return { label: "Delayed", color: "#EF4444", bg: "#FEF2F2" };
  return { label: dateStr, color: "#3B82F6", bg: "#EFF6FF" };
}

interface ColumnFilter {
  lead: string;
  city: string;
  interest: string;
  source: string;
  assignedStaff: string;
  stage: string;
  followUpStatus: string;
  dateFrom: string;
}

interface ActionMenuProps {
  leadId: string;
  leadName: string;
  stage: string;
  onClose: () => void;
}

function ActionMenu({ leadId, leadName, stage, onClose }: ActionMenuProps) {
  const { openModal, updateLead, showToast } = useSharedModals();
  const navigate = useNavigate();

  const actions = [
    { icon: "ri-exchange-line", label: "Change Stage", action: () => openModal("change-stage", { leadId }) },
    { icon: "ri-user-add-line", label: "Convert to Member", color: "#D4AF37", action: () => openModal("convert-lead", { leadId }) },
    { icon: "ri-mail-send-line", label: "Send Email", action: () => openModal("send-communication", { leadId, channel: "Email" }) },
    { icon: "ri-notification-3-line", label: "Send App Notification", action: () => openModal("send-communication", { leadId, channel: "App Notification" }) },
    { icon: "ri-whatsapp-line", label: "WhatsApp / SMS", action: () => openModal("send-communication", { leadId, channel: "WhatsApp" }) },
    { icon: "ri-close-circle-line", label: "Mark Lost", color: "#EF4444", action: () => { updateLead(leadId, { stage: "lost" }); showToast(`${leadName} marked as Lost.`); onClose(); } },
    { icon: "ri-sticky-note-line", label: "Add Note", action: () => openModal("add-lead-note", { leadId }) },
  ];

  return (
    <div
      className="absolute right-0 top-8 z-50 w-56 rounded-xl border overflow-hidden shadow-lg"
      style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}
    >
      {actions.map((a) => (
        <button
          key={a.label}
          onClick={() => { a.action(); onClose(); }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-left transition-colors hover:bg-syngh-bg"
          style={{ color: a.color || "var(--syngh-text)" }}
        >
          <i className={`${a.icon} text-base w-4 h-4 flex items-center justify-center`} />
          <span>{a.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function EnquiriesPage() {
  const { openModal, crmLeadsStore, crmFollowUpsStore, showToast } = useSharedModals();
  const { getValues } = useMasterData();
  const navigate = useNavigate();

  const inquiryTypes = getValues("Inquiry Type");
  const leadSources = getValues("Lead Source");

  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const menuRef = useRef<HTMLDivElement>(null);

  const [activeStatFilter, setActiveStatFilter] = useState<string | null>(null);

  const [filters, setFilters] = useState<ColumnFilter>({
    lead: "",
    city: "",
    interest: "",
    source: "",
    assignedStaff: "",
    stage: "",
    followUpStatus: "",
    dateFrom: "",
  });

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenActionMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const clearFilters = () => {
    setActiveStatFilter(null);
    setFilters({
      lead: "",
      city: "",
      interest: "",
      source: "",
      assignedStaff: "",
      stage: "",
      followUpStatus: "",
      dateFrom: "",
    });
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const handleStatClick = (cardLabel: string) => {
    if (activeStatFilter === cardLabel) {
      setActiveStatFilter(null);
      clearFilters();
      return;
    }
    setActiveStatFilter(cardLabel);
    const base: ColumnFilter = {
      lead: "",
      city: "",
      interest: "",
      source: "",
      assignedStaff: "",
      stage: "",
      followUpStatus: "",
      dateFrom: "",
    };
    switch (cardLabel) {
      case "New Leads":
        setFilters({ ...base, stage: "new" });
        break;
      case "Converted":
        setFilters({ ...base, stage: "joined" });
        break;
      case "Lost Leads":
        setFilters({ ...base, stage: "lost" });
        break;
      case "Today Follow-ups":
        setFilters({ ...base, followUpStatus: "today" });
        break;
      case "Delayed Follow-ups":
        setFilters({ ...base, followUpStatus: "delayed" });
        break;
      case "Hot Leads":
        setFilters(base);
        break;
      default:
        setFilters(base);
    }
  };

  const filtered = useMemo(() => {
    return crmLeadsStore.filter((lead) => {
      const matchesFollowUpStatus = () => {
        if (!filters.followUpStatus) return true;
        if (filters.followUpStatus === "today") return isFollowUpToday(lead.nextFollowUp);
        if (filters.followUpStatus === "delayed") return isFollowUpDelayed(lead.nextFollowUp) && !isFollowUpToday(lead.nextFollowUp);
        if (filters.followUpStatus === "future") return isFollowUpFuture(lead.nextFollowUp);
        if (filters.followUpStatus === "none") return !lead.nextFollowUp;
        return true;
      };

      const matchesDateRange = () => {
        if (!filters.dateFrom) return true;
        const created = new Date(lead.createdAt);
        if (created < new Date(filters.dateFrom)) return false;
        return true;
      };

      const matchesFilters =
        (!filters.lead || lead.name.toLowerCase().includes(filters.lead.toLowerCase()) || lead.mobile.includes(filters.lead) || lead.email.toLowerCase().includes(filters.lead.toLowerCase())) &&
        (!filters.city || lead.city.toLowerCase().includes(filters.city.toLowerCase())) &&
        (!filters.interest || lead.inquiryType === filters.interest) &&
        (!filters.source || lead.source === filters.source) &&
        (!filters.assignedStaff || lead.assignedStaff === filters.assignedStaff) &&
        (!filters.stage || lead.stage === filters.stage) &&
        matchesFollowUpStatus() &&
        matchesDateRange();

      if (activeStatFilter === "Hot Leads") {
        const leadFollowUps = crmFollowUpsStore.filter((fu) => fu.leadId === lead.id).sort((a, b) => b.date.localeCompare(a.date));
        if (leadFollowUps[0]?.temperature !== "Hot") return false;
      }

      return matchesFilters;
    });
  }, [crmLeadsStore, filters, activeStatFilter, crmFollowUpsStore]);

  // Stats
  const totalLeads = crmLeadsStore.length;
  const newLeads = crmLeadsStore.filter((l) => l.stage === "new").length;
  const joinedLeads = crmLeadsStore.filter((l) => l.stage === "joined").length;
  const lostLeads = crmLeadsStore.filter((l) => l.stage === "lost").length;
  const conversionRate = totalLeads > 0 ? Math.round((joinedLeads / totalLeads) * 100) : 0;
  const todayFollowUps = crmLeadsStore.filter((l) => isFollowUpToday(l.nextFollowUp)).length;
  const delayedFollowUps = crmLeadsStore.filter((l) => isFollowUpDelayed(l.nextFollowUp) && !isFollowUpToday(l.nextFollowUp)).length;

  const hotLeads = crmFollowUpsStore.filter((f) => {
    const leadFollowUps = crmFollowUpsStore.filter((fu) => fu.leadId === f.leadId).sort((a, b) => b.date.localeCompare(a.date));
    return leadFollowUps[0]?.id === f.id && f.temperature === "Hot";
  }).length;

  const handleSelectAll = () => {
    if (selectedLeads.size === filtered.length && filtered.length > 0) {
      setSelectedLeads(new Set());
    } else {
      setSelectedLeads(new Set(filtered.map((l) => l.id)));
    }
  };

  const handleSelect = (id: string) => {
    setSelectedLeads((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleBulkMessage = () => {
    if (selectedLeads.size === 0) {
      showToast("Please select leads first.");
      return;
    }
    openModal("bulk-communication");
  };

  const dashCards = [
    { label: "Total Leads", value: totalLeads, icon: "ri-customer-service-line", color: "#D4AF37", bg: "rgba(212,175,55,0.08)" },
    { label: "New Leads", value: newLeads, icon: "ri-user-add-line", color: "#3B82F6", bg: "rgba(59,130,246,0.08)" },
    { label: "Today Follow-ups", value: todayFollowUps, icon: "ri-calendar-check-line", color: "#F59E0B", bg: "rgba(245,158,11,0.08)" },
    { label: "Delayed Follow-ups", value: delayedFollowUps, icon: "ri-alarm-warning-line", color: "#EF4444", bg: "rgba(239,68,68,0.08)" },
    { label: "Hot Leads", value: hotLeads, icon: "ri-fire-line", color: "#EF4444", bg: "rgba(239,68,68,0.08)" },
    { label: "Converted", value: joinedLeads, icon: "ri-check-double-line", color: "#22C55E", bg: "rgba(34,197,94,0.08)" },
    { label: "Lost Leads", value: lostLeads, icon: "ri-close-circle-line", color: "#9CA3AF", bg: "rgba(156,163,175,0.08)" },
    { label: "Conversion Rate", value: `${conversionRate}%`, icon: "ri-bar-chart-line", color: "#8B5CF6", bg: "rgba(139,92,246,0.08)" },
  ];

  return (
    <GymOwnerLayout
      title="Enquiries & CRM"
      subtitle="Manage leads, follow-ups, and pipeline"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            onClick={handleBulkMessage}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all whitespace-nowrap text-syngh-text-muted border-syngh-border hover:text-syngh-text hover:border-syngh-gold/30"
          >
            <i className="ri-mail-send-line" />
            Bulk Message
          </button>
          <button
            onClick={() => openModal("add-enquiry")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap text-syngh-bg"
            style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
          >
            <i className="ri-add-line" />
            Add Lead
          </button>
        </div>
      }
    >
      <div className="space-y-5">

        {/* Dashboard Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {dashCards.map((card) => {
            const isActive = activeStatFilter === card.label;
            return (
              <div
                key={card.label}
                onClick={() => handleStatClick(card.label)}
                className={`rounded-xl p-3 border text-center transition-all hover:scale-[1.02] cursor-pointer ${isActive ? "ring-2 ring-[#D4AF37]" : ""}`}
                style={{ background: card.bg, border: isActive ? "1px solid #D4AF37" : `1px solid ${card.color}25` }}
              >
                <div className="w-8 h-8 mx-auto mb-1.5 rounded-lg flex items-center justify-center" style={{ background: `${card.color}15`, border: `1px solid ${card.color}25` }}>
                  <i className={`${card.icon} text-sm`} style={{ color: card.color }} />
                </div>
                <p className="text-lg font-bold" style={{ color: card.color }}>{card.value}</p>
                <p className="text-[10px] text-syngh-text-muted leading-tight mt-0.5">{card.label}</p>
              </div>
            );
          })}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-syngh-border p-4 space-y-3">
          {/* Row 1 */}
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-semibold text-syngh-text-muted mb-1">Search lead/name/mobile/email</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-text-muted">
                  <i className="ri-search-line text-xs" />
                </span>
                <input
                  type="text"
                  value={filters.lead}
                  onChange={(e) => setFilters((f) => ({ ...f, lead: e.target.value }))}
                  placeholder="Search..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-syngh-border bg-syngh-bg text-syngh-text placeholder-syngh-text-muted outline-none transition-all focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/20"
                />
              </div>
            </div>
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[11px] font-semibold text-syngh-text-muted mb-1">City</label>
              <input
                type="text"
                value={filters.city}
                onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                placeholder="All cities"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-syngh-border bg-syngh-bg text-syngh-text placeholder-syngh-text-muted outline-none transition-all focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/20"
              />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] font-semibold text-syngh-text-muted mb-1">Inquiry Type</label>
              <select
                value={filters.interest}
                onChange={(e) => setFilters((f) => ({ ...f, interest: e.target.value }))}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-syngh-border bg-syngh-bg text-syngh-text outline-none transition-all focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/20 appearance-none cursor-pointer"
              >
                <option value="">All Types</option>
                {inquiryTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[11px] font-semibold text-syngh-text-muted mb-1">Source</label>
              <select
                value={filters.source}
                onChange={(e) => setFilters((f) => ({ ...f, source: e.target.value }))}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-syngh-border bg-syngh-bg text-syngh-text outline-none transition-all focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/20 appearance-none cursor-pointer"
              >
                <option value="">All Sources</option>
                {leadSources.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2 */}
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] font-semibold text-syngh-text-muted mb-1">Assigned Staff</label>
              <select
                value={filters.assignedStaff}
                onChange={(e) => setFilters((f) => ({ ...f, assignedStaff: e.target.value }))}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-syngh-border bg-syngh-bg text-syngh-text outline-none transition-all focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/20 appearance-none cursor-pointer"
              >
                <option value="">All Staff</option>
                {staffList.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] font-semibold text-syngh-text-muted mb-1">Stage</label>
              <select
                value={filters.stage}
                onChange={(e) => setFilters((f) => ({ ...f, stage: e.target.value }))}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-syngh-border bg-syngh-bg text-syngh-text outline-none transition-all focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/20 appearance-none cursor-pointer"
              >
                <option value="">All Stages</option>
                {pipelineStages.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] font-semibold text-syngh-text-muted mb-1">Follow-up Status</label>
              <select
                value={filters.followUpStatus}
                onChange={(e) => setFilters((f) => ({ ...f, followUpStatus: e.target.value }))}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-syngh-border bg-syngh-bg text-syngh-text outline-none transition-all focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/20 appearance-none cursor-pointer"
              >
                <option value="">All</option>
                <option value="today">Today</option>
                <option value="delayed">Delayed</option>
                <option value="future">Future</option>
                <option value="none">No Follow-up</option>
              </select>
            </div>
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[11px] font-semibold text-syngh-text-muted mb-1">Date From</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-syngh-border bg-syngh-bg text-syngh-text outline-none transition-all focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/20"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white whitespace-nowrap transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
              >
                <i className="ri-filter-3-line mr-1" />
                Apply Filters
              </button>
              <button
                onClick={clearFilters}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-all bg-white text-syngh-text border-[#D4AF37] hover:bg-syngh-gold/5"
              >
                <i className="ri-restart-line mr-1" />
                Reset
              </button>
            </div>
            {activeFilterCount > 0 && (
              <span className="text-[11px] font-medium text-syngh-gold bg-syngh-gold/10 px-2 py-1 rounded-lg border border-syngh-gold/20">
                {activeFilterCount} active
              </span>
            )}
          </div>
        </div>

        {/* Bulk action bar */}
        {selectedLeads.size > 0 && (
          <div className="rounded-xl p-3 border flex items-center justify-between" style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.25)" }}>
            <p className="text-sm font-medium text-syngh-gold">{selectedLeads.size} lead{selectedLeads.size > 1 ? "s" : ""} selected</p>
            <div className="flex items-center gap-2">
              <button
                onClick={handleBulkMessage}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap"
                style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.3)", color: "#D4AF37" }}
              >
                <i className="ri-mail-send-line" />
                Message
              </button>
              <button
                onClick={() => openModal("bulk-assign-staff")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap"
                style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.3)", color: "#3B82F6" }}
              >
                <i className="ri-user-add-line" />
                Assign Staff
              </button>
              <button
                onClick={() => openModal("bulk-change-stage")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap"
                style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.3)", color: "#8B5CF6" }}
              >
                <i className="ri-exchange-line" />
                Change Stage
              </button>
              <button
                onClick={() => openModal("bulk-schedule-followup")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap"
                style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.3)", color: "#22C55E" }}
              >
                <i className="ri-calendar-check-line" />
                Schedule Follow-up
              </button>
              <button
                onClick={() => setSelectedLeads(new Set())}
                className="text-xs text-syngh-text-muted hover:text-syngh-text transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-syngh-card border border-syngh-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto" style={{ minWidth: "100%" }}>
            <table className="w-full" style={{ minWidth: "1080px" }}>
              <colgroup>
                <col style={{ width: "40px" }} />
                <col style={{ width: "220px" }} />
                <col style={{ width: "260px" }} />
                <col style={{ width: "200px" }} />
                <col style={{ width: "160px" }} />
                <col style={{ width: "150px" }} />
                <col style={{ width: "150px" }} />
                <col style={{ width: "160px" }} />
              </colgroup>
              <thead className="border-b border-syngh-border sticky top-0 z-10">
                <tr style={{ background: "var(--syngh-bg)" }}>
                  <th className="px-3 py-3 text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-[#D4AF37]"
                      checked={selectedLeads.size === filtered.length && filtered.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="text-left text-[11px] font-bold text-syngh-text-muted px-3 py-3 uppercase tracking-wider">Lead</th>
                  <th className="text-left text-[11px] font-bold text-syngh-text-muted px-3 py-3 uppercase tracking-wider">Contact</th>
                  <th className="text-left text-[11px] font-bold text-syngh-text-muted px-3 py-3 uppercase tracking-wider">Interest &amp; Source</th>
                  <th className="text-left text-[11px] font-bold text-syngh-text-muted px-3 py-3 uppercase tracking-wider">Assigned To</th>
                  <th className="text-left text-[11px] font-bold text-syngh-text-muted px-3 py-3 uppercase tracking-wider">Stage</th>
                  <th className="text-left text-[11px] font-bold text-syngh-text-muted px-3 py-3 uppercase tracking-wider">Follow-up</th>
                  <th className="text-center text-[11px] font-bold text-syngh-text-muted px-3 py-3 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {filtered.map((lead) => {
                  const stage = getStageBadge(lead.stage);
                  const isSelected = selectedLeads.has(lead.id);
                  const followUpBadge = getFollowUpBadge(lead.nextFollowUp);

                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-syngh-bg/50 transition-colors"
                      style={{ height: "60px", ...(isSelected ? { background: "rgba(212,175,55,0.04)" } : {}) }}
                    >
                      {/* Checkbox */}
                      <td className="px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          className="w-4 h-4 accent-[#D4AF37]"
                          checked={isSelected}
                          onChange={() => handleSelect(lead.id)}
                        />
                      </td>

                      {/* Lead: Avatar + Name + Mobile */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ background: `${stage.color}cc` }}
                          >
                            {getInitials(lead.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <button
                              className="text-sm font-bold text-syngh-text hover:text-syngh-gold transition-colors text-left block whitespace-nowrap overflow-hidden text-ellipsis"
                              onClick={() => navigate(`/gym-owner/lead/${lead.id}`)}
                              title={lead.name}
                            >
                              {lead.name}
                            </button>
                            <p className="text-[11px] text-syngh-text-muted whitespace-nowrap overflow-hidden text-ellipsis">{lead.mobile}</p>
                          </div>
                        </div>
                      </td>

                      {/* Contact: Email + City */}
                      <td className="px-3 py-3">
                        <p className="text-[11px] text-syngh-text whitespace-nowrap overflow-hidden text-ellipsis" title={lead.email}>{lead.email}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <i className="ri-map-pin-2-line text-[10px] text-syngh-text-muted" />
                          <p className="text-[11px] text-syngh-text-muted whitespace-nowrap">{lead.city}</p>
                        </div>
                      </td>

                      {/* Interest & Source */}
                      <td className="px-3 py-3">
                        <span className="inline-block text-[11px] font-semibold text-syngh-gold whitespace-nowrap">{lead.inquiryType}</span>
                        <p className="text-[11px] text-syngh-text-muted whitespace-nowrap overflow-hidden text-ellipsis mt-0.5">{lead.source}</p>
                      </td>

                      {/* Assigned To */}
                      <td className="px-3 py-3">
                        <p className="text-[11px] text-syngh-text whitespace-nowrap">{lead.assignedStaff}</p>
                      </td>

                      {/* Stage Badge */}
                      <td className="px-3 py-3">
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border whitespace-nowrap"
                          style={{ background: stage.bg, color: stage.color, border: `1px solid ${stage.color}30` }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: stage.color }} />
                          {stage.label}
                        </span>
                      </td>

                      {/* Follow-up Date Badge */}
                      <td className="px-3 py-3">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold border whitespace-nowrap"
                          style={{ background: followUpBadge.bg, color: followUpBadge.color, border: `1px solid ${followUpBadge.color}30` }}
                        >
                          {followUpBadge.label}
                        </span>
                      </td>

                      {/* Actions: 3 visible icons + More menu */}
                      <td className="px-3 py-3 text-center">
                        <div className="flex items-center justify-center gap-1" ref={openActionMenu === lead.id ? menuRef : undefined}>
                          <button
                            onClick={() => navigate(`/gym-owner/lead/${lead.id}`)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg border text-syngh-text-muted hover:text-syngh-gold hover:border-syngh-gold/30 transition-all"
                            style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}
                            title="View Profile"
                          >
                            <i className="ri-eye-line text-sm" />
                          </button>
                          <button
                            onClick={() => openModal("add-follow-up", { leadId: lead.id })}
                            className="w-7 h-7 flex items-center justify-center rounded-lg border text-syngh-text-muted hover:text-syngh-gold hover:border-syngh-gold/30 transition-all"
                            style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}
                            title="Add Follow-up"
                          >
                            <i className="ri-calendar-check-line text-sm" />
                          </button>
                          <div className="relative">
                            <button
                              onClick={() => setOpenActionMenu(openActionMenu === lead.id ? null : lead.id)}
                              className="w-7 h-7 flex items-center justify-center rounded-lg border text-syngh-text-muted hover:text-syngh-gold hover:border-syngh-gold/30 transition-all"
                              style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}
                              title="More Actions"
                            >
                              <i className="ri-more-2-line text-sm" />
                            </button>
                            {openActionMenu === lead.id && (
                              <ActionMenu
                                leadId={lead.id}
                                leadName={lead.name}
                                stage={lead.stage}
                                onClose={() => setOpenActionMenu(null)}
                              />
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="p-12 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-syngh-bg border border-syngh-border flex items-center justify-center">
                <i className="ri-customer-service-line text-xl text-syngh-text-muted" />
              </div>
              <p className="text-sm font-medium text-syngh-text">No leads found</p>
              <p className="text-xs text-syngh-text-muted mt-1">Try adjusting the filters or add a new lead</p>
            </div>
          )}

          {/* Table footer */}
          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
              <p className="text-xs text-syngh-text-muted">Showing {filtered.length} of {crmLeadsStore.length} leads</p>
              <p className="text-xs text-syngh-text-muted">{selectedLeads.size > 0 ? `${selectedLeads.size} selected` : ""}</p>
            </div>
          )}
        </div>
      </div>

    </GymOwnerLayout>
  );
}