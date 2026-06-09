export interface InternalUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  username: string;
  role: string;
  accessScope: string;
  status: "active" | "inactive";
  lastLogin: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  profilePhoto: string;
  forcePasswordChange: boolean;
  loginCount: number;
  twoFactorEnabled: boolean;
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  userCount: number;
  permissions: PermissionMatrix;
  canDelete: boolean;
  canManageUsers: boolean;
  canChangeOwnership: boolean;
  isDefault: boolean;
}

export interface PermissionMatrix {
  [module: string]: {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
    approve: boolean;
    export: boolean;
  };
}

export interface LoginHistoryEntry {
  id: string;
  userId: string;
  userName: string;
  role: string;
  loginTime: string;
  logoutTime: string | null;
  ipAddress: string;
  device: string;
  browser: string;
  status: "success" | "failed" | "blocked";
  reason?: string;
}

export interface UserActivityLog {
  id: string;
  dateTime: string;
  user: string;
  role: string;
  module: string;
  action: string;
  record: string;
  oldValue: string;
  newValue: string;
  ipAddress: string;
  device: string;
  status: "Success" | "Failed";
}

export const userRoles = [
  "Main Super Admin",
  "Admin",
  "Support",
  "Sales",
  "Billing Staff",
  "Technical Support",
  "Read Only Auditor",
];

export const accessScopes = [
  "All Platform",
  "Billing Only",
  "Support Only",
  "Sales Only",
  "Technical Only",
  "Read Only",
];

export const roleColors: Record<string, string> = {
  "Main Super Admin": "badge-vip",
  "Admin": "badge-gold",
  "Support": "badge-info",
  "Sales": "badge-warning",
  "Billing Staff": "badge-success",
  "Technical Support": "badge-info",
  "Read Only Auditor": "badge-muted",
};

export const roleIcons: Record<string, string> = {
  "Main Super Admin": "ri-vip-crown-line",
  "Admin": "ri-shield-user-line",
  "Support": "ri-customer-service-2-line",
  "Sales": "ri-money-cny-circle-line",
  "Billing Staff": "ri-bill-line",
  "Technical Support": "ri-code-box-line",
  "Read Only Auditor": "ri-eye-line",
};

export const modules = [
  "Dashboard",
  "Gyms/Tenants",
  "Plans",
  "Subscriptions",
  "Billing",
  "Invoices",
  "Payments",
  "Demo Requests",
  "Franchise Enquiries",
  "Support Tickets",
  "Modules Control",
  "White Label Settings",
  "Reports",
  "Audit Logs",
  "Settings",
];

const permissionActions = ["view", "create", "edit", "delete", "approve", "export"] as const;

export const defaultPermissions: Record<string, string[]> = {
  "Main Super Admin": ["view", "create", "edit", "delete", "approve", "export"],
  "Admin": ["view", "create", "edit", "approve", "export"],
  "Support": ["view", "edit"],
  "Sales": ["view", "create", "edit", "approve", "export"],
  "Billing Staff": ["view", "create", "edit", "approve", "export"],
  "Technical Support": ["view", "edit"],
  "Read Only Auditor": ["view", "export"],
};

export const roleModuleAccess: Record<string, string[]> = {
  "Main Super Admin": modules,
  "Admin": [
    "Dashboard", "Gyms/Tenants", "Plans", "Subscriptions", "Billing",
    "Invoices", "Payments", "Demo Requests", "Franchise Enquiries",
    "Support Tickets", "Modules Control", "White Label Settings",
    "Reports", "Audit Logs", "Settings",
  ],
  "Support": [
    "Dashboard", "Gyms/Tenants", "Support Tickets", "Billing",
    "Modules Control", "Audit Logs",
  ],
  "Sales": [
    "Dashboard", "Demo Requests", "Franchise Enquiries", "Plans",
    "Gyms/Tenants", "Reports",
  ],
  "Billing Staff": [
    "Dashboard", "Gyms/Tenants", "Subscriptions", "Billing",
    "Invoices", "Payments", "Reports",
  ],
  "Technical Support": [
    "Dashboard", "Gyms/Tenants", "Modules Control", "Support Tickets",
    "Audit Logs", "Settings",
  ],
  "Read Only Auditor": [
    "Dashboard", "Gyms/Tenants", "Plans", "Subscriptions", "Billing",
    "Invoices", "Payments", "Reports", "Audit Logs",
  ],
};

