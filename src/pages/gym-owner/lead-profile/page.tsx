import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { useSharedModals } from "@/contexts/SharedModalsContext";
import { pipelineStages } from "@/mocks/crm";

const today = new Date().toISOString().split("T")[0];

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function getStageBadge(stageId: string) {
  const stage = pipelineStages.find((s) => s.id === stageId);
  return stage || { label: stageId, color: "#9CA3AF", bg: "#F9FAFB" };
}

function getSourceIcon(source: string) {
  if (source === "Facebook") return "ri-facebook-circle-fill";
  if (source === "Instagram") return "ri-instagram-line";
  if (source === "Google") return "ri-google-line";
  if (source === "Referral") return "ri-user-heart-line";
  if (source === "Website") return "ri-global-line";
  return "ri-walk-line";
}

function getChannelIcon(channel: string) {
  if (channel === "Email") return "ri-mail-line";
  if (channel === "WhatsApp") return "ri-whatsapp-line";
  if (channel === "SMS") return "ri-message-2-line";
  if (channel === "App Notification") return "ri-notification-3-line";
  if (channel === "Call") return "ri-phone-line";
  if (channel === "Walk-in") return "ri-walk-line";
  return "ri-chat-1-line";
}

function getChannelColor(channel: string) {
  if (channel === "Email") return "#3B82F6";
  if (channel === "WhatsApp") return "#22C55E";
  if (channel === "SMS") return "#8B5CF6";
  if (channel === "App Notification") return "#F59E0B";
  if (channel === "Call") return "#D4AF37";
  if (channel === "Walk-in") return "#EF4444";
  return "#9CA3AF";
}

function getTempBadge(temp: string) {
  if (temp === "Hot") return { color: "#EF4444", bg: "#FEF2F2", icon: "ri-fire-line", label: "Hot" };
  if (temp === "Warm") return { color: "#F59E0B", bg: "#FFF7ED", icon: "ri-sun-line", label: "Warm" };
  return { color: "#9CA3AF", bg: "#F9FAFB", icon: "ri-snowflake-line", label: "Cold" };
}

const TABS = ["Overview", "Follow-up Timeline", "Communication History", "Notes", "Stage History", "Files"];

