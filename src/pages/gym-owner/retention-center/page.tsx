import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { retentionStats, atRiskMembers } from "@/mocks/aiRetentionMarketing";
import { useSharedModals } from "@/contexts/SharedModalsContext";

const riskCards = [
  { key: "atRiskMembers" as const, label: "At Risk Members", icon: "ri-alert-line", color: "text-syngh-warning", bg: "bg-syngh-warning/10", border: "border-syngh-warning/20" },
  { key: "inactiveMembers" as const, label: "Inactive Members", icon: "ri-user-unfollow-line", color: "text-syngh-textMuted", bg: "bg-syngh-textMuted/10", border: "border-syngh-textMuted/20" },
  { key: "expiringSoon" as const, label: "Expiring Soon", icon: "ri-time-line", color: "text-syngh-warning", bg: "bg-syngh-warning/10", border: "border-syngh-warning/20" },
  { key: "expiredMembers" as const, label: "Expired Members", icon: "ri-user-forbid-line", color: "text-syngh-danger", bg: "bg-syngh-danger/10", border: "border-syngh-danger/20" },
  { key: "unpaidMembers" as const, label: "Unpaid Members", icon: "ri-money-cny-circle-line", color: "text-syngh-danger", bg: "bg-syngh-danger/10", border: "border-syngh-danger/20" },
  { key: "winbackOpportunities" as const, label: "Winback Opportunities", icon: "ri-refresh-line", color: "text-syngh-gold", bg: "bg-syngh-gold/10", border: "border-syngh-gold/20" },
];

