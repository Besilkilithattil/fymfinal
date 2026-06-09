import { useState, useMemo, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import {
  attendanceTabs,
  memberAttendanceData,
  staffAttendanceData,
  unknownLogsData,
  attendanceAlerts,
  aiAttendanceInsights,
  attendanceStats,
} from "@/mocks/attendance";
import FilterBar from "./components/FilterBar";
import MemberAttendanceTable from "./components/MemberAttendanceTable";
import StaffAttendanceTable from "./components/StaffAttendanceTable";
import UnknownLogsTable from "./components/UnknownLogsTable";
import AlertCenter from "./components/AlertCenter";
import AIInsights from "./components/AIInsights";

export default function AttendancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabParam || "today");
  const [alerts, setAlerts] = useState(attendanceAlerts);
  const [filters, setFilters] = useState({
    search: "",
    dateFrom: "",
    dateTo: "",
    status: "",
    method: "",
    device: "",
    doorResult: "",
    plan: "",
    branch: "",
  });
  const navigate = useNavigate();

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
    setFilters({
      search: "",
      dateFrom: "",
      dateTo: "",
      status: "",
      method: "",
      device: "",
      doorResult: "",
      plan: "",
      branch: "",
    });
  };

  const filterMemberData = useCallback(
    (data: typeof memberAttendanceData) => {
      return data.filter((item) => {
        const matchesSearch =
          !filters.search ||
          item.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          item.mobile.includes(filters.search);
        const matchesStatus = !filters.status || item.membershipStatus === filters.status;
        const matchesMethod = !filters.method || item.method === filters.method;
        const matchesDevice = !filters.device || item.device === filters.device;
        const matchesDoorResult = !filters.doorResult || item.doorResult === filters.doorResult;
        const matchesPlan = !filters.plan || item.plan === filters.plan;
        return matchesSearch && matchesStatus && matchesMethod && matchesDevice && matchesDoorResult && matchesPlan;
      });
    },
    [filters],
  );

  const filterStaffData = useCallback(
    (data: typeof staffAttendanceData) => {
      return data.filter((item) => {
        const matchesSearch =
          !filters.search ||
          item.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          item.role.toLowerCase().includes(filters.search.toLowerCase());
        const matchesStatus = !filters.status || item.status === filters.status;
        const matchesMethod = !filters.method || item.method === filters.method;
        const matchesDevice = !filters.device || item.device === filters.device;
        const matchesDoorResult = !filters.doorResult || item.doorResult === filters.doorResult;
        return matchesSearch && matchesStatus && matchesMethod && matchesDevice && matchesDoorResult;
      });
    },
    [filters],
  );

  const filterUnknownData = useCallback(
    (data: typeof unknownLogsData) => {
      return data.filter((item) => {
        const matchesSearch = !filters.search || item.deviceId.toLowerCase().includes(filters.search.toLowerCase());
        const matchesMethod = !filters.method || item.method === filters.method;
        const matchesDevice = !filters.device || item.device === filters.device;
        return matchesSearch && matchesMethod && matchesDevice;
      });
    },
    [filters],
  );

  const filteredMemberAttendance = useMemo(() => {
    const base = filterMemberData(memberAttendanceData);
    if (activeTab === "today") return base;
    if (activeTab === "date-wise") return base;
    if (activeTab === "denied") return base.filter((d) => d.doorResult === "Denied");
    return [];
  }, [activeTab, filterMemberData]);

  const filteredStaffAttendance = useMemo(() => {
    const base = filterStaffData(staffAttendanceData);
    if (activeTab === "today") return base;
    if (activeTab === "staff") return base;
    if (activeTab === "denied") return base.filter((d) => d.doorResult === "Denied");
    return [];
  }, [activeTab, filterStaffData]);

  const filteredUnknownLogs = useMemo(() => {
    const base = filterUnknownData(unknownLogsData);
    if (activeTab === "unknown") return base;
    if (activeTab === "denied") return base;
    return [];
  }, [activeTab, filterUnknownData]);

  const filteredAlerts = useMemo(() => {
    if (activeTab === "denied") return alerts.filter((a) => a.type === "expired-access" || a.type === "inactive-staff");
    if (activeTab === "unknown") return alerts.filter((a) => a.type === "unknown-biometric");
    return alerts;
  }, [activeTab, alerts]);

  const handleResolveAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
  };

  const showMemberTable = activeTab !== "staff" && activeTab !== "unknown";
  const showStaffTable = activeTab === "staff" || activeTab === "denied";
  const showUnknownTable = activeTab === "unknown" || activeTab === "denied";
  const showAlerts = activeTab === "denied" || activeTab === "unknown";
  const showInsights = activeTab === "date-wise";

  const breadcrumbLabel = attendanceTabs.find((t) => t.id === activeTab)?.label || "Today Attendance";

  const statCards = [
    { title: "Today Total", value: attendanceStats.todayTotal, icon: "ri-calendar-check-line", color: "gold" as const },
    { title: "Morning", value: attendanceStats.morning, icon: "ri-sun-line", color: "warning" as const },
    { title: "Afternoon", value: attendanceStats.afternoon, icon: "ri-sun-cloudy-line", color: "info" as const },
    { title: "Evening", value: attendanceStats.evening, icon: "ri-moon-line", color: "info" as const },
    { title: "Granted", value: attendanceStats.granted, icon: "ri-check-double-line", color: "success" as const },
    { title: "Denied", value: attendanceStats.denied, icon: "ri-close-circle-line", color: "danger" as const },
    { title: "Staff Present", value: attendanceStats.staffPresent, icon: "ri-briefcase-line", color: "success" as const },
    { title: "Unknown Logs", value: attendanceStats.unknownLogs, icon: "ri-question-mark", color: "warning" as const },
  ];

  return (
    <GymOwnerLayout
      title="Attendance"
      subtitle="Track member attendance, staff access, and device logs"
    >
      <div className="space-y-5">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => navigate("/gym-owner")}
            className="text-gray-500 hover:text-[#D4AF37] transition-colors"
          >
            Dashboard
          </button>
          <i className="ri-arrow-right-s-line text-gray-400 text-xs" />
          <span className="text-[#D4AF37] font-medium">Attendance</span>
          <i className="ri-arrow-right-s-line text-gray-400 text-xs" />
          <span className="text-[#D4AF37] font-medium">{breadcrumbLabel}</span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {statCards.map((card) => (
            <DashboardCard key={card.title} title={card.title} value={card.value} icon={card.icon} color={card.color} />
          ))}
        </div>

        {/* AI Insights */}
        {showInsights && <AIInsights insights={aiAttendanceInsights} />}

        {/* Alerts */}
        {showAlerts && (
          <AlertCenter alerts={filteredAlerts} onResolve={handleResolveAlert} />
        )}

        {/* Tabs + Filters */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5 bg-gray-50 p-1.5 rounded-xl border border-gray-100">
              {attendanceTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-[#D4AF37] text-white shadow-md shadow-[#D4AF37]/20"
                      : "text-gray-600 hover:bg-white hover:text-gray-800 hover:shadow-sm"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <FilterBar filters={filters} onChange={setFilters} />
          </div>
        </div>

        {/* Tables */}
        <div className="space-y-4">
          {showMemberTable && (
            <MemberAttendanceTable data={filteredMemberAttendance} />
          )}
          {showStaffTable && (
            <StaffAttendanceTable data={filteredStaffAttendance} />
          )}
          {showUnknownTable && (
            <UnknownLogsTable data={filteredUnknownLogs} />
          )}
        </div>
      </div>
    </GymOwnerLayout>
  );
}