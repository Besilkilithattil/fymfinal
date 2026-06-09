export const staffRoles = [
  "Gym Owner",
  "Manager",
  "Receptionist",
  "Trainer",
  "Cafe Staff",
  "Accountant",
  "Cleaner",
  "Support Staff",
];

export const staffDepartments = [
  "Management",
  "Sales",
  "Training",
  "Cafe",
  "Finance",
  "Operations",
  "Maintenance",
  "Security",
];

export const staffSpecializations = [
  "Strength & HIIT",
  "Yoga & Zumba",
  "Nutrition & Pilates",
  "Boxing & MMA",
  "CrossFit",
  "Spin & Cardio",
  "Personal Training",
  "Group Classes",
  "Rehabilitation",
  "Sports Conditioning",
];

export const permissionModules = [
  { key: "members", label: "Members" },
  { key: "memberships", label: "Memberships" },
  { key: "billing", label: "Billing" },
  { key: "payments", label: "Payments" },
  { key: "attendance", label: "Attendance" },
  { key: "reports", label: "Reports" },
  { key: "pos", label: "POS" },
  { key: "inventory", label: "Inventory" },
  { key: "expenses", label: "Expenses" },
  { key: "salary", label: "Salary" },
  { key: "settings", label: "Settings" },
  { key: "doorAccess", label: "Door Access" },
  { key: "marketing", label: "Marketing" },
  { key: "workout", label: "Workout" },
  { key: "diet", label: "Diet" },
  { key: "classBooking", label: "Class Booking" },
];

export const permissionActions = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "approve", label: "Approve" },
  { key: "export", label: "Export" },
];

export const staffGyms = [
  { id: 1, name: "Gold Fitness Manila", branches: ["Makati Main", "Quezon City", "Pasig", "Taguig"] },
];

export interface StaffDocument {
  id: number;
  staffId: string;
  type: string;
  name: string;
  fileSize: string;
  uploadedDate: string;
  status: string;
}

export interface StaffSalaryEntry {
  id: number;
  staffId: string;
  month: string;
  fixedSalary: number;
  commission: number;
  deductions: number;
  bonus: number;
  netSalary: number;
  paidStatus: string;
  paidDate: string;
  paymentMode: string;
}

export interface StaffCommissionEntry {
  id: number;
  staffId: string;
  date: string;
  saleType: string;
  invoiceNo: string;
  member: string;
  amount: number;
  commissionRate: number;
  commissionEarned: number;
  status: string;
}

export interface StaffActivityLog {
  id: number;
  staffId: string;
  staffName: string;
  date: string;
  time: string;
  action: string;
  details: string;
  module: string;
  icon: string;
}

export interface StaffNote {
  id: number;
  staffId: string;
  date: string;
  addedBy: string;
  note: string;
  category: string;
  isImportant: boolean;
}

export interface StaffRecord {
  id: string | number;
  staffId: string;
  name: string;
  mobile: string;
  email: string;
  gender: string;
  dob: string;
  address: string;
  emergencyContact: string;
  social: {
    facebook: string;
    instagram: string;
    tiktok: string;
    youtube: string;
  };
  photo: string;
  staffType: string;
  role: string;
  assignedGym: string;
  assignedBranch: string;
  joiningDate: string;
  employmentStatus: string;
  department: string;
  specialization: string;
  username: string;
  hasLogin: boolean;
  forcePasswordChange: boolean;
  permissions: Record<string, Record<string, boolean>>;
  salaryType: string;
  fixedSalary: number;
  commissionType: string;
  commissionRate: number;
  commissionBasedOn: string[];
  targetRule: string;
  targetAmount: number;
  targetCount: number;
  targetCommissionRate: number;
  payoutCycle: string;
  status: string;
  lastLogin: string;
  loginStatus: string;
  loginIp: string;
  device: string;
  user_id?: string;
}

export const staffListFull: StaffRecord[] = [];

export const staffDocuments: StaffDocument[] = [];

export const staffSalaryHistory: StaffSalaryEntry[] = [];

export const staffCommissionHistory: StaffCommissionEntry[] = [];

export const staffActivityLogs: StaffActivityLog[] = [];

export const staffNotes: StaffNote[] = [];

export const staffPerformanceSummary: any[] = [];

export const staffDailyPerformance: any[] = [];

export const staffReportsData: any[] = [];

export const staffAttendanceHistory: any[] = [];