export default function LeadProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    crmLeadsStore,
    crmFollowUpsStore,
    crmCommunicationsStore,
    crmNotesStore,
    crmStageHistoryStore,
    crmFilesStore,
    openModal,
  } = useSharedModals();

  const [activeTab, setActiveTab] = useState("Overview");

  const lead = crmLeadsStore.find((l) => l.id === id);
  const stage = lead ? getStageBadge(lead.stage) : null;

  const leadFollowUps = crmFollowUpsStore.filter((f) => f.leadId === id).sort((a, b) => b.date.localeCompare(a.date));
  const leadComms = crmCommunicationsStore.filter((c) => c.leadId === id).sort((a, b) => b.date.localeCompare(a.date));
  const leadNotes = crmNotesStore.filter((n) => n.leadId === id).sort((a, b) => b.date.localeCompare(a.date));
  const leadStageHistory = crmStageHistoryStore.filter((h) => h.leadId === id).sort((a, b) => b.date.localeCompare(a.date));
  const leadFiles = crmFilesStore.filter((f) => f.leadId === id).sort((a, b) => b.uploadedDate.localeCompare(a.uploadedDate));

  const latestFollowUp = leadFollowUps[0];

  if (!lead) {
    return (
      <GymOwnerLayout title="Lead Not Found" subtitle="">
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <i className="ri-user-search-line text-5xl text-syngh-text-muted" />
          <p className="text-lg font-semibold text-syngh-text">Lead not found</p>
          <button onClick={() => navigate("/gym-owner/enquiries")} className="syngh-btn-primary px-6 py-2.5 text-sm">
            Back to CRM
          </button>
        </div>
      </GymOwnerLayout>
    );
  }

  const infoItems = [
    { icon: "ri-phone-line", label: "Mobile", value: lead.mobile },
    { icon: "ri-mail-line", label: "Email", value: lead.email },
    { icon: "ri-map-pin-2-line", label: "City", value: lead.city },
    { icon: "ri-search-eye-line", label: "Inquiry Type", value: lead.inquiryType },
    { icon: "ri-star-line", label: "Interested In", value: lead.interestedIn },
    { icon: getSourceIcon(lead.source), label: "Source", value: lead.source },
    { icon: "ri-user-line", label: "Assigned Staff", value: lead.assignedStaff },
    { icon: "ri-calendar-todo-line", label: "Next Follow-up", value: lead.nextFollowUp || "Not scheduled" },
    { icon: "ri-user-add-line", label: "Created By", value: lead.createdBy },
    { icon: "ri-calendar-line", label: "Created Date", value: lead.createdDate },
  ];

  return (
    <GymOwnerLayout
      title={lead.name}
      subtitle={`Lead Profile — ${lead.id}`}
      headerActions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/gym-owner/enquiries")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-syngh-text-muted border border-syngh-border hover:text-syngh-text transition-all whitespace-nowrap"
          >
            <i className="ri-arrow-left-line" />
            Back
          </button>
          <button
            onClick={() => openModal("add-follow-up", { leadId: lead.id })}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-all whitespace-nowrap text-syngh-text-muted border-syngh-border hover:text-syngh-gold hover:border-syngh-gold/30"
          >
            <i className="ri-calendar-check-line" />
            Add Follow-up
          </button>
          <button
            onClick={() => openModal("send-communication", { leadId: lead.id })}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-all whitespace-nowrap text-syngh-text-muted border-syngh-border hover:text-syngh-gold hover:border-syngh-gold/30"
          >
            <i className="ri-send-plane-line" />
            Send Message
          </button>
          <button
            onClick={() => openModal("change-stage", { leadId: lead.id })}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-all whitespace-nowrap text-syngh-text-muted border-syngh-border hover:text-syngh-gold hover:border-syngh-gold/30"
          >
            <i className="ri-exchange-line" />
            Change Stage
          </button>
          {lead.stage !== "joined" && (
            <button
              onClick={() => openModal("convert-lead", { leadId: lead.id })}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white whitespace-nowrap"
              style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
            >
              <i className="ri-user-add-line" />
              Convert to Member
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        {/* Lead Header Card */}
        <div
          className="rounded-xl p-5 border"
          style={{ background: "linear-gradient(135deg, rgba(212,175,55,0.06), rgba(212,175,55,0.02))", border: "1px solid rgba(212,175,55,0.2)" }}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
              style={{ background: `${stage?.color}cc` }}
            >
              {getInitials(lead.name)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl font-bold text-syngh-text">{lead.name}</h1>
                {stage && (
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border"
                    style={{ background: stage.bg, color: stage.color, border: `1px solid ${stage.color}30` }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: stage.color }} />
                    {stage.label}
                  </span>
                )}
                {latestFollowUp && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold border"
                    style={{
                      background: getTempBadge(latestFollowUp.temperature).bg,
                      color: getTempBadge(latestFollowUp.temperature).color,
                      border: `1px solid ${getTempBadge(latestFollowUp.temperature).color}30`,
                    }}
                  >
                    <i className={`${getTempBadge(latestFollowUp.temperature).icon} text-xs`} />
                    {latestFollowUp.temperature}
                  </span>
                )}
              </div>
              <p className="text-sm text-syngh-text-muted">{lead.mobile} &middot; {lead.email} &middot; {lead.city}</p>
              <p className="text-xs text-syngh-text-muted mt-1">
                {lead.inquiryType} &bull; {lead.interestedIn} &bull; Source: {lead.source} &bull; Assigned: {lead.assignedStaff}
              </p>
            </div>
            <div className="flex flex-col gap-2 text-right flex-shrink-0">
              <div className="text-xs text-syngh-text-muted">
                <span>Created: </span>
                <span className="font-medium text-syngh-text">{lead.createdDate}</span>
              </div>
              {lead.nextFollowUp && (
                <div className="text-xs">
                  <span className="text-syngh-text-muted">Next Follow-up: </span>
                  <span
                    className="font-semibold"
                    style={{ color: lead.nextFollowUp < today ? "#EF4444" : lead.nextFollowUp === today ? "#F59E0B" : "#22C55E" }}
                  >
                    {lead.nextFollowUp === today ? "Today" : lead.nextFollowUp}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Quick action row */}
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-syngh-border">
            {[
              { icon: "ri-calendar-check-line", label: "Follow-up", action: () => openModal("add-follow-up", { leadId: lead.id }) },
              { icon: "ri-exchange-line", label: "Change Stage", action: () => openModal("change-stage", { leadId: lead.id }) },
              { icon: "ri-mail-line", label: "Email", action: () => openModal("send-communication", { leadId: lead.id, channel: "Email" }) },
              { icon: "ri-notification-3-line", label: "App Notify", action: () => openModal("send-communication", { leadId: lead.id, channel: "App Notification" }) },
              { icon: "ri-whatsapp-line", label: "WhatsApp", action: () => openModal("send-communication", { leadId: lead.id, channel: "WhatsApp" }) },
              { icon: "ri-sticky-note-line", label: "Add Note", action: () => openModal("add-lead-note", { leadId: lead.id }) },
              ...(lead.stage !== "joined" ? [{ icon: "ri-user-add-line", label: "Convert to Member", action: () => openModal("convert-lead", { leadId: lead.id }), gold: true }] : []),
            ].map((btn) => (
              <button
                key={btn.label}
                onClick={btn.action}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap ${(btn as any).gold ? "text-white border-syngh-gold/30" : "text-syngh-text-muted border-syngh-border hover:text-syngh-gold hover:border-syngh-gold/30"}`}
                style={{ background: (btn as any).gold ? "linear-gradient(135deg, #D4AF37, #B8960B)" : "var(--syngh-bg)" }}
              >
                <i className={`${btn.icon} text-sm`} />
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-syngh-bg rounded-xl p-1 border border-syngh-border overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${activeTab === tab ? "bg-white text-syngh-gold border border-syngh-border" : "text-syngh-text-muted hover:text-syngh-text"}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "Overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Lead Info */}
            <div className="lg:col-span-2 bg-syngh-card border border-syngh-border rounded-xl p-5">
              <h3 className="text-sm font-semibold text-syngh-text mb-4 flex items-center gap-2">
                <i className="ri-user-line text-syngh-gold" /> Lead Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {infoItems.map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-syngh-bg border border-syngh-border flex items-center justify-center flex-shrink-0 mt-0.5">
                      <i className={`${item.icon} text-xs text-syngh-gold`} />
                    </div>
                    <div>
                      <p className="text-[10px] text-syngh-text-muted uppercase tracking-wide">{item.label}</p>
                      <p className="text-sm font-medium text-syngh-text mt-0.5">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              {lead.notes && (
                <div className="mt-4 pt-4 border-t border-syngh-border">
                  <p className="text-xs text-syngh-text-muted mb-1">Initial Notes</p>
                  <p className="text-sm text-syngh-text">{lead.notes}</p>
                </div>
              )}
            </div>

            {/* Summary Stats */}
            <div className="flex flex-col gap-4">
              <div className="bg-syngh-card border border-syngh-border rounded-xl p-4">
                <h3 className="text-xs font-semibold text-syngh-text mb-3 flex items-center gap-2">
                  <i className="ri-bar-chart-line text-syngh-gold" /> Activity Summary
                </h3>
                <div className="space-y-3">
                  {[
                    { label: "Follow-ups", value: leadFollowUps.length, icon: "ri-calendar-check-line", color: "#D4AF37" },
                    { label: "Messages Sent", value: leadComms.length, icon: "ri-mail-send-line", color: "#3B82F6" },
                    { label: "Notes", value: leadNotes.length, icon: "ri-sticky-note-line", color: "#8B5CF6" },
                    { label: "Stage Changes", value: leadStageHistory.length, icon: "ri-exchange-line", color: "#F59E0B" },
                  ].map((s) => (
                    <div key={s.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15`, border: `1px solid ${s.color}25` }}>
                          <i className={`${s.icon} text-xs`} style={{ color: s.color }} />
                        </div>
                        <span className="text-xs text-syngh-text">{s.label}</span>
                      </div>
                      <span className="text-sm font-bold text-syngh-text">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latest Follow-up */}
              {latestFollowUp && (
                <div className="bg-syngh-card border border-syngh-border rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-syngh-text mb-3 flex items-center gap-2">
                    <i className="ri-time-line text-syngh-gold" /> Latest Follow-up
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold"
                        style={{ background: getTempBadge(latestFollowUp.temperature).bg, color: getTempBadge(latestFollowUp.temperature).color }}
                      >
                        <i className={`${getTempBadge(latestFollowUp.temperature).icon} text-[10px]`} />
                        {latestFollowUp.temperature}
                      </span>
                      <span className="text-xs text-syngh-text-muted">{latestFollowUp.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <i className={`${getChannelIcon(latestFollowUp.type)} text-sm`} style={{ color: getChannelColor(latestFollowUp.type) }} />
                      <span className="text-xs font-medium text-syngh-text">{latestFollowUp.type}</span>
                    </div>
                    <p className="text-xs text-syngh-text-muted leading-relaxed line-clamp-3">{latestFollowUp.notes}</p>
                    <p className="text-xs text-syngh-text-muted">By {latestFollowUp.createdBy}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "Follow-up Timeline" && (
          <div className="bg-syngh-card border border-syngh-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-semibold text-syngh-text flex items-center gap-2">
                <i className="ri-timeline-view text-syngh-gold" /> Follow-up Timeline
              </h3>
              <button
                onClick={() => openModal("add-follow-up", { leadId: lead.id })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white whitespace-nowrap"
                style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
              >
                <i className="ri-add-line" />
                Add Follow-up
              </button>
            </div>

            {leadFollowUps.length === 0 ? (
              <div className="text-center py-12">
                <i className="ri-calendar-check-line text-3xl text-syngh-text-muted mb-3 block" />
                <p className="text-sm text-syngh-text-muted">No follow-ups yet</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-px bg-syngh-border" />
                <div className="space-y-5">
                  {leadFollowUps.map((fu, idx) => {
                    const temp = getTempBadge(fu.temperature);
                    const channelColor = getChannelColor(fu.type);
                    const stageBadge = getStageBadge(fu.stage || "");
                    return (
                      <div key={fu.id} className="flex gap-4">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 relative z-10"
                          style={{ background: channelColor, border: `2px solid var(--syngh-card)` }}
                        >
                          <i className={`${getChannelIcon(fu.type)} text-white text-xs`} />
                        </div>
                        <div
                          className="flex-1 rounded-xl p-4 border"
                          style={{ background: idx === 0 ? "rgba(212,175,55,0.04)" : "var(--syngh-bg)", border: idx === 0 ? "1px solid rgba(212,175,55,0.2)" : "1px solid var(--syngh-border)" }}
                        >
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="text-xs font-semibold text-syngh-text">{fu.type}</span>
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold"
                              style={{ background: temp.bg, color: temp.color }}
                            >
                              <i className={`${temp.icon} text-[10px]`} />
                              {temp.label}
                            </span>
                            {fu.stage && (
                              <span
                                className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                                style={{ background: stageBadge.bg, color: stageBadge.color }}
                              >
                                {stageBadge.label}
                              </span>
                            )}
                            <span className="text-xs text-syngh-text-muted ml-auto">{fu.date}</span>
                          </div>
                          <p className="text-sm text-syngh-text leading-relaxed">{fu.notes}</p>
                          <div className="flex flex-wrap gap-4 mt-2">
                            <span className="text-xs text-syngh-text-muted">By {fu.createdBy}</span>
                            {fu.nextFollowUpDate && (
                              <span className="text-xs">
                                <span className="text-syngh-text-muted">Next: </span>
                                <span className="font-medium text-syngh-gold">{fu.nextFollowUpDate}</span>
                              </span>
                            )}
                            {fu.assignedStaff && (
                              <span className="text-xs text-syngh-text-muted">Assigned: {fu.assignedStaff}</span>
                            )}
                            {fu.attachment && (
                              <span className="text-xs flex items-center gap-1 text-syngh-gold">
                                <i className="ri-attachment-line" />
                                {fu.attachment}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "Communication History" && (
          <div className="bg-syngh-card border border-syngh-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-semibold text-syngh-text flex items-center gap-2">
                <i className="ri-chat-history-line text-syngh-gold" /> Communication History
              </h3>
              <button
                onClick={() => openModal("send-communication", { leadId: lead.id })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white whitespace-nowrap"
                style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
              >
                <i className="ri-send-plane-line" />
                Send Message
              </button>
            </div>

            {leadComms.length === 0 ? (
              <div className="text-center py-12">
                <i className="ri-mail-open-line text-3xl text-syngh-text-muted mb-3 block" />
                <p className="text-sm text-syngh-text-muted">No communications yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {leadComms.map((comm) => {
                  const channelColor = getChannelColor(comm.channel);
                  return (
                    <div key={comm.id} className="rounded-xl border p-4" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ background: `${channelColor}15`, border: `1px solid ${channelColor}25` }}
                          >
                            <i className={`${getChannelIcon(comm.channel)} text-xs`} style={{ color: channelColor }} />
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-syngh-text">{comm.channel}</span>
                            {comm.subject && <span className="text-xs text-syngh-text-muted ml-2">— {comm.subject}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {comm.deliveryStatus && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-green-50 text-green-700 border border-green-100">
                              {comm.deliveryStatus}
                            </span>
                          )}
                          {comm.leadResponse && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20">
                              {comm.leadResponse}
                            </span>
                          )}
                          <span className="text-xs text-syngh-text-muted">{comm.date}</span>
                        </div>
                      </div>
                      <p className="text-sm text-syngh-text leading-relaxed line-clamp-3">{comm.message}</p>
                      <p className="text-xs text-syngh-text-muted mt-2">Sent by {comm.sentBy}{comm.template ? ` · Template: ${comm.template}` : ""}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "Notes" && (
          <div className="bg-syngh-card border border-syngh-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-semibold text-syngh-text flex items-center gap-2">
                <i className="ri-sticky-note-2-line text-syngh-gold" /> Notes
              </h3>
              <button
                onClick={() => openModal("add-lead-note", { leadId: lead.id })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white whitespace-nowrap"
                style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
              >
                <i className="ri-add-line" />
                Add Note
              </button>
            </div>

            {leadNotes.length === 0 ? (
              <div className="text-center py-12">
                <i className="ri-sticky-note-line text-3xl text-syngh-text-muted mb-3 block" />
                <p className="text-sm text-syngh-text-muted">No notes yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {leadNotes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl p-4 border"
                    style={{
                      background: note.isImportant ? "rgba(212,175,55,0.04)" : "var(--syngh-bg)",
                      border: note.isImportant ? "1px solid rgba(212,175,55,0.25)" : "1px solid var(--syngh-border)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded border"
                        style={{ background: "rgba(212,175,55,0.08)", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.2)" }}
                      >
                        {note.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {note.isImportant && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-red-50 text-red-500 border border-red-100">Important</span>
                        )}
                        <span className="text-xs text-syngh-text-muted">{note.date}</span>
                      </div>
                    </div>
                    <p className="text-sm text-syngh-text leading-relaxed">{note.content}</p>
                    <p className="text-xs text-syngh-text-muted mt-2">By {note.createdBy}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "Stage History" && (
          <div className="bg-syngh-card border border-syngh-border rounded-xl p-5">
            <h3 className="text-sm font-semibold text-syngh-text mb-5 flex items-center gap-2">
              <i className="ri-history-line text-syngh-gold" /> Stage & Activity History
            </h3>

            {leadStageHistory.length === 0 ? (
              <div className="text-center py-12">
                <i className="ri-exchange-line text-3xl text-syngh-text-muted mb-3 block" />
                <p className="text-sm text-syngh-text-muted">No stage changes recorded yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {leadStageHistory.map((h) => {
                  const oldStage = getStageBadge(h.oldStage);
                  const newStage = getStageBadge(h.newStage);
                  return (
                    <div key={h.id} className="rounded-xl border p-4" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        {h.oldStage && (
                          <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: oldStage.bg, color: oldStage.color }}>
                            {oldStage.label}
                          </span>
                        )}
                        {h.oldStage && <i className="ri-arrow-right-line text-syngh-text-muted text-sm" />}
                        <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: newStage.bg, color: newStage.color }}>
                          {newStage.label}
                        </span>
                        <span className="text-xs text-syngh-text-muted ml-auto">{h.date}</span>
                      </div>
                      {h.reason && <p className="text-sm text-syngh-text">{h.reason}</p>}
                      <div className="flex flex-wrap gap-4 mt-2">
                        <span className="text-xs text-syngh-text-muted">By {h.changedBy}</span>
                        {h.newAssignedStaff && h.oldAssignedStaff !== h.newAssignedStaff && (
                          <span className="text-xs text-syngh-text-muted">
                            Reassigned: {h.oldAssignedStaff} → <span className="font-medium text-syngh-gold">{h.newAssignedStaff}</span>
                          </span>
                        )}
                        {h.newInterestedIn && h.oldInterestedIn !== h.newInterestedIn && (
                          <span className="text-xs text-syngh-text-muted">
                            Interest: {h.oldInterestedIn} → <span className="font-medium text-syngh-gold">{h.newInterestedIn}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "Files" && (
          <div className="bg-syngh-card border border-syngh-border rounded-xl p-5">
            <h3 className="text-sm font-semibold text-syngh-text mb-5 flex items-center gap-2">
              <i className="ri-folder-line text-syngh-gold" /> Attached Files
            </h3>

            {leadFiles.length === 0 ? (
              <div className="text-center py-12">
                <i className="ri-folder-open-line text-3xl text-syngh-text-muted mb-3 block" />
                <p className="text-sm text-syngh-text-muted">No files attached</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {leadFiles.map((file) => (
                  <div key={file.id} className="rounded-xl border p-4 flex items-center gap-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                    <div className="w-10 h-10 rounded-xl bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                      <i className={`${file.type === "PDF" ? "ri-file-pdf-line" : "ri-file-line"} text-syngh-gold text-lg`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-syngh-text truncate">{file.name}</p>
                      <p className="text-xs text-syngh-text-muted">{file.size} &middot; {file.uploadedDate}</p>
                      <p className="text-xs text-syngh-text-muted">By {file.uploadedBy}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </GymOwnerLayout>
  );
}