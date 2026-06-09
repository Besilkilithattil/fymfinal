import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import {
  events,
  eventRegistrations,
} from "@/mocks/classesTrainersWorkoutEvents";

const tabs = [
  "Add Event",
  "Manage Events",
  "Event Calendar",
  "Event Registrations",
  "Event Report",
];

const statusStyles: Record<string, string> = {
  Upcoming: "bg-syngh-gold/10 text-syngh-gold",
  Completed: "bg-syngh-success/10 text-syngh-success",
  Cancelled: "bg-syngh-danger/10 text-syngh-danger",
  Active: "bg-syngh-info/10 text-syngh-info",
};

const paymentStyles: Record<string, string> = {
  Paid: "bg-syngh-success/10 text-syngh-success",
  Free: "bg-syngh-gold/10 text-syngh-gold",
  Refunded: "bg-syngh-danger/10 text-syngh-danger",
};

const attendanceStyles: Record<string, string> = {
  Confirmed: "bg-syngh-success/10 text-syngh-success",
  Attended: "bg-syngh-info/10 text-syngh-info",
  Waitlist: "bg-syngh-warning/10 text-syngh-warning",
  "Not Applicable": "bg-syngh-textDark/10 text-syngh-textDark",
};

const eventCategories = [
  "Fitness Challenge",
  "Transformation Challenge",
  "Seminar",
  "Workshop",
  "Community Event",
  "Product Launch",
  "Member Appreciation",
  "Competition",
];

