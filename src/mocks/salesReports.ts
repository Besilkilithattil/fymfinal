// Sales Reports - All business data cleared, utility preserved
// Ready for fresh data entry

export const formatPeso = (v: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(v);

export const salesSummaryData: any[] = [];

export const salesTrendData: any[] = [];

export const salesByPlanData: any[] = [];

export const salesByPaymentModeData: any[] = [];

export const salesByStaffData: any[] = [];

export const salesByLeadSourceData: any[] = [];

export const newVsRenewalData: any[] = [];

export const paidVsDueData: any[] = [];

export const aiSalesInsights: any[] = [];

export const bestSellingPlans: any[] = [];

export const addOnSalesReport: any[] = [];

export const posSalesReport: any[] = [];

export const staffSalesPerformance: any[] = [];

export const paymentModeReport: any[] = [];

export const clientBehaviorInsights: any = {
  mostPurchasedPlan: "",
  mostPurchasedPlanCount: 0,
  mostCommonRenewalPeriod: "",
  averageSpendPerMember: 0,
  membersWithUnpaidDues: 0,
  totalUnpaidDues: 0,
  membersBuyingAddOns: 0,
  membersBuyingCafeProductsCount: 0,
  inactiveMembersWithHighSpending: 0,
  topSpendingMembers: [],
  membersWithUnpaidDuesList: [],
  membersBuyingAddOnsList: [],
  membersBuyingCafeProducts: [],
};

export const renewalData: any[] = [];

export const dailySalesTrend: any[] = [];

export const monthlySalesTrend: any[] = [];