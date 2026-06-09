import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import {
  classCategories,
  classSchedules,
  classBookings,
  classReportData,
  classSchedulingPlans,
} from "@/mocks/classesTrainersWorkoutEvents";

const tabs = [
  "Scheduling Category",
  "Scheduling Plan",
  "Manage Class",
  "Booking Calendar",
  "Manage Booking",
  "Booking Report",
];

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const timeSlots = ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"];

const statusStyles: Record<string, string> = {
  Active: "bg-syngh-success/10 text-syngh-success",
  Full: "bg-syngh-danger/10 text-syngh-danger",
  Cancelled: "bg-syngh-danger/10 text-syngh-danger",
  Inactive: "bg-syngh-textDark/10 text-syngh-textDark",
};

const bookingStatusStyles: Record<string, string> = {
  Confirmed: "bg-syngh-success/10 text-syngh-success",
  Waitlist: "bg-syngh-warning/10 text-syngh-warning",
  Cancelled: "bg-syngh-danger/10 text-syngh-danger",
};

const checkInStyles: Record<string, string> = {
  "Checked In": "bg-syngh-success/10 text-syngh-success",
  "No Show": "bg-syngh-danger/10 text-syngh-danger",
  "Pending": "bg-syngh-warning/10 text-syngh-warning",
  "Not Applicable": "bg-syngh-textDark/10 text-syngh-textDark",
};