export default function RetentionCenter() {
  const { openModal } = useSharedModals();
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<{ member: typeof atRiskMembers[0]; action: string } | null>(null);

  const filtered = activeFilter === "all"
    ? atRiskMembers
    : atRiskMembers.filter((m) => m.status === activeFilter);

  const handleAction = (member: typeof atRiskMembers[0], action: string) => {
    setActionModal({ member, action });
  };

  return (
    <GymOwnerLayout
      title="Retention Center"
      subtitle="Monitor, engage, and retain your members"
      headerActions={
        <button className="px-4 py-2 rounded-lg bg-syngh-gold text-syngh-bg text-sm font-medium hover:bg-syngh-goldLight transition-colors whitespace-nowrap">
          <i className="ri-robot-2-line mr-2" />
          AI Retention Report
        </button>
      }
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {riskCards.map((card) => (
          <button
            key={card.key}
            onClick={() => setActiveFilter(card.key === "atRiskMembers" ? "at-risk" : card.key === "inactiveMembers" ? "inactive" : card.key === "expiringSoon" ? "expiring" : card.key === "expiredMembers" ? "expired" : card.key === "unpaidMembers" ? "unpaid" : "all")}
            className={`bg-syngh-card border rounded-lg p-4 text-left transition-colors hover:border-syngh-gold/30 ${
              activeFilter === (card.key === "atRiskMembers" ? "at-risk" : card.key === "inactiveMembers" ? "inactive" : card.key === "expiringSoon" ? "expiring" : card.key === "expiredMembers" ? "expired" : card.key === "unpaidMembers" ? "unpaid" : "all")
                ? "border-syngh-gold"
                : "border-syngh-border"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${card.bg} ${card.border}`}>
                <i className={`${card.icon} ${card.color} text-lg`} />
              </div>
              <span className={`text-2xl font-bold ${card.color}`}>
                {retentionStats[card.key]}
              </span>
            </div>
            <p className="text-sm text-white font-medium">{card.label}</p>
          </button>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
        {[
          { id: "all", label: "All Members", count: atRiskMembers.length },
          { id: "expiring", label: "Expiring Soon", count: atRiskMembers.filter((m) => m.status === "expiring").length },
          { id: "expired", label: "Expired", count: atRiskMembers.filter((m) => m.status === "expired").length },
          { id: "at-risk", label: "At Risk", count: atRiskMembers.filter((m) => m.status === "at-risk").length },
          { id: "blocked", label: "Blocked", count: atRiskMembers.filter((m) => m.status === "blocked").length },
          { id: "active", label: "Active", count: atRiskMembers.filter((m) => m.status === "active").length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeFilter === tab.id
                ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20"
                : "bg-syngh-card text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
            }`}
          >
            {tab.label}
            <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${activeFilter === tab.id ? "bg-syngh-gold/20 text-syngh-gold" : "bg-syngh-bg text-syngh-textMuted"}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Members Table */}
      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-syngh-border">
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Member</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Mobile</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Last Visit</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Plan</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Expiry</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Risk Reason</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Suggested Action</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filtered.map((member) => (
                <tr key={member.id} className="hover:bg-syngh-bg/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-bold">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{member.name}</p>
                        <p className="text-xs text-syngh-textMuted">{member.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-syngh-text">{member.mobile}</td>
                  <td className="px-4 py-3 text-sm text-syngh-text">{member.lastVisit}</td>
                  <td className="px-4 py-3 text-sm text-syngh-text">{member.plan}</td>
                  <td className="px-4 py-3">
                    <span className={`text-sm ${member.daysLeft <= 0 ? "text-syngh-danger" : member.daysLeft <= 7 ? "text-syngh-warning" : "text-syngh-text"}`}>
                      {member.expiry}
                    </span>
                    {member.daysLeft > 0 && (
                      <span className="text-xs text-syngh-textMuted block">{member.daysLeft} days left</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-syngh-text max-w-[200px]">{member.riskReason}</td>
                  <td className="px-4 py-3 text-sm text-syngh-text max-w-[200px]">{member.suggestedAction}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block text-xs font-medium px-2 py-1 rounded-full ${
                        member.status === "expired"
                          ? "bg-syngh-danger/10 text-syngh-danger"
                          : member.status === "expiring"
                          ? "bg-syngh-warning/10 text-syngh-warning"
                          : member.status === "at-risk"
                          ? "bg-syngh-warning/10 text-syngh-warning"
                          : member.status === "blocked"
                          ? "bg-syngh-textMuted/10 text-syngh-textMuted"
                          : "bg-syngh-success/10 text-syngh-success"
                      }`}
                    >
                      {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleAction(member, "WhatsApp")}
                        className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-success/10 text-syngh-success hover:bg-syngh-success/20 transition-colors"
                        title="WhatsApp"
                      >
                        <i className="ri-whatsapp-line text-sm" />
                      </button>
                      <button
                        onClick={() => handleAction(member, "SMS")}
                        className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-info/10 text-syngh-info hover:bg-syngh-info/20 transition-colors"
                        title="SMS"
                      >
                        <i className="ri-message-3-line text-sm" />
                      </button>
                      <button
                        onClick={() => handleAction(member, "Call")}
                        className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-gold/10 text-syngh-gold hover:bg-syngh-gold/20 transition-colors"
                        title="Call"
                      >
                        <i className="ri-phone-line text-sm" />
                      </button>
                      <button
                        onClick={() => handleAction(member, "Discount")}
                        className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-warning/10 text-syngh-warning hover:bg-syngh-warning/20 transition-colors"
                        title="Offer Discount"
                      >
                        <i className="ri-percent-line text-sm" />
                      </button>
                      <button
                        onClick={() => handleAction(member, "Trainer")}
                        className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-cardHover text-syngh-textMuted hover:text-syngh-text transition-colors"
                        title="Assign Trainer"
                      >
                        <i className="ri-user-star-line text-sm" />
                      </button>
                      <button
                        onClick={() => setSelectedMember(selectedMember === member.id ? null : member.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-cardHover text-syngh-textMuted hover:text-syngh-text transition-colors"
                        title="Add Note"
                      >
                        <i className="ri-sticky-note-line text-sm" />
                      </button>
                      {(member.status === "expiring" || member.status === "expired" || member.status === "at-risk") && (
                        <button
                          onClick={() => openModal("renew-membership", { memberId: member.id, memberName: member.name })}
                          className="w-8 h-8 flex items-center justify-center rounded-md transition-colors cursor-pointer"
                          style={{ background: "rgba(212,175,55,0.12)", color: "#D4AF37" }}
                          title="Renew Membership"
                        >
                          <i className="ri-refresh-line text-sm" />
                        </button>
                      )}
                    </div>
                    {selectedMember === member.id && (
                      <div className="mt-2 p-2 bg-syngh-bg border border-syngh-border rounded-md">
                        <textarea
                          placeholder="Add a note..."
                          className="w-full syngh-input-3d text-sm placeholder-syngh-textDark resize-none"
                          rows={2}
                          maxLength={500}
                        />
                        <div className="flex justify-end gap-2 mt-2">
                          <button
                            onClick={() => setSelectedMember(null)}
                            className="px-3 py-1 rounded-md text-xs text-syngh-textMuted hover:text-white transition-colors"
                          >
                            Cancel
                          </button>
                          <button className="px-3 py-1 rounded-md bg-syngh-gold text-syngh-bg text-xs font-medium hover:bg-syngh-goldLight transition-colors">
                            Save Note
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center">
            <i className="ri-check-double-line text-syngh-success text-3xl mb-3" />
            <p className="text-syngh-textMuted">No members match this filter</p>
          </div>
        )}
      </div>

      {/* Action Modal */}
      {actionModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-syngh-card border border-syngh-border rounded-lg w-full max-w-md">
            <div className="p-5 border-b border-syngh-border">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  {actionModal.action === "WhatsApp" && <i className="ri-whatsapp-line text-syngh-success mr-2" />}
                  {actionModal.action === "SMS" && <i className="ri-message-3-line text-syngh-info mr-2" />}
                  {actionModal.action === "Call" && <i className="ri-phone-line text-syngh-gold mr-2" />}
                  {actionModal.action === "Discount" && <i className="ri-percent-line text-syngh-warning mr-2" />}
                  {actionModal.action === "Trainer" && <i className="ri-user-star-line text-syngh-textMuted mr-2" />}
                  {actionModal.action} — {actionModal.member.name}
                </h3>
                <button
                  onClick={() => setActionModal(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-white transition-colors"
                >
                  <i className="ri-close-line" />
                </button>
              </div>
            </div>
            <div className="p-5">
              <div className="mb-4 p-3 bg-syngh-bg rounded-md border border-syngh-border">
                <p className="text-xs text-syngh-textMuted mb-1">Member</p>
                <p className="text-sm text-white font-medium">{actionModal.member.name} — {actionModal.member.plan}</p>
                <p className="text-xs text-syngh-textMuted mt-1">{actionModal.member.riskReason}</p>
              </div>
              {(actionModal.action === "WhatsApp" || actionModal.action === "SMS") && (
                <div>
                  <label className="text-xs text-syngh-textMuted mb-2 block">Message</label>
                  <textarea
                    className="w-full syngh-input-3d text-sm placeholder-syngh-textDark resize-none"
                    rows={4}
                    defaultValue={`Hi ${actionModal.member.name.split(" ")[0]}, this is Gold Fitness Manila. ${actionModal.member.suggestedAction}. Let us know how we can help!`}
                    maxLength={500}
                  />
                </div>
              )}
              {actionModal.action === "Call" && (
                <div>
                  <p className="text-sm text-syngh-text mb-3">Call member at:</p>
                  <p className="text-lg font-semibold text-syngh-gold">{actionModal.member.mobile}</p>
                  <p className="text-xs text-syngh-textMuted mt-2">Suggested talking points: {actionModal.member.suggestedAction}</p>
                </div>
              )}
              {actionModal.action === "Discount" && (
                <div>
                  <label className="text-xs text-syngh-textMuted mb-2 block">Discount Amount (%)</label>
                  <div className="flex gap-2 mb-3">
                    {[5, 10, 15, 20, 25].map((pct) => (
                      <button key={pct} className="px-3 py-1.5 rounded-md bg-syngh-bg border border-syngh-border text-sm text-syngh-text hover:border-syngh-gold/30 transition-colors">
                        {pct}%
                      </button>
                    ))}
                  </div>
                  <label className="text-xs text-syngh-textMuted mb-2 block">Or enter custom amount</label>
                  <input
                    type="number"
                    placeholder="Enter discount %"
                    className="w-full syngh-input-3d text-sm placeholder-syngh-textDark"
                  />
                </div>
              )}
              {actionModal.action === "Trainer" && (
                <div>
                  <label className="text-xs text-syngh-textMuted mb-2 block">Assign Trainer</label>
                  <div className="space-y-2">
                    {["Coach Mark", "Coach Lisa", "Anna Lim", "David Reyes"].map((t) => (
                      <button key={t} className="w-full flex items-center gap-3 p-3 rounded-md bg-syngh-bg border border-syngh-border text-left hover:border-syngh-gold/30 transition-colors">
                        <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-bold">
                          {t.charAt(0)}
                        </div>
                        <span className="text-sm text-white">{t}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="p-5 border-t border-syngh-border flex justify-end gap-3">
              <button
                onClick={() => setActionModal(null)}
                className="px-4 py-2 rounded-lg text-sm text-syngh-textMuted hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setActionModal(null)}
                className="px-4 py-2 rounded-lg bg-syngh-gold text-syngh-bg text-sm font-medium hover:bg-syngh-goldLight transition-colors whitespace-nowrap"
              >
                <i className="ri-send-plane-line mr-2" />
                Send {actionModal.action}
              </button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}