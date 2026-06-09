export type MasterDataCategory =
  | "Inquiry Type"
  | "Lead Source"
  | "Lead Stage"
  | "Lead Status"
  | "Customer Category"
  | "Membership Status"
  | "Plan Category"
  | "Workout Category"
  | "Diet Category"
  | "Event Category"
  | "Expense Category"
  | "Product Category"
  | "Payment Mode"
  | "Staff Role"
  | "Follow-up Status";

export interface MasterDataItem {
  id: string;
  category: MasterDataCategory;
  value: string;
  description: string;
  color: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export const masterDataItems: MasterDataItem[] = [
  // Inquiry Type
  { id: "MD-INQ-001", category: "Inquiry Type", value: "Membership", description: "General membership inquiries", color: "#D4AF37", icon: "ri-vip-crown-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-INQ-002", category: "Inquiry Type", value: "Free Trial", description: "Trial session bookings", color: "#3B82F6", icon: "ri-ticket-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-INQ-003", category: "Inquiry Type", value: "Gym Visit", description: "Walk-in gym tour requests", color: "#22C55E", icon: "ri-walk-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-INQ-004", category: "Inquiry Type", value: "Personal Training Consultation", description: "PT session inquiries", color: "#8B5CF6", icon: "ri-user-star-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-INQ-005", category: "Inquiry Type", value: "Group Class Inquiry", description: "Group exercise class inquiries", color: "#F59E0B", icon: "ri-group-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-INQ-006", category: "Inquiry Type", value: "Product Inquiry", description: "Supplement and merchandise inquiries", color: "#EC4899", icon: "ri-shopping-bag-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-INQ-007", category: "Inquiry Type", value: "Franchise", description: "Franchise and partnership inquiries", color: "#14B8A6", icon: "ri-building-2-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-INQ-008", category: "Inquiry Type", value: "Complaint", description: "Member complaints and feedback", color: "#EF4444", icon: "ri-feedback-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Lead Source
  { id: "MD-SRC-001", category: "Lead Source", value: "Facebook", description: "Leads from Facebook ads and page", color: "#3B82F6", icon: "ri-facebook-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-002", category: "Lead Source", value: "Instagram", description: "Leads from Instagram ads and DMs", color: "#EC4899", icon: "ri-instagram-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-003", category: "Lead Source", value: "Google", description: "Leads from Google Ads and search", color: "#22C55E", icon: "ri-google-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-004", category: "Lead Source", value: "Walk-in", description: "Walk-in prospects", color: "#D4AF37", icon: "ri-walk-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-005", category: "Lead Source", value: "Referral", description: "Referred by existing members", color: "#8B5CF6", icon: "ri-share-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-006", category: "Lead Source", value: "Website", description: "Leads from gym website", color: "#14B8A6", icon: "ri-global-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-007", category: "Lead Source", value: "TikTok", description: "Leads from TikTok content", color: "#F43F5E", icon: "ri-music-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-008", category: "Lead Source", value: "WhatsApp", description: "Leads from WhatsApp business", color: "#22C55E", icon: "ri-whatsapp-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-009", category: "Lead Source", value: "YouTube", description: "Leads from YouTube channel", color: "#EF4444", icon: "ri-youtube-line", sortOrder: 9, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-SRC-010", category: "Lead Source", value: "Events", description: "Leads from gym events and open houses", color: "#F59E0B", icon: "ri-calendar-event-line", sortOrder: 10, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Lead Stage
  { id: "MD-STG-001", category: "Lead Stage", value: "New Lead", description: "Just created, no contact yet", color: "#3B82F6", icon: "ri-user-add-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-STG-002", category: "Lead Stage", value: "Contacted", description: "First contact made with lead", color: "#D4AF37", icon: "ri-phone-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-STG-003", category: "Lead Stage", value: "Trial Booked", description: "Trial session scheduled", color: "#8B5CF6", icon: "ri-calendar-check-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-STG-004", category: "Lead Stage", value: "Trial Done", description: "Trial completed, awaiting decision", color: "#F59E0B", icon: "ri-check-double-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-STG-005", category: "Lead Stage", value: "Joined", description: "Lead converted to member", color: "#22C55E", icon: "ri-user-follow-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-STG-006", category: "Lead Stage", value: "Lost", description: "Lead did not convert", color: "#EF4444", icon: "ri-user-unfollow-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-STG-007", category: "Lead Stage", value: "Uninterested", description: "Lead explicitly declined", color: "#9CA3AF", icon: "ri-forbid-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Lead Status
  { id: "MD-LST-001", category: "Lead Status", value: "Active", description: "Lead is currently active", color: "#22C55E", icon: "ri-checkbox-circle-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-LST-002", category: "Lead Status", value: "Inactive", description: "Lead is temporarily inactive", color: "#F59E0B", icon: "ri-time-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-LST-003", category: "Lead Status", value: "Closed", description: "Lead is closed", color: "#9CA3AF", icon: "ri-close-circle-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-LST-004", category: "Lead Status", value: "Duplicate", description: "Duplicate lead entry", color: "#EF4444", icon: "ri-file-copy-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Customer Category
  { id: "MD-CAT-001", category: "Customer Category", value: "Regular", description: "Standard gym members", color: "#D4AF37", icon: "ri-user-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-CAT-002", category: "Customer Category", value: "Student", description: "Students with valid ID", color: "#3B82F6", icon: "ri-graduation-cap-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-CAT-003", category: "Customer Category", value: "Senior", description: "Senior citizens", color: "#22C55E", icon: "ri-emotion-happy-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-CAT-004", category: "Customer Category", value: "Corporate", description: "Corporate wellness partnerships", color: "#8B5CF6", icon: "ri-building-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-CAT-005", category: "Customer Category", value: "VIP", description: "VIP members", color: "#F59E0B", icon: "ri-vip-crown-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-CAT-006", category: "Customer Category", value: "Referral", description: "Referred by existing member", color: "#EC4899", icon: "ri-share-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-CAT-007", category: "Customer Category", value: "Trainer", description: "Personal trainers", color: "#14B8A6", icon: "ri-user-star-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-CAT-008", category: "Customer Category", value: "Staff", description: "Gym staff", color: "#6B7280", icon: "ri-shield-user-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Membership Status
  { id: "MD-MST-001", category: "Membership Status", value: "Active", description: "Membership is active", color: "#22C55E", icon: "ri-checkbox-circle-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-MST-002", category: "Membership Status", value: "Inactive", description: "Membership is inactive", color: "#9CA3AF", icon: "ri-close-circle-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-MST-003", category: "Membership Status", value: "Expired", description: "Membership has expired", color: "#EF4444", icon: "ri-time-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-MST-004", category: "Membership Status", value: "Expiring Soon", description: "Membership expiring within 30 days", color: "#F59E0B", icon: "ri-alarm-warning-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-MST-005", category: "Membership Status", value: "Blocked", description: "Membership is blocked/frozen", color: "#8B5CF6", icon: "ri-forbid-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-MST-006", category: "Membership Status", value: "Transferred", description: "Membership transferred to another person", color: "#3B82F6", icon: "ri-exchange-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Plan Category
  { id: "MD-PLN-001", category: "Plan Category", value: "Basic", description: "Basic gym access", color: "#D4AF37", icon: "ri-vip-crown-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PLN-002", category: "Plan Category", value: "Standard", description: "Standard plan with sauna", color: "#3B82F6", icon: "ri-vip-crown-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PLN-003", category: "Plan Category", value: "Premium", description: "Premium with 24/7 access", color: "#8B5CF6", icon: "ri-vip-crown-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PLN-004", category: "Plan Category", value: "VIP", description: "Unlimited VIP access", color: "#F59E0B", icon: "ri-vip-crown-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PLN-005", category: "Plan Category", value: "Day Pass", description: "Single day access", color: "#22C55E", icon: "ri-ticket-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PLN-006", category: "Plan Category", value: "PT Subscription", description: "Personal training package", color: "#EC4899", icon: "ri-user-star-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PLN-007", category: "Plan Category", value: "GroupX", description: "Group classes only", color: "#14B8A6", icon: "ri-group-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PLN-008", category: "Plan Category", value: "Corporate", description: "Corporate wellness plan", color: "#6B7280", icon: "ri-building-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Workout Category
  { id: "MD-WKT-001", category: "Workout Category", value: "Strength Training", description: "Weight lifting and resistance training", color: "#D4AF37", icon: "ri-boxing-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-002", category: "Workout Category", value: "Cardio", description: "Treadmill, cycling, rowing", color: "#EF4444", icon: "ri-heart-pulse-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-003", category: "Workout Category", value: "HIIT", description: "High intensity interval training", color: "#F59E0B", icon: "ri-fire-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-004", category: "Workout Category", value: "Yoga", description: "Flexibility and mindfulness", color: "#22C55E", icon: "ri-mental-health-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-005", category: "Workout Category", value: "Pilates", description: "Core strength and stability", color: "#8B5CF6", icon: "ri-body-scan-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-006", category: "Workout Category", value: "CrossFit", description: "Functional fitness training", color: "#3B82F6", icon: "ri-dashboard-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-007", category: "Workout Category", value: "Zumba", description: "Dance fitness", color: "#EC4899", icon: "ri-music-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-008", category: "Workout Category", value: "Boxing", description: "Boxing and kickboxing", color: "#14B8A6", icon: "ri-boxing-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-009", category: "Workout Category", value: "Swimming", description: "Swimming and aqua fitness", color: "#06B6D4", icon: "ri-water-flash-line", sortOrder: 9, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-WKT-010", category: "Workout Category", value: "Calisthenics", description: "Bodyweight exercises", color: "#A855F7", icon: "ri-armchair-line", sortOrder: 10, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Diet Category
  { id: "MD-DIT-001", category: "Diet Category", value: "Weight Loss", description: "Calorie deficit meal plans", color: "#22C55E", icon: "ri-scales-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-DIT-002", category: "Diet Category", value: "Muscle Gain", description: "High protein meal plans", color: "#D4AF37", icon: "ri-restaurant-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-DIT-003", category: "Diet Category", value: "Maintenance", description: "Balanced maintenance diet", color: "#3B82F6", icon: "ri-scales-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-DIT-004", category: "Diet Category", value: "Keto", description: "Ketogenic diet plans", color: "#F59E0B", icon: "ri-fire-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-DIT-005", category: "Diet Category", value: "Vegan", description: "Plant-based diet plans", color: "#22C55E", icon: "ri-plant-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-DIT-006", category: "Diet Category", value: "Intermittent Fasting", description: "IF meal timing plans", color: "#8B5CF6", icon: "ri-time-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-DIT-007", category: "Diet Category", value: "Sports Nutrition", description: "Athlete-specific nutrition", color: "#14B8A6", icon: "ri-trophy-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-DIT-008", category: "Diet Category", value: "Detox", description: "Detox and cleanse plans", color: "#EC4899", icon: "ri-drop-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Event Category
  { id: "MD-EVT-001", category: "Event Category", value: "Fitness Challenge", description: "Monthly fitness challenges", color: "#D4AF37", icon: "ri-trophy-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EVT-002", category: "Event Category", value: "Workshop", description: "Nutrition and fitness workshops", color: "#3B82F6", icon: "ri-presentation-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EVT-003", category: "Event Category", value: "Open House", description: "Gym open house events", color: "#22C55E", icon: "ri-door-open-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EVT-004", category: "Event Category", value: "Member Party", description: "Social events for members", color: "#EC4899", icon: "ri-cake-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EVT-005", category: "Event Category", value: "Charity Event", description: "Fundraising fitness events", color: "#F59E0B", icon: "ri-hand-heart-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EVT-006", category: "Event Category", value: "Trainer Meetup", description: "Trainer networking events", color: "#8B5CF6", icon: "ri-team-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EVT-007", category: "Event Category", value: "New Year Special", description: "New year fitness campaigns", color: "#14B8A6", icon: "ri-calendar-check-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EVT-008", category: "Event Category", value: "Summer Bootcamp", description: "Summer intensive programs", color: "#EF4444", icon: "ri-sun-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Expense Category
  { id: "MD-EXP-001", category: "Expense Category", value: "Rent", description: "Monthly gym rent", color: "#D4AF37", icon: "ri-building-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-002", category: "Expense Category", value: "Salary", description: "Staff salaries", color: "#3B82F6", icon: "ri-money-cny-circle-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-003", category: "Expense Category", value: "Electricity", description: "Electricity bills", color: "#F59E0B", icon: "ri-flashlight-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-004", category: "Expense Category", value: "Internet", description: "Internet and telecom", color: "#22C55E", icon: "ri-wifi-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-005", category: "Expense Category", value: "Repairs", description: "Equipment repairs", color: "#EF4444", icon: "ri-tools-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-006", category: "Expense Category", value: "Marketing", description: "Ads and promotions", color: "#EC4899", icon: "ri-megaphone-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-007", category: "Expense Category", value: "Cleaning", description: "Cleaning services", color: "#14B8A6", icon: "ri-brush-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-008", category: "Expense Category", value: "Equipment", description: "New equipment purchase", color: "#8B5CF6", icon: "ri-tools-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-009", category: "Expense Category", value: "Inventory Purchase", description: "Product stock purchase", color: "#A855F7", icon: "ri-shopping-cart-line", sortOrder: 9, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-010", category: "Expense Category", value: "Miscellaneous", description: "Other expenses", color: "#6B7280", icon: "ri-more-line", sortOrder: 10, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-011", category: "Expense Category", value: "Water", description: "Water utility bills", color: "#06B6D4", icon: "ri-water-flash-line", sortOrder: 11, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-EXP-012", category: "Expense Category", value: "Insurance", description: "Gym insurance premiums", color: "#F43F5E", icon: "ri-shield-check-line", sortOrder: 12, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Product Category
  { id: "MD-PRO-001", category: "Product Category", value: "Protein Shakes", description: "Whey, plant, and casein protein", color: "#D4AF37", icon: "ri-cup-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-002", category: "Product Category", value: "Coffee", description: "Beverages and energy drinks", color: "#8B4513", icon: "ri-cup-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-003", category: "Product Category", value: "Healthy Meals", description: "Prepped meals and snacks", color: "#22C55E", icon: "ri-restaurant-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-004", category: "Product Category", value: "Supplements", description: "BCAA, pre-workout, creatine", color: "#3B82F6", icon: "ri-capsule-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-005", category: "Product Category", value: "Gym Accessories", description: "Gloves, belts, straps, bottles", color: "#8B5CF6", icon: "ri-shopping-bag-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-006", category: "Product Category", value: "Apparel", description: "Gym wear and merchandise", color: "#EC4899", icon: "ri-t-shirt-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-007", category: "Product Category", value: "Pre Workout", description: "Energy and focus supplements", color: "#F59E0B", icon: "ri-flashlight-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-008", category: "Product Category", value: "Creatine", description: "Creatine monohydrate and blends", color: "#14B8A6", icon: "ri-flask-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-009", category: "Product Category", value: "Vitamins", description: "Multivitamins and minerals", color: "#22C55E", icon: "ri-heart-pulse-line", sortOrder: 9, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PRO-010", category: "Product Category", value: "Energy Bars", description: "Protein and energy bars", color: "#A855F7", icon: "ri-bar-chart-box-line", sortOrder: 10, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Payment Mode
  { id: "MD-PAY-001", category: "Payment Mode", value: "Cash", description: "Cash payment", color: "#22C55E", icon: "ri-cash-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PAY-002", category: "Payment Mode", value: "GCash", description: "GCash mobile wallet", color: "#3B82F6", icon: "ri-wallet-3-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PAY-003", category: "Payment Mode", value: "Maya", description: "Maya mobile wallet", color: "#F59E0B", icon: "ri-bank-card-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PAY-004", category: "Payment Mode", value: "Card", description: "Credit/Debit card", color: "#8B5CF6", icon: "ri-mastercard-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PAY-005", category: "Payment Mode", value: "Bank Transfer", description: "Direct bank transfer", color: "#14B8A6", icon: "ri-bank-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PAY-006", category: "Payment Mode", value: "Cheque", description: "Cheque payment", color: "#D4AF37", icon: "ri-file-list-3-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PAY-007", category: "Payment Mode", value: "Installment", description: "Monthly installment plan", color: "#EC4899", icon: "ri-calendar-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-PAY-008", category: "Payment Mode", value: "Crypto", description: "Cryptocurrency payment", color: "#F43F5E", icon: "ri-bit-coin-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Staff Role
  { id: "MD-ROL-001", category: "Staff Role", value: "Gym Owner", description: "Full access to all features", color: "#D4AF37", icon: "ri-vip-crown-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-002", category: "Staff Role", value: "Manager", description: "Managerial oversight", color: "#3B82F6", icon: "ri-user-settings-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-003", category: "Staff Role", value: "Receptionist", description: "Front desk operations", color: "#22C55E", icon: "ri-customer-service-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-004", category: "Staff Role", value: "Trainer", description: "Personal training and classes", color: "#F59E0B", icon: "ri-user-star-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-005", category: "Staff Role", value: "Accountant", description: "Financial management", color: "#8B5CF6", icon: "ri-calculator-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-006", category: "Staff Role", value: "Cafe Staff", description: "Cafe and POS operations", color: "#EC4899", icon: "ri-cup-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-007", category: "Staff Role", value: "Cleaner", description: "Cleaning and maintenance", color: "#14B8A6", icon: "ri-brush-line", sortOrder: 7, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-008", category: "Staff Role", value: "Security", description: "Security personnel", color: "#6B7280", icon: "ri-shield-check-line", sortOrder: 8, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-009", category: "Staff Role", value: "Nutritionist", description: "Diet and nutrition planning", color: "#22C55E", icon: "ri-restaurant-line", sortOrder: 9, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-ROL-010", category: "Staff Role", value: "Sales", description: "Sales and membership", color: "#F43F5E", icon: "ri-shopping-bag-line", sortOrder: 10, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },

  // Follow-up Status
  { id: "MD-FLW-001", category: "Follow-up Status", value: "Pending", description: "Follow-up scheduled but not done", color: "#F59E0B", icon: "ri-time-line", sortOrder: 1, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-FLW-002", category: "Follow-up Status", value: "Completed", description: "Follow-up completed successfully", color: "#22C55E", icon: "ri-check-line", sortOrder: 2, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-FLW-003", category: "Follow-up Status", value: "Rescheduled", description: "Follow-up rescheduled to new date", color: "#3B82F6", icon: "ri-calendar-line", sortOrder: 3, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-FLW-004", category: "Follow-up Status", value: "No Response", description: "Lead did not respond", color: "#EF4444", icon: "ri-close-circle-line", sortOrder: 4, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-FLW-005", category: "Follow-up Status", value: "Converted", description: "Follow-up resulted in conversion", color: "#D4AF37", icon: "ri-user-follow-line", sortOrder: 5, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "MD-FLW-006", category: "Follow-up Status", value: "Lost", description: "Lead lost after follow-up", color: "#9CA3AF", icon: "ri-user-unfollow-line", sortOrder: 6, isActive: true, isDefault: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
];

export const masterDataCategories: { id: MasterDataCategory; name: string; icon: string; description: string }[] = [
  { id: "Inquiry Type", name: "Inquiry Type", icon: "ri-questionnaire-line", description: "Types of customer inquiries" },
  { id: "Lead Source", name: "Lead Source", icon: "ri-share-line", description: "Where leads come from" },
  { id: "Lead Stage", name: "Lead Stage", icon: "ri-bar-chart-line", description: "Pipeline stages for leads" },
  { id: "Lead Status", name: "Lead Status", icon: "ri-flag-line", description: "Current status of leads" },
  { id: "Customer Category", name: "Customer Category", icon: "ri-user-star-line", description: "Member/customer categories" },
  { id: "Membership Status", name: "Membership Status", icon: "ri-vip-crown-line", description: "Member status types" },
  { id: "Plan Category", name: "Plan Category", icon: "ri-price-tag-3-line", description: "Membership plan types" },
  { id: "Workout Category", name: "Workout Category", icon: "ri-heart-pulse-line", description: "Workout and exercise types" },
  { id: "Diet Category", name: "Diet Category", icon: "ri-restaurant-line", description: "Diet and nutrition types" },
  { id: "Event Category", name: "Event Category", icon: "ri-calendar-event-line", description: "Event and activity types" },
  { id: "Expense Category", name: "Expense Category", icon: "ri-file-list-3-line", description: "Business expense categories" },
  { id: "Product Category", name: "Product Category", icon: "ri-shopping-bag-line", description: "Product and inventory categories" },
  { id: "Payment Mode", name: "Payment Mode", icon: "ri-wallet-3-line", description: "Accepted payment methods" },
  { id: "Staff Role", name: "Staff Role", icon: "ri-shield-user-line", description: "Staff and employee roles" },
  { id: "Follow-up Status", name: "Follow-up Status", icon: "ri-phone-line", description: "Follow-up outcome statuses" },
];

export const availableIcons = [
  "ri-user-line", "ri-user-add-line", "ri-user-follow-line", "ri-user-unfollow-line", "ri-user-star-line",
  "ri-team-line", "ri-vip-crown-line", "ri-share-line", "ri-questionnaire-line", "ri-phone-line",
  "ri-calendar-check-line", "ri-calendar-line", "ri-calendar-event-line", "ri-time-line", "ri-check-line",
  "ri-check-double-line", "ri-close-circle-line", "ri-forbid-line", "ri-flag-line", "ri-bar-chart-line",
  "ri-heart-pulse-line", "ri-fire-line", "ri-restaurant-line", "ri-shopping-bag-line", "ri-wallet-3-line",
  "ri-money-cny-circle-line", "ri-cash-line", "ri-building-line", "ri-building-2-line", "ri-home-line",
  "ri-walk-line", "ri-ticket-line", "ri-group-line", "ri-graduation-cap-line", "ri-emotion-happy-line",
  "ri-facebook-line", "ri-instagram-line", "ri-google-line", "ri-youtube-line", "ri-whatsapp-line",
  "ri-global-line", "ri-music-line", "ri-boxing-line", "ri-mental-health-line", "ri-body-scan-line",
  "ri-dashboard-line", "ri-water-flash-line", "ri-scales-line", "ri-trophy-line",
  "ri-plant-line", "ri-drop-line", "ri-presentation-line", "ri-door-open-line",
  "ri-cake-line", "ri-hand-heart-line", "ri-flashlight-line", "ri-tools-line", "ri-megaphone-line",
  "ri-brush-line", "ri-cup-line", "ri-capsule-line", "ri-flask-line",
  "ri-bar-chart-box-line", "ri-bank-card-line", "ri-bank-line", "ri-mastercard-line", "ri-file-list-3-line",
  "ri-bit-coin-line", "ri-user-settings-line", "ri-customer-service-line", "ri-calculator-line",
  "ri-shield-check-line", "ri-shield-user-line", "ri-search-line", "ri-eye-line", "ri-pencil-line",
  "ri-delete-bin-line", "ri-add-line", "ri-more-line", "ri-information-line", "ri-error-warning-line",
  "ri-sun-line", "ri-wifi-line", "ri-price-tag-3-line",
];

export const availableColors = [
  "#D4AF37", "#3B82F6", "#22C55E", "#EF4444", "#F59E0B", "#8B5CF6", "#EC4899",
  "#14B8A6", "#06B6D4", "#F43F5E", "#A855F7", "#6B7280", "#9CA3AF", "#8B4513",
];