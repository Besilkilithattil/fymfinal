// Portal Credentials - All data cleared, settings preserved
// Ready for fresh data entry

export const portalCredentials: Array<{
  memberId: string;
  portalEnabled: boolean;
  gymCode: string;
  username: string;
  loginMobile: string;
  loginEmail: string;
  temporaryPassword: string;
  passwordStatus: string;
  lastLogin: string;
  accountCreatedDate: string;
  firstLoginCompleted: boolean;
  passwordChangedAt: string;
  welcomeEmailSent: boolean;
  welcomeEmailSentAt: string;
  loginMethod: string;
  allowMobileLogin: boolean;
  allowEmailLogin: boolean;
  requirePasswordChange: boolean;
  resetCount: number;
}> = [];

export const portalSettings = {
  defaultCreatePortalLogin: true,
  autoSendWelcomeEmail: true,
  requirePasswordChangeOnFirstLogin: true,
  allowMobileLogin: true,
  allowEmailLogin: true,
  gymCodePrefix: "SYNGH",
  defaultGymCode: "SYNGH",
  gymName: "",
  portalLoginUrl: "https://syngh.app/member/login",
  welcomeEmailSubject: "Welcome to SYNGH Fitness - Your Client Portal Access",
  minPasswordLength: 8,
  maxPasswordLength: 32,
  passwordRequiresUppercase: true,
  passwordRequiresNumber: true,
  passwordRequiresSpecial: true,
  temporaryPasswordExpiryDays: 30,
  sessionTimeoutMinutes: 30,
  maxLoginAttempts: 5,
  lockoutDurationMinutes: 30,
};

export const getPortalBadge = (portalEnabled: boolean, passwordStatus: string) => {
  if (!portalEnabled) {
    return { label: "Disabled", className: "badge-membership-inactive" };
  }
  if (passwordStatus === "Temporary") {
    return { label: "Temporary Password", className: "badge-warning" };
  }
  if (passwordStatus === "Changed") {
    return { label: "Password Changed", className: "badge-membership-active" };
  }
  return { label: "Enabled", className: "badge-membership-active" };
};

export const getPortalStatusText = (portalEnabled: boolean, passwordStatus: string) => {
  if (!portalEnabled) return "Portal access is disabled for this member.";
  if (passwordStatus === "Temporary") return "Temporary password has been set. Member must change on first login.";
  if (passwordStatus === "Changed") return "Member has already changed password. You can only reset it.";
  return "Portal access is active.";
};

export const generateUsername = (memberId: string, prefix: string) => {
  const num = memberId.split("-").pop() || String(Math.floor(Math.random() * 100000));
  return `${prefix}-${num.padStart(6, "0")}`;
};

export const generateTemporaryPassword = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%";
  let password = "Temp@";
  for (let i = 0; i < 4; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

export const welcomeEmailTemplate = {
  subject: "Welcome to SYNGH Fitness - Your Client Portal Access",
  body: `Dear {{memberName}},

Welcome to SYNGH Fitness!

Your Client Portal has been set up. You can now access your membership details, workout plans, diet plans, and more using the login details below.

Gym Name: {{gymName}}
Gym Code: {{gymCode}}
Member Name: {{memberName}}
Username: {{username}}
Login Mobile: {{loginMobile}}
Temporary Password: {{temporaryPassword}}

Client Portal Login Link: {{portalLoginUrl}}

IMPORTANT: Please change your temporary password upon first login for security.

If you have any questions, please contact our front desk.

Best regards,
SYNGH Fitness Team`,
};