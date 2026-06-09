export const classCategories = [
  { id: 1, name: "Yoga", description: "Flexibility and mindfulness sessions", status: "Active" },
  { id: 2, name: "HIIT", description: "High intensity interval training", status: "Active" },
  { id: 3, name: "Zumba", description: "Dance fitness workout", status: "Active" },
  { id: 4, name: "Pilates", description: "Core strength and stability", status: "Active" },
  { id: 5, name: "Boxing", description: "Boxing and kickboxing training", status: "Active" },
  { id: 6, name: "Spin", description: "Indoor cycling classes", status: "Active" },
  { id: 7, name: "CrossFit", description: "Functional fitness training", status: "Active" },
  { id: 8, name: "Strength", description: "Weight training fundamentals", status: "Active" },
];

export const classSchedules = [
  { id: 1, name: "Morning Yoga", category: "Yoga", trainer: "Coach Lisa", date: "2026-05-30", startTime: "06:00", endTime: "07:00", capacity: 20, booked: 18, room: "Studio A", plans: "All Plans", status: "Active" },
  { id: 2, name: "HIIT Blast", category: "HIIT", trainer: "Coach Mark", date: "2026-05-30", startTime: "07:30", endTime: "08:30", capacity: 15, booked: 15, room: "Studio B", plans: "Standard, Premium, VIP", status: "Full" },
  { id: 3, name: "Zumba Dance", category: "Zumba", trainer: "Coach Lisa", date: "2026-05-30", startTime: "09:00", endTime: "10:00", capacity: 25, booked: 12, room: "Studio A", plans: "All Plans", status: "Active" },
  { id: 4, name: "Pilates Core", category: "Pilates", trainer: "Anna Lim", date: "2026-05-30", startTime: "10:30", endTime: "11:30", capacity: 12, booked: 8, room: "Studio C", plans: "Premium, VIP", status: "Active" },
  { id: 5, name: "Boxing Fundamentals", category: "Boxing", trainer: "Coach Mark", date: "2026-05-30", startTime: "12:00", endTime: "13:00", capacity: 10, booked: 6, room: "Studio B", plans: "Standard, Premium, VIP", status: "Active" },
  { id: 6, name: "Spin Cycle", category: "Spin", trainer: "Coach Lisa", date: "2026-05-30", startTime: "17:00", endTime: "18:00", capacity: 18, booked: 18, room: "Spin Room", plans: "All Plans", status: "Full" },
  { id: 7, name: "Evening Yoga", category: "Yoga", trainer: "Anna Lim", date: "2026-05-30", startTime: "18:30", endTime: "19:30", capacity: 20, booked: 14, room: "Studio A", plans: "All Plans", status: "Active" },
  { id: 8, name: "CrossFit WOD", category: "CrossFit", trainer: "Coach Mark", date: "2026-05-30", startTime: "20:00", endTime: "21:00", capacity: 12, booked: 10, room: "Studio B", plans: "Premium, VIP", status: "Active" },
  { id: 9, name: "Strength 101", category: "Strength", trainer: "Coach Mark", date: "2026-05-31", startTime: "06:00", endTime: "07:00", capacity: 15, booked: 0, room: "Studio B", plans: "All Plans", status: "Active" },
  { id: 10, name: "HIIT Blast", category: "HIIT", trainer: "Coach Mark", date: "2026-05-31", startTime: "07:30", endTime: "08:30", capacity: 15, booked: 0, room: "Studio B", plans: "Standard, Premium, VIP", status: "Active" },
  { id: 11, name: "Zumba Dance", category: "Zumba", trainer: "Coach Lisa", date: "2026-05-31", startTime: "09:00", endTime: "10:00", capacity: 25, booked: 0, room: "Studio A", plans: "All Plans", status: "Active" },
  { id: 12, name: "Pilates Core", category: "Pilates", trainer: "Anna Lim", date: "2026-05-31", startTime: "10:30", endTime: "11:30", capacity: 12, booked: 0, room: "Studio C", plans: "Premium, VIP", status: "Active" },
];

