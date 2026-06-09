import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { campaignStats, campaigns, campaignTemplates, campaignAudiences } from "@/mocks/aiRetentionMarketing";

export default function MarketingAutomation() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<typeof campaigns[0] | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<typeof campaignTemplates[0] | null>(null);
  const [newCampaign, setNewCampaign] = useState({
    name: "",
    audience: "",
    type: "WhatsApp",
    message: "",
    schedule: "",
    sendNow: false,
  });

  const stats = [
    { label: "Active Campaigns", value: campaignStats.activeCampaigns, icon: "ri-send-plane-line", color: "text-syngh-success", bg: "bg-syngh-success/10", border: "border-syngh-success/20" },
    { label: "Scheduled", value: campaignStats.scheduled, icon: "ri-time-line", color: "text-syngh-warning", bg: "bg-syngh-warning/10", border: "border-syngh-warning/20" },
    { label: "Sent This Month", value: campaignStats.sent, icon: "ri-mail-check-line", color: "text-syngh-gold", bg: "bg-syngh-gold/10", border: "border-syngh-gold/20" },
    { label: "Failed", value: campaignStats.failed, icon: "ri-error-warning-line", color: "text-syngh-danger", bg: "bg-syngh-danger/10", border: "border-syngh-danger/20" },
    { label: "Conversion Rate", value: `${campaignStats.conversionRate}%`, icon: "ri-bar-chart-line", color: "text-syngh-gold", bg: "bg-syngh-gold/10", border: "border-syngh-gold/20" },
    { label: "Total Reach", value: campaignStats.totalReach, icon: "ri-group-line", color: "text-syngh-info", bg: "bg-syngh-info/10", border: "border-syngh-info/20" },
  ];

  const campaignTypes = [
    { id: "SMS", label: "SMS", icon: "ri-message-3-line" },
    { id: "WhatsApp", label: "WhatsApp", icon: "ri-whatsapp-line" },
    { id: "Email", label: "Email", icon: "ri-mail-line" },
    { id: "Push", label: "Push Notification", icon: "ri-notification-3-line" },
  ];

  const handleCreateCampaign = () => {
    setShowCreateModal(false);
    setNewCampaign({ name: "", audience: "", type: "WhatsApp", message: "", schedule: "", sendNow: false });
  };

  return (
    <GymOwnerLayout
      title="Marketing Automation"
      subtitle="Create, manage, and track campaigns"
      headerActions={
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-lg bg-syngh-gold text-syngh-bg text-sm font-medium hover:bg-syngh-goldLight transition-colors whitespace-nowrap"
        >
          <i className="ri-add-line mr-2" />
          Create Campaign
        </button>
      }
    >
      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { id: "dashboard", label: "Campaign Dashboard", icon: "ri-dashboard-line" },
          { id: "templates", label: "Templates", icon: "ri-file-copy-line" },
          { id: "history", label: "Campaign History", icon: "ri-history-line" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20"
                : "bg-syngh-card text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
            }`}
          >
            <i className={tab.icon} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Dashboard Tab */}
      {activeTab === "dashboard" && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-syngh-card border border-syngh-border rounded-lg p-4 hover:border-syngh-gold/20 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${stat.bg} ${stat.border}`}>
                    <i className={`${stat.icon} ${stat.color} text-lg`} />
                  </div>
                  <span className={`text-2xl font-bold ${stat.color}`}>{stat.value}</span>
                </div>
                <p className="text-sm text-white font-medium">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Active Campaigns */}
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-syngh-border flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Active Campaigns</h3>
              <span className="text-xs text-syngh-gold bg-syngh-gold/10 px-2 py-1 rounded-full border border-syngh-gold/20">
                {campaigns.filter((c) => c.status === "Active").length} Running
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-syngh-border">
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Campaign</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Type</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Audience</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Sent</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Delivered</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Opened</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Converted</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Rate</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-syngh-bg/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-white">{campaign.name}</p>
                        <p className="text-xs text-syngh-textMuted">{campaign.created}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-xs text-syngh-text">
                          <i className={
                            campaign.type === "SMS" ? "ri-message-3-line text-syngh-info" :
                            campaign.type === "WhatsApp" ? "ri-whatsapp-line text-syngh-success" :
                            campaign.type === "Email" ? "ri-mail-line text-syngh-warning" :
                            "ri-notification-3-line text-syngh-gold"
                          } />
                          {campaign.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-syngh-text">{campaign.audience}</td>
                      <td className="px-4 py-3 text-sm text-syngh-text">{campaign.sent}</td>
                      <td className="px-4 py-3 text-sm text-syngh-text">{campaign.delivered}</td>
                      <td className="px-4 py-3 text-sm text-syngh-text">{campaign.opened}</td>
                      <td className="px-4 py-3 text-sm text-syngh-text">{campaign.converted}</td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-syngh-gold">{campaign.conversionRate}%</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block text-xs font-medium px-2 py-1 rounded-full ${
                          campaign.status === "Active" ? "bg-syngh-success/10 text-syngh-success" :
                          campaign.status === "Scheduled" ? "bg-syngh-warning/10 text-syngh-warning" :
                          campaign.status === "Completed" ? "bg-syngh-gold/10 text-syngh-gold" :
                          "bg-syngh-danger/10 text-syngh-danger"
                        }`}>
                          {campaign.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setSelectedCampaign(campaign)}
                            className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-gold/10 text-syngh-gold hover:bg-syngh-gold/20 transition-colors"
                            title="View"
                          >
                            <i className="ri-eye-line text-sm" />
                          </button>
                          <button className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-cardHover text-syngh-textMuted hover:text-syngh-text transition-colors" title="Edit">
                            <i className="ri-pencil-line text-sm" />
                          </button>
                          <button className="w-8 h-8 flex items-center justify-center rounded-md bg-syngh-cardHover text-syngh-textMuted hover:text-syngh-danger transition-colors" title="Delete">
                            <i className="ri-delete-bin-line text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Templates Tab */}
      {activeTab === "templates" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaignTemplates.map((template) => (
            <div key={template.id} className="bg-syngh-card border border-syngh-border rounded-lg p-4 hover:border-syngh-gold/20 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                  template.type === "WhatsApp" ? "bg-syngh-success/10 text-syngh-success" :
                  template.type === "SMS" ? "bg-syngh-info/10 text-syngh-info" :
                  template.type === "Email" ? "bg-syngh-warning/10 text-syngh-warning" :
                  "bg-syngh-gold/10 text-syngh-gold"
                }`}>
                  <i className={
                    template.type === "WhatsApp" ? "ri-whatsapp-line" :
                    template.type === "SMS" ? "ri-message-3-line" :
                    template.type === "Email" ? "ri-mail-line" :
                    "ri-notification-3-line"
                  } />
                  {template.type}
                </span>
                <span className="text-xs text-syngh-textMuted uppercase">{template.category}</span>
              </div>
              <h4 className="text-sm font-semibold text-white mb-2">{template.name}</h4>
              <p className="text-xs text-syngh-text leading-relaxed mb-4">{template.message}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedTemplate(template)}
                  className="flex-1 px-3 py-2 rounded-md bg-syngh-bg border border-syngh-border text-xs text-syngh-text hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors"
                >
                  Preview
                </button>
                <button
                  onClick={() => {
                    setNewCampaign({ ...newCampaign, name: template.name, message: template.message, type: template.type });
                    setShowCreateModal(true);
                  }}
                  className="flex-1 px-3 py-2 rounded-md bg-syngh-gold text-syngh-bg text-xs font-medium hover:bg-syngh-goldLight transition-colors"
                >
                  Use Template
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-syngh-border">
            <h3 className="text-sm font-semibold text-white">Campaign History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-syngh-border">
                  <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Campaign</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Type</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Audience</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Scheduled</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Sent</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Converted</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Rate</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted uppercase tracking-wider px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {campaigns.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-syngh-bg/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-white">{campaign.name}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-syngh-text">{campaign.type}</td>
                    <td className="px-4 py-3 text-sm text-syngh-text">{campaign.audience}</td>
                    <td className="px-4 py-3 text-sm text-syngh-text">{campaign.scheduled}</td>
                    <td className="px-4 py-3 text-sm text-syngh-text">{campaign.sent}</td>
                    <td className="px-4 py-3 text-sm text-syngh-text">{campaign.converted}</td>
                    <td className="px-4 py-3 text-sm font-medium text-syngh-gold">{campaign.conversionRate}%</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block text-xs font-medium px-2 py-1 rounded-full ${
                        campaign.status === "Active" ? "bg-syngh-success/10 text-syngh-success" :
                        campaign.status === "Scheduled" ? "bg-syngh-warning/10 text-syngh-warning" :
                        campaign.status === "Completed" ? "bg-syngh-gold/10 text-syngh-gold" :
                        "bg-syngh-danger/10 text-syngh-danger"
                      }`}>
                        {campaign.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-syngh-card border border-syngh-border rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-syngh-border flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Create Campaign</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-white transition-colors"
              >
                <i className="ri-close-line" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {/* Campaign Name */}
              <div>
                <label className="text-xs text-syngh-textMuted mb-1.5 block">Campaign Name</label>
                <input
                  type="text"
                  value={newCampaign.name}
                  onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                  placeholder="e.g., June Renewal Push"
                  className="w-full syngh-input-3d text-sm placeholder-syngh-textDark"
                />
              </div>

              {/* Message Type */}
              <div>
                <label className="text-xs text-syngh-textMuted mb-1.5 block">Message Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {campaignTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setNewCampaign({ ...newCampaign, type: type.label })}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md border text-sm transition-colors ${
                        newCampaign.type === type.label
                          ? "bg-syngh-gold/10 border-syngh-gold text-syngh-gold"
                          : "bg-syngh-bg border-syngh-border text-syngh-textMuted hover:text-syngh-text"
                      }`}
                    >
                      <i className={type.icon} />
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audience */}
              <div>
                <label className="text-xs text-syngh-textMuted mb-1.5 block">Audience</label>
                <select
                  value={newCampaign.audience}
                  onChange={(e) => setNewCampaign({ ...newCampaign, audience: e.target.value })}
                  className="w-full syngh-input-3d text-sm"
                >
                  <option value="">Select audience</option>
                  {campaignAudiences.map((a) => (
                    <option key={a.id} value={a.id}>{a.name} ({a.count})</option>
                  ))}
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="text-xs text-syngh-textMuted mb-1.5 block">Message</label>
                <textarea
                  value={newCampaign.message}
                  onChange={(e) => setNewCampaign({ ...newCampaign, message: e.target.value })}
                  placeholder="Enter your message..."
                  rows={4}
                  className="w-full syngh-input-3d text-sm placeholder-syngh-textDark resize-none"
                  maxLength={500}
                />
                <p className="text-xs text-syngh-textMuted mt-1 text-right">{newCampaign.message.length}/500</p>
              </div>

              {/* Schedule */}
              <div>
                <label className="text-xs text-syngh-textMuted mb-1.5 block">Schedule</label>
                <div className="flex gap-3">
                  <input
                    type="datetime-local"
                    value={newCampaign.schedule}
                    onChange={(e) => setNewCampaign({ ...newCampaign, schedule: e.target.value, sendNow: false })}
                    className="flex-1 syngh-input-3d text-sm"
                  />
                </div>
              </div>

              {/* Send Now Toggle */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setNewCampaign({ ...newCampaign, sendNow: !newCampaign.sendNow, schedule: "" })}
                  className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                    newCampaign.sendNow ? "bg-syngh-gold border-syngh-gold" : "border-syngh-border"
                  }`}
                >
                  {newCampaign.sendNow && <i className="ri-check-line text-syngh-bg text-xs" />}
                </button>
                <span className="text-sm text-syngh-text">Send immediately</span>
              </div>

              {/* Template Preview */}
              {selectedTemplate && (
                <div className="p-3 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-xs text-syngh-gold mb-1">Using template: {selectedTemplate.name}</p>
                  <p className="text-xs text-syngh-text">{selectedTemplate.message}</p>
                </div>
              )}
            </div>
            <div className="p-5 border-t border-syngh-border flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setSelectedTemplate(null);
                }}
                className="px-4 py-2 rounded-lg text-sm text-syngh-textMuted hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCampaign}
                className="px-4 py-2 rounded-lg bg-syngh-gold text-syngh-bg text-sm font-medium hover:bg-syngh-goldLight transition-colors whitespace-nowrap"
              >
                <i className="ri-send-plane-line mr-2" />
                {newCampaign.sendNow ? "Send Now" : "Schedule Campaign"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Campaign Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-syngh-card border border-syngh-border rounded-lg w-full max-w-md">
            <div className="p-5 border-b border-syngh-border flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">{selectedCampaign.name}</h3>
              <button
                onClick={() => setSelectedCampaign(null)}
                className="w-8 h-8 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-white transition-colors"
              >
                <i className="ri-close-line" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-xs text-syngh-textMuted">Type</p>
                  <p className="text-sm font-medium text-white">{selectedCampaign.type}</p>
                </div>
                <div className="p-3 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-xs text-syngh-textMuted">Audience</p>
                  <p className="text-sm font-medium text-white">{selectedCampaign.audience}</p>
                </div>
                <div className="p-3 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-xs text-syngh-textMuted">Status</p>
                  <span className={`inline-block text-xs font-medium px-2 py-1 rounded-full mt-1 ${
                    selectedCampaign.status === "Active" ? "bg-syngh-success/10 text-syngh-success" :
                    selectedCampaign.status === "Scheduled" ? "bg-syngh-warning/10 text-syngh-warning" :
                    selectedCampaign.status === "Completed" ? "bg-syngh-gold/10 text-syngh-gold" :
                    "bg-syngh-danger/10 text-syngh-danger"
                  }`}>
                    {selectedCampaign.status}
                  </span>
                </div>
                <div className="p-3 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-xs text-syngh-textMuted">Conversion Rate</p>
                  <p className="text-sm font-medium text-syngh-gold">{selectedCampaign.conversionRate}%</p>
                </div>
              </div>
              <div className="p-3 bg-syngh-bg border border-syngh-border rounded-md">
                <p className="text-xs text-syngh-textMuted mb-2">Message</p>
                <p className="text-sm text-syngh-text">{selectedCampaign.message}</p>
              </div>
              <div className="grid grid-cols-4 gap-3">
                <div className="text-center p-2 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-lg font-bold text-white">{selectedCampaign.sent}</p>
                  <p className="text-xs text-syngh-textMuted">Sent</p>
                </div>
                <div className="text-center p-2 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-lg font-bold text-syngh-gold">{selectedCampaign.delivered}</p>
                  <p className="text-xs text-syngh-textMuted">Delivered</p>
                </div>
                <div className="text-center p-2 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-lg font-bold text-syngh-info">{selectedCampaign.opened}</p>
                  <p className="text-xs text-syngh-textMuted">Opened</p>
                </div>
                <div className="text-center p-2 bg-syngh-bg border border-syngh-border rounded-md">
                  <p className="text-lg font-bold text-syngh-success">{selectedCampaign.converted}</p>
                  <p className="text-xs text-syngh-textMuted">Converted</p>
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-syngh-border flex justify-end gap-3">
              <button
                onClick={() => setSelectedCampaign(null)}
                className="px-4 py-2 rounded-lg text-sm text-syngh-textMuted hover:text-white transition-colors"
              >
                Close
              </button>
              <button className="px-4 py-2 rounded-lg bg-syngh-gold text-syngh-bg text-sm font-medium hover:bg-syngh-goldLight transition-colors whitespace-nowrap">
                <i className="ri-file-download-line mr-2" />
                Export Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Template Preview Modal */}
      {selectedTemplate && !showCreateModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-syngh-card border border-syngh-border rounded-lg w-full max-w-md">
            <div className="p-5 border-b border-syngh-border flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">{selectedTemplate.name}</h3>
              <button
                onClick={() => setSelectedTemplate(null)}
                className="w-8 h-8 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-white transition-colors"
              >
                <i className="ri-close-line" />
              </button>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                  selectedTemplate.type === "WhatsApp" ? "bg-syngh-success/10 text-syngh-success" :
                  selectedTemplate.type === "SMS" ? "bg-syngh-info/10 text-syngh-info" :
                  "bg-syngh-warning/10 text-syngh-warning"
                }`}>
                  <i className={
                    selectedTemplate.type === "WhatsApp" ? "ri-whatsapp-line" :
                    selectedTemplate.type === "SMS" ? "ri-message-3-line" :
                    "ri-mail-line"
                  } />
                  {selectedTemplate.type}
                </span>
                <span className="text-xs text-syngh-textMuted uppercase">{selectedTemplate.category}</span>
              </div>
              <div className="p-4 bg-syngh-bg border border-syngh-border rounded-md">
                <p className="text-sm text-syngh-text leading-relaxed">{selectedTemplate.message}</p>
              </div>
              <p className="text-xs text-syngh-textMuted mt-3">
                <i className="ri-information-line mr-1" />
                Variables like [Name], [Plan], [Date], [Trainer], [Amount] will be auto-filled when sent.
              </p>
            </div>
            <div className="p-5 border-t border-syngh-border flex justify-end gap-3">
              <button
                onClick={() => setSelectedTemplate(null)}
                className="px-4 py-2 rounded-lg text-sm text-syngh-textMuted hover:text-white transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setNewCampaign({ ...newCampaign, name: selectedTemplate.name, message: selectedTemplate.message, type: selectedTemplate.type });
                  setSelectedTemplate(null);
                  setShowCreateModal(true);
                }}
                className="px-4 py-2 rounded-lg bg-syngh-gold text-syngh-bg text-sm font-medium hover:bg-syngh-goldLight transition-colors whitespace-nowrap"
              >
                Use This Template
              </button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}