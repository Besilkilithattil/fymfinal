export interface SupportTicket {
  id: string;
  ticketId: string;
  subject: string;
  category: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  relatedModule: string;
  description: string;
  status: "New" | "Open" | "In Progress" | "Waiting Gym Reply" | "Waiting Internal Team" | "Resolved" | "Closed" | "Reopened";
  assignedTo?: string;
  assignedRole?: string;
  gymId: string;
  gymName: string;
  ownerName: string;
  ownerEmail: string;
  contactPerson: string;
  contactNumber: string;
  createdBy: string;
  createdDate: string;
  lastUpdate: string;
  resolvedDate?: string;
  closedDate?: string;
  slaDeadline: string;
  slaBreached: boolean;
  attachments: { name: string; url: string; date: string }[];
  conversation: TicketMessage[];
  internalNotes: InternalNote[];
  activityLog: TicketActivity[];
  subscriptionPlan: string;
  subscriptionStatus: string;
}

export interface TicketMessage {
  id: string;
  from: string;
  role: string;
  message: string;
  date: string;
  attachments?: { name: string; url: string }[];
  isInternal?: boolean;
}

export interface InternalNote {
  id: string;
  from: string;
  role: string;
  note: string;
  date: string;
}

export interface TicketActivity {
  id: string;
  action: string;
  by: string;
  role: string;
  date: string;
  details: string;
}

export const supportTicketCategories = [
  "Technical Issue",
  "Billing Issue",
  "Subscription Issue",
  "Device / Biometric",
  "Door Access",
  "Kiosk",
  "Member App",
  "POS / Inventory",
  "Report Issue",
  "Feature Request",
  "Training Request",
  "Other",
];

export const supportTicketPriorities = [
  { label: "Low", color: "badge-info", hours: 48 },
  { label: "Medium", color: "badge-warning", hours: 24 },
  { label: "High", color: "badge-danger", hours: 8 },
  { label: "Urgent", color: "badge-danger", hours: 2 },
];

export const supportTicketStatuses = [
  "New",
  "Open",
  "In Progress",
  "Waiting Gym Reply",
  "Waiting Internal Team",
  "Resolved",
  "Closed",
  "Reopened",
];

export const internalSupportStaff = [
  { name: "Maria Santos", role: "Support" },
  { name: "David Kim", role: "Technical Support" },
  { name: "Anna Lee", role: "Billing Staff" },
  { name: "Carlos Reyes", role: "Admin" },
  { name: "Unassigned", role: "-" },
];

export const gymTickets: SupportTicket[] = [];

export const getTicketById = (id: string) => gymTickets.find((t) => t.id === id);
export const getGymTickets = (gymId: string) => gymTickets.filter((t) => t.gymId === gymId);
export const getAllTickets = () => gymTickets;

export const ticketReports = {
  byCategory: supportTicketCategories.map((cat) => ({
    category: cat,
    count: 0,
    open: 0,
    resolved: 0,
    avgResolutionHours: 0,
  })),
  byPriority: supportTicketPriorities.map((p) => ({
    priority: p.label,
    count: 0,
    breached: 0,
  })),
  byGym: [],
  byAssignedStaff: internalSupportStaff.filter((s) => s.name !== "Unassigned").map((s) => ({
    staff: s.name,
    role: s.role,
    count: 0,
    resolved: 0,
    open: 0,
  })),
  avgResolutionTime: 0,
  slaBreachedCount: 0,
};