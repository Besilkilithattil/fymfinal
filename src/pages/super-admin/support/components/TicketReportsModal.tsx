import { supportTicketPriorities, ticketReports, type SupportTicket } from "@/mocks/supportTickets";

interface TicketReportsModalProps {
  onClose: () => void;
  allTickets: SupportTicket[];
}

const priorityBadge = (p: string) => {
  const map: Record<string, string> = {
    Low: "badge-info",
    Medium: "badge-warning",
    High: "badge-danger",
    Urgent: "badge-danger",
  };
  return map[p] || "badge-muted";
};

export default function TicketReportsModal({ onClose, allTickets }: TicketReportsModalProps) {
  const gyms = [...new Set(allTickets.map((t) => t.gymName))];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-5xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border sticky top-0 bg-syngh-card z-10">
          <h2 className="text-lg font-semibold">Support Ticket Reports</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-syngh-cardHover transition-colors">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="syngh-kpi-premium gold">
              <div className="icon-box gold"><i className="ri-pie-chart-line text-base" /></div>
              <h3 className="text-2xl font-bold mt-3">{ticketReports.avgResolutionTime}h</h3>
              <p className="text-sm text-syngh-textMuted">Avg Resolution Time</p>
            </div>
            <div className="syngh-kpi-premium danger">
              <div className="icon-box danger"><i className="ri-error-warning-line text-base" /></div>
              <h3 className="text-2xl font-bold mt-3">{ticketReports.slaBreachedCount}</h3>
              <p className="text-sm text-syngh-textMuted">SLA Breached</p>
            </div>
            <div className="syngh-kpi-premium success">
              <div className="icon-box success"><i className="ri-check-double-line text-base" /></div>
              <h3 className="text-2xl font-bold mt-3">{allTickets.filter((t) => ["Resolved", "Closed"].includes(t.status)).length}</h3>
              <p className="text-sm text-syngh-textMuted">Total Resolved</p>
            </div>
            <div className="syngh-kpi-premium info">
              <div className="icon-box info"><i className="ri-building-line text-base" /></div>
              <h3 className="text-2xl font-bold mt-3">{gyms.length}</h3>
              <p className="text-sm text-syngh-textMuted">Active Gyms</p>
            </div>
          </div>

          {/* By Category */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <i className="ri-folder-line text-syngh-gold" /> Tickets by Category
            </h3>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full">
                <thead><tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Open</th>
                  <th className="px-4 py-3">Resolved</th>
                  <th className="px-4 py-3">Avg Resolution</th>
                </tr></thead>
                <tbody>
                  {ticketReports.byCategory.filter((c) => c.count > 0).map((c) => (
                    <tr key={c.category}>
                      <td className="px-4 py-3 text-sm">{c.category}</td>
                      <td className="px-4 py-3 text-sm font-medium">{c.count}</td>
                      <td className="px-4 py-3"><span className="badge-warning text-xs px-2 py-1 rounded-full">{c.open}</span></td>
                      <td className="px-4 py-3"><span className="badge-success text-xs px-2 py-1 rounded-full">{c.resolved}</span></td>
                      <td className="px-4 py-3 text-sm">{c.avgResolutionHours}h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* By Priority */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <i className="ri-flag-line text-syngh-gold" /> Tickets by Priority
            </h3>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full">
                <thead><tr>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">SLA Breached</th>
                </tr></thead>
                <tbody>
                  {ticketReports.byPriority.filter((p) => p.count > 0).map((p) => (
                    <tr key={p.priority}>
                      <td className="px-4 py-3"><span className={`${priorityBadge(p.priority)} text-xs px-2 py-1 rounded-full`}>{p.priority}</span></td>
                      <td className="px-4 py-3 text-sm font-medium">{p.count}</td>
                      <td className="px-4 py-3">{p.breached > 0 ? <span className="badge-danger text-xs px-2 py-1 rounded-full">{p.breached}</span> : <span className="text-xs text-syngh-textMuted">0</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* By Gym */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <i className="ri-building-line text-syngh-gold" /> Tickets by Gym
            </h3>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full">
                <thead><tr>
                  <th className="px-4 py-3">Gym</th>
                  <th className="px-4 py-3">Total Tickets</th>
                  <th className="px-4 py-3">Open</th>
                </tr></thead>
                <tbody>
                  {ticketReports.byGym.map((g) => (
                    <tr key={g.gymName}>
                      <td className="px-4 py-3 text-sm font-medium">{g.gymName}</td>
                      <td className="px-4 py-3 text-sm">{g.count}</td>
                      <td className="px-4 py-3"><span className="badge-warning text-xs px-2 py-1 rounded-full">{g.open}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* By Staff */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <i className="ri-team-line text-syngh-gold" /> Tickets by Assigned Staff
            </h3>
            <div className="syngh-table overflow-x-auto">
              <table className="w-full">
                <thead><tr>
                  <th className="px-4 py-3">Staff</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Open</th>
                  <th className="px-4 py-3">Resolved</th>
                </tr></thead>
                <tbody>
                  {ticketReports.byAssignedStaff.filter((s) => s.count > 0).map((s) => (
                    <tr key={s.staff}>
                      <td className="px-4 py-3 text-sm font-medium">{s.staff}</td>
                      <td className="px-4 py-3 text-sm text-syngh-textMuted">{s.role}</td>
                      <td className="px-4 py-3 text-sm">{s.count}</td>
                      <td className="px-4 py-3"><span className="badge-warning text-xs px-2 py-1 rounded-full">{s.open}</span></td>
                      <td className="px-4 py-3"><span className="badge-success text-xs px-2 py-1 rounded-full">{s.resolved}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}