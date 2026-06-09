export const roles = [
  { id: 1, name: "Owner", color: "#D4AF37", members: 1, permissions: { members: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, billing: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, attendance: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, reports: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, pos: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, inventory: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, expenses: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, salary: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, settings: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, doorAccess: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, marketing: { view: true, create: true, edit: true, delete: true, export: true, approve: true }, freezeTransfer: { requestFreeze: true, approveFreeze: true, requestTransfer: true, approveTransfer: true, overrideFreezeRules: true, overrideTransferRules: true } } },
  { id: 2, name: "Manager", color: "#3B82F6", members: 1, permissions: { members: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, billing: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, attendance: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, reports: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, pos: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, inventory: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, expenses: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, salary: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, settings: { view: true, create: false, edit: true, delete: false, export: true, approve: false }, doorAccess: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, marketing: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, freezeTransfer: { requestFreeze: true, approveFreeze: true, requestTransfer: true, approveTransfer: true, overrideFreezeRules: false, overrideTransferRules: false } } },
  { id: 3, name: "Receptionist", color: "#22C55E", members: 2, permissions: { members: { view: true, create: true, edit: true, delete: false, export: false, approve: false }, billing: { view: true, create: true, edit: false, delete: false, export: false, approve: false }, attendance: { view: true, create: true, edit: false, delete: false, export: false, approve: false }, reports: { view: true, create: false, edit: false, delete: false, export: false, approve: false }, pos: { view: true, create: true, edit: true, delete: false, export: false, approve: false }, inventory: { view: true, create: false, edit: false, delete: false, export: false, approve: false }, expenses: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, salary: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, settings: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, doorAccess: { view: true, create: true, edit: false, delete: false, export: false, approve: false }, marketing: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, freezeTransfer: { requestFreeze: true, approveFreeze: false, requestTransfer: true, approveTransfer: false, overrideFreezeRules: false, overrideTransferRules: false } } },
  { id: 4, name: "Trainer", color: "#F59E0B", members: 3, permissions: { members: { view: true, create: false, edit: true, delete: false, export: false, approve: false }, billing: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, attendance: { view: true, create: true, edit: false, delete: false, export: false, approve: false }, reports: { view: true, create: false, edit: false, delete: false, export: false, approve: false }, pos: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, inventory: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, expenses: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, salary: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, settings: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, doorAccess: { view: true, create: false, edit: false, delete: false, export: false, approve: false }, marketing: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, freezeTransfer: { requestFreeze: false, approveFreeze: false, requestTransfer: false, approveTransfer: false, overrideFreezeRules: false, overrideTransferRules: false } } },
  { id: 5, name: "Cafe Staff", color: "#EC4899", members: 1, permissions: { members: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, billing: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, attendance: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, reports: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, pos: { view: true, create: true, edit: true, delete: false, export: false, approve: false }, inventory: { view: true, create: false, edit: true, delete: false, export: false, approve: false }, expenses: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, salary: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, settings: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, doorAccess: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, marketing: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, freezeTransfer: { requestFreeze: false, approveFreeze: false, requestTransfer: false, approveTransfer: false, overrideFreezeRules: false, overrideTransferRules: false } } },
  { id: 6, name: "Accountant", color: "#8B5CF6", members: 1, permissions: { members: { view: true, create: false, edit: false, delete: false, export: true, approve: false }, billing: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, attendance: { view: true, create: false, edit: false, delete: false, export: true, approve: false }, reports: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, pos: { view: true, create: false, edit: false, delete: false, export: true, approve: false }, inventory: { view: true, create: false, edit: false, delete: false, export: true, approve: false }, expenses: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, salary: { view: true, create: true, edit: true, delete: false, export: true, approve: true }, settings: { view: true, create: false, edit: false, delete: false, export: true, approve: false }, doorAccess: { view: false, create: false, edit: false, delete: false, export: false, approve: false }, marketing: { view: true, create: false, edit: false, delete: false, export: true, approve: false }, freezeTransfer: { requestFreeze: false, approveFreeze: false, requestTransfer: false, approveTransfer: false, overrideFreezeRules: false, overrideTransferRules: false } } },
];