function buildPermissionMatrix(role: string): PermissionMatrix {
  const matrix: PermissionMatrix = {};
  const allowedActions = defaultPermissions[role] || ["view"];
  const allowedModules = roleModuleAccess[role] || [];

  modules.forEach((mod) => {
    const hasAccess = allowedModules.includes(mod);
    matrix[mod] = {
      view: hasAccess && allowedActions.includes("view"),
      create: hasAccess && allowedActions.includes("create"),
      edit: hasAccess && allowedActions.includes("edit"),
      delete: hasAccess && allowedActions.includes("delete"),
      approve: hasAccess && allowedActions.includes("approve"),
      export: hasAccess && allowedActions.includes("export"),
    };
  });

  return matrix;
}

export const internalUsers: InternalUser[] = [];

export const roleDefinitions: RoleDefinition[] = [
  {
    id: "ROLE-001",
    name: "Main Super Admin",
    description: "Full access to everything. Can create, edit, delete, approve, export. Can manage users and roles.",
    userCount: 0,
    permissions: buildPermissionMatrix("Main Super Admin"),
    canDelete: true,
    canManageUsers: true,
    canChangeOwnership: true,
    isDefault: true,
  },
  {
    id: "ROLE-002",
    name: "Admin",
    description: "Can view, create, edit, approve, export. Cannot delete. Cannot change Main Super Admin. Cannot delete users.",
    userCount: 0,
    permissions: buildPermissionMatrix("Admin"),
    canDelete: false,
    canManageUsers: true,
    canChangeOwnership: false,
    isDefault: true,
  },
  {
    id: "ROLE-003",
    name: "Support",
    description: "Can view gyms, tickets, basic billing, modules status, audit logs. Can edit support tickets and update ticket status.",
    userCount: 0,
    permissions: buildPermissionMatrix("Support"),
    canDelete: false,
    canManageUsers: false,
    canChangeOwnership: false,
    isDefault: true,
  },
  {
    id: "ROLE-004",
    name: "Sales",
    description: "Can view and manage demo requests and franchise enquiries. Can create gym trial accounts. Can view plans.",
    userCount: 0,
    permissions: buildPermissionMatrix("Sales"),
    canDelete: false,
    canManageUsers: false,
    canChangeOwnership: false,
    isDefault: true,
  },
  {
    id: "ROLE-005",
    name: "Billing Staff",
    description: "Can view gyms, subscriptions, invoices, payments. Can create invoice. Can mark payment received.",
    userCount: 0,
    permissions: buildPermissionMatrix("Billing Staff"),
    canDelete: false,
    canManageUsers: false,
    canChangeOwnership: false,
    isDefault: true,
  },
  {
    id: "ROLE-006",
    name: "Technical Support",
    description: "Can view gyms, modules, device status, tickets, logs. Can update technical ticket status.",
    userCount: 0,
    permissions: buildPermissionMatrix("Technical Support"),
    canDelete: false,
    canManageUsers: false,
    canChangeOwnership: false,
    isDefault: true,
  },
  {
    id: "ROLE-007",
    name: "Read Only Auditor",
    description: "View only. Can export reports if allowed. Cannot create, edit, delete, approve.",
    userCount: 0,
    permissions: buildPermissionMatrix("Read Only Auditor"),
    canDelete: false,
    canManageUsers: false,
    canChangeOwnership: false,
    isDefault: true,
  },
];

export const loginHistory: LoginHistoryEntry[] = [];

export const userActivityLogs: UserActivityLog[] = [];