export const classBookings = [
  { id: 1, member: "John Michael Santos", class: "Morning Yoga", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Checked In", checkInTime: "06:05" },
  { id: 2, member: "Maria Clara Reyes", class: "HIIT Blast", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Checked In", checkInTime: "07:32" },
  { id: 3, member: "Carlos Antonio Cruz", class: "HIIT Blast", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "No Show", checkInTime: "-" },
  { id: 4, member: "Rafaelito Mendoza", class: "Boxing Fundamentals", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Checked In", checkInTime: "12:02" },
  { id: 5, member: "Patrick Dela Cruz", class: "Spin Cycle", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Checked In", checkInTime: "17:00" },
  { id: 6, member: "Diana Santos", class: "Evening Yoga", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Pending", checkInTime: "-" },
  { id: 7, member: "Monica Fernandez", class: "CrossFit WOD", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Pending", checkInTime: "-" },
  { id: 8, member: "Marcus Lim", class: "Zumba Dance", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Checked In", checkInTime: "09:05" },
  { id: 9, member: "Kristine Garcia", class: "Pilates Core", date: "2026-05-30", bookingStatus: "Waitlist", checkIn: "Not Applicable", checkInTime: "-" },
  { id: 10, member: "Jennifer Tan", class: "Morning Yoga", date: "2026-05-30", bookingStatus: "Cancelled", checkIn: "Not Applicable", checkInTime: "-" },
  { id: 11, member: "Angela Marie Lopez", class: "Zumba Dance", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Pending", checkInTime: "-" },
  { id: 12, member: "Bryan Aquino", class: "Boxing Fundamentals", date: "2026-05-30", bookingStatus: "Confirmed", checkIn: "Pending", checkInTime: "-" },
];

export const classReportData = [
  { id: 1, class: "Morning Yoga", category: "Yoga", trainer: "Coach Lisa", date: "2026-05-30", capacity: 20, booked: 18, attended: 16, noShow: 2, cancelled: 1, revenue: 0 },
  { id: 2, class: "HIIT Blast", category: "HIIT", trainer: "Coach Mark", date: "2026-05-30", capacity: 15, booked: 15, attended: 13, noShow: 2, cancelled: 0, revenue: 0 },
  { id: 3, class: "Zumba Dance", category: "Zumba", trainer: "Coach Lisa", date: "2026-05-30", capacity: 25, booked: 12, attended: 10, noShow: 0, cancelled: 2, revenue: 0 },
  { id: 4, class: "Pilates Core", category: "Pilates", trainer: "Anna Lim", date: "2026-05-30", capacity: 12, booked: 8, attended: 7, noShow: 1, cancelled: 0, revenue: 0 },
  { id: 5, class: "Boxing Fundamentals", category: "Boxing", trainer: "Coach Mark", date: "2026-05-30", capacity: 10, booked: 6, attended: 5, noShow: 1, cancelled: 0, revenue: 0 },
  { id: 6, class: "Spin Cycle", category: "Spin", trainer: "Coach Lisa", date: "2026-05-30", capacity: 18, booked: 18, attended: 17, noShow: 1, cancelled: 0, revenue: 0 },
  { id: 7, class: "Evening Yoga", category: "Yoga", trainer: "Anna Lim", date: "2026-05-30", capacity: 20, booked: 14, attended: 0, noShow: 0, cancelled: 0, revenue: 0 },
  { id: 8, class: "CrossFit WOD", category: "CrossFit", trainer: "Coach Mark", date: "2026-05-30", capacity: 12, booked: 10, attended: 0, noShow: 0, cancelled: 0, revenue: 0 },
];

export const staffList: any[] = [];

export const trainerList: any[] = [];

export const trainerPerformance: any[] = [];

export const staffAttendance: any[] = [];

export const trainerReviews: any[] = [];

export const workoutPlans = [
  { id: 1, name: "Beginner Fat Burner", level: "Beginner", goal: "Fat Loss", duration: "4 Weeks", daysPerWeek: 3, createdBy: "Coach Mark", assignedMembers: 12, status: "Active" },
  { id: 2, name: "Muscle Builder Pro", level: "Intermediate", goal: "Muscle Gain", duration: "8 Weeks", daysPerWeek: 5, createdBy: "Coach Mark", assignedMembers: 8, status: "Active" },
  { id: 3, name: "Strength Foundation", level: "Beginner", goal: "Strength", duration: "6 Weeks", daysPerWeek: 4, createdBy: "Coach Mark", assignedMembers: 15, status: "Active" },
  { id: 4, name: "Glute Sculptor", level: "Intermediate", goal: "Glutes", duration: "6 Weeks", daysPerWeek: 4, createdBy: "Coach Lisa", assignedMembers: 22, status: "Active" },
  { id: 5, name: "Core Crusher", level: "Advanced", goal: "Core", duration: "4 Weeks", daysPerWeek: 5, createdBy: "Coach Lisa", assignedMembers: 10, status: "Active" },
  { id: 6, name: "Mobility Master", level: "Beginner", goal: "Mobility", duration: "4 Weeks", daysPerWeek: 3, createdBy: "Anna Lim", assignedMembers: 6, status: "Active" },
  { id: 7, name: "Athletic Performance", level: "Advanced", goal: "Athletic Performance", duration: "12 Weeks", daysPerWeek: 6, createdBy: "Coach Mark", assignedMembers: 5, status: "Active" },
  { id: 8, name: "Hardcore Shredder", level: "Hardcore", goal: "Fat Loss", duration: "8 Weeks", daysPerWeek: 6, createdBy: "Coach Mark", assignedMembers: 3, status: "Active" },
  { id: 9, name: "Powerlifting Prep", level: "Advanced", goal: "Strength", duration: "10 Weeks", daysPerWeek: 5, createdBy: "Coach Mark", assignedMembers: 4, status: "Active" },
  { id: 10, name: "Yoga Flow Series", level: "Beginner", goal: "Mobility", duration: "4 Weeks", daysPerWeek: 3, createdBy: "Coach Lisa", assignedMembers: 18, status: "Active" },
];

export const exerciseLibrary = [
  { id: 1, name: "Barbell Squat", muscleGroup: "Legs", equipment: "Barbell", level: "Intermediate", sets: 4, reps: 8, restTime: "90s", instructions: "Stand with feet shoulder-width apart. Lower hips back and down. Keep chest up." },
  { id: 2, name: "Bench Press", muscleGroup: "Chest", equipment: "Barbell", level: "Intermediate", sets: 4, reps: 10, restTime: "90s", instructions: "Lie flat on bench. Grip bar slightly wider than shoulders. Lower to chest, press up." },
  { id: 3, name: "Deadlift", muscleGroup: "Back", equipment: "Barbell", level: "Advanced", sets: 3, reps: 5, restTime: "120s", instructions: "Stand with feet hip-width apart. Grip bar just outside legs. Lift by extending hips." },
  { id: 4, name: "Dumbbell Row", muscleGroup: "Back", equipment: "Dumbbell", level: "Beginner", sets: 3, reps: 12, restTime: "60s", instructions: "Place one knee on bench. Pull dumbbell to hip. Squeeze shoulder blade." },
  { id: 5, name: "Shoulder Press", muscleGroup: "Shoulders", equipment: "Dumbbell", level: "Beginner", sets: 3, reps: 12, restTime: "60s", instructions: "Sit with back supported. Press dumbbells overhead. Lower with control." },
  { id: 6, name: "Lunges", muscleGroup: "Legs", equipment: "Bodyweight", level: "Beginner", sets: 3, reps: 15, restTime: "45s", instructions: "Step forward into lunge. Lower back knee toward ground. Push back to start." },
  { id: 7, name: "Plank", muscleGroup: "Core", equipment: "Bodyweight", level: "Beginner", sets: 3, reps: 1, restTime: "60s", instructions: "Hold push-up position. Keep body straight. Engage core." },
  { id: 8, name: "Burpees", muscleGroup: "Full Body", equipment: "Bodyweight", level: "Intermediate", sets: 3, reps: 10, restTime: "60s", instructions: "Squat, jump back to plank, push-up, jump forward, jump up." },
  { id: 9, name: "Pull-Ups", muscleGroup: "Back", equipment: "Pull-Up Bar", level: "Advanced", sets: 4, reps: 8, restTime: "90s", instructions: "Hang from bar. Pull body up until chin over bar. Lower with control." },
  { id: 10, name: "Leg Press", muscleGroup: "Legs", equipment: "Machine", level: "Beginner", sets: 3, reps: 15, restTime: "60s", instructions: "Sit in machine. Place feet on platform. Lower weight toward chest. Press up." },
  { id: 11, name: "Bicep Curls", muscleGroup: "Arms", equipment: "Dumbbell", level: "Beginner", sets: 3, reps: 12, restTime: "45s", instructions: "Hold dumbbells at sides. Curl up toward shoulders. Lower slowly." },
  { id: 12, name: "Tricep Dips", muscleGroup: "Arms", equipment: "Bench", level: "Intermediate", sets: 3, reps: 12, restTime: "60s", instructions: "Place hands on bench behind you. Lower body by bending elbows. Push up." },
  { id: 13, name: "Kettlebell Swing", muscleGroup: "Full Body", equipment: "Kettlebell", level: "Intermediate", sets: 4, reps: 15, restTime: "60s", instructions: "Hinge at hips. Swing kettlebell to shoulder height. Control descent." },
  { id: 14, name: "Box Jumps", muscleGroup: "Legs", equipment: "Plyo Box", level: "Advanced", sets: 4, reps: 8, restTime: "90s", instructions: "Stand in front of box. Jump onto box with both feet. Step down." },
  { id: 15, name: "Russian Twists", muscleGroup: "Core", equipment: "Medicine Ball", level: "Intermediate", sets: 3, reps: 20, restTime: "45s", instructions: "Sit with knees bent. Lean back slightly. Twist torso side to side." },
];

export const memberProgress = [
  { id: 1, member: "John Michael Santos", plan: "Muscle Builder Pro", completion: 65, lastWorkout: "2026-05-29", trainerFeedback: "Great progress on bench press. Increase weight by 5kg.", status: "On Track" },
  { id: 2, member: "Maria Clara Reyes", plan: "Glute Sculptor", completion: 40, lastWorkout: "2026-05-28", trainerFeedback: "Form improving on squats. Keep consistency.", status: "On Track" },
  { id: 3, member: "Carlos Antonio Cruz", plan: "Strength Foundation", completion: 80, lastWorkout: "2026-05-29", trainerFeedback: "Ready to move to intermediate level. Great work!", status: "On Track" },
  { id: 4, member: "Rafaelito Mendoza", plan: "Hardcore Shredder", completion: 30, lastWorkout: "2026-05-27", trainerFeedback: "Need more cardio sessions. Diet is on point.", status: "At Risk" },
  { id: 5, member: "Patrick Dela Cruz", plan: "Athletic Performance", completion: 55, lastWorkout: "2026-05-29", trainerFeedback: "Agility drills showing improvement.", status: "On Track" },
  { id: 6, member: "Monica Fernandez", plan: "Yoga Flow Series", completion: 45, lastWorkout: "2026-05-28", trainerFeedback: "Flexibility improving significantly.", status: "On Track" },
  { id: 7, member: "Diana Santos", plan: "Core Crusher", completion: 20, lastWorkout: "2026-05-25", trainerFeedback: "Missed 3 sessions. Need to catch up.", status: "At Risk" },
  { id: 8, member: "Marcus Lim", plan: "Beginner Fat Burner", completion: 70, lastWorkout: "2026-05-29", trainerFeedback: "Weight down 3kg. Keep going!", status: "On Track" },
  { id: 9, member: "Kristine Garcia", plan: "Glute Sculptor", completion: 50, lastWorkout: "2026-05-29", trainerFeedback: "Consistent attendance. Form is excellent.", status: "On Track" },
  { id: 10, member: "Jennifer Tan", plan: "Mobility Master", completion: 35, lastWorkout: "2026-05-26", trainerFeedback: "Range of motion improving. Stay consistent.", status: "On Track" },
];

export const workoutCategories = [
  { id: 1, name: "Fat Loss", description: "Programs focused on burning fat and losing weight", count: 2 },
  { id: 2, name: "Muscle Gain", description: "Hypertrophy-focused programs for building muscle", count: 1 },
  { id: 3, name: "Strength", description: "Power and strength building programs", count: 2 },
  { id: 4, name: "Glutes", description: "Lower body and glute-focused programs", count: 1 },
  { id: 5, name: "Core", description: "Core stability and abdominal programs", count: 1 },
  { id: 6, name: "Mobility", description: "Flexibility and mobility improvement programs", count: 2 },
  { id: 7, name: "Athletic Performance", description: "Sports performance and conditioning programs", count: 1 },
];

export const events = [
  { id: 1, name: "Summer Transformation Challenge", category: "Transformation Challenge", date: "2026-06-01", startTime: "06:00", endTime: "21:00", location: "Main Gym Floor", capacity: 100, registered: 78, fee: 500, description: "8-week body transformation challenge with cash prizes", status: "Upcoming" },
  { id: 2, name: "Nutrition Workshop", category: "Workshop", date: "2026-06-05", startTime: "14:00", endTime: "16:00", location: "Conference Room", capacity: 30, registered: 25, fee: 0, description: "Learn meal prep and nutrition fundamentals with Anna Lim", status: "Upcoming" },
  { id: 3, name: "Member Appreciation Day", category: "Member Appreciation", date: "2026-06-15", startTime: "10:00", endTime: "18:00", location: "All Areas", capacity: 200, registered: 156, fee: 0, description: "Free classes, smoothies, and prizes for all members", status: "Upcoming" },
  { id: 4, name: "Powerlifting Competition", category: "Competition", date: "2026-05-20", startTime: "09:00", endTime: "17:00", location: "Studio B", capacity: 50, registered: 42, fee: 1000, description: "Annual powerlifting meet. 3 lifts: squat, bench, deadlift", status: "Completed" },
  { id: 5, name: "Protein Shake Launch", category: "Product Launch", date: "2026-06-10", startTime: "17:00", endTime: "19:00", location: "Cafe Area", capacity: 60, registered: 38, fee: 0, description: "Launch of our new Gold Fitness protein shake line", status: "Upcoming" },
  { id: 6, name: "Yoga in the Park", category: "Community Event", date: "2026-06-08", startTime: "06:00", endTime: "08:00", location: "Ayala Triangle Park", capacity: 40, registered: 35, fee: 0, description: "Outdoor sunrise yoga session. Open to all members", status: "Upcoming" },
  { id: 7, name: "HIIT Seminar", category: "Seminar", date: "2026-05-25", startTime: "15:00", endTime: "17:00", location: "Studio A", capacity: 25, registered: 22, fee: 0, description: "Science of high-intensity training with Coach Mark", status: "Completed" },
  { id: 8, name: "Fitness Challenge May", category: "Fitness Challenge", date: "2026-05-01", startTime: "06:00", endTime: "21:00", location: "Main Gym Floor", capacity: 80, registered: 72, fee: 300, description: "May fitness challenge: most workouts wins", status: "Completed" },
];

export const eventRegistrations = [
  { id: 1, member: "John Michael Santos", event: "Summer Transformation Challenge", paymentStatus: "Paid", registrationDate: "2026-05-20", attendance: "Confirmed", fee: 500 },
  { id: 2, member: "Maria Clara Reyes", event: "Summer Transformation Challenge", paymentStatus: "Paid", registrationDate: "2026-05-21", attendance: "Confirmed", fee: 500 },
  { id: 3, member: "Carlos Antonio Cruz", event: "Nutrition Workshop", paymentStatus: "Free", registrationDate: "2026-05-28", attendance: "Confirmed", fee: 0 },
  { id: 4, member: "Rafaelito Mendoza", event: "Summer Transformation Challenge", paymentStatus: "Paid", registrationDate: "2026-05-22", attendance: "Confirmed", fee: 500 },
  { id: 5, member: "Patrick Dela Cruz", event: "Member Appreciation Day", paymentStatus: "Free", registrationDate: "2026-05-25", attendance: "Confirmed", fee: 0 },
  { id: 6, member: "Diana Santos", event: "Yoga in the Park", paymentStatus: "Free", registrationDate: "2026-05-27", attendance: "Confirmed", fee: 0 },
  { id: 7, member: "Monica Fernandez", event: "Protein Shake Launch", paymentStatus: "Free", registrationDate: "2026-05-26", attendance: "Confirmed", fee: 0 },
  { id: 8, member: "Marcus Lim", event: "Summer Transformation Challenge", paymentStatus: "Paid", registrationDate: "2026-05-23", attendance: "Confirmed", fee: 500 },
  { id: 9, member: "Kristine Garcia", event: "Nutrition Workshop", paymentStatus: "Free", registrationDate: "2026-05-29", attendance: "Confirmed", fee: 0 },
  { id: 10, member: "Jennifer Tan", event: "Member Appreciation Day", paymentStatus: "Free", registrationDate: "2026-05-24", attendance: "Confirmed", fee: 0 },
  { id: 11, member: "Angela Marie Lopez", event: "Yoga in the Park", paymentStatus: "Free", registrationDate: "2026-05-28", attendance: "Waitlist", fee: 0 },
  { id: 12, member: "Bryan Aquino", event: "Powerlifting Competition", paymentStatus: "Paid", registrationDate: "2026-05-10", attendance: "Attended", fee: 1000 },
];

export const feedbackList = [
  { id: 1, member: "John Michael Santos", type: "Compliment", subject: "Great Gym Environment", message: "The new equipment is fantastic. Love the upgraded weight section!", rating: 5, date: "2026-05-28", status: "Resolved", assignedTo: "Admin", priority: "Low" },
  { id: 2, member: "Maria Clara Reyes", type: "Suggestion", subject: "More Yoga Classes", message: "Can we have evening yoga classes at 7pm? 6:30pm is too early for working professionals.", rating: 4, date: "2026-05-27", status: "In Progress", assignedTo: "Coach Lisa", priority: "Medium" },
  { id: 3, member: "Carlos Antonio Cruz", type: "Complaint", subject: "Aircon Not Working", message: "The aircon in Studio B was not working during my HIIT session yesterday. It was very uncomfortable.", rating: 3, date: "2026-05-26", status: "Resolved", assignedTo: "Robert Cruz", priority: "High" },
  { id: 4, member: "Rafaelito Mendoza", type: "Compliment", subject: "Coach Mark is Amazing", message: "Coach Mark's training methods have completely changed my physique. Thank you!", rating: 5, date: "2026-05-25", status: "Resolved", assignedTo: "Admin", priority: "Low" },
  { id: 5, member: "Patrick Dela Cruz", type: "Suggestion", subject: "Protein Shake Flavors", message: "Would love to see more flavor options for protein shakes. Chocolate and vanilla get boring.", rating: 4, date: "2026-05-24", status: "In Progress", assignedTo: "Marco Garcia", priority: "Medium" },
  { id: 6, member: "Diana Santos", type: "Complaint", subject: "Locker Room Cleanliness", message: "The locker room floors were wet and there were no towels available yesterday evening.", rating: 2, date: "2026-05-23", status: "In Progress", assignedTo: "Sarah Mendoza", priority: "High" },
  { id: 7, member: "Monica Fernandez", type: "Compliment", subject: "Zumba Classes", message: "Coach Lisa's Zumba class is the best! The energy is incredible every time.", rating: 5, date: "2026-05-22", status: "Resolved", assignedTo: "Admin", priority: "Low" },
  { id: 8, member: "Marcus Lim", type: "Suggestion", subject: "Parking Availability", message: "Can we get reserved parking spots for VIP members? The parking is always full.", rating: 3, date: "2026-05-21", status: "Pending", assignedTo: "Admin", priority: "Medium" },
  { id: 9, member: "Kristine Garcia", type: "Compliment", subject: "Nutrition Plans", message: "Anna's nutrition plan helped me lose 4kg in 2 months. Very practical and easy to follow.", rating: 5, date: "2026-05-20", status: "Resolved", assignedTo: "Admin", priority: "Low" },
  { id: 10, member: "Jennifer Tan", type: "Complaint", subject: "Billing Error", message: "I was charged twice for my membership renewal. Please check and refund the duplicate.", rating: 2, date: "2026-05-19", status: "In Progress", assignedTo: "David Reyes", priority: "High" },
  { id: 11, member: "Angela Marie Lopez", type: "Suggestion", subject: "Group Classes for Beginners", message: "Would be great to have a beginner-only group class so we don't feel intimidated.", rating: 4, date: "2026-05-18", status: "Pending", assignedTo: "Coach Lisa", priority: "Medium" },
  { id: 12, member: "Bryan Aquino", type: "Complaint", subject: "Music Volume", message: "The music in the main gym is too loud sometimes. Can we have volume controls?", rating: 3, date: "2026-05-17", status: "Resolved", assignedTo: "Admin", priority: "Medium" },
];

export const feedbackStats = {
  total: 12,
  resolved: 5,
  inProgress: 4,
  pending: 3,
  avgRating: 3.8,
  compliments: 4,
  complaints: 4,
  suggestions: 4,
};

export const classSchedulingPlans = [
  { id: 1, name: "Standard Weekly", description: "Standard 7-day class schedule with morning and evening sessions", category: "General", status: "Active" },
  { id: 2, name: "Weekend Intensive", description: "Saturday-Sunday focused intensive training schedule", category: "Special", status: "Active" },
  { id: 3, name: "Morning Only", description: "Classes only in morning slots (6am - 12pm)", category: "Special", status: "Inactive" },
  { id: 4, name: "Evening Peak", description: "Evening focused schedule (5pm - 10pm)", category: "Special", status: "Active" },
  { id: 5, name: "Holiday Special", description: "Reduced schedule for public holidays", category: "Holiday", status: "Inactive" },
];