export const users = [
  { id: 1, name: "Carlos Reyes", role: "Owner", email: "carlos@goldfitness.ph", mobile: "09171234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-25 14:30", avatar: "CR" },
  { id: 2, name: "Jenny Santos", role: "Receptionist", email: "jenny@goldfitness.ph", mobile: "09311234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-25 08:00", avatar: "JS" },
  { id: 3, name: "Coach Mark", role: "Trainer", email: "mark@goldfitness.ph", mobile: "09301234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-25 05:30", avatar: "CM" },
  { id: 4, name: "Coach Lisa", role: "Trainer", email: "lisa@goldfitness.ph", mobile: "09321234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-25 07:00", avatar: "CL" },
  { id: 5, name: "David Reyes", role: "Sales Manager", email: "david@goldfitness.ph", mobile: "09331234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-24 18:00", avatar: "DR" },
  { id: 6, name: "Anna Lim", role: "Nutritionist", email: "anna@goldfitness.ph", mobile: "09341234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-24 16:00", avatar: "AL" },
  { id: 7, name: "Robert Cruz", role: "Maintenance", email: "robert@goldfitness.ph", mobile: "09351234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-24 09:00", avatar: "RC" },
  { id: 8, name: "Sarah Mendoza", role: "Cleaner", email: "sarah@goldfitness.ph", mobile: "09361234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-25 06:00", avatar: "SM" },
  { id: 9, name: "Miguel Torres", role: "Security", email: "miguel@goldfitness.ph", mobile: "09371234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-25 06:00", avatar: "MT" },
  { id: 10, name: "Marco Garcia", role: "Cafe Staff", email: "marco@goldfitness.ph", mobile: "09381234567", branch: "Makati Main", status: "Active", lastLogin: "2026-06-25 10:00", avatar: "MG" },
];

export const loggedInUsers = [
  { id: 1, name: "Carlos Reyes", role: "Owner", device: "Chrome / Windows", ip: "203.177.12.45", loginTime: "2026-06-25 14:30", status: "Active" },
  { id: 2, name: "Jenny Santos", role: "Receptionist", device: "Chrome / Android", ip: "203.177.12.46", loginTime: "2026-06-25 08:00", status: "Active" },
  { id: 3, name: "Coach Mark", role: "Trainer", device: "Safari / iOS", ip: "203.177.12.47", loginTime: "2026-06-25 05:30", status: "Active" },
  { id: 4, name: "Marco Garcia", role: "Cafe Staff", device: "Chrome / Windows", ip: "203.177.12.48", loginTime: "2026-06-25 10:00", status: "Active" },
  { id: 5, name: "David Reyes", role: "Sales Manager", device: "Firefox / Mac", ip: "203.177.12.49", loginTime: "2026-06-24 18:00", status: "Idle" },
];

export const orgDetails = {
  gymName: "Gold Fitness Manila",
  ownerName: "Carlos Reyes",
  email: "info@goldfitness.ph",
  phone: "+63 917 123 4567",
  address: "123 Bonifacio Street, Makati City",
  city: "Makati",
  country: "Philippines",
  timezone: "Asia/Manila (GMT+8)",
  currency: "PHP (₱)",
  taxId: "123-456-789-000",
  social: { facebook: "facebook.com/goldfitnessmanila", instagram: "@goldfitnessmanila", youtube: "youtube.com/goldfitness", twitter: "@goldfitnessph", tiktok: "@goldfitnessph", website: "www.goldfitness.ph" },
  primaryColor: "#D4AF37",
  secondaryColor: "#1C1C1E",
  invoiceLogo: "",
  receiptFooter: "Thank you for choosing Gold Fitness Manila. Stay strong, stay gold.",
};

