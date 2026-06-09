// Feedback - Business data cleared, config/types preserved
// Ready for fresh data entry

export const feedbackCategories = [
  "Gym Experience",
  "Trainer",
  "Class",
  "Cleanliness",
  "Equipment",
  "Cafe / Products",
  "Billing",
  "App / System",
  "Complaint",
  "Suggestion",
];

export const feedbackStatuses = ["New", "In Review", "Resolved", "Closed"] as const;

export const feedbackPriorities = ["Low", "Medium", "High"] as const;

export interface FeedbackItem {
  id: number;
  member: string;
  category: string;
  rating: number;
  message: string;
  date: string;
  status: string;
  assignedTo: string;
  priority: string;
  source: string;
  reply?: string;
  internalNote?: string;
  ticketId?: string;
}

export const feedbackData: FeedbackItem[] = [];

export const feedbackAnalytics = {
  ratingDistribution: [],
  categoryBreakdown: [],
  statusBreakdown: [],
  sourceBreakdown: [],
  mostCommonComplaints: [],
  positiveComments: [],
  weeklyTrend: [],
};

export const staffForAssign = [
  "Admin",
  "Coach Mark",
  "Coach Lisa",
  "Anna Lim",
  "David Reyes",
  "Robert Cruz",
  "Sarah Mendoza",
  "Marco Garcia",
  "Jenny Santos",
];