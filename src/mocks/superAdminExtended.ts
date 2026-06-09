export const gymsData: {
  id: number;
  name: string;
  owner: string;
  email: string;
  phone: string;
  location: string;
  city: string;
  gymType: string;
  plan: string;
  membersCount: number;
  subscriptionStatus: string;
  paymentStatus: string;
  lastLogin: string;
  trialDays: number;
  subscriptionStart: string;
  modules: string[];
}[] = [];

export const allModules = [
  "Membership",
  "Attendance",
  "Biometric",
  "Door Access",
  "Renewal Kiosk",
  "Cafe POS",
  "Inventory",
  "Workout Plans",
  "Diet Plans",
  "Measurements",
  "Reports",
  "Payroll",
  "Class Booking",
  "AI Assistant",
  "Marketing Automation",
  "Website Builder",
  "Multi Branch",
  "Franchise Module",
];

export const subscriptionsData: {
  id: number;
  gymName: string;
  plan: string;
  amount: number;
  billingCycle: string;
  dueDate: string;
  paymentStatus: string;
  lastPayment: string;
  nextInvoice: string;
}[] = [];

export const detailedSupportTickets: {
  id: string;
  gymName: string;
  issue: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string;
  slaTimer: string;
  createdAt: string;
}[] = [];

export const auditLogsData: {
  id: number;
  user: string;
  role: string;
  gym: string;
  action: string;
  module: string;
  oldValue: string;
  newValue: string;
  ipAddress: string;
  dateTime: string;
}[] = [];