export const units = [
  { id: 1, name: "Kilogram", symbol: "kg", type: "Weight", status: "Active" },
  { id: 2, name: "Pound", symbol: "lb", type: "Weight", status: "Active" },
  { id: 3, name: "Centimeter", symbol: "cm", type: "Length", status: "Active" },
  { id: 4, name: "Inch", symbol: "in", type: "Length", status: "Active" },
  { id: 5, name: "Piece", symbol: "pc", type: "Quantity", status: "Active" },
  { id: 6, name: "Box", symbol: "box", type: "Quantity", status: "Active" },
  { id: 7, name: "Set", symbol: "set", type: "Quantity", status: "Active" },
  { id: 8, name: "Liter", symbol: "L", type: "Volume", status: "Active" },
  { id: 9, name: "Milliliter", symbol: "mL", type: "Volume", status: "Active" },
  { id: 10, name: "Serving", symbol: "srv", type: "Food", status: "Active" },
];

export const taxes = [
  { id: 1, name: "VAT", rate: 12, type: "Percentage", applicable: "All", status: "Active" },
  { id: 2, name: "Service Tax", rate: 5, type: "Percentage", applicable: "Services", status: "Active" },
  { id: 3, name: "Food Tax", rate: 8, type: "Percentage", applicable: "Food & Beverage", status: "Active" },
  { id: 4, name: "Local Tax", rate: 2, type: "Percentage", applicable: "All", status: "Active" },
];

export const coupons = [
  { id: 1, code: "GOLD10", discountType: "Percentage", discountValue: 10, validFrom: "2026-06-01", validTo: "2026-06-30", usageLimit: 50, used: 12, applicablePlans: "All Plans", status: "Active" },
  { id: 2, code: "SUMMER25", discountType: "Percentage", discountValue: 25, validFrom: "2026-06-15", validTo: "2026-07-15", usageLimit: 100, used: 8, applicablePlans: "Standard, Premium", status: "Active" },
  { id: 3, code: "NEW500", discountType: "Fixed", discountValue: 500, validFrom: "2026-06-01", validTo: "2026-12-31", usageLimit: 200, used: 45, applicablePlans: "All Plans", status: "Active" },
  { id: 4, code: "VIP1000", discountType: "Fixed", discountValue: 1000, validFrom: "2026-05-01", validTo: "2026-05-31", usageLimit: 20, used: 20, applicablePlans: "VIP", status: "Expired" },
  { id: 5, code: "PT15", discountType: "Percentage", discountValue: 15, validFrom: "2026-06-20", validTo: "2026-07-20", usageLimit: 30, used: 3, applicablePlans: "PT Subscription", status: "Active" },
];

export const smsTemplates = [
  { id: 1, name: "Welcome Message", type: "Onboarding", message: "Welcome to Gold Fitness Manila, [Name]! Your fitness journey starts today. Show this SMS at reception for your first check-in.", status: "Active" },
  { id: 2, name: "Payment Reminder", type: "Billing", message: "Hi [Name], your payment of [Amount] is due on [Date]. Please settle to avoid any interruption. Pay via GCash, Maya, or Card.", status: "Active" },
  { id: 3, name: "Membership Expiry", type: "Renewal", message: "Hi [Name], your [Plan] membership expires on [Date]. Renew now and save 5%. Contact us at 09171234567.", status: "Active" },
  { id: 4, name: "Class Reminder", type: "Engagement", message: "Reminder: Your [Class] class is scheduled for [Time] today. See you at the gym!", status: "Active" },
  { id: 5, name: "Birthday Wish", type: "Celebration", message: "Happy Birthday [Name]! Enjoy a FREE smoothie at the cafe today. Your Gold Fitness family wishes you health and strength.", status: "Active" },
  { id: 6, name: "PT Session Reminder", type: "Engagement", message: "Hi [Name], your PT session with [Trainer] is scheduled for [Time] today. Be ready to crush it!", status: "Active" },
];

