// Audit Activity - Business data cleared, config/roles preserved
// Ready for fresh data entry

export interface SystemUser {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: string;
  branch: string;
  status: "Active" | "Inactive" | "Suspended";
  loginAccess: boolean;
  lastLogin: string;
  avatar: string;
  createdBy: string;
  createdDate: string;
  updatedBy: string;
  updatedDate: string;
  permissions: {
    members: boolean;
    memberships: boolean;
    renewals: boolean;
    freeze: boolean;
    transfer: boolean;
    billing: boolean;
    payments: boolean;
    expenses: boolean;
    reports: boolean;
    attendance: boolean;
    cafePos: boolean;
    inventory: boolean;
    workoutPlans: boolean;
    dietPlans: boolean;
    classBooking: boolean;
    events: boolean;
    feedback: boolean;
  };
}

export const systemUsers: SystemUser[] = [];

export const permissionModules = [
  { key: "members", label: "Members" },
  { key: "memberships", label: "Memberships" },
  { key: "renewals", label: "Renewals" },
  { key: "freeze", label: "Freeze" },
  { key: "transfer", label: "Transfer" },
  { key: "billing", label: "Billing" },
  { key: "payments", label: "Payments" },
  { key: "expenses", label: "Expenses" },
  { key: "reports", label: "Reports" },
  { key: "attendance", label: "Attendance" },
  { key: "cafePos", label: "Cafe POS" },
  { key: "inventory", label: "Inventory" },
  { key: "workoutPlans", label: "Workout Plans" },
  { key: "dietPlans", label: "Diet Plans" },
  { key: "classBooking", label: "Class Booking" },
  { key: "events", label: "Events" },
  { key: "feedback", label: "Feedback" },
];

export const permissionActions = ["view", "create", "edit", "delete", "approve", "export"];

export const rolePermissionMatrix: Record<string, Record<string, Record<string, boolean>>> = {
  "Gym Owner": {
    members: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    memberships: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    renewals: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    freeze: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    transfer: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    billing: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    payments: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    expenses: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    reports: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    attendance: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    cafePos: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    inventory: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    workoutPlans: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    dietPlans: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    classBooking: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    events: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
    feedback: { view: true, create: true, edit: true, delete: true, approve: true, export: true },
  },
  "Manager": {
    members: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    memberships: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    renewals: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    freeze: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    transfer: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    billing: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    payments: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    expenses: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    reports: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    attendance: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    cafePos: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    inventory: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    workoutPlans: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    dietPlans: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    classBooking: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    events: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    feedback: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
  },
  "Receptionist": {
    members: { view: true, create: true, edit: true, delete: false, approve: false, export: false },
    memberships: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
    renewals: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    freeze: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    transfer: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    billing: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    payments: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    expenses: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    reports: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
    attendance: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    cafePos: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    inventory: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
    workoutPlans: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    dietPlans: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    classBooking: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    events: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
    feedback: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
  },
  "Trainer": {
    members: { view: true, create: false, edit: true, delete: false, approve: false, export: false },
    memberships: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
    renewals: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    freeze: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    transfer: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    billing: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    payments: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    expenses: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    reports: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
    attendance: { view: true, create: true, edit: false, delete: false, approve: false, export: false },
    cafePos: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    inventory: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    workoutPlans: { view: true, create: true, edit: true, delete: false, approve: false, export: false },
    dietPlans: { view: true, create: true, edit: true, delete: false, approve: false, export: false },
    classBooking: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
    events: { view: true, create: false, edit: false, delete: false, approve: false, export: false },
    feedback: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
  },
  "Accountant": {
    members: { view: true, create: false, edit: false, delete: false, approve: false, export: true },
    memberships: { view: true, create: false, edit: false, delete: false, approve: false, export: true },
    renewals: { view: true, create: false, edit: false, delete: false, approve: false, export: true },
    freeze: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    transfer: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    billing: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    payments: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    expenses: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    reports: { view: true, create: true, edit: true, delete: false, approve: true, export: true },
    attendance: { view: true, create: false, edit: false, delete: false, approve: false, export: true },
    cafePos: { view: true, create: false, edit: false, delete: false, approve: false, export: true },
    inventory: { view: true, create: false, edit: false, delete: false, approve: false, export: true },
    workoutPlans: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    dietPlans: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    classBooking: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    events: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    feedback: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
  },
  "Cafe Staff": {
    members: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    memberships: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    renewals: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    freeze: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    transfer: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    billing: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    payments: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    expenses: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    reports: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    attendance: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    cafePos: { view: true, create: true, edit: true, delete: false, approve: false, export: false },
    inventory: { view: true, create: false, edit: true, delete: false, approve: false, export: false },
    workoutPlans: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    dietPlans: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    classBooking: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    events: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
    feedback: { view: false, create: false, edit: false, delete: false, approve: false, export: false },
  },
};

export interface ActivityLogEntry {
  id: number;
  dateTime: string;
  gym: string;
  userName: string;
  role: string;
  module: string;
  action: string;
  recordName: string;
  oldValue: string;
  newValue: string;
  ipAddress: string;
  device: string;
  status: "Success" | "Failed" | "Pending";
}

export const activityLogData: ActivityLogEntry[] = [];

export const actionTypes = [
  "Member Created", "Member Edited", "Renewal Done", "Freeze Requested", "Freeze Approved",
  "Transfer Requested", "Transfer Approved", "Invoice Created", "Payment Received",
  "Expense Entered", "Expense Approved", "POS Sale Completed", "Inventory Updated",
  "Workout Assigned", "Diet Assigned", "Note Added", "Document Uploaded",
  "Login", "Logout", "Booking Created", "Feedback Resolved", "Event Created",
  "Attendance Marked",
];

export const moduleTypes = [
  "Members", "Memberships", "Renewals", "Freeze", "Transfer", "Billing", "Payments",
  "Expenses", "Reports", "Attendance", "Cafe POS", "Inventory", "Workout Plans",
  "Diet Plans", "Class Booking", "Events", "Feedback",
];