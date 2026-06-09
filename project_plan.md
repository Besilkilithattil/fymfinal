# SYNGH OS

## 1. Project Description
SYNGH OS is a premium multi-tenant gym management platform for gyms in the Philippines. It helps gym owners manage members, renewals, attendance, billing, CRM, reports, cafe POS, expenses, staff, trainers, door access, biometric devices, kiosk renewals, and business growth.

## 2. Page Structure
- `/login` - Login Page
- `/super-admin` - Super Admin Dashboard
- `/super-admin/gyms` - Gyms/Tenants
- `/super-admin/subscriptions` - Subscriptions
- `/super-admin/billing` - Billing
- `/super-admin/plans` - Plans
- `/super-admin/users` - Users/Roles
- `/super-admin/support` - Support Tickets
- `/super-admin/demo-requests` - Demo Requests
- `/super-admin/modules` - Modules Control
- `/super-admin/reports` - Reports
- `/super-admin/audit-logs` - Audit Logs
- `/super-admin/settings` - Settings
- `/gym-owner` - Gym Owner Dashboard
- `/gym-owner/members` - Members
- `/gym-owner/memberships` - Memberships
- `/gym-owner/enquiries` - Enquiries/CRM
- `/gym-owner/attendance` - Attendance
- `/gym-owner/billing` - Billing
- `/gym-owner/reports` - Reports
- `/gym-owner/classes` - Class Booking
- `/gym-owner/trainers` - Trainers/Staff
- `/gym-owner/staff-requests` - Staff Requests & Approvals
- `/gym-owner/salary` - Salary
- `/gym-owner/workout-plans` - Workout Plans
- `/gym-owner/diet-plans` - Diet Plans
- `/gym-owner/cafe-pos` - Cafe POS
- `/gym-owner/inventory` - Inventory
- `/gym-owner/expenses` - Expenses
- `/gym-owner/events` - Events
- `/gym-owner/marketing` - Marketing
- `/gym-owner/door-access` - Door Access
- `/gym-owner/renewal-kiosk` - Renewal Kiosk
- `/gym-owner/feedback` - Feedback
- `/gym-owner/settings` - Settings
- `/` - Landing Page
- `/*` - Not Found

## 3. Core Features
- [ ] Multi-role login (Super Admin, Gym Owner, Staff)
- [ ] Super Admin Dashboard with KPI cards and charts
- [ ] Gym Owner Dashboard with KPI cards and charts
- [ ] Dark mode luxury design with gold accents
- [ ] Sidebar navigation for each role
- [ ] Quick action buttons
- [ ] AI Insights card
- [ ] Revenue, membership, attendance charts
- [ ] Glassmorphism panels
- [ ] Filipino gym sample data with PHP currency

## 4. Data Model Design

### Table: users
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| email | text | Email address |
| mobile | text | Mobile number |
| password | text | Hashed password |
| role | text | super_admin, gym_owner, staff |
| gym_id | uuid | Foreign key to gyms |
| created_at | timestamp | Account creation |

### Table: gyms
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| name | text | Gym name |
| address | text | Gym address |
| status | text | active, trial, suspended |
| subscription_plan | text | Plan name |
| created_at | timestamp | Registration date |

### Table: members
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| gym_id | uuid | Foreign key |
| name | text | Member name |
| mobile | text | Mobile number |
| membership_type | text | Plan type |
| expiry_date | date | Membership expiry |
| status | text | active, expired, expiring |
| created_at | timestamp | Registration date |

### Table: attendance
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| member_id | uuid | Foreign key |
| gym_id | uuid | Foreign key |
| check_in | timestamp | Check-in time |
| check_out | timestamp | Check-out time |
| date | date | Attendance date |

### Table: payments
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| gym_id | uuid | Foreign key |
| member_id | uuid | Foreign key |
| amount | decimal | Payment amount |
| type | text | membership, cafe, product |
| status | text | paid, pending, failed |
| date | date | Payment date |