export const batches = [
  { id: 1, name: "Morning Batch", startTime: "06:00", endTime: "09:00", days: "Mon-Sat", members: 45, trainer: "Coach Mark", status: "Active" },
  { id: 2, name: "Afternoon Batch", startTime: "14:00", endTime: "17:00", days: "Mon-Sat", members: 32, trainer: "Coach Lisa", status: "Active" },
  { id: 3, name: "Evening Batch", startTime: "18:00", endTime: "21:00", days: "Mon-Sat", members: 58, trainer: "Coach Mark", status: "Active" },
  { id: 4, name: "Weekend Special", startTime: "08:00", endTime: "12:00", days: "Sat-Sun", members: 28, trainer: "Coach Lisa", status: "Active" },
  { id: 5, name: "Lunch Express", startTime: "12:00", endTime: "13:00", days: "Mon-Fri", members: 15, trainer: "Coach Mark", status: "Inactive" },
];

export const aiTimezones = [
  { id: 1, name: "Morning Peak", start: "05:00", end: "10:00", description: "High attendance, promote PT and group classes", status: "Active" },
  { id: 2, name: "Midday", start: "10:00", end: "14:00", description: "Moderate traffic, promote cafe and supplements", status: "Active" },
  { id: 3, name: "Afternoon", start: "14:00", end: "18:00", description: "Low attendance, focus on lead conversion", status: "Active" },
  { id: 4, name: "Evening Peak", start: "18:00", end: "22:00", description: "Peak traffic, promote all services", status: "Active" },
  { id: 5, name: "Late Night", start: "22:00", end: "05:00", description: "Closed hours, maintenance and backup", status: "Inactive" },
];

export const aiWeekzones = [
  { id: 1, name: "Weekday Regular", days: "Mon-Fri", description: "Standard pricing, all classes available", status: "Active" },
  { id: 2, name: "Weekend Special", days: "Sat-Sun", description: "Extended hours, special group classes", status: "Active" },
  { id: 3, name: "Holiday", days: "PH", description: "Reduced staff, limited hours", status: "Inactive" },
];

export const auditTrail = [
  { id: 1, user: "Carlos Reyes", role: "Owner", action: "Updated", module: "Organization", oldValue: "Gold Fitness", newValue: "Gold Fitness Manila", ip: "203.177.12.45", dateTime: "2026-06-25 14:30:12" },
  { id: 2, user: "Carlos Reyes", role: "Owner", action: "Created", module: "User", oldValue: "-", newValue: "Marco Garcia (Cafe Staff)", ip: "203.177.12.45", dateTime: "2026-06-25 14:25:30" },
  { id: 3, user: "Jenny Santos", role: "Receptionist", action: "Updated", module: "Member", oldValue: "Standard", newValue: "Premium", ip: "203.177.12.46", dateTime: "2026-06-25 10:15:22" },
  { id: 4, user: "Coach Mark", role: "Trainer", action: "Created", module: "Attendance", oldValue: "-", newValue: "Check-in for John Santos", ip: "203.177.12.47", dateTime: "2026-06-25 06:30:05" },
  { id: 5, user: "Carlos Reyes", role: "Owner", action: "Deleted", module: "Coupon", oldValue: "VIP1000", newValue: "-", ip: "203.177.12.45", dateTime: "2026-06-24 18:45:00" },
  { id: 6, user: "David Reyes", role: "Sales Manager", action: "Created", module: "Campaign", oldValue: "-", newValue: "June Renewal Push", ip: "203.177.12.49", dateTime: "2026-06-24 16:00:00" },
  { id: 7, user: "Jenny Santos", role: "Receptionist", action: "Updated", module: "Member", oldValue: "Active", newValue: "Expired", ip: "203.177.12.46", dateTime: "2026-06-24 09:30:00" },
  { id: 8, user: "Carlos Reyes", role: "Owner", action: "Updated", module: "Tax", oldValue: "10%", newValue: "12%", ip: "203.177.12.45", dateTime: "2026-06-23 15:00:00" },
  { id: 9, user: "Coach Lisa", role: "Trainer", action: "Created", module: "Workout", oldValue: "-", newValue: "HIIT Plan for Maria Reyes", ip: "203.177.12.50", dateTime: "2026-06-23 11:00:00" },
  { id: 10, user: "Carlos Reyes", role: "Owner", action: "Created", module: "Backup", oldValue: "-", newValue: "Backup-2026-06-22", ip: "203.177.12.45", dateTime: "2026-06-22 02:00:00" },
];

