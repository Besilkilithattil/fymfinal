// Attendance - Business data cleared, config preserved
// Ready for fresh data entry

export const attendanceTabs = [
  { id: "today", label: "Today Attendance" },
  { id: "date-wise", label: "Date-wise" },
  { id: "staff", label: "Staff Attendance" },
  { id: "unknown", label: "Unknown Logs" },
  { id: "denied", label: "Denied Access" },
];

export const memberAttendanceData: any[] = [];

export const staffAttendanceData: any[] = [];

export const unknownLogsData: any[] = [];

export const attendanceAlerts: any[] = [];

export const aiAttendanceInsights: any[] = [];

export const attendanceStats = {
  todayTotal: 0,
  morning: 0,
  afternoon: 0,
  evening: 0,
  biometric: 0,
  qr: 0,
  manual: 0,
  rfid: 0,
  kiosk: 0,
  denied: 0,
  granted: 0,
  staffPresent: 0,
  staffAbsent: 0,
  unknownLogs: 0,
  expiredAttempts: 0,
  deviceOffline: 0,
};

export const branches = [
  "Makati Main",
  "Quezon City Branch",
  "Pasig Branch",
  "BGC Branch",
];

export const devices = [
  "Biometric #1",
  "Biometric #2",
  "Biometric #3",
  "RFID Reader #1",
  "RFID Reader #2",
  "Kiosk Terminal #1",
  "Kiosk Terminal #2",
];

export const plans = [
  "Basic",
  "Standard",
  "Premium",
  "VIP",
  "PT Subscription",
  "GroupX",
];