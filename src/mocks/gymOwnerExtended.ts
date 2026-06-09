// Gym Owner Extended - All business data cleared, plan config preserved
// Ready for fresh data entry

export const membersData: any[] = [];

export const memberRenewals: any[] = [];

export const memberFreezeReports: any[] = [];

export const memberTransferHistory: any[] = [];

export const memberGiftDays: any[] = [];

export const memberPayments: any[] = [];

export const memberAttendanceHistory: any[] = [];

export const memberWorkoutPlans: any[] = [];

export const memberDietPlans: any[] = [];

export const memberMeasurements: any[] = [];

export const memberDocuments: any[] = [];

export const memberNotes: any[] = [];

export const memberInvoices: any[] = [];

export const memberActivityLogs: any[] = [];

export const membershipPlans = [
  {
    id: 1,
    name: "Basic",
    description: "Essential gym access with standard equipment",
    price: 8500,
    duration: "6 Months",
    features: ["Gym Access", "Locker Room", "Basic Equipment", "Group Classes", "Mobile App"],
    color: "#6B7280",
    activeMembers: 0,
    paymentOptions: {
      enableMonthlyPayment: true,
      monthlyAmount: 1500,
      numberOfMonthlyPayments: 6,
      enableOneTimePayment: true,
      oneTimeRegularPrice: 9000,
      oneTimeDiscount: 0,
      finalOneTimePrice: 8500,
    },
  },
  {
    id: 2,
    name: "Standard",
    description: "Full gym access with premium amenities",
    price: 12500,
    duration: "6 Months",
    features: ["Gym Access", "Locker Room", "All Equipment", "Group Classes", "Sauna", "Nutrition Guide", "Priority Support"],
    color: "#D4AF37",
    activeMembers: 0,
    paymentOptions: {
      enableMonthlyPayment: true,
      monthlyAmount: 2500,
      numberOfMonthlyPayments: 3,
      enableOneTimePayment: true,
      oneTimeRegularPrice: 7500,
      oneTimeDiscount: 20,
      finalOneTimePrice: 6000,
    },
  },
  {
    id: 3,
    name: "Premium",
    description: "Premium access with personal trainer sessions",
    price: 18500,
    duration: "6 Months",
    features: ["Gym Access", "Locker Room", "All Equipment", "Group Classes", "Sauna", "2 PT Sessions/Month", "Diet Plan", "24/7 Access", "Priority Support"],
    color: "#F5D76E",
    activeMembers: 0,
    paymentOptions: {
      enableMonthlyPayment: true,
      monthlyAmount: 3500,
      numberOfMonthlyPayments: 6,
      enableOneTimePayment: true,
      oneTimeRegularPrice: 18500,
      oneTimeDiscount: 20,
      finalOneTimePrice: 14800,
    },
  },
  {
    id: 4,
    name: "VIP",
    description: "Elite membership with unlimited personal training",
    price: 25000,
    duration: "6 Months",
    features: ["Gym Access", "Private Locker", "All Equipment", "All Classes", "Sauna & Spa", "Unlimited PT", "Custom Diet Plan", "24/7 Access", "VIP Lounge", "Priority Support"],
    color: "#B8960B",
    activeMembers: 0,
    paymentOptions: {
      enableMonthlyPayment: true,
      monthlyAmount: 5000,
      numberOfMonthlyPayments: 6,
      enableOneTimePayment: true,
      oneTimeRegularPrice: 25000,
      oneTimeDiscount: 20,
      finalOneTimePrice: 20000,
    },
  },
  {
    id: 5,
    name: "PT Subscription",
    description: "Personal training only package",
    price: 20000,
    duration: "3 Months",
    features: ["8 PT Sessions/Month", "Custom Workout Plan", "Nutrition Guide", "Progress Tracking", "Priority Scheduling"],
    color: "#22C55E",
    activeMembers: 0,
    paymentOptions: {
      enableMonthlyPayment: true,
      monthlyAmount: 7500,
      numberOfMonthlyPayments: 3,
      enableOneTimePayment: true,
      oneTimeRegularPrice: 20000,
      oneTimeDiscount: 10,
      finalOneTimePrice: 18000,
    },
  },
  {
    id: 6,
    name: "GroupX",
    description: "Group exercise classes only",
    price: 9500,
    duration: "3 Months",
    features: ["All Group Classes", "Yoga", "Zumba", "HIIT", "Pilates", "Nutrition Guide"],
    color: "#3B82F6",
    activeMembers: 0,
    paymentOptions: {
      enableMonthlyPayment: true,
      monthlyAmount: 3500,
      numberOfMonthlyPayments: 3,
      enableOneTimePayment: true,
      oneTimeRegularPrice: 9500,
      oneTimeDiscount: 15,
      finalOneTimePrice: 8075,
    },
  },
];

export const crmEnquiries: any[] = [];

export const memberAuditData: Record<string, any> = {};

export const attendanceLogs: any[] = [];

export const todayAttendanceStats = {
  total: 0,
  morning: 0,
  afternoon: 0,
  evening: 0,
  biometric: 0,
  qr: 0,
  manual: 0,
  rfid: 0,
  kiosk: 0,
};

export const memberProfileTabs = [
  "Overview",
  "Membership History",
  "Payment History",
  "Attendance",
  "Workout Plan",
  "Diet Plan",
  "Measurements",
  "Invoices",
  "Notes",
];

export const invoices: any[] = [];

export const receipts: any[] = [];

export const expenses: any[] = [];

export const salaryData: any[] = [];