export const backupInfo = {
  lastBackup: "2026-06-22 02:00:00",
  nextBackup: "2026-06-29 02:00:00",
  backupSize: "2.4 GB",
  autoBackup: true,
  frequency: "Weekly",
  retention: "30 days",
  backups: [
    { id: 1, name: "Backup-2026-06-22", date: "2026-06-22", size: "2.4 GB", type: "Full", status: "Completed" },
    { id: 2, name: "Backup-2026-06-15", date: "2026-06-15", size: "2.3 GB", type: "Full", status: "Completed" },
    { id: 3, name: "Backup-2026-06-08", date: "2026-06-08", size: "2.2 GB", type: "Full", status: "Completed" },
    { id: 4, name: "Backup-2026-06-01", date: "2026-06-01", size: "2.1 GB", type: "Full", status: "Completed" },
    { id: 5, name: "Backup-2026-05-25", date: "2026-05-25", size: "2.0 GB", type: "Full", status: "Completed" },
  ],
};

export const planMaster = [
  { id: 1, name: "Basic", duration: "6 Months", price: 8500, tax: 12, accessType: "Gym Only", allowedClasses: "Group Classes", ptIncluded: "0", freezeAllowed: "No", status: "Active",
    freezeSettings: { freezable: false, maxFreezeDaysPerRequest: 0, maxFreezeRequests: 0, minActiveDaysBeforeFreeze: 30, freezeRequiresApproval: false, roleRequestFreeze: "Owner", roleApproveFreeze: "Owner", supportingDocsRequired: false, requestLetterRequired: false, disableDoorAccessDuringFreeze: true, autoExtendExpiryAfterFreeze: true },
    transferSettings: { transferable: false, transferFee: 0, maxTransferCount: 0, transferRequiresApproval: false, roleRequestTransfer: "Owner", roleApproveTransfer: "Owner", idProofOldRequired: false, idProofNewRequired: false, transferLetterRequired: false, stopOldAccessAfterTransfer: true, autoMoveRemainingDays: true } },
  { id: 2, name: "Standard", duration: "6 Months", price: 12500, tax: 12, accessType: "Gym + Sauna", allowedClasses: "All Classes", ptIncluded: "0", freezeAllowed: "Yes (1x)", status: "Active",
    freezeSettings: { freezable: true, maxFreezeDaysPerRequest: 15, maxFreezeRequests: 1, minActiveDaysBeforeFreeze: 30, freezeRequiresApproval: true, roleRequestFreeze: "Receptionist", roleApproveFreeze: "Manager", supportingDocsRequired: true, requestLetterRequired: false, disableDoorAccessDuringFreeze: true, autoExtendExpiryAfterFreeze: true },
    transferSettings: { transferable: false, transferFee: 0, maxTransferCount: 0, transferRequiresApproval: false, roleRequestTransfer: "Owner", roleApproveTransfer: "Owner", idProofOldRequired: false, idProofNewRequired: false, transferLetterRequired: false, stopOldAccessAfterTransfer: true, autoMoveRemainingDays: true } },
  { id: 3, name: "Premium", duration: "6 Months", price: 18500, tax: 12, accessType: "Gym + Sauna + 24/7", allowedClasses: "All Classes", ptIncluded: "2/Month", freezeAllowed: "Yes (2x)", status: "Active",
    freezeSettings: { freezable: true, maxFreezeDaysPerRequest: 30, maxFreezeRequests: 2, minActiveDaysBeforeFreeze: 30, freezeRequiresApproval: true, roleRequestFreeze: "Receptionist", roleApproveFreeze: "Manager", supportingDocsRequired: false, requestLetterRequired: true, disableDoorAccessDuringFreeze: true, autoExtendExpiryAfterFreeze: true },
    transferSettings: { transferable: true, transferFee: 500, maxTransferCount: 1, transferRequiresApproval: true, roleRequestTransfer: "Receptionist", roleApproveTransfer: "Manager", idProofOldRequired: true, idProofNewRequired: true, transferLetterRequired: true, stopOldAccessAfterTransfer: true, autoMoveRemainingDays: true } },
  { id: 4, name: "VIP", duration: "6 Months", price: 25000, tax: 12, accessType: "Unlimited", allowedClasses: "All Classes + PT", ptIncluded: "Unlimited", freezeAllowed: "Yes (Unlimited)", status: "Active",
    freezeSettings: { freezable: true, maxFreezeDaysPerRequest: 60, maxFreezeRequests: 99, minActiveDaysBeforeFreeze: 15, freezeRequiresApproval: false, roleRequestFreeze: "Receptionist", roleApproveFreeze: "Manager", supportingDocsRequired: false, requestLetterRequired: false, disableDoorAccessDuringFreeze: true, autoExtendExpiryAfterFreeze: true },
    transferSettings: { transferable: true, transferFee: 0, maxTransferCount: 2, transferRequiresApproval: true, roleRequestTransfer: "Receptionist", roleApproveTransfer: "Manager", idProofOldRequired: true, idProofNewRequired: true, transferLetterRequired: false, stopOldAccessAfterTransfer: true, autoMoveRemainingDays: true } },
  { id: 5, name: "Day Pass", duration: "1 Day", price: 250, tax: 12, accessType: "Gym Only", allowedClasses: "Group Classes", ptIncluded: "0", freezeAllowed: "No", status: "Active",
    freezeSettings: { freezable: false, maxFreezeDaysPerRequest: 0, maxFreezeRequests: 0, minActiveDaysBeforeFreeze: 0, freezeRequiresApproval: false, roleRequestFreeze: "Owner", roleApproveFreeze: "Owner", supportingDocsRequired: false, requestLetterRequired: false, disableDoorAccessDuringFreeze: true, autoExtendExpiryAfterFreeze: true },
    transferSettings: { transferable: false, transferFee: 0, maxTransferCount: 0, transferRequiresApproval: false, roleRequestTransfer: "Owner", roleApproveTransfer: "Owner", idProofOldRequired: false, idProofNewRequired: false, transferLetterRequired: false, stopOldAccessAfterTransfer: true, autoMoveRemainingDays: true } },
  { id: 6, name: "PT Subscription", duration: "3 Months", price: 20000, tax: 12, accessType: "PT Only", allowedClasses: "-", ptIncluded: "8/Month", freezeAllowed: "No", status: "Active",
    freezeSettings: { freezable: false, maxFreezeDaysPerRequest: 0, maxFreezeRequests: 0, minActiveDaysBeforeFreeze: 30, freezeRequiresApproval: false, roleRequestFreeze: "Owner", roleApproveFreeze: "Owner", supportingDocsRequired: false, requestLetterRequired: false, disableDoorAccessDuringFreeze: true, autoExtendExpiryAfterFreeze: true },
    transferSettings: { transferable: false, transferFee: 0, maxTransferCount: 0, transferRequiresApproval: false, roleRequestTransfer: "Owner", roleApproveTransfer: "Owner", idProofOldRequired: false, idProofNewRequired: false, transferLetterRequired: false, stopOldAccessAfterTransfer: true, autoMoveRemainingDays: true } },
  { id: 7, name: "GroupX", duration: "3 Months", price: 9500, tax: 12, accessType: "Classes Only", allowedClasses: "All Classes", ptIncluded: "0", freezeAllowed: "No", status: "Active",
    freezeSettings: { freezable: false, maxFreezeDaysPerRequest: 0, maxFreezeRequests: 0, minActiveDaysBeforeFreeze: 30, freezeRequiresApproval: false, roleRequestFreeze: "Owner", roleApproveFreeze: "Owner", supportingDocsRequired: false, requestLetterRequired: false, disableDoorAccessDuringFreeze: true, autoExtendExpiryAfterFreeze: true },
    transferSettings: { transferable: false, transferFee: 0, maxTransferCount: 0, transferRequiresApproval: false, roleRequestTransfer: "Owner", roleApproveTransfer: "Owner", idProofOldRequired: false, idProofNewRequired: false, transferLetterRequired: false, stopOldAccessAfterTransfer: true, autoMoveRemainingDays: true } },
];

