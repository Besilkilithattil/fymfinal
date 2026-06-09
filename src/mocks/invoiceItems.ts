export const invoiceLineItems: Record<string, Array<{
  no: number;
  name: string;
  category: string;
  qty: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  tax: number;
  lineTotal: number;
}>> = {
  "INV-001": [
    { no: 1, name: "1-Month Premium Membership", category: "Membership", qty: 1, unitPrice: 2500, discount: 0, taxRate: 0, tax: 0, lineTotal: 2500 },
    { no: 2, name: "Protein Shake (Chocolate)", category: "Supplement", qty: 2, unitPrice: 180, discount: 20, taxRate: 12, tax: 43.2, lineTotal: 383.2 },
    { no: 3, name: "Gym Towel (Microfiber)", category: "Accessory", qty: 1, unitPrice: 350, discount: 0, taxRate: 12, tax: 42, lineTotal: 392 },
  ],
  "INV-002": [
    { no: 1, name: "3-Month Gold Membership", category: "Membership", qty: 1, unitPrice: 6500, discount: 500, taxRate: 0, tax: 0, lineTotal: 6000 },
    { no: 2, name: "Personal Training - 4 Sessions", category: "Service", qty: 1, unitPrice: 3200, discount: 0, taxRate: 12, tax: 384, lineTotal: 3584 },
  ],
  "INV-003": [
    { no: 1, name: "Black Coffee (Hot)", category: "Beverage", qty: 1, unitPrice: 120, discount: 0, taxRate: 12, tax: 14.4, lineTotal: 134.4 },
    { no: 2, name: "Protein Bar (Peanut Butter)", category: "Snack", qty: 2, unitPrice: 85, discount: 10, taxRate: 12, tax: 19.2, lineTotal: 179.2 },
  ],
  "INV-004": [
    { no: 1, name: "6-Month Diamond Membership", category: "Membership", qty: 1, unitPrice: 12000, discount: 1000, taxRate: 0, tax: 0, lineTotal: 11000 },
    { no: 2, name: "Yoga Class Pack (10 sessions)", category: "Class", qty: 1, unitPrice: 2500, discount: 0, taxRate: 12, tax: 300, lineTotal: 2800 },
    { no: 3, name: "Resistance Bands Set", category: "Equipment", qty: 1, unitPrice: 750, discount: 0, taxRate: 12, tax: 90, lineTotal: 840 },
    { no: 4, name: "Shaker Bottle (700ml)", category: "Accessory", qty: 1, unitPrice: 280, discount: 0, taxRate: 12, tax: 33.6, lineTotal: 313.6 },
  ],
  "INV-005": [
    { no: 1, name: "1-Month Premium Membership", category: "Membership", qty: 1, unitPrice: 2500, discount: 0, taxRate: 0, tax: 0, lineTotal: 2500 },
    { no: 2, name: "Pre-Workout Supplement (Fruit)", category: "Supplement", qty: 1, unitPrice: 450, discount: 0, taxRate: 12, tax: 54, lineTotal: 504 },
  ],
  "INV-006": [
    { no: 1, name: "12-Month Platinum Membership", category: "Membership", qty: 1, unitPrice: 22000, discount: 2000, taxRate: 0, tax: 0, lineTotal: 20000 },
    { no: 2, name: "Personal Training - 12 Sessions", category: "Service", qty: 1, unitPrice: 9600, discount: 600, taxRate: 12, tax: 1080, lineTotal: 10080 },
    { no: 3, name: "BCAA Powder (30 servings)", category: "Supplement", qty: 1, unitPrice: 1200, discount: 0, taxRate: 12, tax: 144, lineTotal: 1344 },
  ],
  "INV-007": [
    { no: 1, name: "1-Month Premium Membership", category: "Membership", qty: 1, unitPrice: 2500, discount: 0, taxRate: 0, tax: 0, lineTotal: 2500 },
    { no: 2, name: "Iced Americano (Large)", category: "Beverage", qty: 1, unitPrice: 150, discount: 0, taxRate: 12, tax: 18, lineTotal: 168 },
    { no: 3, name: "Banana (2 pcs)", category: "Snack", qty: 1, unitPrice: 60, discount: 0, taxRate: 12, tax: 7.2, lineTotal: 67.2 },
  ],
  "INV-008": [
    { no: 1, name: "3-Month Gold Membership", category: "Membership", qty: 1, unitPrice: 6500, discount: 0, taxRate: 0, tax: 0, lineTotal: 6500 },
    { no: 2, name: "Boxing Gloves (14oz)", category: "Equipment", qty: 1, unitPrice: 1800, discount: 100, taxRate: 12, tax: 204, lineTotal: 1904 },
  ],
  "INV-009": [
    { no: 1, name: "1-Month Premium Membership", category: "Membership", qty: 1, unitPrice: 2500, discount: 0, taxRate: 0, tax: 0, lineTotal: 2500 },
    { no: 2, name: "Protein Shake (Vanilla)", category: "Supplement", qty: 1, unitPrice: 180, discount: 0, taxRate: 12, tax: 21.6, lineTotal: 201.6 },
  ],
  "INV-010": [
    { no: 1, name: "1-Month Premium Membership", category: "Membership", qty: 1, unitPrice: 2500, discount: 0, taxRate: 0, tax: 0, lineTotal: 2500 },
    { no: 2, name: "Energy Drink (Sugar-Free)", category: "Beverage", qty: 1, unitPrice: 90, discount: 0, taxRate: 12, tax: 10.8, lineTotal: 100.8 },
  ],
  "INV-011": [
    { no: 1, name: "3-Month Gold Membership", category: "Membership", qty: 1, unitPrice: 6500, discount: 0, taxRate: 0, tax: 0, lineTotal: 6500 },
    { no: 2, name: "Zumba Class Pack (8 sessions)", category: "Class", qty: 1, unitPrice: 2000, discount: 0, taxRate: 12, tax: 240, lineTotal: 2240 },
  ],
  "INV-012": [
    { no: 1, name: "1-Month Premium Membership", category: "Membership", qty: 1, unitPrice: 2500, discount: 0, taxRate: 0, tax: 0, lineTotal: 2500 },
    { no: 2, name: "Green Tea (Hot)", category: "Beverage", qty: 1, unitPrice: 100, discount: 0, taxRate: 12, tax: 12, lineTotal: 112 },
  ],
};

