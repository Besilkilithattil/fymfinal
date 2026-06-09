// Addons - Business data cleared, package/config preserved
// Ready for fresh data entry

export const memberAddOns: any[] = [];

export const ptSessions: any[] = [];

export const ptRatings: any[] = [];

export const trainerPTSessions: any[] = [];

export const addOnTypes = [
  "Personal Training",
  "GroupX Classes",
  "Locker",
  "Towel Service",
  "Nutrition Coaching",
  "Premium Coaching",
  "Special Programs",
];

export const trainingTypes = [
  "Strength Training",
  "Fat Loss",
  "Muscle Building",
  "Mobility",
  "Glutes",
  "Core",
  "Cardio Conditioning",
  "Rehabilitation",
  "Custom",
];

export const ptSalesReport: any[] = [];

export const ptExpiringReport: any[] = [];

export const ptUsageReport: any[] = [];

export const trainerPTPerformance: any[] = [];

export const unusedPTSessions: any[] = [];

export const addOnPackages = [
  { type: "Personal Training", name: "PT 8-Pack", sessions: 8, durationMonths: 3, price: 10000, description: "8 personal training sessions over 3 months" },
  { type: "Personal Training", name: "PT 12-Pack", sessions: 12, durationMonths: 6, price: 15000, description: "12 personal training sessions over 6 months" },
  { type: "Personal Training", name: "PT 24-Pack", sessions: 24, durationMonths: 6, price: 25000, description: "24 personal training sessions over 6 months" },
  { type: "Personal Training", name: "PT 48-Pack", sessions: 48, durationMonths: 12, price: 45000, description: "48 personal training sessions over 12 months" },
  { type: "GroupX Classes", name: "GroupX 1-Month", sessions: 12, durationMonths: 1, price: 2000, description: "12 group classes over 1 month" },
  { type: "GroupX Classes", name: "GroupX 3-Month", sessions: 36, durationMonths: 3, price: 4500, description: "36 group classes over 3 months" },
  { type: "GroupX Classes", name: "GroupX 6-Month", sessions: 72, durationMonths: 6, price: 8000, description: "72 group classes over 6 months" },
  { type: "Locker", name: "Monthly Locker", sessions: 0, durationMonths: 1, price: 500, description: "Dedicated locker for 1 month" },
  { type: "Locker", name: "Quarterly Locker", sessions: 0, durationMonths: 3, price: 1200, description: "Dedicated locker for 3 months" },
  { type: "Locker", name: "Half-Year Locker", sessions: 0, durationMonths: 6, price: 2000, description: "Dedicated locker for 6 months" },
  { type: "Towel Service", name: "Monthly Towel", sessions: 0, durationMonths: 1, price: 300, description: "Premium towel service for 1 month" },
  { type: "Towel Service", name: "Quarterly Towel", sessions: 0, durationMonths: 3, price: 750, description: "Premium towel service for 3 months" },
  { type: "Towel Service", name: "Half-Year Towel", sessions: 0, durationMonths: 6, price: 1200, description: "Premium towel service for 6 months" },
  { type: "Nutrition Coaching", name: "Nutrition 1-Month", sessions: 2, durationMonths: 1, price: 3000, description: "2 nutrition coaching sessions over 1 month" },
  { type: "Nutrition Coaching", name: "Nutrition 3-Month", sessions: 6, durationMonths: 3, price: 8000, description: "6 nutrition coaching sessions over 3 months" },
  { type: "Nutrition Coaching", name: "Nutrition 6-Month", sessions: 12, durationMonths: 6, price: 15000, description: "12 nutrition coaching sessions over 6 months" },
  { type: "Premium Coaching", name: "VIP Coaching", sessions: 48, durationMonths: 6, price: 35000, description: "48 VIP coaching sessions over 6 months" },
  { type: "Premium Coaching", name: "Elite Coaching", sessions: 96, durationMonths: 12, price: 65000, description: "96 elite coaching sessions over 12 months" },
  { type: "Special Programs", name: "Transformation Challenge", sessions: 24, durationMonths: 3, price: 20000, description: "24-session body transformation program" },
  { type: "Special Programs", name: "Summer Shred", sessions: 16, durationMonths: 2, price: 12000, description: "16-session intensive fat loss program" },
];

export const discountOptions = [
  { label: "No Discount", value: 0 },
  { label: "5% Off", value: 5 },
  { label: "10% Off", value: 10 },
  { label: "15% Off", value: 15 },
  { label: "20% Off", value: 20 },
  { label: "25% Off", value: 25 },
  { label: "Staff Discount", value: 30 },
  { label: "Manager Override", value: 50 },
];