export const branches = [
  { id: 1, name: "Makati Main", location: "123 Bonifacio St, Makati", manager: "Carlos Reyes", members: 1250, revenue: 847500, attendance: 387, status: "Active" },
  { id: 2, name: "Quezon City", location: "456 EDSA, Quezon City", manager: "Anna Lim", members: 680, revenue: 425000, attendance: 210, status: "Active" },
  { id: 3, name: "Pasig", location: "789 Ortigas Ave, Pasig", manager: "David Reyes", members: 420, revenue: 275000, attendance: 145, status: "Active" },
  { id: 4, name: "Taguig", location: "321 BGC, Taguig", manager: "Coach Mark", members: 890, revenue: 650000, attendance: 298, status: "Active" },
];

export const whiteLabel = {
  brandName: "Gold Fitness",
  logo: "",
  colors: { primary: "#D4AF37", secondary: "#1C1C1E", accent: "#F5D76E", text: "#FFFFFF", background: "#0F0F0F" },
  customDomain: "gym.goldfitness.ph",
  loginBranding: true,
  appBranding: true,
  invoiceBranding: true,
};

export const inquiryTypes = [
  { id: 1, name: "Membership", description: "General membership inquiries", status: "Active" },
  { id: 2, name: "Free Trial", description: "Trial session bookings", status: "Active" },
  { id: 3, name: "Personal Training", description: "PT session inquiries", status: "Active" },
  { id: 4, name: "Group Class", description: "Group exercise inquiries", status: "Active" },
  { id: 5, name: "Products", description: "Supplement and merchandise inquiries", status: "Active" },
  { id: 6, name: "Franchise", description: "Franchise and partnership inquiries", status: "Active" },
  { id: 7, name: "Gym Management", description: "SYNGH OS software inquiries", status: "Active" },
  { id: 8, name: "Complaint", description: "Member complaints and feedback", status: "Active" },
];

