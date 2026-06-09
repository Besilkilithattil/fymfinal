export const superAdminStats = {
  totalGyms: 0,
  activeGyms: 0,
  trialGyms: 0,
  suspendedGyms: 0,
  monthlyRevenue: 0,
  pendingPayments: 0,
  demoRequests: 0,
  supportTickets: 0,
  totalMembers: 0,
  todayAttendance: 0,
};

export const revenueGrowthData: { month: string; revenue: number }[] = [];

export const gymSignupsData: { month: string; signups: number }[] = [];

export const subscriptionStatusData: { name: string; value: number; color: string }[] = [];

export const topGymsData: { name: string; revenue: number; members: number }[] = [];

export const churnRiskData: { name: string; value: number; color: string }[] = [];

export const recentGyms: { id: number; name: string; owner: string; status: string; plan: string; members: number; joined: string }[] = [];

export const recentPayments: { id: number; gym: string; amount: number; status: string; date: string }[] = [];

export const supportTickets: { id: number; subject: string; gym: string; priority: string; status: string; date: string }[] = [];

export const demoRequests: { id: number; name: string; owner: string; email: string; mobile: string; gymType: string; city: string; source: string; status: string; scheduledDate: string; notes: string; date: string }[] = [];