export default function ClassBookingPage() {
  const [activeTab, setActiveTab] = useState("Manage Class");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [trainerFilter, setTrainerFilter] = useState("All");
  const [reportDateFrom, setReportDateFrom] = useState("");
  const [reportDateTo, setReportDateTo] = useState("");
  const [selectedClass, setSelectedClass] = useState<typeof classSchedules[0] | null>(null);
  const [showClassDetails, setShowClassDetails] = useState(false);

  const todayClasses = classSchedules.filter((c) => c.date === "2026-05-30");
  const totalBookings = classBookings.filter((b) => b.bookingStatus === "Confirmed").length;
  const availableSlots = todayClasses.reduce((a, c) => a + (c.capacity - c.booked), 0);
  const cancelledBookings = classBookings.filter((b) => b.bookingStatus === "Cancelled").length;
  const mostPopular = classSchedules.reduce((a, b) => (a.booked > b.booked ? a : b), classSchedules[0]);

  const filteredSchedules = classSchedules.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.trainer.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || c.category === categoryFilter;
    const matchesTrainer = trainerFilter === "All" || c.trainer === trainerFilter;
    return matchesSearch && matchesCategory && matchesTrainer;
  });

  const filteredBookings = classBookings.filter((b) => {
    const matchesSearch = b.member.toLowerCase().includes(search.toLowerCase()) || b.class.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const filteredCategories = classCategories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const filteredPlans = classSchedulingPlans.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const filteredReport = classReportData.filter((r) => {
    const matchesSearch = r.class.toLowerCase().includes(search.toLowerCase()) || r.trainer.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const categories = ["All", ...Array.from(new Set(classSchedules.map((c) => c.category)))];
  const trainers = ["All", ...Array.from(new Set(classSchedules.map((c) => c.trainer)))];

  const headerActions = (
    <>
      {(activeTab === "Manage Class" || activeTab === "Scheduling Category" || activeTab === "Scheduling Plan") && (
        <button
          onClick={() => {
            if (activeTab === "Manage Class") setShowAddModal(true);
            if (activeTab === "Scheduling Category") setShowAddCategoryModal(true);
            if (activeTab === "Scheduling Plan") setShowAddPlanModal(true);
          }}
          className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm"
        >
          <i className="ri-add-line" />
          Add {activeTab === "Manage Class" ? "Class" : activeTab === "Scheduling Category" ? "Category" : "Plan"}
        </button>
      )}
    </>
  );

  const renderDashboardCards = () => (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <DashboardCard title="Today Classes" value={todayClasses.length} icon="ri-calendar-line" color="gold" />
      <DashboardCard title="Total Bookings" value={totalBookings} icon="ri-bookmark-line" color="success" />
      <DashboardCard title="Available Slots" value={availableSlots} icon="ri-door-open-line" color="info" />
      <DashboardCard title="Cancelled" value={cancelledBookings} icon="ri-close-circle-line" color="danger" />
      <DashboardCard title="Most Popular" value={mostPopular.name} subtitle={`${mostPopular.booked} bookings`} icon="ri-fire-line" color="warning" />
    </div>
  );

  const renderManageClass = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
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
                placeholder="Search classes..."
                className="syngh-input-3d pl-9 pr-4 py-2 w-full sm:w-64"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={trainerFilter}
              onChange={(e) => setTrainerFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              {trainers.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Class Name</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Trainer</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Time</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Capacity</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Booked</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredSchedules.map((c) => (
                <tr key={c.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{c.name}</p>
                    <p className="text-xs text-syngh-textDark">{c.room}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{c.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{c.trainer}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{c.date}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{c.startTime} - {c.endTime}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{c.capacity}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-medium whitespace-nowrap ${c.booked >= c.capacity ? "text-syngh-danger" : "text-syngh-success"}`}>
                      {c.booked}/{c.capacity}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[c.status] || statusStyles.Active}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center relative">
                    <button
                      onClick={() => setOpenDropdown(openDropdown === `class-${c.id}` ? null : `class-${c.id}`)}
                      className="syngh-btn-icon"
                    >
                      <i className="ri-more-2-fill text-sm" />
                    </button>
                    {openDropdown === `class-${c.id}` && (
                      <>
                        <div className="fixed inset-0 z-20" onClick={() => setOpenDropdown(null)} />
                        <div className="absolute right-0 top-full mt-1 w-44 bg-syngh-card border border-syngh-border rounded-lg shadow-lg z-30 py-1">
                          <button onClick={() => { setSelectedClass(c); setShowClassDetails(true); setOpenDropdown(null); }} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                            <i className="ri-eye-line text-xs" /> View
                          </button>
                          <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                            <i className="ri-pencil-line text-xs" /> Edit
                          </button>
                          <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                            <i className="ri-close-circle-line text-xs" /> Cancel
                          </button>
                          <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                            <i className="ri-file-copy-line text-xs" /> Duplicate
                          </button>
                          <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                            <i className="ri-bookmark-line text-xs" /> Manage Bookings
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
      </div>
    </div>
  );

  const renderBookingCalendar = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Weekly Calendar View</h3>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-syngh-gold/20 border border-syngh-gold" /> Active</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-syngh-success/20 border border-syngh-success" /> Available</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-syngh-danger/20 border border-syngh-danger" /> Cancelled</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-8 gap-1">
              <div className="text-xs text-syngh-textMuted font-medium p-2">Time</div>
              {weekDays.map((day) => (
                <div key={day} className="text-xs text-syngh-textMuted font-medium p-2 text-center">{day}</div>
              ))}
              {timeSlots.map((time) => (
                <>
                  <div key={`time-${time}`} className="text-xs text-syngh-textMuted p-2">{time}</div>
                  {weekDays.map((day) => {
                    const dayClass = classSchedules.find((c) => c.startTime === time && day === "Mon");
                    return (
                      <div key={`${day}-${time}`} className="p-1">
                        {dayClass ? (
                          <div className={`p-2 rounded-lg border text-xs cursor-pointer hover:opacity-80 transition-opacity ${dayClass.status === "Full" ? "bg-syngh-gold/10 border-syngh-gold text-syngh-gold" : dayClass.status === "Cancelled" ? "bg-syngh-danger/10 border-syngh-danger text-syngh-danger" : "bg-syngh-success/10 border-syngh-success text-syngh-success"}`}>
                            <p className="font-medium truncate">{dayClass.name}</p>
                            <p className="text-[10px] opacity-70">{dayClass.trainer}</p>
                            <p className="text-[10px] opacity-70">{dayClass.booked}/{dayClass.capacity}</p>
                          </div>
                        ) : (
                          <div className="h-12 rounded-lg border border-dashed border-syngh-border/30 bg-syngh-bg/30" />
                        )}
                      </div>
                    );
                  })}
                </>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderManageBooking = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bookings..."
              className="syngh-input-3d pl-9 pr-4 py-2 w-full sm:w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Class</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Booking Status</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Check-in</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Check-in Time</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
                        <i className="ri-user-line text-syngh-gold text-xs" />
                      </div>
                      <p className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{b.member}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{b.class}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{b.date}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${bookingStatusStyles[b.bookingStatus] || bookingStatusStyles.Confirmed}`}>
                      {b.bookingStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${checkInStyles[b.checkIn] || checkInStyles.Pending}`}>
                      {b.checkIn}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{b.checkInTime}</span>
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

  const renderBookingReport = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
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
                placeholder="Search reports..."
                className="syngh-input-3d pl-9 pr-4 py-2 w-full sm:w-64"
              />
            </div>
            <input type="date" value={reportDateFrom} onChange={(e) => setReportDateFrom(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm" />
            <input type="date" value={reportDateTo} onChange={(e) => setReportDateTo(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm" />
            <select className="px-3 py-2 syngh-input-3d text-sm">
              <option>All Trainers</option>
              <option>Coach Mark</option>
              <option>Coach Lisa</option>
              <option>Anna Lim</option>
            </select>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg bg-syngh-bg hover:text-syngh-gold transition-colors">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Class</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Trainer</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Capacity</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Booked</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Attended</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">No Show</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Cancelled</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredReport.map((r) => (
                <tr key={r.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{r.class}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{r.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{r.trainer}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted whitespace-nowrap">{r.date}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{r.capacity}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{r.booked}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-success whitespace-nowrap">{r.attended}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-warning whitespace-nowrap">{r.noShow}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-danger whitespace-nowrap">{r.cancelled}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>
                      {r.booked > 0 ? Math.round((r.attended / r.booked) * 100) : 0}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderCategories = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="syngh-input-3d pl-9 pr-4 py-2 w-full sm:w-64"
            />
          </div>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">#</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category Name</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Description</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredCategories.map((c) => (
                <tr key={c.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted">{c.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{c.name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted">{c.description}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${c.status === "Active" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-danger/10 text-syngh-danger"}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all">
                        <i className="ri-pencil-line text-sm" />
                      </button>
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-danger hover:bg-syngh-danger/10 transition-all">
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
    </div>
  );

  const renderPlans = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search plans..."
              className="syngh-input-3d pl-9 pr-4 py-2 w-full sm:w-64"
            />
          </div>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">#</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Plan Name</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Description</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Category</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredPlans.map((p) => (
                <tr key={p.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted">{p.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--syngh-text)' }}>{p.name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textMuted">{p.description}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{p.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${p.status === "Active" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-danger/10 text-syngh-danger"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold hover:bg-syngh-gold/10 transition-all">
                        <i className="ri-pencil-line text-sm" />
                      </button>
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-danger hover:bg-syngh-danger/10 transition-all">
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
    </div>
  );

  const tabContent: Record<string, React.ReactNode> = {
    "Scheduling Category": renderCategories(),
    "Scheduling Plan": renderPlans(),
    "Manage Class": renderManageClass(),
    "Booking Calendar": renderBookingCalendar(),
    "Manage Booking": renderManageBooking(),
    "Booking Report": renderBookingReport(),
  };

  return (
    <GymOwnerLayout title="Class Booking" subtitle="Manage class schedules, bookings, and reports" headerActions={headerActions}>
      <div className="space-y-6">
        {renderDashboardCards()}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`syngh-tab px-3 py-2 ${activeTab === tab ? "active" : ""}`}
            >
              {tab}
            </button>
          ))}
        </div>
        {tabContent[activeTab]}
      </div>

      {/* Add Class Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Add New Class</h2>
              <button onClick={() => setShowAddModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Class Name</label>
                <input type="text" placeholder="Enter class name" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Category</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  {classCategories.map((c) => <option key={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Trainer</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>Coach Mark</option>
                  <option>Coach Lisa</option>
                  <option>Anna Lim</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Date</label>
                <input type="date" className="w-full px-4 py-2.5 syngh-input-3d text-sm" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Room / Area</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>Studio A</option>
                  <option>Studio B</option>
                  <option>Studio C</option>
                  <option>Spin Room</option>
                  <option>Main Gym Floor</option>
                </select>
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
                <label className="block text-sm text-syngh-textMuted mb-2">Capacity</label>
                <input type="number" placeholder="20" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Allowed Plans</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>All Plans</option>
                  <option>Standard, Premium, VIP</option>
                  <option>Premium, VIP</option>
                  <option>VIP Only</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Description</label>
                <textarea rows={3} placeholder="Enter class description..." className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-syngh-textMuted mb-2">Status</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="classStatus" defaultChecked className="accent-syngh-gold" />
                    <span className="text-sm text-white">Active</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="classStatus" className="accent-syngh-gold" />
                    <span className="text-sm text-white">Inactive</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowAddModal(false)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button onClick={() => setShowAddModal(false)} className="syngh-btn-primary px-4 py-2 text-sm">Add Class</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Add Category</h2>
              <button onClick={() => setShowAddCategoryModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Category Name</label>
                <input type="text" placeholder="Enter category name" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Description</label>
                <textarea rows={3} placeholder="Enter description" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-syngh-gold" />
                <label className="text-sm text-white">Active</label>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowAddCategoryModal(false)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button onClick={() => setShowAddCategoryModal(false)} className="syngh-btn-primary px-4 py-2 text-sm">Add Category</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Plan Modal */}
      {showAddPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Add Scheduling Plan</h2>
              <button onClick={() => setShowAddPlanModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Plan Name</label>
                <input type="text" placeholder="Enter plan name" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Description</label>
                <textarea rows={3} placeholder="Enter description" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" />
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Category</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>General</option>
                  <option>Special</option>
                  <option>Holiday</option>
                </select>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-syngh-gold" />
                <label className="text-sm text-white">Active</label>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowAddPlanModal(false)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button onClick={() => setShowAddPlanModal(false)} className="syngh-btn-primary px-4 py-2 text-sm">Add Plan</button>
            </div>
          </div>
        </div>
      )}

      {/* Class Details Modal */}
      {showClassDetails && selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">{selectedClass.name}</h2>
              <button onClick={() => setShowClassDetails(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Category</p>
                  <p className="text-sm font-medium text-syngh-gold">{selectedClass.category}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Trainer</p>
                  <p className="text-sm font-medium text-white">{selectedClass.trainer}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Date</p>
                  <p className="text-sm font-medium text-white">{selectedClass.date}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Time</p>
                  <p className="text-sm font-medium text-white">{selectedClass.startTime} - {selectedClass.endTime}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Room</p>
                  <p className="text-sm font-medium text-white">{selectedClass.room}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Capacity</p>
                  <p className="text-sm font-medium text-white">{selectedClass.booked}/{selectedClass.capacity}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Allowed Plans</p>
                  <p className="text-sm font-medium text-white">{selectedClass.plans}</p>
                </div>
                <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Status</p>
                  <p className="text-sm font-medium text-white">{selectedClass.status}</p>
                </div>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                <p className="text-xs text-syngh-textMuted mb-2">Booked Members</p>
                <div className="space-y-1">
                  {classBookings.filter((b) => b.class === selectedClass.name && b.bookingStatus === "Confirmed").map((b) => (
                    <div key={b.id} className="flex items-center gap-2 text-sm text-white">
                      <div className="w-6 h-6 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
                        <i className="ri-user-line text-syngh-gold text-[10px]" />
                      </div>
                      {b.member}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowClassDetails(false)} className="syngh-pill px-4 py-2 text-sm">Close</button>
              <button onClick={() => setShowClassDetails(false)} className="syngh-btn-primary px-4 py-2 text-sm">Manage Bookings</button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}