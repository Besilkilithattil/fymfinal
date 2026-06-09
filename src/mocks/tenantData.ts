// Tenant Data - All business data cleared, config preserved
// Ready for fresh data entry

export const currentGym = {
  id: "",
  name: "",
  branchName: "",
  branchId: "",
  companyId: "",
  companyName: "",
  address: "",
  timezone: "Asia/Manila",
  currency: "PHP",
  status: "No Gym Assigned",
  plan: "",
  isMultiBranch: false,
};

export const allGyms: Array<{ id: string; name: string; branch: string; status: string; plan: string; members: number; revenue: number }> = [];

export const companyBranches: Array<{ id: string; name: string; gymId: string; members: number; manager: string; status: string }> = [];

export const multiBranchOwner = {
  companyId: "",
  companyName: "",
  branches: [] as string[],
  activeBranch: "",
};

export const memberEnrolledGyms: Array<{ id: string; name: string; branch: string; isActive: boolean; joinedDate: string; plan: string; expiryDate: string }> = [];

export const memberMultiGyms: Array<{ id: string; name: string; branch: string; isActive: boolean; joinedDate: string; plan: string; expiryDate: string }> = [];

export const dataScopeRules = [
  { role: "Super Admin", scope: "All Gyms", description: "Can view and manage all gym data across all tenants", icon: "ri-global-line", color: "#D4AF37" },
  { role: "Gym Owner", scope: "Own Gym Only", description: "Can only see data for their own gym. No access to other gyms.", icon: "ri-building-line", color: "#16A34A" },
  { role: "Manager / Staff", scope: "Assigned Gym Only", description: "Can only see data for the gym they are assigned to.", icon: "ri-shield-user-line", color: "#2563EB" },
  { role: "Trainer", scope: "Assigned Members", description: "Can only see their own assigned members within their assigned gym.", icon: "ri-user-star-line", color: "#9333EA" },
  { role: "Cafe Staff", scope: "POS Data Only", description: "Can only see POS and sales data for their assigned gym.", icon: "ri-cup-line", color: "#EA580C" },
  { role: "Member", scope: "Own Data Only", description: "Can only see their own personal data from enrolled gyms.", icon: "ri-user-line", color: "#0891B2" },
];

export const gymRestrictedModules = [
  { module: "Members", path: "/gym-owner/members", icon: "ri-team-line" },
  { module: "Billing", path: "/gym-owner/billing", icon: "ri-bill-line" },
  { module: "Attendance", path: "/gym-owner/attendance", icon: "ri-calendar-check-line" },
  { module: "Reports", path: "/gym-owner/reports", icon: "ri-bar-chart-line" },
  { module: "Cafe POS", path: "/gym-owner/cafe-pos", icon: "ri-cup-line" },
  { module: "Inventory", path: "/gym-owner/inventory", icon: "ri-archive-line" },
  { module: "Door Access", path: "/gym-owner/door-access", icon: "ri-door-lock-line" },
  { module: "Member App", path: "/gym-owner/member-rating", icon: "ri-smartphone-line" },
  { module: "Trainer App", path: "/gym-owner/trainers", icon: "ri-user-star-line" },
];

export const securityAuditNotes = [
  { note: "Every page, form, report, table, search, chart, and dashboard card must filter data by logged-in gym_id.", priority: "Critical" },
  { note: "All database queries must include WHERE gym_id = :current_gym_id clause.", priority: "Critical" },
  { note: "API endpoints must validate gym_id against the user's allowed scope before returning data.", priority: "Critical" },
  { note: "Super Admin views use JOIN with gyms table to filter by tenant when switching.", priority: "High" },
  { note: "Multi-branch owner can only switch between branches under the same company_id.", priority: "High" },
  { note: "Session tokens must include gym_id and user role scope.", priority: "High" },
  { note: "Cross-tenant data leakage must be tested on every new feature.", priority: "High" },
  { note: "Member portal must validate gym_id matches the member's enrolled gym.", priority: "Medium" },
  { note: "Reports should never show data from multiple gyms unless explicitly scoped by Super Admin.", priority: "Medium" },
  { note: "Export functions must include gym_id in the filename for auditability.", priority: "Medium" },
];