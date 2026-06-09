// Gym Owner Dashboard - Configuration preserved, all business data cleared
// Ready for fresh data entry

export const gymOwnerStats = {
  totalMembers: 0,
  liveMembers: 0,
  expiredMembers: 0,
  expiringSoon: 0,
  todayAttendance: 0,
  totalCollection: 0,
  dueAmount: 0,
  cafeSales: 0,
  activeEnquiries: 0,
  followUpsToday: 0,
  monthlyExpenses: 0,
  estimatedProfit: 0,
};

export const revenueChartData: { month: string; revenue: number; expenses: number }[] = [];

export const membershipGrowthData: { month: string; new: number; churned: number }[] = [];

export const attendanceTrendData: { day: string; morning: number; afternoon: number; evening: number }[] = [];

export const leadConversionData: { name: string; value: number; color: string }[] = [];

export const cafeSalesData: { month: string; sales: number }[] = [];

export const expenseBreakdownData: { name: string; value: number; color: string }[] = [];

export const aiInsights = [];

export const recentMembers = [];

export const recentEnquiries = [];

export const recentCafeSales = [];