### Table: enquiries
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| gym_id | uuid | Foreign key |
| name | text | Enquiry name |
| mobile | text | Mobile number |
| status | text | active, converted, lost |
| follow_up_date | date | Follow-up date |
| created_at | timestamp | Enquiry date |

### Table: expenses
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| gym_id | uuid | Foreign key |
| category | text | Expense category |
| amount | decimal | Expense amount |
| description | text | Description |
| date | date | Expense date |

### Table: cafe_sales
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| gym_id | uuid | Foreign key |
| item | text | Product name |
| quantity | int | Quantity sold |
| amount | decimal | Sale amount |
| date | date | Sale date |

### Table: support_tickets
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| gym_id | uuid | Foreign key |
| subject | text | Ticket subject |
| status | text | open, resolved, pending |
| priority | text | low, medium, high |
| created_at | timestamp | Ticket date |

## 5. Backend / Third-party Integration Plan
- Supabase: Auth, database, and real-time features for data management
- Supabase Edge Functions: Backend logic for reports and calculations
- No Shopify needed - this is a SaaS platform
- No Stripe needed for prototype phase

## 6. Development Phase Plan

### Phase 1: UI Prototype - Login Page
- Goal: Create the dark luxury login page with role selection
- Deliverable: Login page with email, password, role switcher

### Phase 2: UI Prototype - Super Admin Dashboard
- Goal: Create the Super Admin Dashboard with sidebar, cards, charts
- Deliverable: Full Super Admin dashboard with all navigation and charts

### Phase 3: UI Prototype - Gym Owner Dashboard
- Goal: Create the Gym Owner Dashboard with sidebar, cards, charts
- Deliverable: Full Gym Owner dashboard with quick actions and AI insights

### Phase 4: Supabase Integration 🟢 IN PROGRESS
- Goal: Connect backend, authentication, and real data
- Deliverable: Working auth system with real data

**Completed (June 6, 2026):**
- ✅ Gym Owner Account Creation Flow implemented
  - Super Admin creates gym with credentials → Edge Function creates auth user + profile
  - Temporary password auto-generated and displayed to Super Admin
  - Gym Owner forced to change password on first login via `/force-change-password`
  - `password_changed` flag on profiles table tracks password status
  - After password change, gym owner is redirected to dashboard
  - `last_login` timestamp updated on successful login
  - Proper session storage for gym data and role
- ✅ `password_changed` column added to profiles table
- ✅ `owner_user_id` column added to gyms table
- ✅ `create-gym-owner` Edge Function deployed (uses Admin API for user creation)

**Remaining:**
- [ ] Connect Staff pages (member/inventory-request, member/cafe-request) to DB
- [ ] Connect Staff Requests page (gym-owner/staff-requests) to DB
- [ ] Connect Cafe POS pages to DB
- [ ] Connect Sales Reports pages to DB
- [ ] Connect remaining pages: attendance, expenses, enquiries, members, billing, etc.
- [ ] Remove mock data imports from all connected pages
- [ ] Delete unused mock data files

**Database Tables Created:**
- master_data_items (106 rows seeded)
- staff_requests (14 rows seeded)
- pos_categories (9 rows), pos_products (20 rows), pos_suppliers (7 rows)
- pos_purchase_invoices + pos_purchase_invoice_items
- pos_orders + pos_order_items
- expenses (6 rows), stock_movements (10 rows)
- sales_transactions (30 rows), enquiries (4 rows)
- attendance_records, notifications (8 rows), gym_settings

## 7. Design System
- Background: #0A0A0A (near-black) / #121212 (charcoal)
- Primary: #D4AF37 (gold) / #F5D76E (light gold)
- Text: #FFFFFF (white) / #A0A0A0 (muted)
- Cards: #1A1A1A (dark) with #2A2A2A borders
- Accents: Glassmorphism panels with backdrop-blur
- Font: Inter or system sans-serif
- Icons: Remix Icon (linear)
- Charts: Recharts with gold color scheme