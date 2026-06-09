import { useState } from "react";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { demoRequests } from "@/mocks/superAdmin";

const statusStyles: Record<string, string> = {
  Scheduled: "bg-syngh-info/10 text-syngh-info border-syngh-info/20",
  Pending: "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
  Completed: "bg-syngh-success/10 text-syngh-success border-syngh-success/20",
  "No Show": "bg-syngh-danger/10 text-syngh-danger border-syngh-danger/20",
  Declined: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
};

const sourceStyles: Record<string, string> = {
  "Website Form": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Referral: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "Facebook Ad": "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  "Google Ads": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "Direct Outreach": "bg-teal-500/10 text-teal-400 border-teal-500/20",
  "Event Lead": "bg-rose-500/10 text-rose-400 border-rose-500/20",
  "Instagram DM": "bg-pink-500/10 text-pink-400 border-pink-500/20",
  TikTok: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20",
};

interface DemoRequest {
  id: number;
  name: string;
  owner: string;
  email: string;
  mobile: string;
  gymType: string;
  city: string;
  source: string;
  status: string;
  scheduledDate: string;
  notes: string;
  date: string;
}

export default function DemoRequestsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<DemoRequest | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({ date: "", time: "", platform: "Zoom" });

  const filtered = demoRequests.filter((req) => {
    const matchesSearch =
      req.name.toLowerCase().includes(search.toLowerCase()) ||
      req.owner.toLowerCase().includes(search.toLowerCase()) ||
      req.email.toLowerCase().includes(search.toLowerCase()) ||
      req.city.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || req.status === statusFilter;
    const matchesSource = sourceFilter === "all" || req.source === sourceFilter;
    return matchesSearch && matchesStatus && matchesSource;
  });

  const scheduledCount = demoRequests.filter((r) => r.status === "Scheduled").length;
  const pendingCount = demoRequests.filter((r) => r.status === "Pending").length;
  const completedCount = demoRequests.filter((r) => r.status === "Completed").length;
  const noShowCount = demoRequests.filter((r) => r.status === "No Show").length;

  const handleViewDetail = (req: DemoRequest) => {
    setSelectedRequest(req);
    setShowDetailModal(true);
    setOpenDropdown(null);
  };

  const handleSchedule = (req: DemoRequest) => {
    setSelectedRequest(req);
    setScheduleForm({ date: "", time: "", platform: "Zoom" });
    setShowScheduleModal(true);
    setOpenDropdown(null);
  };

  const handleConvert = (req: DemoRequest) => {
    setSelectedRequest(req);
    setShowConvertModal(true);
    setOpenDropdown(null);
  };

  const headerActions = (
    <div className="flex items-center gap-2">
      <button className="flex items-center gap-2 px-4 py-2 text-sm text-syngh-textMuted hover:text-syngh-gold transition-colors border border-syngh-border rounded-lg bg-syngh-bg whitespace-nowrap">
        <i className="ri-download-line" />
        Export
      </button>
    </div>
  );

  return (
    <SuperAdminLayout title="Demo Requests" subtitle="Manage incoming demo and franchise inquiries" headerActions={headerActions}>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard title="Total Requests" value={demoRequests.length} icon="ri-slideshow-line" color="gold" />
          <DashboardCard title="Scheduled" value={scheduledCount} icon="ri-calendar-check-line" color="info" />
          <DashboardCard title="Pending" value={pendingCount} icon="ri-time-line" color="warning" />
          <DashboardCard title="Completed" value={completedCount} icon="ri-check-double-line" color="success" />
        </div>

        {/* Filters */}
        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                  <i className="ri-search-line text-sm" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search gym name, owner, email..."
                  className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-72"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="No Show">No Show</option>
                <option value="Declined">Declined</option>
              </select>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Sources</option>
                <option value="Website Form">Website Form</option>
                <option value="Referral">Referral</option>
                <option value="Facebook Ad">Facebook Ad</option>
                <option value="Google Ads">Google Ads</option>
                <option value="Direct Outreach">Direct Outreach</option>
                <option value="Event Lead">Event Lead</option>
                <option value="Instagram DM">Instagram DM</option>
                <option value="TikTok">TikTok</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                <tr>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Gym Name</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Owner</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Contact</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Type / City</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Source</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Scheduled</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Requested</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                          <i className="ri-building-line text-syngh-gold text-xs" />
                        </div>
                        <p className="text-sm font-medium text-white whitespace-nowrap">{req.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-white whitespace-nowrap">{req.owner}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm text-syngh-textMuted whitespace-nowrap">{req.email}</p>
                        <p className="text-xs text-syngh-textDark whitespace-nowrap">{req.mobile}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 whitespace-nowrap">
                          {req.gymType}
                        </span>
                        <p className="text-xs text-syngh-textDark mt-1 whitespace-nowrap">{req.city}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${sourceStyles[req.source] || "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20"}`}>
                        {req.source}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${statusStyles[req.status] || statusStyles.Pending}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-syngh-textMuted whitespace-nowrap">
                        {req.scheduledDate || <span className="text-syngh-textDark">—</span>}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-syngh-textMuted whitespace-nowrap">{req.date}</p>
                    </td>
                    <td className="px-4 py-3 text-center relative">
                      <button
                        onClick={() => setOpenDropdown(openDropdown === req.id ? null : req.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer"
                      >
                        <i className="ri-more-2-fill text-sm" />
                      </button>
                      {openDropdown === req.id && (
                        <>
                          <div className="fixed inset-0 z-20" onClick={() => setOpenDropdown(null)} />
                          <div className="absolute right-0 top-full mt-1 w-48 bg-syngh-card border border-syngh-border rounded-lg shadow-lg z-30 py-1">
                            <button onClick={() => handleViewDetail(req)} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 whitespace-nowrap">
                              <i className="ri-eye-line text-xs" /> View Details
                            </button>
                            {req.status !== "Scheduled" && req.status !== "Completed" && req.status !== "Declined" && (
                              <button onClick={() => handleSchedule(req)} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 whitespace-nowrap">
                                <i className="ri-calendar-line text-xs" /> Schedule Demo
                              </button>
                            )}
                            {req.status === "Completed" && (
                              <button onClick={() => handleConvert(req)} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 whitespace-nowrap">
                                <i className="ri-building-line text-xs" /> Convert to Gym
                              </button>
                            )}
                            <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 whitespace-nowrap">
                              <i className="ri-mail-send-line text-xs" /> Send Email
                            </button>
                            <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 whitespace-nowrap">
                              <i className="ri-phone-line text-xs" /> Call
                            </button>
                            <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 whitespace-nowrap">
                              <i className="ri-chat-1-line text-xs" /> Add Note
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="p-8 text-center">
              <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-syngh-bg border border-syngh-border mb-3">
                <i className="ri-slideshow-line text-syngh-textDark text-xl" />
              </div>
              <p className="text-sm text-syngh-textMuted">No demo requests found matching your filters.</p>
            </div>
          )}
          <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
            <p className="text-xs text-syngh-textMuted">Showing {filtered.length} of {demoRequests.length} requests</p>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors cursor-pointer">Previous</button>
              <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors cursor-pointer">Next</button>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowDetailModal(false)}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
                  <i className="ri-building-line text-syngh-gold text-sm" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">{selectedRequest.name}</h2>
                  <p className="text-xs text-syngh-textMuted">{selectedRequest.owner}</p>
                </div>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Email</p>
                  <p className="text-sm text-white">{selectedRequest.email}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Mobile</p>
                  <p className="text-sm text-white">{selectedRequest.mobile}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Gym Type</p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20">{selectedRequest.gymType}</span>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">City</p>
                  <p className="text-sm text-white">{selectedRequest.city}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Source</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${sourceStyles[selectedRequest.source] || ""}`}>{selectedRequest.source}</span>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Status</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${statusStyles[selectedRequest.status]}`}>{selectedRequest.status}</span>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Requested Date</p>
                  <p className="text-sm text-white">{selectedRequest.date}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Scheduled Date</p>
                  <p className="text-sm text-white">{selectedRequest.scheduledDate || "Not scheduled"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-syngh-textMuted mb-2">Notes</p>
                <div className="p-3 rounded-lg bg-syngh-bg border border-syngh-border">
                  <p className="text-sm text-syngh-textMuted leading-relaxed">{selectedRequest.notes}</p>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowDetailModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap">Close</button>
              {selectedRequest.status === "Completed" && (
                <button onClick={() => { setShowDetailModal(false); handleConvert(selectedRequest); }} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors cursor-pointer whitespace-nowrap">Convert to Gym</button>
              )}
              {selectedRequest.status !== "Scheduled" && selectedRequest.status !== "Completed" && selectedRequest.status !== "Declined" && (
                <button onClick={() => { setShowDetailModal(false); handleSchedule(selectedRequest); }} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors cursor-pointer whitespace-nowrap">Schedule Demo</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowScheduleModal(false)}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div>
                <h2 className="text-lg font-semibold text-white">Schedule Demo</h2>
                <p className="text-xs text-syngh-textMuted mt-0.5">{selectedRequest.name} — {selectedRequest.owner}</p>
              </div>
              <button onClick={() => setShowScheduleModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Date</label>
                <input
                  type="date"
                  value={scheduleForm.date}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Time</label>
                <input
                  type="time"
                  value={scheduleForm.time}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Platform</label>
                <select
                  value={scheduleForm.platform}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, platform: e.target.value })}
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                >
                  <option>Zoom</option>
                  <option>Google Meet</option>
                  <option>Microsoft Teams</option>
                  <option>In-Person Visit</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowScheduleModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap">Cancel</button>
              <button onClick={() => setShowScheduleModal(false)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors cursor-pointer whitespace-nowrap">Confirm Schedule</button>
            </div>
          </div>
        </div>
      )}

      {/* Convert Modal */}
      {showConvertModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowConvertModal(false)}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div>
                <h2 className="text-lg font-semibold text-white">Convert to Gym Account</h2>
                <p className="text-xs text-syngh-textMuted mt-0.5">Create a tenant account for {selectedRequest.name}</p>
              </div>
              <button onClick={() => setShowConvertModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 rounded-lg bg-syngh-warning/5 border border-syngh-warning/20 flex items-start gap-3">
                <i className="ri-information-line text-syngh-warning mt-0.5" />
                <div>
                  <p className="text-sm text-white font-medium mb-1">Ready to convert</p>
                  <p className="text-xs text-syngh-textMuted">This will create a full gym tenant account and send login credentials to {selectedRequest.email}.</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Assign Plan</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>Starter — ₱2,999/mo</option>
                  <option>Pro — ₱5,999/mo</option>
                  <option>Enterprise — ₱12,999/mo</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Trial Days</label>
                <input type="number" defaultValue={14} className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowConvertModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap">Cancel</button>
              <button onClick={() => setShowConvertModal(false)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors cursor-pointer whitespace-nowrap">Create Gym Account</button>
            </div>
          </div>
        </div>
      )}
    </SuperAdminLayout>
  );
}