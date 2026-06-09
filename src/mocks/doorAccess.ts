export const doorAccessDevices = [
  { id: 1, name: "Main Entrance", location: "Lobby", type: "Door Controller", ipAddress: "192.168.1.101", status: "Online", lastSync: "2026-06-25 14:45", errors: 0 },
  { id: 2, name: "Back Door", location: "Parking Area", type: "Door Controller", ipAddress: "192.168.1.102", status: "Online", lastSync: "2026-06-25 14:40", errors: 0 },
  { id: 3, name: "Biometric #1", location: "Main Entrance", type: "Biometric Device", ipAddress: "192.168.1.103", status: "Online", lastSync: "2026-06-25 14:50", errors: 0 },
  { id: 4, name: "Biometric #2", location: "Back Door", type: "Biometric Device", ipAddress: "192.168.1.104", status: "Online", lastSync: "2026-06-25 14:48", errors: 0 },
  { id: 5, name: "QR Scanner #1", location: "Main Entrance", type: "QR Scanner", ipAddress: "192.168.1.105", status: "Online", lastSync: "2026-06-25 14:52", errors: 0 },
  { id: 6, name: "QR Scanner #2", location: "Back Door", type: "QR Scanner", ipAddress: "192.168.1.106", status: "Warning", lastSync: "2026-06-25 13:30", errors: 2 },
  { id: 7, name: "RFID Reader #1", location: "Main Entrance", type: "RFID Reader", ipAddress: "192.168.1.107", status: "Online", lastSync: "2026-06-25 14:55", errors: 0 },
  { id: 8, name: "RFID Reader #2", location: "Back Door", type: "RFID Reader", ipAddress: "192.168.1.108", status: "Offline", lastSync: "2026-06-25 10:15", errors: 5 },
  { id: 9, name: "Kiosk Terminal #1", location: "Lobby", type: "Kiosk Terminal", ipAddress: "192.168.1.109", status: "Online", lastSync: "2026-06-25 14:55", errors: 0 },
  { id: 10, name: "Kiosk Terminal #2", location: "Parking Area", type: "Kiosk Terminal", ipAddress: "192.168.1.110", status: "Online", lastSync: "2026-06-25 14:50", errors: 0 },
  { id: 11, name: "Staff Room Door", location: "Staff Room", type: "Door Controller", ipAddress: "192.168.1.111", status: "Online", lastSync: "2026-06-25 14:42", errors: 0 },
  { id: 12, name: "Biometric #3", location: "Staff Room", type: "Biometric Device", ipAddress: "192.168.1.112", status: "Online", lastSync: "2026-06-25 14:55", errors: 0 },
];

export const accessLogs: any[] = [];

export const doorAccessStats = {
  connectedDevices: 12,
  doorsOnline: 11,
  accessGrantedToday: 0,
  accessDeniedToday: 0,
  expiredAttempts: 0,
  deviceErrors: 0,
};

export const biometricDevices = [
  { id: 1, name: "Biometric #1", location: "Main Entrance", status: "Online", fingerprints: 142, faces: 0, rfids: 56, lastSync: "2026-06-25 14:50", pendingSync: 0, syncStatus: "Synced" },
  { id: 2, name: "Biometric #2", location: "Back Door", status: "Online", fingerprints: 98, faces: 0, rfids: 34, lastSync: "2026-06-25 14:48", pendingSync: 2, syncStatus: "Pending" },
  { id: 3, name: "Biometric #3", location: "Staff Room", status: "Online", fingerprints: 12, faces: 0, rfids: 8, lastSync: "2026-06-25 14:55", pendingSync: 0, syncStatus: "Synced" },
];

export const biometricEnrollments: any[] = [];

export const kioskMembers: any[] = [];

export const kioskPlans = [
  {
    id: "basic", name: "Basic", duration: "6 Months", price: 8500,
    features: ["Gym Access", "Locker Room", "Group Classes"],
    paymentOptions: {
      enableMonthly: true, monthlyAmount: 1500, monthlyPayments: 6,
      enableOneTime: true, oneTimeRegular: 8500, oneTimeFinal: 8500, oneTimeDiscount: 0,
    },
  },
  {
    id: "standard", name: "Standard", duration: "6 Months", price: 12500,
    features: ["Gym Access", "Sauna", "All Equipment"],
    paymentOptions: {
      enableMonthly: true, monthlyAmount: 2500, monthlyPayments: 3,
      enableOneTime: true, oneTimeRegular: 7500, oneTimeFinal: 6000, oneTimeDiscount: 20,
    },
  },
  {
    id: "premium", name: "Premium", duration: "6 Months", price: 18500,
    features: ["Gym Access", "2 PT Sessions", "Diet Plan", "24/7 Access"],
    paymentOptions: {
      enableMonthly: true, monthlyAmount: 3500, monthlyPayments: 6,
      enableOneTime: true, oneTimeRegular: 18500, oneTimeFinal: 14800, oneTimeDiscount: 20,
    },
  },
  {
    id: "vip", name: "VIP", duration: "6 Months", price: 25000,
    features: ["Unlimited PT", "VIP Lounge", "Private Locker", "Sauna & Spa"],
    paymentOptions: {
      enableMonthly: true, monthlyAmount: 5000, monthlyPayments: 6,
      enableOneTime: true, oneTimeRegular: 25000, oneTimeFinal: 20000, oneTimeDiscount: 20,
    },
  },
  {
    id: "daypass", name: "Day Pass", duration: "1 Day", price: 250,
    features: ["Full Day Access", "All Equipment", "Group Classes"],
    paymentOptions: {
      enableMonthly: false, monthlyAmount: 0, monthlyPayments: 0,
      enableOneTime: true, oneTimeRegular: 250, oneTimeFinal: 250, oneTimeDiscount: 0,
    },
  },
  {
    id: "pt", name: "PT Session", duration: "1 Session", price: 800,
    features: ["1 PT Session", "Custom Workout", "Progress Tracking"],
    paymentOptions: {
      enableMonthly: false, monthlyAmount: 0, monthlyPayments: 0,
      enableOneTime: true, oneTimeRegular: 800, oneTimeFinal: 800, oneTimeDiscount: 0,
    },
  },
  {
    id: "groupx", name: "Group Class", duration: "1 Month", price: 3200,
    features: ["All Group Classes", "Yoga", "Zumba", "HIIT"],
    paymentOptions: {
      enableMonthly: false, monthlyAmount: 0, monthlyPayments: 0,
      enableOneTime: true, oneTimeRegular: 3200, oneTimeFinal: 3200, oneTimeDiscount: 0,
    },
  },
];