// AI Retention Marketing - Business data cleared, config preserved
// Ready for fresh data entry

export const aiInsights: any[] = [];

export const aiSuggestions: any[] = [];

export const aiChatHistory: any[] = [];

export const aiPrompts = [
  "How can I increase renewals?",
  "Which members are at risk?",
  "What is my profit this month?",
  "Which plan sells best?",
  "Who are my top trainers?",
  "What are my peak hours?",
  "How do I reduce churn?",
  "Which product is trending?",
  "Should I hire more staff?",
  "What is my collection rate?",
];

export const retentionStats = {
  atRiskMembers: 0,
  inactiveMembers: 0,
  expiringSoon: 0,
  expiredMembers: 0,
  unpaidMembers: 0,
  winbackOpportunities: 0,
};

export const atRiskMembers: any[] = [];

export const campaignStats = {
  activeCampaigns: 0,
  scheduled: 0,
  sent: 0,
  failed: 0,
  conversionRate: 0,
  totalReach: 0,
};

export const campaigns: any[] = [];

export const campaignTemplates = [
  { id: 1, name: "Renewal Reminder", type: "WhatsApp", category: "renewal", message: "Hi [Name], your [Plan] membership expires on [Date]. Renew today and save 5%. Your trainer [Trainer] is ready to help you hit your next goal. — Gold Fitness Manila" },
  { id: 2, name: "Birthday Offer", type: "SMS", category: "birthday", message: "Happy Birthday [Name]! Enjoy 20% off any membership upgrade this month. Valid until [Date]. Call 09171234567 to claim. — Gold Fitness Manila" },
  { id: 3, name: "Inactive Motivation", type: "Email", category: "retention", message: "Hi [Name], we noticed you have not been in for a while. We miss you! Here is a FREE 7-day workout plan to get you back on track. Your first class back is on us. — Gold Fitness Manila" },
  { id: 4, name: "Trial Follow-up", type: "WhatsApp", category: "conversion", message: "Hi [Name], your trial session was amazing! Ready to join? Sign up today and get your first month FREE. Your trainer [Trainer] is waiting for you. — Gold Fitness Manila" },
  { id: 5, name: "Payment Due", type: "SMS", category: "finance", message: "Hi [Name], your payment of ₱ [Amount] is due. Please settle to avoid interruption. Pay via GCash, Maya, or Card. — Gold Fitness Manila" },
  { id: 6, name: "Product Promo", type: "Push Notification", category: "sales", message: "Flash Sale! All protein shakes are 15% off today only. Visit the cafe or order online. — Gold Fitness Manila" },
  { id: 7, name: "Class Announcement", type: "Push Notification", category: "engagement", message: "New [Class] class starting next week! Limited spots. Book now through the app or at the front desk. — Gold Fitness Manila" },
  { id: 8, name: "PT Upsell", type: "WhatsApp", category: "sales", message: "Hi [Name], your current plan includes [PT Sessions]. Ready for faster results? Upgrade to 8 sessions/month and get 20% off. — Gold Fitness Manila" },
];

export const campaignAudiences = [
  { id: "all", name: "All Members", count: 0 },
  { id: "active", name: "Active Members", count: 0 },
  { id: "expired", name: "Expired Members", count: 0 },
  { id: "expiring", name: "Expiring Soon", count: 0 },
  { id: "inactive", name: "Inactive", count: 0 },
  { id: "birthday", name: "Birthday This Month", count: 0 },
  { id: "pt", name: "PT Members", count: 0 },
  { id: "cafe", name: "Cafe Buyers", count: 0 },
  { id: "leads", name: "Leads", count: 0 },
];