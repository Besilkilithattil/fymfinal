import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";

const tabs = [
  { id: "platform", label: "Platform Config", icon: "ri-settings-4-line" },
  { id: "branding", label: "Branding", icon: "ri-paint-brush-line" },
  { id: "modules", label: "Module Defaults", icon: "ri-apps-line" },
  { id: "maintenance", label: "Maintenance", icon: "ri-tools-line" },
  { id: "integrations", label: "Integrations", icon: "ri-plug-line" },
  { id: "security", label: "Security", icon: "ri-shield-check-line" },
  { id: "global", label: "Global Controls", icon: "ri-global-line" },
];

const StatCard = ({ label, value, icon, color }: { label: string; value: string; icon: string; color?: string }) => (
  <div className="syngh-card-elevated p-4 flex items-center gap-4">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color || "bg-syngh-gold/10"}`}>
      <i className={`${icon} text-lg ${color ? "text-white" : "text-syngh-gold"}`} />
    </div>
    <div>
      <p className="text-xs text-syngh-textMuted">{label}</p>
      <p className="text-lg font-semibold text-white">{value}</p>
    </div>
  </div>
);

const renderPlatform = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Platform Version" value="3.8.2" icon="ri-code-s-slash-line" />
      <StatCard label="Last Updated" value="2026-06-01" icon="ri-calendar-line" />
      <StatCard label="Active Gyms" value="68" icon="ri-building-line" />
      <StatCard label="Database Size" value="42.8 GB" icon="ri-database-2-line" />
    </div>

    <div className="syngh-card-elevated p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Platform Configuration</h3>
        <button className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">Save Changes</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: "Platform Name", value: "SYNGH OS", key: "platformName" },
          { label: "Default Currency", value: "PHP (₱)", key: "currency" },
          { label: "Default Timezone", value: "Asia/Manila (GMT+8)", key: "timezone" },
          { label: "Default Language", value: "English", key: "language" },
          { label: "Date Format", value: "YYYY-MM-DD", key: "dateFormat" },
          { label: "Support Email", value: "support@syngh.io", key: "supportEmail" },
          { label: "Billing Email", value: "billing@syngh.io", key: "billingEmail" },
          { label: "Max Gyms Per Server", value: "500", key: "maxGyms" },
          { label: "Session Timeout (min)", value: "60", key: "sessionTimeout" },
          { label: "Backup Frequency", value: "Daily", key: "backupFrequency" },
          { label: "Data Retention (days)", value: "365", key: "retention" },
          { label: "Max File Upload (MB)", value: "50", key: "maxUpload" },
        ].map((f) => (
          <div key={f.key}>
            <label className="text-xs text-syngh-textMuted mb-1 block">{f.label}</label>
            <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue={f.value} />
          </div>
        ))}
      </div>
    </div>

    <div className="syngh-card-elevated p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Feature Toggles</h3>
      <div className="space-y-3">
        {[
          { label: "Enable Self-Service Signup", desc: "Allow gym owners to sign up directly without demo request", enabled: true },
          { label: "Enable Guest Checkout", desc: "Allow gym visitors to purchase day passes without account", enabled: true },
          { label: "Require Email Verification", desc: "New gym accounts must verify email before activation", enabled: true },
          { label: "Enable Multi-Branch Support", desc: "Allow gyms to manage multiple branches under one account", enabled: true },
          { label: "Enable API Access", desc: "Allow external integrations via REST API", enabled: false },
          { label: "Enable Beta Features", desc: "Show experimental features to opted-in gyms", enabled: false },
          { label: "Auto-Suspend Past Due", desc: "Automatically suspend gyms 30 days past due", enabled: true },
          { label: "Enable Webhooks", desc: "Send webhook events for platform actions", enabled: true },
        ].map((t, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-syngh-bg border border-syngh-border">
            <div>
              <p className="text-sm font-medium text-white">{t.label}</p>
              <p className="text-xs text-syngh-textMuted">{t.desc}</p>
            </div>
            <button className={`w-10 h-5 rounded-full transition-all flex-shrink-0 cursor-pointer ${t.enabled ? "bg-syngh-gold" : "bg-syngh-border"}`}>
              <span className={`block w-4 h-4 rounded-full bg-white shadow transition-all ${t.enabled ? "ml-5" : "ml-0.5"}`} />
            </button>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const renderBranding = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Brand Name" value="SYNGH OS" icon="ri-paint-brush-line" />
      <StatCard label="White Label" value="32 Gyms" icon="ri-building-line" />
      <StatCard label="Custom Domains" value="18 Gyms" icon="ri-links-line" />
      <StatCard label="Brand Assets" value="12 Files" icon="ri-image-line" />
    </div>

    <div className="syngh-card-elevated p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Platform Branding</h3>
        <button className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">Save Branding</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">Platform Name</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="SYNGH OS" />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">Tagline</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="Gym Management, Simplified." />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">Support URL</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="https://syngh.io/support" />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">Website URL</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="https://syngh.io" />
        </div>
        {[
          { label: "Primary Color", value: "#D4AF37", name: "Gold" },
          { label: "Secondary Color", value: "#1C1C1E", name: "Dark" },
          { label: "Accent Color", value: "#F5D76E", name: "Light Gold" },
          { label: "Success Color", value: "#22C55E", name: "Green" },
          { label: "Warning Color", value: "#F59E0B", name: "Amber" },
          { label: "Danger Color", value: "#EF4444", name: "Red" },
        ].map((c) => (
          <div key={c.label} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg border border-syngh-border flex-shrink-0" style={{ backgroundColor: c.value }} />
            <div className="flex-1">
              <label className="text-xs text-syngh-textMuted mb-1 block">{c.label} ({c.name})</label>
              <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue={c.value} />
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="syngh-card-elevated p-6">
      <h3 className="text-lg font-semibold text-white mb-4">White Label Defaults</h3>
      <div className="space-y-3">
        {[
          { label: "Allow White Label", desc: "Gyms can customize branding on their tenant portal", enabled: true },
          { label: "Hide Powered By SYNGH", desc: "Remove SYNGH branding from white-labeled gym portals", enabled: true },
          { label: "Allow Custom Domain", desc: "Gyms can use their own domain for member portal", enabled: true },
          { label: "Allow Custom Emails", desc: "Gyms can customize email templates with their branding", enabled: true },
          { label: "Allow Custom SMS Sender", desc: "Gyms can set custom SMS sender name", enabled: false },
        ].map((t, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-syngh-bg border border-syngh-border">
            <div>
              <p className="text-sm font-medium text-white">{t.label}</p>
              <p className="text-xs text-syngh-textMuted">{t.desc}</p>
            </div>
            <button className={`w-10 h-5 rounded-full transition-all flex-shrink-0 cursor-pointer ${t.enabled ? "bg-syngh-gold" : "bg-syngh-border"}`}>
              <span className={`block w-4 h-4 rounded-full bg-white shadow transition-all ${t.enabled ? "ml-5" : "ml-0.5"}`} />
            </button>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const renderModules = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Total Modules" value="10" icon="ri-apps-line" />
      <StatCard label="Enabled by Default" value="7" icon="ri-check-line" color="bg-green-500/10" />
      <StatCard label="Optional" value="3" icon="ri-add-circle-line" color="bg-yellow-500/10" />
      <StatCard label="Avg Adoption" value="78%" icon="ri-percent-line" />
    </div>

    <div className="syngh-card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-syngh-border flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Module Default Configuration</h3>
        <button className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">Save Defaults</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
              <th className="text-left px-4 py-3">Module</th>
              <th className="text-center px-4 py-3">Enabled by Default</th>
              <th className="text-center px-4 py-3">Required</th>
              <th className="text-left px-4 py-3">Plan Availability</th>
              <th className="text-left px-4 py-3">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            {[
              { module: "Member Management", icon: "ri-team-line", enabledDef: true, required: true, plans: "All Plans", desc: "Core member database and profiles" },
              { module: "Attendance", icon: "ri-user-follow-line", enabledDef: true, required: true, plans: "All Plans", desc: "Check-in/out tracking and logs" },
              { module: "Billing & Invoices", icon: "ri-bill-line", enabledDef: true, required: true, plans: "All Plans", desc: "Invoicing, payments, and billing history" },
              { module: "Reports & Analytics", icon: "ri-bar-chart-line", enabledDef: true, required: true, plans: "All Plans", desc: "Sales, attendance, and performance reports" },
              { module: "Door Access", icon: "ri-door-lock-line", enabledDef: true, required: false, plans: "Standard+", desc: "Biometric and QR door access control" },
              { module: "POS / Cafe", icon: "ri-shopping-bag-line", enabledDef: false, required: false, plans: "Professional+", desc: "Point of sale and cafe management" },
              { module: "Workout Plans", icon: "ri-heart-pulse-line", enabledDef: false, required: false, plans: "Professional+", desc: "Custom workout plan builder" },
              { module: "Diet Plans", icon: "ri-restaurant-line", enabledDef: false, required: false, plans: "Professional+", desc: "Diet plan creation and assignment" },
              { module: "CRM / Enquiries", icon: "ri-customer-service-line", enabledDef: true, required: false, plans: "Standard+", desc: "Lead and enquiry management" },
              { module: "Marketing", icon: "ri-megaphone-line", enabledDef: false, required: false, plans: "Enterprise", desc: "Campaigns, SMS, and email marketing" },
            ].map((m, i) => (
              <tr key={i} className="hover:bg-syngh-cardHover">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 flex items-center justify-center rounded-md bg-syngh-gold/10 text-syngh-gold">
                      <i className={`${m.icon} text-sm`} />
                    </span>
                    <span className="text-white font-medium">{m.module}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <button className={`w-10 h-5 rounded-full transition-all flex-shrink-0 mx-auto cursor-pointer ${m.enabledDef ? "bg-syngh-gold" : "bg-syngh-border"}`}>
                    <span className={`block w-4 h-4 rounded-full bg-white shadow transition-all ${m.enabledDef ? "ml-5" : "ml-0.5"}`} />
                  </button>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded-md text-xs ${m.required ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-syngh-bg text-syngh-textMuted border border-syngh-border"}`}>
                    {m.required ? "Required" : "Optional"}
                  </span>
                </td>
                <td className="px-4 py-3 text-syngh-text text-xs">{m.plans}</td>
                <td className="px-4 py-3 text-syngh-textMuted text-xs">{m.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const renderMaintenance = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="System Status" value="Operational" icon="ri-check-line" color="bg-green-500/10" />
      <StatCard label="Last Maintenance" value="2026-06-01" icon="ri-calendar-line" />
      <StatCard label="Uptime (30d)" value="99.97%" icon="ri-time-line" />
      <StatCard label="Scheduled Tasks" value="4 Active" icon="ri-tools-line" color="bg-yellow-500/10" />
    </div>

    <div className="syngh-card-elevated p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Maintenance Mode</h3>
          <p className="text-sm text-syngh-textMuted">Put the entire platform into maintenance mode</p>
        </div>
        <button className="px-4 py-2 rounded-lg text-sm text-black bg-red-500 hover:bg-red-600 transition-colors">
          Enable Maintenance Mode
        </button>
      </div>
      <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
        <div className="flex items-start gap-3">
          <i className="ri-error-warning-line text-yellow-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-400">Warning</p>
            <p className="text-xs text-yellow-400/70 mt-1">
              Maintenance mode will log out all users and display a maintenance page to anyone trying to access the platform.
              Only Super Admins can access the system during maintenance.
            </p>
          </div>
        </div>
      </div>
    </div>

    <div className="syngh-card-elevated p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Scheduled Tasks</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
              <th className="text-left px-4 py-3">Task</th>
              <th className="text-left px-4 py-3">Schedule</th>
              <th className="text-left px-4 py-3">Last Run</th>
              <th className="text-left px-4 py-3">Next Run</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            {[
              { task: "Database Backup", schedule: "Daily 02:00", lastRun: "2026-06-05 02:00", nextRun: "2026-06-06 02:00", status: "Active" },
              { task: "Subscription Renewal Check", schedule: "Daily 06:00", lastRun: "2026-06-05 06:00", nextRun: "2026-06-06 06:00", status: "Active" },
              { task: "Expired Trial Cleanup", schedule: "Daily 03:00", lastRun: "2026-06-05 03:00", nextRun: "2026-06-06 03:00", status: "Active" },
              { task: "Analytics Aggregation", schedule: "Hourly", lastRun: "2026-06-05 14:00", nextRun: "2026-06-05 15:00", status: "Active" },
              { task: "Churn Risk Assessment", schedule: "Weekly Mon 08:00", lastRun: "2026-06-02 08:00", nextRun: "2026-06-09 08:00", status: "Active" },
              { task: "Log Rotation", schedule: "Daily 04:00", lastRun: "2026-06-05 04:00", nextRun: "2026-06-06 04:00", status: "Active" },
            ].map((t, i) => (
              <tr key={i} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                <td className="px-4 py-3 text-white font-medium">{t.task}</td>
                <td className="px-4 py-3 text-syngh-text">{t.schedule}</td>
                <td className="px-4 py-3 text-syngh-text">{t.lastRun}</td>
                <td className="px-4 py-3 text-syngh-text">{t.nextRun}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-md text-xs bg-green-500/10 text-green-400 border border-green-500/20">{t.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button className="syngh-btn-icon" title="Run Now"><i className="ri-play-line text-sm" /></button>
                    <button className="syngh-btn-icon" title="Edit"><i className="ri-pencil-line text-sm" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div className="syngh-card-elevated p-6">
      <h3 className="text-lg font-semibold text-white mb-4">System Actions</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <button className="p-4 rounded-lg bg-syngh-bg border border-syngh-border hover:border-syngh-gold/30 transition-colors text-left group">
          <i className="ri-database-2-line text-syngh-gold text-xl mb-2 block" />
          <p className="text-sm font-medium text-white group-hover:text-syngh-gold transition-colors">Run Manual Backup</p>
          <p className="text-xs text-syngh-textMuted">Create an on-demand full database backup</p>
        </button>
        <button className="p-4 rounded-lg bg-syngh-bg border border-syngh-border hover:border-syngh-gold/30 transition-colors text-left group">
          <i className="ri-refresh-line text-syngh-gold text-xl mb-2 block" />
          <p className="text-sm font-medium text-white group-hover:text-syngh-gold transition-colors">Clear Cache</p>
          <p className="text-xs text-syngh-textMuted">Flush all application caches</p>
        </button>
        <button className="p-4 rounded-lg bg-syngh-bg border border-syngh-border hover:border-red-500/30 transition-colors text-left group">
          <i className="ri-restart-line text-red-400 text-xl mb-2 block" />
          <p className="text-sm font-medium text-white group-hover:text-red-400 transition-colors">Restart Services</p>
          <p className="text-xs text-syngh-textMuted">Restart all platform services</p>
        </button>
        <button className="p-4 rounded-lg bg-syngh-bg border border-syngh-border hover:border-syngh-gold/30 transition-colors text-left group">
          <i className="ri-mail-send-line text-syngh-gold text-xl mb-2 block" />
          <p className="text-sm font-medium text-white group-hover:text-syngh-gold transition-colors">Send Announcement</p>
          <p className="text-xs text-syngh-textMuted">Broadcast to all gym owners</p>
        </button>
        <button className="p-4 rounded-lg bg-syngh-bg border border-syngh-border hover:border-syngh-gold/30 transition-colors text-left group">
          <i className="ri-file-chart-line text-syngh-gold text-xl mb-2 block" />
          <p className="text-sm font-medium text-white group-hover:text-syngh-gold transition-colors">Export System Logs</p>
          <p className="text-xs text-syngh-textMuted">Download last 30 days of system logs</p>
        </button>
        <button className="p-4 rounded-lg bg-syngh-bg border border-syngh-border hover:border-syngh-gold/30 transition-colors text-left group">
          <i className="ri-download-cloud-line text-syngh-gold text-xl mb-2 block" />
          <p className="text-sm font-medium text-white group-hover:text-syngh-gold transition-colors">Check for Updates</p>
          <p className="text-xs text-syngh-textMuted">Look for new platform version</p>
        </button>
      </div>
    </div>
  </div>
);

const renderIntegrations = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Active Integrations" value="4" icon="ri-plug-line" />
      <StatCard label="API Calls (24h)" value="125,400" icon="ri-exchange-line" />
      <StatCard label="Webhook Endpoints" value="3 Active" icon="ri-radar-line" color="bg-green-500/10" />
      <StatCard label="Rate Limit" value="1000/min" icon="ri-speed-line" />
    </div>

    <div className="syngh-card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-syngh-border">
        <h3 className="text-sm font-semibold text-white">Integration Settings</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
              <th className="text-left px-4 py-3">Integration</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Connected Gyms</th>
              <th className="text-left px-4 py-3">Last Sync</th>
              <th className="text-left px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            {[
              { name: "Stripe", icon: "ri-bank-card-line", type: "Payment Gateway", status: "Active", gyms: 45, lastSync: "Real-time" },
              { name: "GCash / Maya", icon: "ri-smartphone-line", type: "Payment Gateway", status: "Active", gyms: 52, lastSync: "Real-time" },
              { name: "Google Maps", icon: "ri-map-pin-line", type: "Maps API", status: "Active", gyms: 68, lastSync: "2026-06-05 10:00" },
              { name: "Twilio / SMS", icon: "ri-message-3-line", type: "Messaging", status: "Active", gyms: 38, lastSync: "Real-time" },
              { name: "Zapier", icon: "ri-flashlight-line", type: "Automation", status: "Inactive", gyms: 0, lastSync: "N/A" },
              { name: "QuickBooks", icon: "ri-file-list-3-line", type: "Accounting", status: "Inactive", gyms: 0, lastSync: "N/A" },
            ].map((integ, i) => (
              <tr key={i} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 flex items-center justify-center rounded-md bg-syngh-gold/10 text-syngh-gold">
                      <i className={`${integ.icon} text-sm`} />
                    </span>
                    <span className="text-white font-medium">{integ.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-syngh-text">{integ.type}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-md text-xs border ${integ.status === "Active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-syngh-bg text-syngh-textMuted border-syngh-border"}`}>
                    {integ.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-syngh-text">{integ.gyms}</td>
                <td className="px-4 py-3 text-syngh-textMuted text-xs">{integ.lastSync}</td>
                <td className="px-4 py-3">
                  <button className="syngh-btn-sm px-3 py-1.5 text-xs whitespace-nowrap">
                    {integ.status === "Active" ? "Configure" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div className="syngh-card-elevated p-6">
      <h3 className="text-lg font-semibold text-white mb-4">API Configuration</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">API Base URL</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm font-mono" defaultValue="https://api.syngh.io/v1" readOnly />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">Rate Limit (req/min)</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="1000" />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">Webhook Secret</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm font-mono" defaultValue="whsec_••••••••••••••••" type="password" />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">Webhook Retry Count</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="3" />
        </div>
      </div>
    </div>
  </div>
);

const renderSecurity = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="2FA Enforcement" value="All Admins" icon="ri-shield-check-line" color="bg-green-500/10" />
      <StatCard label="IP Whitelist" value="Enabled" icon="ri-lock-line" color="bg-syngh-gold/10" />
      <StatCard label="Failed Logins (24h)" value="23" icon="ri-error-warning-line" color="bg-red-500/10" />
      <StatCard label="Password Policy" value="Strong" icon="ri-key-2-line" />
    </div>

    <div className="syngh-card-elevated p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Security Settings</h3>
        <button className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">Save Security</button>
      </div>
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Authentication</h4>
          <div className="space-y-3">
            {[
              { label: "Enforce 2FA for Super Admins", desc: "All super admin accounts must use two-factor authentication", enabled: true },
              { label: "Enforce 2FA for Gym Owners", desc: "Gym owner accounts must use two-factor authentication", enabled: true },
              { label: "Session Limit Per User", desc: "Maximum concurrent sessions per user account", enabled: true, value: "3" },
              { label: "Auto-Logout After Inactivity", desc: "Automatically log out idle users", enabled: true, value: "60 min" },
            ].map((t, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-syngh-bg border border-syngh-border">
                <div>
                  <p className="text-sm font-medium text-white">{t.label}</p>
                  <p className="text-xs text-syngh-textMuted">{t.desc}</p>
                </div>
                <div className="flex items-center gap-3">
                  {t.value && <span className="text-sm text-syngh-gold">{t.value}</span>}
                  <button className={`w-10 h-5 rounded-full transition-all flex-shrink-0 cursor-pointer ${t.enabled ? "bg-syngh-gold" : "bg-syngh-border"}`}>
                    <span className={`block w-4 h-4 rounded-full bg-white shadow transition-all ${t.enabled ? "ml-5" : "ml-0.5"}`} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Password Policy</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: "Minimum Length", value: "8" },
              { label: "Require Uppercase", value: "Yes" },
              { label: "Require Lowercase", value: "Yes" },
              { label: "Require Numbers", value: "Yes" },
              { label: "Require Special Chars", value: "Yes" },
              { label: "Password Expiry (days)", value: "90" },
            ].map((p, i) => (
              <div key={i}>
                <label className="text-xs text-syngh-textMuted mb-1 block">{p.label}</label>
                <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue={p.value} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    <div className="syngh-card-elevated p-6">
      <h3 className="text-lg font-semibold text-white mb-4">IP Whitelist</h3>
      <div className="space-y-3">
        {[
          { ip: "203.177.12.0/24", label: "Manila Office", added: "2026-01-15" },
          { ip: "121.54.32.100", label: "Carlos Home", added: "2026-03-20" },
          { ip: "49.146.200.50", label: "Dev Server", added: "2026-05-01" },
        ].map((ip, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-syngh-bg border border-syngh-border">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 text-syngh-gold">
                <i className="ri-global-line text-sm" />
              </span>
              <div>
                <p className="text-sm text-white font-mono">{ip.ip}</p>
                <p className="text-xs text-syngh-textMuted">{ip.label} · Added {ip.added}</p>
              </div>
            </div>
            <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-red-400 hover:bg-red-500/10 transition-all">
              <i className="ri-delete-bin-line text-sm" />
            </button>
          </div>
        ))}
        <button className="w-full p-3 rounded-lg border border-dashed border-syngh-border text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors text-sm cursor-pointer">
          <i className="ri-add-line mr-1" /> Add IP Address
        </button>
      </div>
    </div>
  </div>
);

const renderGlobal = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Regional Settings" value="Asia/Manila" icon="ri-global-line" />
      <StatCard label="GDPR Compliance" value="Enabled" icon="ri-shield-check-line" color="bg-green-500/10" />
      <StatCard label="Data Regions" value="2 Active" icon="ri-server-line" />
      <StatCard label="Email Provider" value="AWS SES" icon="ri-mail-line" />
    </div>

    <div className="syngh-card-elevated p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Global Defaults</h3>
        <button className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">Save Global</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: "Default Trial Days", value: "14" },
          { label: "Default Invoice Due Days", value: "15" },
          { label: "Default Currency Symbol", value: "₱" },
          { label: "Default Date Format", value: "YYYY-MM-DD" },
          { label: "Default Time Format", value: "24-hour" },
          { label: "Default First Day of Week", value: "Monday" },
          { label: "Max Members (Starter)", value: "100" },
          { label: "Max Members (Professional)", value: "500" },
          { label: "Max Members (Enterprise)", value: "Unlimited" },
          { label: "Max Branches (Starter)", value: "1" },
          { label: "Max Branches (Professional)", value: "3" },
          { label: "Max Branches (Enterprise)", value: "Unlimited" },
        ].map((f, i) => (
          <div key={i}>
            <label className="text-xs text-syngh-textMuted mb-1 block">{f.label}</label>
            <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue={f.value} />
          </div>
        ))}
      </div>
    </div>

    <div className="syngh-card-elevated p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Email Configuration</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">SMTP Host</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="email-smtp.ap-southeast-1.amazonaws.com" />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">SMTP Port</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="587" />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">From Address</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="noreply@syngh.io" />
        </div>
        <div>
          <label className="text-xs text-syngh-textMuted mb-1 block">From Name</label>
          <input className="w-full px-3 py-2 syngh-input-3d text-sm" defaultValue="SYNGH OS" />
        </div>
      </div>
    </div>

    <div className="syngh-card-elevated p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Notification Defaults</h3>
      <div className="space-y-3">
        {[
          { label: "New Gym Signup Alert", desc: "Notify super admins when a new gym signs up", enabled: true },
          { label: "Payment Past Due Alert", desc: "Notify super admins when a gym payment is past due", enabled: true },
          { label: "Churn Risk Alert", desc: "Alert when a gym enters high churn risk", enabled: true },
          { label: "Support Ticket Escalation", desc: "Auto-escalate unresolved tickets after 48 hours", enabled: true },
          { label: "Weekly Digest Email", desc: "Send weekly platform summary to super admins", enabled: false },
          { label: "Demo Request Alert", desc: "Notify when a new demo request comes in", enabled: true },
        ].map((t, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-syngh-bg border border-syngh-border">
            <div>
              <p className="text-sm font-medium text-white">{t.label}</p>
              <p className="text-xs text-syngh-textMuted">{t.desc}</p>
            </div>
            <button className={`w-10 h-5 rounded-full transition-all flex-shrink-0 cursor-pointer ${t.enabled ? "bg-syngh-gold" : "bg-syngh-border"}`}>
              <span className={`block w-4 h-4 rounded-full bg-white shadow transition-all ${t.enabled ? "ml-5" : "ml-0.5"}`} />
            </button>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default function SuperAdminSettingsPage() {
  const [activeTab, setActiveTab] = useState("platform");
  const navigate = useNavigate();

  const tabContent: Record<string, React.ReactNode> = {
    platform: renderPlatform(),
    branding: renderBranding(),
    modules: renderModules(),
    maintenance: renderMaintenance(),
    integrations: renderIntegrations(),
    security: renderSecurity(),
    global: renderGlobal(),
  };

  return (
    <SuperAdminLayout title="Settings" subtitle="Configure platform-wide system settings">
      <div className="space-y-5">
        <div className="flex items-center gap-2 text-sm">
          <button onClick={() => navigate("/super-admin")} className="text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer">Dashboard</button>
          <i className="ri-arrow-right-s-line text-syngh-textMuted text-xs" />
          <span className="text-syngh-gold font-medium">Settings</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`syngh-tab flex items-center gap-2 px-4 py-2.5 text-sm whitespace-nowrap ${activeTab === tab.id ? "active" : ""}`}
            >
              <i className={`${tab.icon} text-sm`} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="syngh-animate-fadeInUp">
          {tabContent[activeTab]}
        </div>
      </div>
    </SuperAdminLayout>
  );
}