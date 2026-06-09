// CRM - Business data cleared, pipeline/template config preserved
// Ready for fresh data entry

export const crmLeads: any[] = [];

export const superAdminEnquiries: any[] = [];

export const crmFollowUps: any[] = [];

export const crmCommunications: any[] = [];

export const crmNotes: any[] = [];

export const crmStageHistory: any[] = [];

export const crmFiles: any[] = [];

export const crmTemplates = [
  { id: 1, name: "Welcome + Trial", channel: "WhatsApp", subject: "", body: "Hi {{name}}, welcome to SYNGH Fitness! Your free trial is booked for {{date}}. See you there!" },
  { id: 2, name: "Pricing Inquiry", channel: "Email", subject: "Membership Pricing Details", body: "Hi {{name}}, thank you for your interest in our {{plan}} plan. Here is the detailed pricing..." },
  { id: 3, name: "Follow-up Reminder", channel: "App Notification", subject: "Follow-up Reminder", body: "Hi {{name}}, just checking in! Are you still interested in our {{plan}}? Let us know if you have any questions." },
  { id: 4, name: "Trial Confirmation", channel: "App Notification", subject: "Trial Confirmed", body: "Hi {{name}}, your free trial is confirmed for {{date}}. We look forward to seeing you!" },
  { id: 5, name: "Special Offer", channel: "Email", subject: "Exclusive Offer Just for You", body: "Hi {{name}}, we have a special offer on our {{plan}} plan. Limited time only!" },
  { id: 6, name: "Lost Lead Re-engagement", channel: "Email", subject: "We Miss You!", body: "Hi {{name}}, we noticed you did not complete your membership. Is there anything we can help with?" },
];

export const pipelineStages = [
  { id: "new", label: "New Lead", color: "#3B82F6", bg: "#EFF6FF" },
  { id: "contacted", label: "Contacted", color: "#D4AF37", bg: "#FFFBEB" },
  { id: "trial-booked", label: "Trial Booked", color: "#8B5CF6", bg: "#F5F3FF" },
  { id: "trial-done", label: "Trial Done", color: "#F59E0B", bg: "#FFF7ED" },
  { id: "joined", label: "Joined", color: "#22C55E", bg: "#F0FDF4" },
  { id: "lost", label: "Lost", color: "#EF4444", bg: "#FEF2F2" },
  { id: "uninterested", label: "Uninterested", color: "#9CA3AF", bg: "#F9FAFB" },
];

export const inquiryTypes = [
  "Membership",
  "Free Trial",
  "Gym Visit",
  "Personal Training Consultation",
];

export const leadSources = [
  "Walk-in",
  "Facebook",
  "Instagram",
  "Google",
  "Referral",
  "Website",
];

export const staffList = [
  "Admin",
  "Coach Mark",
  "Coach Lisa",
  "Manager",
  "Jenny Santos",
  "Carlos Reyes",
];