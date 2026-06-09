export interface SaasPlan {
  id: string;
  planCode: string;
  name: string;
  description: string;
  status: "active" | "inactive";
  planType: "basic" | "standard" | "premium" | "enterprise";
  billingType: "recurring" | "one-time" | "freemium";
  monthlyPrice: number;
  quarterlyPrice: number;
  semiAnnualPrice: number;
  annualPrice: number;
  setupFee: number;
  freeTrialDays: number;
  graceDays: number;
  modules: Record<string, boolean>;
  limits: {
    maxMembers: number;
    maxStaff: number;
    maxUsers: number;
    maxBranches: number;
    maxProducts: number;
    storageGB: number;
    smsCredits: number;
    emailCredits: number;
    whatsAppCredits: number;
    apiRequests: number;
  };
  createdAt: string;
  updatedAt: string;
  totalGyms: number;
  totalRevenue: number;
  gyms: GymAssignment[];
}

export interface GymAssignment {
  gymId: string;
  gymName: string;
  owner: string;
  planStatus: "active" | "trial" | "expired" | "suspended";
  billingStatus: "paid" | "pending" | "overdue" | "trial";
  startDate: string;
  renewalDate: string;
  monthlyRevenue: number;
  billingCycle: "monthly" | "quarterly" | "semi-annual" | "annual";
  priceOverride: number | null;
  discount: number;
}

export const defaultModules: Record<string, boolean> = {
  dashboard: true,
  members: true,
  memberships: true,
  crm: true,
  attendance: true,
  billing: true,
  reports: true,
  staff: true,
  workout: true,
  diet: true,
  cafePOS: true,
  inventory: true,
  expenses: true,
  events: true,
  mobileApp: true,
  kiosk: true,
  biometric: true,
  whatsApp: true,
  emailMarketing: true,
  aiAssistant: true,
  multiBranch: true,
  whiteLabel: true,
  apiAccess: true,
};

export const moduleLabels: Record<string, string> = {
  dashboard: "Dashboard",
  members: "Members",
  memberships: "Memberships",
  crm: "CRM",
  attendance: "Attendance",
  billing: "Billing",
  reports: "Reports",
  staff: "Staff",
  workout: "Workout",
  diet: "Diet",
  cafePOS: "Cafe POS",
  inventory: "Inventory",
  expenses: "Expenses",
  events: "Events",
  mobileApp: "Mobile App",
  kiosk: "Kiosk",
  biometric: "Biometric",
  whatsApp: "WhatsApp",
  emailMarketing: "Email Marketing",
  aiAssistant: "AI Assistant",
  multiBranch: "Multi Branch",
  whiteLabel: "White Label",
  apiAccess: "API Access",
};

export const moduleIcons: Record<string, string> = {
  dashboard: "ri-dashboard-line",
  members: "ri-team-line",
  memberships: "ri-vip-crown-line",
  crm: "ri-customer-service-line",
  attendance: "ri-calendar-check-line",
  billing: "ri-bill-line",
  reports: "ri-bar-chart-line",
  staff: "ri-user-settings-line",
  workout: "ri-run-line",
  diet: "ri-restaurant-line",
  cafePOS: "ri-cup-line",
  inventory: "ri-archive-line",
  expenses: "ri-coins-line",
  events: "ri-calendar-event-line",
  mobileApp: "ri-smartphone-line",
  kiosk: "ri-computer-line",
  biometric: "ri-fingerprint-line",
  whatsApp: "ri-whatsapp-line",
  emailMarketing: "ri-mail-line",
  aiAssistant: "ri-robot-2-line",
  multiBranch: "ri-building-2-line",
  whiteLabel: "ri-brush-line",
  apiAccess: "ri-code-box-line",
};

export const defaultLimits = {
  maxMembers: 500,
  maxStaff: 10,
  maxUsers: 20,
  maxBranches: 1,
  maxProducts: 100,
  storageGB: 10,
  smsCredits: 500,
  emailCredits: 1000,
  whatsAppCredits: 200,
  apiRequests: 10000,
};

export const saasPlans: SaasPlan[] = [];

export const planBillingHistory: {
  id: string;
  planId: string;
  gymName: string;
  amount: number;
  cycle: string;
  date: string;
  status: string;
}[] = [];

export const planActivityLogs: {
  id: string;
  planId: string;
  user: string;
  action: string;
  details: string;
  date: string;
}[] = [];