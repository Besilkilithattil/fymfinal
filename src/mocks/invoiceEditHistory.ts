export interface InvoiceEditEntry {
  id: number;
  invoiceId: number;
  invoiceNo: string;
  editedAt: string;
  editedBy: string;
  editedByRole: string;
  reason: string;
  oldItem: string;
  newItem: string;
  oldAmount: number;
  newAmount: number;
  oldStartDate: string;
  newStartDate: string;
  oldExpiry: string;
  newExpiry: string;
}

export const invoiceEditHistory: InvoiceEditEntry[] = [
  {
    id: 1,
    invoiceId: 3,
    invoiceNo: "INV-2026-003",
    editedAt: "2026-06-06 09:30:00",
    editedBy: "Anna Lim",
    editedByRole: "Accountant",
    reason: "Member requested extension due to travel",
    oldItem: "Premium Membership - 6 Months",
    newItem: "Premium Membership - 6 Months",
    oldAmount: 18500,
    newAmount: 18500,
    oldStartDate: "2026-06-01",
    newStartDate: "2026-06-01",
    oldExpiry: "2026-06-20",
    newExpiry: "2026-07-05",
  },
  {
    id: 2,
    invoiceId: 6,
    invoiceNo: "INV-2026-006",
    editedAt: "2026-06-12 14:15:00",
    editedBy: "David Reyes",
    editedByRole: "Manager",
    reason: "Loyalty discount applied — member referred 2 friends",
    oldItem: "Standard Membership - 6 Months",
    newItem: "Standard Membership - 6 Months",
    oldAmount: 12500,
    newAmount: 12000,
    oldStartDate: "2026-06-10",
    newStartDate: "2026-06-10",
    oldExpiry: "2026-06-24",
    newExpiry: "2026-06-24",
  },
  {
    id: 3,
    invoiceId: 9,
    invoiceNo: "INV-2026-009",
    editedAt: "2026-06-19 10:00:00",
    editedBy: "Carlos Reyes",
    editedByRole: "Gym Owner",
    reason: "Member upgraded to 6-month package after discussion",
    oldItem: "PT Subscription - 3 Months",
    newItem: "PT Subscription - 6 Months",
    oldAmount: 20000,
    newAmount: 35000,
    oldStartDate: "2026-06-18",
    newStartDate: "2026-06-18",
    oldExpiry: "2026-07-02",
    newExpiry: "2026-09-18",
  },
  {
    id: 4,
    invoiceId: 2,
    invoiceNo: "INV-2026-002",
    editedAt: "2026-06-05 11:20:00",
    editedBy: "Jenny Santos",
    editedByRole: "Receptionist",
    reason: "Member requested extension until salary date",
    oldItem: "Standard Membership - 6 Months",
    newItem: "Standard Membership - 6 Months",
    oldAmount: 12500,
    newAmount: 12500,
    oldStartDate: "2026-06-02",
    newStartDate: "2026-06-02",
    oldExpiry: "2026-06-16",
    newExpiry: "2026-06-30",
  },
  {
    id: 5,
    invoiceId: 7,
    invoiceNo: "INV-2026-007",
    editedAt: "2026-06-13 09:00:00",
    editedBy: "David Reyes",
    editedByRole: "Manager",
    reason: "Member changed mind — wants annual commitment",
    oldItem: "VIP Membership - 6 Months",
    newItem: "VIP Membership - 12 Months",
    oldAmount: 25000,
    newAmount: 45000,
    oldStartDate: "2026-06-12",
    newStartDate: "2026-06-12",
    oldExpiry: "2026-06-26",
    newExpiry: "2026-12-12",
  },
];