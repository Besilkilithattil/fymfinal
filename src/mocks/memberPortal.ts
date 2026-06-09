// Member Portal - All business data cleared, config/plan data preserved
// Ready for fresh data entry

export const memberProfile: any = {};

export const memberMembership: any = {};

export const memberQR: any = {};

export const renewalPlans = [
  {
    id: 1, name: "Basic", duration: "6 Months",
    features: ["Gym Access", "Locker", "Basic Equipment"],
    recommended: false,
    paymentOptions: {
      enableMonthly: true, monthlyAmount: 1500, monthlyPayments: 6,
      totalMonthly: 9000,
      enableOneTime: true, oneTimeRegular: 8500, oneTimeFinal: 8500, oneTimeDiscount: 0,
    },
  },
  {
    id: 2, name: "Standard", duration: "3 Months",
    features: ["Gym Access", "Locker", "All Equipment", "Group Classes"],
    recommended: false,
    paymentOptions: {
      enableMonthly: true, monthlyAmount: 2500, monthlyPayments: 3,
      totalMonthly: 7500,
      enableOneTime: true, oneTimeRegular: 7500, oneTimeFinal: 6000, oneTimeDiscount: 20,
    },
  },
  {
    id: 3, name: "Premium", duration: "6 Months",
    features: ["Gym Access", "Locker", "All Equipment", "Group Classes", "Sauna", "2 PT Sessions"],
    recommended: true,
    paymentOptions: {
      enableMonthly: true, monthlyAmount: 3500, monthlyPayments: 6,
      totalMonthly: 21000,
      enableOneTime: true, oneTimeRegular: 18500, oneTimeFinal: 14800, oneTimeDiscount: 20,
    },
  },
  {
    id: 4, name: "VIP", duration: "6 Months",
    features: ["Gym Access", "Premium Locker", "All Equipment", "All Classes", "Sauna", "Steam", "Unlimited PT", "Nutrition Coaching"],
    recommended: false,
    paymentOptions: {
      enableMonthly: true, monthlyAmount: 5000, monthlyPayments: 6,
      totalMonthly: 30000,
      enableOneTime: true, oneTimeRegular: 25000, oneTimeFinal: 20000, oneTimeDiscount: 20,
    },
  },
];

export const memberWorkout: any = {};

export const memberDiet: any = {};

export const memberPT: any = {};

export const memberClasses: any = { bookedClasses: [], classHistory: [], availableClasses: [] };

export const memberMeasurements: any = { current: null, previous: null, history: [], progressPhotos: [] };

export const memberRewards: any = { totalEarned: 0, totalUsed: 0, pending: 0, currentBalance: 0, history: [] };

export const memberReferral: any = { referralCode: "", referralLink: "", totalReferrals: 0, converted: 0, pending: 0, giftDaysEarned: 0, rewards: [] };

export const memberInvoices: any[] = [];

export const memberCafeProducts: any[] = [];

export const memberNotifications: any[] = [];

export const memberFeedback: any = { gymRatings: [], trainerRatings: [], complaints: [], suggestions: [] };

export const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

export const getDaysLeftColor = (days: number) => {
  if (days > 14) return "text-emerald-600";
  if (days > 7) return "text-amber-600";
  return "text-red-600";
};

export const getDaysLeftBg = (days: number) => {
  if (days > 14) return "bg-emerald-50 border-emerald-200";
  if (days > 7) return "bg-amber-50 border-amber-200";
  return "bg-red-50 border-red-200";
};