export const invoiceExtraDetails: Record<string, {
  memberId?: string;
  customerEmail?: string;
  customerAddress?: string;
  dueDate?: string;
  paymentRef?: string;
  paymentDate?: string;
  processedBy?: string;
  gymAddress?: string;
  gymPhone?: string;
  gymEmail?: string;
  taxId?: string;
  branchName?: string;
  terms?: string;
  thankYouMessage?: string;
}> = {
  "INV-001": { memberId: "SYN-M-4521", customerEmail: "juan@email.com", customerAddress: "123 Rizal St., Makati City", dueDate: "2026-03-05", paymentRef: "REF-GCASH-88392", paymentDate: "2026-03-02", processedBy: "Anna Reyes", gymAddress: "Level 4, Greenbelt Mall, Ayala Center, Makati City 1226", gymPhone: "+63 2 8812 3456", gymEmail: "gold@synghos.com", taxId: "VAT-123456789", branchName: "Greenbelt", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-002": { memberId: "SYN-M-4823", customerEmail: "maria@email.com", customerAddress: "456 Bonifacio Ave., Taguig City", dueDate: "2026-03-07", paymentRef: "REF-CC-44921", paymentDate: "2026-03-04", processedBy: "Carlos Mendoza", gymAddress: "Level 4, Greenbelt Mall, Ayala Center, Makati City 1226", gymPhone: "+63 2 8812 3456", gymEmail: "gold@synghos.com", taxId: "VAT-123456789", branchName: "Greenbelt", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-003": { memberId: undefined, customerEmail: "", customerAddress: "Walk-in customer", dueDate: "2026-03-03", paymentRef: "REF-CASH-1001", paymentDate: "2026-03-03", processedBy: "Anna Reyes", gymAddress: "Level 2, SM Megamall, Ortigas Center, Mandaluyong City", gymPhone: "+63 2 8634 5678", gymEmail: "megamall@synghos.com", taxId: "VAT-123456789", branchName: "SM Megamall", terms: "All sales are final. Food items cannot be returned once purchased." },
  "INV-004": { memberId: "SYN-M-5102", customerEmail: "david@email.com", customerAddress: "789 Katipunan Rd., Quezon City", dueDate: "2026-03-10", paymentRef: "REF-GCASH-99102", paymentDate: "2026-03-06", processedBy: "Sofia Cruz", gymAddress: "Level 4, Greenbelt Mall, Ayala Center, Makati City 1226", gymPhone: "+63 2 8812 3456", gymEmail: "gold@synghos.com", taxId: "VAT-123456789", branchName: "Greenbelt", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-005": { memberId: "SYN-M-5234", customerEmail: "anna@email.com", customerAddress: "101 Luna St., Pasig City", dueDate: "2026-03-08", paymentRef: "REF-PAYMAYA-77321", paymentDate: "2026-03-05", processedBy: "Anna Reyes", gymAddress: "Level 2, SM Megamall, Ortigas Center, Mandaluyong City", gymPhone: "+63 2 8634 5678", gymEmail: "megamall@synghos.com", taxId: "VAT-123456789", branchName: "SM Megamall", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-006": { memberId: "SYN-M-5891", customerEmail: "roberto@email.com", customerAddress: "202 Mabini Blvd., Makati City", dueDate: "2026-03-15", paymentRef: "REF-CC-55200", paymentDate: "2026-03-10", processedBy: "Carlos Mendoza", gymAddress: "Level 4, Greenbelt Mall, Ayala Center, Makati City 1226", gymPhone: "+63 2 8812 3456", gymEmail: "gold@synghos.com", taxId: "VAT-123456789", branchName: "Greenbelt", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-007": { memberId: "SYN-M-6012", customerEmail: "lisa@email.com", customerAddress: "303 Dela Rosa St., Makati City", dueDate: "2026-03-09", paymentRef: "REF-GCASH-88393", paymentDate: "2026-03-06", processedBy: "Sofia Cruz", gymAddress: "Level 2, SM Megamall, Ortigas Center, Mandaluyong City", gymPhone: "+63 2 8634 5678", gymEmail: "megamall@synghos.com", taxId: "VAT-123456789", branchName: "SM Megamall", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-008": { memberId: "SYN-M-6156", customerEmail: "miguel@email.com", customerAddress: "404 Aguinaldo St., Taguig City", dueDate: "2026-03-12", paymentRef: "REF-CC-44922", paymentDate: "2026-03-08", processedBy: "Anna Reyes", gymAddress: "Level 4, Greenbelt Mall, Ayala Center, Makati City 1226", gymPhone: "+63 2 8812 3456", gymEmail: "gold@synghos.com", taxId: "VAT-123456789", branchName: "Greenbelt", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-009": { memberId: "SYN-M-6299", customerEmail: "sarah@email.com", customerAddress: "505 Marcos Hwy., Pasig City", dueDate: "2026-03-11", paymentRef: "REF-PAYMAYA-77322", paymentDate: "2026-03-08", processedBy: "Carlos Mendoza", gymAddress: "Level 2, SM Megamall, Ortigas Center, Mandaluyong City", gymPhone: "+63 2 8634 5678", gymEmail: "megamall@synghos.com", taxId: "VAT-123456789", branchName: "SM Megamall", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-010": { memberId: "SYN-M-6412", customerEmail: "james@email.com", customerAddress: "606 Roxas Blvd., Manila", dueDate: "2026-03-13", paymentRef: "REF-CASH-1002", paymentDate: "2026-03-10", processedBy: "Sofia Cruz", gymAddress: "Level 4, Greenbelt Mall, Ayala Center, Makati City 1226", gymPhone: "+63 2 8812 3456", gymEmail: "gold@synghos.com", taxId: "VAT-123456789", branchName: "Greenbelt", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-011": { memberId: "SYN-M-6534", customerEmail: "patricia@email.com", customerAddress: "707 Taft Ave., Manila", dueDate: "2026-03-14", paymentRef: "REF-GCASH-88394", paymentDate: "2026-03-11", processedBy: "Anna Reyes", gymAddress: "Level 2, SM Megamall, Ortigas Center, Mandaluyong City", gymPhone: "+63 2 8634 5678", gymEmail: "megamall@synghos.com", taxId: "VAT-123456789", branchName: "SM Megamall", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
  "INV-012": { memberId: "SYN-M-6678", customerEmail: "kevin@email.com", customerAddress: "808 EDSA, Quezon City", dueDate: "2026-03-16", paymentRef: "REF-CC-44923", paymentDate: "2026-03-12", processedBy: "Carlos Mendoza", gymAddress: "Level 4, Greenbelt Mall, Ayala Center, Makati City 1226", gymPhone: "+63 2 8812 3456", gymEmail: "gold@synghos.com", taxId: "VAT-123456789", branchName: "Greenbelt", terms: "Membership fees are non-refundable after 7 days. Products may be returned within 3 days with original receipt." },
};