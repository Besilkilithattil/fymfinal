// Staff Requests - All business data cleared, configuration preserved
// Ready for fresh data entry

export interface StaffRequest {
  id: number;
  requestId: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  staffPhoto: string;
  type: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  approvedBy: string | null;
  approvedAt: string | null;
  rejectedBy: string | null;
  rejectedAt: string | null;
  rejectionReason: string;
  category: string;
  branch: string;
  amount: number;
  attachments: string[];
  comments: { id: number; author: string; role: string; text: string; date: string }[];
  read: boolean;
}

export const staffRequests: StaffRequest[] = [];

export const requestTypes = [
  "Leave Request",
  "Equipment Purchase",
  "Expense Reimbursement",
  "Inventory Restock",
  "Shift Swap",
  "Inventory Purchase Request",
  "Cafe POS Stock/Purchase Request",
];

export const requestCategories = [
  "Leave",
  "Equipment",
  "Expense",
  "Inventory",
  "Schedule",
  "Inventory Purchase",
  "Cafe POS",
];

export const requestPriorities = ["High", "Medium", "Low"];