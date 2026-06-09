// POS Inventory - All business data cleared, categories/config preserved
// Ready for fresh data entry

export const purchaseInvoices: any[] = [];

export const expenseRecords: any[] = [];

export const posCategories = [
  { id: "protein-shakes", name: "Protein Shakes", icon: "ri-cup-line" },
  { id: "coffee", name: "Coffee", icon: "ri-cup-line" },
  { id: "healthy-meals", name: "Healthy Meals", icon: "ri-restaurant-line" },
  { id: "supplements", name: "Supplements", icon: "ri-capsule-line" },
  { id: "gym-accessories", name: "Gym Accessories", icon: "ri-tools-line" },
  { id: "apparel", name: "Apparel", icon: "ri-shirt-line" },
  { id: "pre-workout", name: "Pre Workout", icon: "ri-flashlight-line" },
  { id: "creatine", name: "Creatine", icon: "ri-flask-line" },
  { id: "vitamins", name: "Vitamins", icon: "ri-heart-pulse-line" },
];

export const posProducts: any[] = [];

export const inventoryProducts: any[] = [];

export const posTodayStats = {
  todaySales: 0,
  cafeSales: 0,
  supplementSales: 0,
  topProduct: "",
  topProductQty: 0,
  lowStockItems: 0,
  totalTransactions: 0,
  avgOrderValue: 0,
};

export const stockMovements: any[] = [];

export const suppliers: any[] = [];

export const purchaseHistory: any[] = [];

export const posSalesHistory: any[] = [];

export const posMembers: any[] = [];

export const posStaff = [
  { id: 1, name: "Coach Mark", role: "Head Trainer", staffId: "ST-001" },
  { id: 2, name: "Coach Anna", role: "Fitness Trainer", staffId: "ST-002" },
  { id: 3, name: "Coach John", role: "PT Trainer", staffId: "ST-003" },
  { id: 4, name: "Receptionist Lisa", role: "Front Desk", staffId: "ST-004" },
  { id: 5, name: "Manager Ryan", role: "Gym Manager", staffId: "ST-005" },
];

export const discountTypes = [
  { id: "none", name: "None", percentage: 0, requiresId: false },
  { id: "student", name: "Student Discount", percentage: 10, requiresId: true },
  { id: "senior", name: "Senior Discount", percentage: 20, requiresId: true },
  { id: "pwd", name: "PWD Discount", percentage: 20, requiresId: true },
  { id: "staff", name: "Staff Discount", percentage: 15, requiresId: false },
  { id: "manual", name: "Manual Discount", percentage: 0, requiresId: false, isManual: true },
  { id: "coupon", name: "Coupon", percentage: 0, requiresId: false, isCoupon: true },
];

export const paymentMethods = [
  { id: "cash", name: "Cash", icon: "ri-money-dollar-circle-line" },
  { id: "gcash", name: "GCash", icon: "ri-smartphone-line" },
  { id: "maya", name: "Maya", icon: "ri-wallet-3-line" },
  { id: "card", name: "Card", icon: "ri-bank-card-line" },
  { id: "bank", name: "Bank Transfer", icon: "ri-bank-line" },
  { id: "wallet", name: "Member Wallet", icon: "ri-wallet-line" },
];

export const onlineOrderStatuses = [
  "Pending Payment",
  "Paid",
  "Accepted",
  "Preparing",
  "Ready for Pickup",
  "Completed",
  "Cancelled",
  "Refunded",
  "Partially Refunded",
];

export const onlineOrders: any[] = [];

export const orderHistory: any[] = [];

export const posInvoices: any[] = [];

export const activeDiscounts: any[] = [];

export const posDashboardStats = {
  totalSales: 0,
  totalTransactions: 0,
  avgOrderValue: 0,
  memberOrders: 0,
  walkInOrders: 0,
  staffOrders: 0,
  onlineOrders: 0,
  totalDiscounts: 0,
  totalTax: 0,
  topProduct: "",
  topProductQty: 0,
  lowStockItems: 0,
  pendingOnlineOrders: 0,
  preparingOrders: 0,
  readyForPickup: 0,
  refundedAmount: 0,
  memberWalletSales: 0,
  cashSales: 0,
  gcashSales: 0,
  cardSales: 0,
  mayaSales: 0,
  bankTransferSales: 0,
};

export const posReportsData = {
  salesByCategory: [],
  salesByHour: [],
  paymentMethodBreakdown: [],
  discountUsage: [],
  weeklySales: [],
};

export const notifications: any[] = [];

export const expiredProducts: any[] = [];

export const memberPosPurchases: any[] = [];

export const posAIInsights: any[] = [];

export const topSellingProducts: any[] = [];

export const profitMarginData: any[] = [];

export const staffSalesReport: any[] = [];

export const memberPurchaseReport: any[] = [];

export const posActivityLogs: any[] = [];