export default function EventsPage() {
  const [activeTab, setActiveTab] = useState("Manage Events");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<typeof events[0] | null>(null);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const upcomingEvents = events.filter((e) => e.status === "Upcoming").length;
  const thisMonthEvents = events.filter((e) => e.date.startsWith("2026-06")).length;
  const totalRegistrations = eventRegistrations.length;
  const completedEvents = events.filter((e) => e.status === "Completed").length;
  const eventRevenue = eventRegistrations.reduce((a, r) => a + r.fee, 0);

  const filteredEvents = events.filter((e) => {
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || e.category === categoryFilter;
    const matchesStatus = statusFilter === "All" || e.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const filteredRegistrations = eventRegistrations.filter((r) =>
    r.member.toLowerCase().includes(search.toLowerCase()) ||
    r.event.toLowerCase().includes(search.toLowerCase())
  );

  const headerActions = (
    <button
      onClick={() => setShowAddModal(true)}
      className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all"
    >
      <i className="ri-add-line" />
      Add Event
    </button>
  );

  const renderDashboard = () => (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <DashboardCard title="Upcoming" value={upcomingEvents} icon="ri-calendar-event-line" color="gold" />
      <DashboardCard title="This Month" value={thisMonthEvents} icon="ri-calendar-check-line" color="info" />
      <DashboardCard title="Registrations" value={totalRegistrations} icon="ri-user-follow-line" color="success" />
      <DashboardCard title="Completed" value={completedEvents} icon="ri-check-double-line" color="warning" />
      <DashboardCard title="Revenue" value={new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(eventRevenue)} icon="ri-money-cny-circle-line" color="gold" />
    </div>
  );

  const renderManageEvents = () => (
    <div className="space-y-4">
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
                placeholder="Search events..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              <option value="All">All Categories</option>
              {eventCategories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              <option value="All">All Status</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>
      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Event</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Time</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Location</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Capacity</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Registered</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Fee</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredEvents.map((e) => (
                <tr key={e.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-white whitespace-nowrap">{e.name}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{e.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{e.date}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-white whitespace-nowrap">{e.startTime} - {e.endTime}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{e.location}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-white whitespace-nowrap">{e.capacity}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-medium whitespace-nowrap ${e.registered >= e.capacity ? "text-syngh-danger" : "text-syngh-success"}`}>
                      {e.registered}/{e.capacity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{e.fee === 0 ? "Free" : new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(e.fee)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[e.status] || statusStyles.Upcoming}`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => { setSelectedEvent(e); setShowEventDetails(true); }}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all"
                      >
                        <i className="ri-eye-line text-sm" />
                      </button>
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all">
                        <i className="ri-pencil-line text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderEventCalendar = () => {
    const currentMonth = "June 2026";
    const daysInMonth = 30;
    const startDay = 1; // Monday
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    return (
      <div className="space-y-4">
        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">{currentMonth}</h3>
            <div className="flex items-center gap-2">
              <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-arrow-left-s-line" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-arrow-right-s-line" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((d) => (
              <div key={d} className="text-center text-xs text-syngh-textMuted font-medium py-2">{d}</div>
            ))}
            {Array.from({ length: startDay - 1 }).map((_, i) => (
              <div key={`empty-${i}`} className="h-12" />
            ))}
            {days.map((day) => {
              const dayEvents = events.filter((e) => {
                const dayNum = parseInt(e.date.split("-")[2]);
                return dayNum === day;
              });
              const hasUpcoming = dayEvents.some((e) => e.status === "Upcoming");
              return (
                <div key={day} className={`h-12 rounded-lg border p-1 text-center cursor-pointer hover:border-syngh-gold/30 transition-all ${hasUpcoming ? "bg-syngh-gold/10 border-syngh-gold/30" : "border-syngh-border/30 bg-syngh-bg/30"}`}>
                  <span className={`text-sm font-medium ${hasUpcoming ? "text-syngh-gold" : "text-white"}`}>{day}</span>
                  {dayEvents.length > 0 && (
                    <div className="flex justify-center gap-0.5 mt-1">
                      {dayEvents.slice(0, 3).map((_, i) => (
                        <div key={i} className="w-1 h-1 rounded-full bg-syngh-gold" />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-4 text-xs">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-syngh-gold/20 border border-syngh-gold" /> Upcoming</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-syngh-success/20 border border-syngh-success" /> Completed</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-syngh-danger/20 border border-syngh-danger" /> Cancelled</span>
          </div>
        </div>
      </div>
    );
  };

  const renderRegistrations = () => (
    <div className="space-y-4">
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search registrations..."
              className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>
      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Event</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Payment</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Registration Date</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Attendance</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Fee</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredRegistrations.map((r) => (
                <tr key={r.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
                        <i className="ri-user-line text-syngh-gold text-xs" />
                      </div>
                      <p className="text-sm font-medium text-white whitespace-nowrap">{r.member}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{r.event}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${paymentStyles[r.paymentStatus] || paymentStyles.Free}`}>
                      {r.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{r.registrationDate}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${attendanceStyles[r.attendance] || attendanceStyles.Confirmed}`}>
                      {r.attendance}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm text-white whitespace-nowrap">{r.fee === 0 ? "Free" : new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(r.fee)}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all">
                        <i className="ri-check-line text-sm" />
                      </button>
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-danger hover:bg-syngh-danger/10 transition-all">
                        <i className="ri-close-line text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderEventReport = () => (
    <div className="space-y-4">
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
                placeholder="Search events..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
              />
            </div>
            <input type="date" className="px-3 py-2 syngh-input-3d text-sm" />
            <input type="date" className="px-3 py-2 syngh-input-3d text-sm" />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-success/10 border border-syngh-success/20">
              <i className="ri-user-follow-line text-syngh-success text-lg" />
            </div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Attendance</p>
              <p className="text-lg font-bold text-white">42</p>
            </div>
          </div>
        </div>
        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-money-cny-circle-line text-syngh-gold text-lg" />
            </div>
            <div>
              <p className="text-xs text-syngh-textMuted">Total Revenue</p>
              <p className="text-lg font-bold text-syngh-gold">{new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(eventRevenue)}</p>
            </div>
          </div>
        </div>
        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-info/10 border border-syngh-info/20">
              <i className="ri-user-follow-line text-syngh-info text-lg" />
            </div>
            <div>
              <p className="text-xs text-syngh-textMuted">Registrations</p>
              <p className="text-lg font-bold text-white">{totalRegistrations}</p>
            </div>
          </div>
        </div>
        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-warning/10 border border-syngh-warning/20">
              <i className="ri-star-line text-syngh-warning text-lg" />
            </div>
            <div>
              <p className="text-xs text-syngh-textMuted">Avg Feedback</p>
              <p className="text-lg font-bold text-white">4.6</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-syngh-border">
          <h3 className="text-sm font-semibold text-white">Event Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Event</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Registrations</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Attendance</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Revenue</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Feedback</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {events.map((e) => {
                const eventRegs = eventRegistrations.filter((r) => r.event === e.name);
                const attended = eventRegs.filter((r) => r.attendance === "Attended").length;
                const revenue = eventRegs.reduce((a, r) => a + r.fee, 0);
                return (
                  <tr key={e.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-white whitespace-nowrap">{e.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-gold whitespace-nowrap">{e.category}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textMuted whitespace-nowrap">{e.date}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm text-white">{eventRegs.length}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm text-syngh-success">{attended}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm text-syngh-gold">{new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(revenue)}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm text-white">{e.status === "Completed" ? "4.5" : "-"}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const tabContent: Record<string, React.ReactNode> = {
    "Add Event": null,
    "Manage Events": renderManageEvents(),
    "Event Calendar": renderEventCalendar(),
    "Event Registrations": renderRegistrations(),
    "Event Report": renderEventReport(),
  };

  return (
    <GymOwnerLayout title="Events" subtitle="Manage events, registrations, and reports" headerActions={headerActions}>
      <div className="space-y-6">
        {renderDashboard()}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); if (tab === "Add Event") setShowAddModal(true); }}
              className={`px-3 py-2 rounded-lg text-sm border transition-all whitespace-nowrap ${activeTab === tab ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/40" : "text-syngh-textMuted border-syngh-border hover:text-white hover:border-syngh-textMuted"}`}
            >
              {tab}
            </button>
          ))}
        </div>
        {activeTab !== "Add Event" && tabContent[activeTab]}
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Add New Event</h2>
              <button onClick={() => { setShowAddModal(false); if (activeTab === "Add Event") setActiveTab("Manage Events"); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Event Name</label>
                <input type="text" placeholder="Enter event name" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Category</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {eventCategories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Date</label>
                <input type="date" className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Start Time</label>
                <input type="time" className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">End Time</label>
                <input type="time" className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Location</label>
                <input type="text" placeholder="e.g., Studio A" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Capacity</label>
                <input type="number" placeholder="50" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Registration Fee</label>
                <input type="number" placeholder="0" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Allowed Members</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>All Members</option>
                  <option>Active Only</option>
                  <option>Premium & VIP</option>
                  <option>VIP Only</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Description</label>
                <textarea rows={3} placeholder="Enter event description..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Cover Image</label>
                <div className="w-full h-32 rounded-lg border border-dashed border-syngh-border flex items-center justify-center bg-syngh-bg cursor-pointer hover:border-syngh-gold/30 transition-colors">
                  <div className="text-center">
                    <i className="ri-image-line text-syngh-textDark text-2xl mb-2" />
                    <p className="text-xs text-syngh-textMuted">Click to upload cover image</p>
                  </div>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Status</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="eventStatus" defaultChecked className="accent-syngh-gold" />
                    <span className="text-sm text-white">Upcoming</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="eventStatus" className="accent-syngh-gold" />
                    <span className="text-sm text-white">Active</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="eventStatus" className="accent-syngh-gold" />
                    <span className="text-sm text-white">Draft</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => { setShowAddModal(false); if (activeTab === "Add Event") setActiveTab("Manage Events"); }} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Cancel</button>
              <button onClick={() => { setShowAddModal(false); if (activeTab === "Add Event") setActiveTab("Manage Events"); }} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">Add Event</button>
            </div>
          </div>
        </div>
      )}

      {/* Event Details Modal */}
      {showEventDetails && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
                  <i className="ri-calendar-event-line text-syngh-gold text-lg" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">{selectedEvent.name}</h2>
                  <p className="text-sm text-syngh-gold">{selectedEvent.category}</p>
                </div>
              </div>
              <button onClick={() => setShowEventDetails(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Date</p>
                  <p className="text-sm font-medium text-white">{selectedEvent.date}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Time</p>
                  <p className="text-sm font-medium text-white">{selectedEvent.startTime} - {selectedEvent.endTime}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Location</p>
                  <p className="text-sm font-medium text-white">{selectedEvent.location}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Capacity</p>
                  <p className="text-sm font-medium text-white">{selectedEvent.registered}/{selectedEvent.capacity}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Fee</p>
                  <p className="text-sm font-medium text-white">{selectedEvent.fee === 0 ? "Free" : new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(selectedEvent.fee)}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Status</p>
                  <p className="text-sm font-medium text-white">{selectedEvent.status}</p>
                </div>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                <p className="text-xs text-syngh-textMuted mb-2">Description</p>
                <p className="text-sm text-white">{selectedEvent.description}</p>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                <p className="text-xs text-syngh-textMuted mb-2">Registered Members</p>
                <div className="space-y-1">
                  {eventRegistrations.filter((r) => r.event === selectedEvent.name).map((r) => (
                    <div key={r.id} className="flex items-center gap-2 text-sm text-white">
                      <div className="w-6 h-6 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
                        <i className="ri-user-line text-syngh-gold text-[10px]" />
                      </div>
                      {r.member}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowEventDetails(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}