export const customerCategories = [
  { id: 1, name: "Regular", description: "Standard gym members", discount: "0%", status: "Active" },
  { id: 2, name: "Student", description: "Students with valid ID", discount: "15%", status: "Active" },
  { id: 3, name: "Senior", description: "Senior citizens", discount: "20%", status: "Active" },
  { id: 4, name: "Corporate", description: "Corporate wellness partnerships", discount: "10%", status: "Active" },
  { id: 5, name: "VIP", description: "VIP members", discount: "5%", status: "Active" },
  { id: 6, name: "Referral", description: "Referred by existing member", discount: "10%", status: "Active" },
];

export const workoutCategories = [
  { id: 1, name: "Strength Training", description: "Weight lifting and resistance training", status: "Active" },
  { id: 2, name: "Cardio", description: "Treadmill, cycling, rowing", status: "Active" },
  { id: 3, name: "HIIT", description: "High intensity interval training", status: "Active" },
  { id: 4, name: "Yoga", description: "Flexibility and mindfulness", status: "Active" },
  { id: 5, name: "Pilates", description: "Core strength and stability", status: "Active" },
  { id: 6, name: "CrossFit", description: "Functional fitness training", status: "Active" },
  { id: 7, name: "Zumba", description: "Dance fitness", status: "Active" },
  { id: 8, name: "Boxing", description: "Boxing and kickboxing", status: "Active" },
];

