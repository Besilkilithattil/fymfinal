import { useState } from "react";
import type {
  StaffRecord,
  StaffSalaryEntry,
  StaffCommissionEntry,
  StaffActivityLog,
  StaffDocument,
  StaffNote,
} from "@/mocks/staffData";

interface StaffProfileModalProps {
  open: boolean;
  onClose: () => void;
  staff: StaffRecord | null;
  salaryHistory: StaffSalaryEntry[];
  commissionHistory: StaffCommissionEntry[];
  activityLogs: StaffActivityLog[];
  documents: StaffDocument[];
  notes: StaffNote[];
}

const formatPeso = (v: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(v);

const roleColor = (role: string) => {
  const map: Record<string, string> = {
    "Gym Owner": "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20",
    Manager: "bg-syngh-info/10 text-syngh-info border-syngh-info/20",
    Receptionist: "bg-syngh-success/10 text-syngh-success border-syngh-success/20",
    Trainer: "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
    "Cafe Staff": "bg-pink-500/10 text-pink-400 border-pink-500/20",
    Accountant: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
    Cleaner: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
    "Support Staff": "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
  };
  return map[role] || "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20";
};

export default function StaffProfileModal({
  open,
  onClose,
  staff,
  salaryHistory,
  commissionHistory,
  activityLogs,
  documents,
  notes,
}: StaffProfileModalProps) {
  const [tab, setTab] = useState("Overview");
  const [showAddNote, setShowAddNote] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [noteCategory, setNoteCategory] = useState("General");
  const [noteImportant, setNoteImportant] = useState(false);

  if (!open || !staff) return null;

  const staffSalary = salaryHistory.filter((s) => s.staffId === staff.staffId);
  const staffCommission = commissionHistory.filter((c) => c.staffId === staff.staffId);
  const staffActivity = activityLogs.filter((a) => a.staffId === staff.staffId);
  const staffDocs = documents.filter((d) => d.staffId === staff.staffId);
  const staffNotes = notes.filter((n) => n.staffId === staff.staffId);

  const totalCommission = staffCommission.reduce((a, c) => a + c.commissionEarned, 0);
  const totalSalary = staffSalary.reduce((a, s) => a + s.netSalary, 0);
  const avgCommission = staffCommission.length > 0 ? totalCommission / staffCommission.length : 0;

  const tabs = [
    "Overview",
    "Permissions",
    "Attendance",
    "Sales Performance",
    "Commission",
    "Salary History",
    "Documents",
    "Activity Logs",
    "Notes",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-4xl my-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold font-semibold">
              {staff.photo}
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>
                {staff.name}
              </h2>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${roleColor(staff.role)}`}>
                  {staff.role}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    staff.status === "Active"
                      ? "bg-syngh-success/10 text-syngh-success"
                      : "bg-syngh-danger/10 text-syngh-danger"
                  }`}
                >
                  {staff.status}
                </span>
                {staff.loginStatus && (
                  <span className="inline-flex items-center gap-1 text-xs text-syngh-textDark">
                    <i className="ri-computer-line" />
                    {staff.loginStatus}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {/* Quick Info Row */}
        <div className="px-6 py-3 border-b border-syngh-border grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <div>
            <p className="text-xs text-syngh-textDark">Mobile</p>
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{staff.mobile}</p>
          </div>
          <div>
            <p className="text-xs text-syngh-textDark">Email</p>
            <p className="text-sm font-medium text-syngh-gold">{staff.email}</p>
          </div>
          <div>
            <p className="text-xs text-syngh-textDark">Branch</p>
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{staff.assignedBranch}</p>
          </div>
          <div>
            <p className="text-xs text-syngh-textDark">Joined</p>
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{staff.joiningDate}</p>
          </div>
          <div>
            <p className="text-xs text-syngh-textDark">Salary Type</p>
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{staff.salaryType}</p>
          </div>
          <div>
            <p className="text-xs text-syngh-textDark">Last Login</p>
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{staff.lastLogin || "Never"}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 px-6 pt-4">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`syngh-tab ${tab === t ? "active" : ""}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-4">
          {/* Overview */}
          {tab === "Overview" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-gold">{formatPeso(staff.fixedSalary)}</p>
                  <p className="text-xs text-syngh-textDark">Fixed Salary</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-success">{formatPeso(totalCommission)}</p>
                  <p className="text-xs text-syngh-textDark">Total Commission</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-info">{formatPeso(totalSalary)}</p>
                  <p className="text-xs text-syngh-textDark">Total Salary Paid</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-warning">{staff.commissionRate}%</p>
                  <p className="text-xs text-syngh-textDark">Commission Rate</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="syngh-card-elevated p-4">
                  <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>Personal Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Gender</span>
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{staff.gender}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Date of Birth</span>
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{staff.dob}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Address</span>
                      <span className="text-sm text-right max-w-[200px]" style={{ color: "var(--syngh-text)" }}>{staff.address}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Emergency Contact</span>
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{staff.emergencyContact}</span>
                    </div>
                  </div>
                </div>
                <div className="syngh-card-elevated p-4">
                  <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>Work Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Staff Type</span>
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{staff.staffType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Department</span>
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{staff.department}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Specialization</span>
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{staff.specialization}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Login Access</span>
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{staff.hasLogin ? "Enabled" : "Disabled"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Username</span>
                      <span className="text-sm text-syngh-gold">{staff.username || "—"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-syngh-textDark">Payout Cycle</span>
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{staff.payoutCycle}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="syngh-card-elevated p-4">
                <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>Social Handles</h4>
                <div className="flex flex-wrap gap-4">
                  {staff.social.facebook && (
                    <a href="#" className="flex items-center gap-2 text-sm text-syngh-textDark hover:text-syngh-gold transition-colors">
                      <i className="ri-facebook-circle-line" /> {staff.social.facebook}
                    </a>
                  )}
                  {staff.social.instagram && (
                    <a href="#" className="flex items-center gap-2 text-sm text-syngh-textDark hover:text-syngh-gold transition-colors">
                      <i className="ri-instagram-line" /> {staff.social.instagram}
                    </a>
                  )}
                  {staff.social.tiktok && (
                    <a href="#" className="flex items-center gap-2 text-sm text-syngh-textDark hover:text-syngh-gold transition-colors">
                      <i className="ri-tiktok-line" /> {staff.social.tiktok}
                    </a>
                  )}
                  {staff.social.youtube && (
                    <a href="#" className="flex items-center gap-2 text-sm text-syngh-textDark hover:text-syngh-gold transition-colors">
                      <i className="ri-youtube-line" /> {staff.social.youtube}
                    </a>
                  )}
                </div>
              </div>
              <div className="syngh-card-elevated p-4">
                <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>Recent Activity</h4>
                <div className="space-y-2">
                  {staffActivity.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-start gap-3 p-2 bg-syngh-bg border border-syngh-border rounded-lg">
                      <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 text-syngh-gold flex-shrink-0">
                        <i className={log.icon} />
                      </span>
                      <div>
                        <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{log.action}</p>
                        <p className="text-xs text-syngh-textDark">{log.details}</p>
                        <p className="text-xs text-syngh-textDark">{log.date} {log.time}</p>
                      </div>
                    </div>
                  ))}
                  {staffActivity.length === 0 && (
                    <p className="text-sm text-syngh-textDark text-center py-4">No activity found</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Permissions */}
          {tab === "Permissions" && (
            <div className="space-y-3">
              <div className="syngh-card-elevated overflow-hidden">
                <table className="w-full">
                  <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                    <tr>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Module</th>
                      <th className="text-center text-xs font-medium text-syngh-textMuted px-2 py-3">View</th>
                      <th className="text-center text-xs font-medium text-syngh-textMuted px-2 py-3">Create</th>
                      <th className="text-center text-xs font-medium text-syngh-textMuted px-2 py-3">Edit</th>
                      <th className="text-center text-xs font-medium text-syngh-textMuted px-2 py-3">Delete</th>
                      <th className="text-center text-xs font-medium text-syngh-textMuted px-2 py-3">Approve</th>
                      <th className="text-center text-xs font-medium text-syngh-textMuted px-2 py-3">Export</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-syngh-border">
                    {Object.entries(staff.permissions || {}).map(([module, perms]) => {
                      const labelMap: Record<string, string> = {
                        members: "Members",
                        memberships: "Memberships",
                        billing: "Billing",
                        payments: "Payments",
                        attendance: "Attendance",
                        reports: "Reports",
                        pos: "POS",
                        inventory: "Inventory",
                        expenses: "Expenses",
                        salary: "Salary",
                        settings: "Settings",
                        doorAccess: "Door Access",
                        marketing: "Marketing",
                        workout: "Workout",
                        diet: "Diet",
                        classBooking: "Class Booking",
                      };
                      return (
                        <tr key={module} className="hover:bg-syngh-cardHover/50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>
                            {labelMap[module] || module}
                          </td>
                          {["view", "create", "edit", "delete", "approve", "export"].map((action) => (
                            <td key={action} className="px-2 py-3 text-center">
                              {perms?.[action] ? (
                                <i className="ri-check-line text-syngh-success text-sm" />
                              ) : (
                                <i className="ri-close-line text-syngh-textDark text-sm" />
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {staff.hasLogin && (
                <div className="flex items-center gap-2 p-3 bg-syngh-bg border border-syngh-border rounded-lg">
                  <i className="ri-shield-check-line text-syngh-success" />
                  <span className="text-sm text-syngh-success">Login access is enabled. Staff can access the system.</span>
                </div>
              )}
              {!staff.hasLogin && (
                <div className="flex items-center gap-2 p-3 bg-syngh-bg border border-syngh-border rounded-lg">
                  <i className="ri-lock-line text-syngh-danger" />
                  <span className="text-sm text-syngh-danger">Login access is disabled. Staff cannot access the system.</span>
                </div>
              )}
              {staff.status === "Inactive" && (
                <div className="flex items-center gap-2 p-3 bg-syngh-danger/10 border border-syngh-danger/20 rounded-lg">
                  <i className="ri-error-warning-line text-syngh-danger" />
                  <span className="text-sm text-syngh-danger">Staff is inactive. Cannot login or be assigned new tasks.</span>
                </div>
              )}
            </div>
          )}

          {/* Attendance */}
          {tab === "Attendance" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-success">26</p>
                  <p className="text-xs text-syngh-textDark">Days Present</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-danger">2</p>
                  <p className="text-xs text-syngh-textDark">Days Absent</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-warning">2</p>
                  <p className="text-xs text-syngh-textDark">Late Entries</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-gold">14h 30m</p>
                  <p className="text-xs text-syngh-textDark">Avg Hours/Day</p>
                </div>
              </div>
              <div className="syngh-card-elevated overflow-hidden">
                <div className="px-4 py-3 border-b border-syngh-border">
                  <h4 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Attendance History - May 2026</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                      <tr>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Check In</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Check Out</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Hours</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Method</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-syngh-border">
                      {staffActivity
                        .filter((a) => a.action === "Attendance Marked")
                        .map((a) => (
                          <tr key={a.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                            <td className="px-4 py-3 text-sm" style={{ color: "var(--syngh-text)" }}>{a.date}</td>
                            <td className="px-4 py-3 text-sm" style={{ color: "var(--syngh-text)" }}>{a.time}</td>
                            <td className="px-4 py-3 text-sm text-syngh-textDark">—</td>
                            <td className="px-4 py-3 text-sm text-syngh-gold">14h 30m</td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-success/10 text-syngh-success">
                                Present
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-syngh-textDark">Biometric</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Sales Performance */}
          {tab === "Sales Performance" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-success">15</p>
                  <p className="text-xs text-syngh-textDark">New Members</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-info">8</p>
                  <p className="text-xs text-syngh-textDark">Renewals</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-gold">12</p>
                  <p className="text-xs text-syngh-textDark">PT Sales</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-warning">₱384,000</p>
                  <p className="text-xs text-syngh-textDark">Total Revenue</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-success">128%</p>
                  <p className="text-xs text-syngh-textDark">Target Achieved</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-info">85%</p>
                  <p className="text-xs text-syngh-textDark">Conversion Rate</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-gold">45</p>
                  <p className="text-xs text-syngh-textDark">Cafe Sales</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-warning">4.8</p>
                  <p className="text-xs text-syngh-textDark">Avg Rating</p>
                </div>
              </div>
              <div className="syngh-card-elevated p-4">
                <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>Daily Performance</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-syngh-success">3</p>
                    <p className="text-xs text-syngh-textDark">Members Created Today</p>
                  </div>
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-syngh-info">2</p>
                    <p className="text-xs text-syngh-textDark">Renewals Today</p>
                  </div>
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-syngh-gold">8</p>
                    <p className="text-xs text-syngh-textDark">Invoices Created</p>
                  </div>
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-syngh-warning">8</p>
                    <p className="text-xs text-syngh-textDark">Payments Received</p>
                  </div>
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-syngh-success">5</p>
                    <p className="text-xs text-syngh-textDark">POS Sales</p>
                  </div>
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-syngh-info">12</p>
                    <p className="text-xs text-syngh-textDark">Follow-ups Done</p>
                  </div>
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-syngh-gold">45</p>
                    <p className="text-xs text-syngh-textDark">Attendance Marked</p>
                  </div>
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-syngh-warning">8</p>
                    <p className="text-xs text-syngh-textDark">Notes Added</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Commission */}
          {tab === "Commission" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-gold">{formatPeso(totalCommission)}</p>
                  <p className="text-xs text-syngh-textDark">Total Commission</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-success">{staffCommission.length}</p>
                  <p className="text-xs text-syngh-textDark">Sales</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-info">{staff.commissionRate}%</p>
                  <p className="text-xs text-syngh-textDark">Current Rate</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-warning">{formatPeso(avgCommission)}</p>
                  <p className="text-xs text-syngh-textDark">Avg / Sale</p>
                </div>
              </div>
              <div className="syngh-card-elevated overflow-hidden">
                <div className="px-4 py-3 border-b border-syngh-border">
                  <h4 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Commission History</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                      <tr>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Sale Type</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Invoice</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                        <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Amount</th>
                        <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Rate</th>
                        <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Commission</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-syngh-border">
                      {staffCommission.map((c) => (
                        <tr key={c.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                          <td className="px-4 py-3 text-sm" style={{ color: "var(--syngh-text)" }}>{c.date}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-info/10 text-syngh-info">
                              {c.saleType}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-syngh-gold">{c.invoiceNo}</td>
                          <td className="px-4 py-3 text-sm" style={{ color: "var(--syngh-text)" }}>{c.member}</td>
                          <td className="px-4 py-3 text-right text-sm" style={{ color: "var(--syngh-text)" }}>{formatPeso(c.amount)}</td>
                          <td className="px-4 py-3 text-right text-sm text-syngh-warning">{c.commissionRate}%</td>
                          <td className="px-4 py-3 text-right text-sm text-syngh-gold font-medium">{formatPeso(c.commissionEarned)}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              c.status === "Paid" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"
                            }`}>
                              {c.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Salary History */}
          {tab === "Salary History" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-gold">{formatPeso(totalSalary)}</p>
                  <p className="text-xs text-syngh-textDark">Total Paid</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-success">{staffSalary.length}</p>
                  <p className="text-xs text-syngh-textDark">Months</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-info">{formatPeso(staff.fixedSalary)}</p>
                  <p className="text-xs text-syngh-textDark">Current Fixed</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-warning">{formatPeso(totalCommission)}</p>
                  <p className="text-xs text-syngh-textDark">Total Commission</p>
                </div>
              </div>
              <div className="syngh-card-elevated overflow-hidden">
                <div className="px-4 py-3 border-b border-syngh-border">
                  <h4 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Salary History</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                      <tr>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Month</th>
                        <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Fixed Salary</th>
                        <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Commission</th>
                        <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Deductions</th>
                        <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Bonus</th>
                        <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Net Salary</th>
                        <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-syngh-border">
                      {staffSalary.map((s) => (
                        <tr key={s.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{s.month}</td>
                          <td className="px-4 py-3 text-right text-sm" style={{ color: "var(--syngh-text)" }}>{formatPeso(s.fixedSalary)}</td>
                          <td className="px-4 py-3 text-right text-sm text-syngh-success">{formatPeso(s.commission)}</td>
                          <td className="px-4 py-3 text-right text-sm text-syngh-danger">{formatPeso(s.deductions)}</td>
                          <td className="px-4 py-3 text-right text-sm text-syngh-gold">{formatPeso(s.bonus)}</td>
                          <td className="px-4 py-3 text-right text-sm font-medium text-syngh-gold">{formatPeso(s.netSalary)}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              s.paidStatus === "Paid" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"
                            }`}>
                              {s.paidStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Documents */}
          {tab === "Documents" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-info">{staffDocs.length}</p>
                  <p className="text-xs text-syngh-textDark">Total Documents</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-success">
                    {staffDocs.filter((d) => d.status === "Verified").length}
                  </p>
                  <p className="text-xs text-syngh-textDark">Verified</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-warning">
                    {staffDocs.filter((d) => d.status === "Pending").length}
                  </p>
                  <p className="text-xs text-syngh-textDark">Pending</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-syngh-gold">2.4 MB</p>
                  <p className="text-xs text-syngh-textDark">Total Size</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {staffDocs.map((d) => (
                  <div key={d.id} className="flex items-center gap-3 p-3 bg-syngh-bg border border-syngh-border rounded-lg">
                    <div className="w-10 h-10 rounded-lg bg-syngh-gold/10 flex items-center justify-center text-syngh-gold">
                      <i className="ri-file-text-line" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--syngh-text)" }}>{d.name}</p>
                      <p className="text-xs text-syngh-textDark">{d.type} · {d.fileSize}</p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      d.status === "Verified" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"
                    }`}>
                      {d.status}
                    </span>
                  </div>
                ))}
                {staffDocs.length === 0 && (
                  <p className="text-sm text-syngh-textDark text-center py-4 col-span-2">No documents found</p>
                )}
              </div>
            </div>
          )}

          {/* Activity Logs */}
          {tab === "Activity Logs" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-search-line text-sm" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search activity..."
                    className="w-full syngh-input-3d pl-9 pr-4 py-2 text-sm placeholder-syngh-textDark"
                  />
                </div>
                <select className="px-3 py-2 syngh-input-3d text-sm">
                  <option>All Modules</option>
                  <option>Members</option>
                  <option>Billing</option>
                  <option>Payments</option>
                  <option>POS</option>
                  <option>Workout</option>
                  <option>Diet</option>
                </select>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {staffActivity.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-3 bg-syngh-bg border border-syngh-border rounded-lg">
                    <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 text-syngh-gold flex-shrink-0">
                      <i className={log.icon} />
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{log.action}</p>
                        <span className="text-xs text-syngh-textDark">{log.date} {log.time}</span>
                      </div>
                      <p className="text-xs text-syngh-textDark">{log.details}</p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-syngh-info/10 text-syngh-info mt-1">
                        {log.module}
                      </span>
                    </div>
                  </div>
                ))}
                {staffActivity.length === 0 && (
                  <p className="text-sm text-syngh-textDark text-center py-4">No activity logs found</p>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {tab === "Notes" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-syngh-textDark">{staffNotes.length} notes</p>
                <button
                  onClick={() => setShowAddNote(true)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-xs font-medium hover:bg-syngh-gold/20 transition-all"
                >
                  <i className="ri-add-line" /> Add Note
                </button>
              </div>
              {showAddNote && (
                <div className="p-4 bg-syngh-bg border border-syngh-border rounded-lg space-y-3">
                  <div>
                    <label className="block text-sm text-syngh-textMuted mb-1">Note</label>
                    <textarea
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Write a note..."
                      rows={3}
                      maxLength={500}
                      className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark resize-none"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={noteCategory}
                      onChange={(e) => setNoteCategory(e.target.value)}
                      className="px-3 py-2 syngh-input-3d text-sm"
                    >
                      <option>General</option>
                      <option>Performance</option>
                      <option>Warning</option>
                      <option>Training</option>
                      <option>Health</option>
                      <option>Equipment</option>
                    </select>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={noteImportant}
                        onChange={(e) => setNoteImportant(e.target.checked)}
                        className="w-4 h-4 accent-syngh-gold"
                      />
                      <span className="text-sm" style={{ color: "var(--syngh-text)" }}>Important</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAddNote(false)}
                      className="syngh-pill px-3 py-1.5 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        setShowAddNote(false);
                        setNewNote("");
                        setNoteCategory("General");
                        setNoteImportant(false);
                      }}
                      className="px-3 py-1.5 text-xs bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                {staffNotes.map((n) => (
                  <div key={n.id} className={`p-4 border rounded-lg ${n.isImportant ? "bg-syngh-danger/5 border-syngh-danger/20" : "bg-syngh-bg border-syngh-border"}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{n.addedBy}</span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-syngh-info/10 text-syngh-info">
                          {n.category}
                        </span>
                        {n.isImportant && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-syngh-danger/10 text-syngh-danger">
                            <i className="ri-error-warning-line mr-1" /> Important
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-syngh-textDark">{n.date}</span>
                    </div>
                    <p className="text-sm text-syngh-textDark">{n.note}</p>
                  </div>
                ))}
                {staffNotes.length === 0 && (
                  <p className="text-sm text-syngh-textDark text-center py-4">No notes found</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}