export const eventCategories = [
  { id: 1, name: "Fitness Challenge", description: "Monthly fitness challenges", status: "Active" },
  { id: 2, name: "Workshop", description: "Nutrition and fitness workshops", status: "Active" },
  { id: 3, name: "Open House", description: "Gym open house events", status: "Active" },
  { id: 4, name: "Member Party", description: "Social events for members", status: "Active" },
  { id: 5, name: "Charity Event", description: "Fundraising fitness events", status: "Active" },
  { id: 6, name: "Trainer Meetup", description: "Trainer networking events", status: "Active" },
];

export const productCategories = [
  { id: 1, name: "Protein Shakes", description: "Whey, plant, and casein protein", status: "Active" },
  { id: 2, name: "Coffee", description: "Beverages and energy drinks", status: "Active" },
  { id: 3, name: "Healthy Meals", description: "Prepped meals and snacks", status: "Active" },
  { id: 4, name: "Supplements", description: "BCAA, pre-workout, creatine", status: "Active" },
  { id: 5, name: "Gym Accessories", description: "Gloves, belts, straps, bottles", status: "Active" },
  { id: 6, name: "Apparel", description: "Gym wear and merchandise", status: "Active" },
  { id: 7, name: "Pre Workout", description: "Energy and focus supplements", status: "Active" },
  { id: 8, name: "Creatine", description: "Creatine monohydrate and blends", status: "Active" },
  { id: 9, name: "Vitamins", description: "Multivitamins and minerals", status: "Active" },
];

export const expenseCategories = [
  { id: 1, name: "Rent", description: "Monthly gym rent", type: "Fixed", status: "Active" },
  { id: 2, name: "Salary", description: "Staff salaries", type: "Fixed", status: "Active" },
  { id: 3, name: "Electricity", description: "Electricity bills", type: "Fixed", status: "Active" },
  { id: 4, name: "Internet", description: "Internet and telecom", type: "Fixed", status: "Active" },
  { id: 5, name: "Repairs", description: "Equipment repairs", type: "Variable", status: "Active" },
  { id: 6, name: "Marketing", description: "Ads and promotions", type: "Variable", status: "Active" },
  { id: 7, name: "Cleaning", description: "Cleaning services", type: "Variable", status: "Active" },
  { id: 8, name: "Equipment", description: "New equipment purchase", type: "Variable", status: "Active" },
  { id: 9, name: "Inventory Purchase", description: "Product stock purchase", type: "Variable", status: "Active" },
  { id: 10, name: "Miscellaneous", description: "Other expenses", type: "Variable", status: "Active" },
];

export const settingsModules = [
  "Organization Details",
  "Logged Users",
  "Role Management",
  "Unit Management",
  "Tax Management",
  "Coupon Management",
  "SMS Templates",
  "User Management",
  "Batch Management",
  "AI Timezones",
  "AI Weekzones",
  "Audit Trail",
  "Inquiry Type",
  "Customer Category",
  "Workout Category",
  "Event Category",
  "Plan Master",
  "Product Category",
  "Expense Category",
  "Backup Management",
];

export const masterDataModules = [
  "Inquiry Type",
  "Customer Category",
  "Workout Category",
  "Event Category",
  "Plan Master",
  "Product Category",
  "Expense Category",
];