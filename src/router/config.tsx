import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Login from "../pages/login/page";
import MemberLogin from "../pages/member/login/page";
import MemberDashboard from "../pages/member/dashboard/page";
import MemberMembership from "../pages/member/membership/page";
import MemberQRAccess from "../pages/member/qr-access/page";
import MemberRenew from "../pages/member/renew/page";
import MemberWorkout from "../pages/member/workout/page";
import MemberDiet from "../pages/member/diet/page";
import MemberPT from "../pages/member/pt/page";
import MemberClasses from "../pages/member/classes/page";
import MemberMeasurements from "../pages/member/measurements/page";
import MemberRewards from "../pages/member/rewards/page";
import MemberReferral from "../pages/member/referral/page";
import MemberInvoices from "../pages/member/invoices/page";
import MemberCafe from "../pages/member/cafe/page";
import MemberNotifications from "../pages/member/notifications/page";
import MemberFeedback from "../pages/member/feedback/page";
import MemberProfile from "../pages/member/profile/page";
import MemberChangePassword from "../pages/member/change-password/page";
import SuperAdminDashboard from "../pages/super-admin/page";
import GymOwnerSupportTickets from "../pages/gym-owner/support-tickets/page";
import GymOwnerChangePassword from "../pages/gym-owner/change-password/page";
import GymsPage from "../pages/super-admin/gyms/page";
import ModulesPage from "../pages/super-admin/modules/page";
import SubscriptionsPage from "../pages/super-admin/subscriptions/page";
import SupportTicketsPage from "../pages/super-admin/support/page";
import AuditLogsPage from "../pages/super-admin/audit-logs/page";
import DemoRequestsPage from "../pages/super-admin/demo-requests/page";
import ReportsSuperAdminPage from "../pages/super-admin/reports/page";
import SettingsSuperAdminPage from "../pages/super-admin/settings/page";
import PlansPage from "../pages/super-admin/plans/page";
import UsersRolesPage from "../pages/super-admin/users/page";
import GymOwnerDashboard from "../pages/gym-owner/page";
import MembersPage from "../pages/gym-owner/members/page";
import MembershipsPage from "../pages/gym-owner/memberships/page";
import EnquiriesPage from "../pages/gym-owner/enquiries/page";
import AttendancePage from "../pages/gym-owner/attendance/page";
import BillingPage from "../pages/gym-owner/billing/page";
import ReportsPage from "../pages/gym-owner/reports/page";
import ExpensesPage from "../pages/gym-owner/expenses/page";
import SalaryPage from "../pages/gym-owner/salary/page";
import CafePosPage from "../pages/gym-owner/cafe-pos/page";
import InventoryPage from "../pages/gym-owner/inventory/page";
import DoorAccessPage from "../pages/gym-owner/door-access/page";
import BiometricPage from "../pages/gym-owner/biometric/page";
import QrAttendancePage from "../pages/gym-owner/qr-attendance/page";
import RenewalKioskPage from "../pages/gym-owner/renewal-kiosk/page";
import AIBusinessAssistant from "../pages/gym-owner/ai-assistant/page";
import RetentionCenter from "../pages/gym-owner/retention-center/page";
import MarketingPage from "../pages/gym-owner/marketing/page";
import SettingsPage from "../pages/gym-owner/settings/page";
import MasterDataPage from "../pages/gym-owner/master-data/page";
import ClassBookingPage from "../pages/gym-owner/classes/page";
import TrainersStaffPage from "../pages/gym-owner/trainers/page";
import WorkoutPlansPage from "../pages/gym-owner/workout-plans/page";
import DietPlansPage from "../pages/gym-owner/diet-plans/page";
import EventsPage from "../pages/gym-owner/events/page";
import FeedbackPage from "../pages/gym-owner/feedback/page";
import MemberProfilePage from "../pages/gym-owner/member-profile/page";
import PTRedeemPage from "../pages/gym-owner/pt-redeem/page";
import MemberRatingPage from "../pages/gym-owner/member-rating/page";
import ReferEarnPage from "../pages/gym-owner/refer-earn/page";
import PermissionsPage from "../pages/gym-owner/permissions/page";
import ActivityLogPage from "../pages/gym-owner/activity-log/page";
import PaymentVerificationPage from "../pages/gym-owner/payment-verification/page";
import LeadProfilePage from "../pages/gym-owner/lead-profile/page";
import StaffRequestsPage from "../pages/gym-owner/staff-requests/page";
import StaffInventoryRequest from "../pages/member/inventory-request/page";
import StaffCafeRequest from "../pages/member/cafe-request/page";
import ForcePasswordChange from "../pages/super-admin/force-password-change/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Login />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/force-change-password",
    element: <ForcePasswordChange />,
  },
  // Member Portal
  {
    path: "/member/login",
    element: <MemberLogin />,
  },
  {
    path: "/member/dashboard",
    element: <MemberDashboard />,
  },
  {
    path: "/member/membership",
    element: <MemberMembership />,
  },
  {
    path: "/member/qr-access",
    element: <MemberQRAccess />,
  },
  {
    path: "/member/renew",
    element: <MemberRenew />,
  },
  {
    path: "/member/workout",
    element: <MemberWorkout />,
  },
  {
    path: "/member/diet",
    element: <MemberDiet />,
  },
  {
    path: "/member/pt",
    element: <MemberPT />,
  },
  {
    path: "/member/classes",
    element: <MemberClasses />,
  },
  {
    path: "/member/measurements",
    element: <MemberMeasurements />,
  },
  {
    path: "/member/rewards",
    element: <MemberRewards />,
  },
  {
    path: "/member/referral",
    element: <MemberReferral />,
  },
  {
    path: "/member/invoices",
    element: <MemberInvoices />,
  },
  {
    path: "/member/cafe",
    element: <MemberCafe />,
  },
  {
    path: "/member/notifications",
    element: <MemberNotifications />,
  },
  {
    path: "/member/feedback",
    element: <MemberFeedback />,
  },
  {
    path: "/member/profile",
    element: <MemberProfile />,
  },
  {
    path: "/member/change-password",
    element: <MemberChangePassword />,
  },
  {
    path: "/member/menu",
    element: <MemberDashboard />,
  },
  {
    path: "/member/inventory-request",
    element: <StaffInventoryRequest />,
  },
  {
    path: "/member/cafe-request",
    element: <StaffCafeRequest />,
  },
  // Super Admin
  {
    path: "/super-admin",
    element: <SuperAdminDashboard />,
  },
  {
    path: "/super-admin/gyms",
    element: <GymsPage />,
  },
  {
    path: "/super-admin/subscriptions",
    element: <SubscriptionsPage />,
  },
  {
    path: "/super-admin/billing",
    element: <SubscriptionsPage />,
  },
  {
    path: "/super-admin/plans",
    element: <PlansPage />,
  },
  {
    path: "/super-admin/support",
    element: <SupportTicketsPage />,
  },
  {
    path: "/super-admin/modules",
    element: <ModulesPage />,
  },
  {
    path: "/super-admin/demo-requests",
    element: <DemoRequestsPage />,
  },
  {
    path: "/super-admin/reports",
    element: <ReportsSuperAdminPage />,
  },
  {
    path: "/super-admin/settings",
    element: <SettingsSuperAdminPage />,
  },
  {
    path: "/super-admin/audit-logs",
    element: <AuditLogsPage />,
  },
  {
    path: "/super-admin/users",
    element: <UsersRolesPage />,
  },
  // Gym Owner
  {
    path: "/gym-owner",
    element: <GymOwnerDashboard />,
  },
  {
    path: "/gym-owner/staff-requests",
    element: <StaffRequestsPage />,
  },
  {
    path: "/gym-owner/members",
    element: <MembersPage />,
  },
  {
    path: "/gym-owner/memberships",
    element: <MembershipsPage />,
  },
  {
    path: "/gym-owner/enquiries",
    element: <EnquiriesPage />,
  },
  {
    path: "/gym-owner/attendance",
    element: <AttendancePage />,
  },
  {
    path: "/gym-owner/billing",
    element: <BillingPage />,
  },
  {
    path: "/gym-owner/reports",
    element: <ReportsPage />,
  },
  {
    path: "/gym-owner/expenses",
    element: <ExpensesPage />,
  },
  {
    path: "/gym-owner/salary",
    element: <SalaryPage />,
  },
  {
    path: "/gym-owner/cafe-pos",
    element: <CafePosPage />,
  },
  {
    path: "/gym-owner/inventory",
    element: <InventoryPage />,
  },
  {
    path: "/gym-owner/door-access",
    element: <DoorAccessPage />,
  },
  {
    path: "/gym-owner/biometric",
    element: <BiometricPage />,
  },
  {
    path: "/gym-owner/qr-attendance",
    element: <QrAttendancePage />,
  },
  {
    path: "/gym-owner/renewal-kiosk",
    element: <RenewalKioskPage />,
  },
  {
    path: "/gym-owner/marketing",
    element: <MarketingPage />,
  },
  {
    path: "/gym-owner/ai-assistant",
    element: <AIBusinessAssistant />,
  },
  {
    path: "/gym-owner/retention-center",
    element: <RetentionCenter />,
  },
  {
    path: "/gym-owner/settings",
    element: <SettingsPage />,
  },
  {
    path: "/gym-owner/master-data",
    element: <MasterDataPage />,
  },
  {
    path: "/gym-owner/classes",
    element: <ClassBookingPage />,
  },
  {
    path: "/gym-owner/trainers",
    element: <TrainersStaffPage />,
  },
  {
    path: "/gym-owner/workout-plans",
    element: <WorkoutPlansPage />,
  },
  {
    path: "/gym-owner/diet-plans",
    element: <DietPlansPage />,
  },
  {
    path: "/gym-owner/events",
    element: <EventsPage />,
  },
  {
    path: "/gym-owner/feedback",
    element: <FeedbackPage />,
  },
  {
    path: "/gym-owner/support-tickets",
    element: <GymOwnerSupportTickets />,
  },
  {
    path: "/gym-owner/change-password",
    element: <GymOwnerChangePassword />,
  },
  {
    path: "/gym-owner/member/:id",
    element: <MemberProfilePage />,
  },
  {
    path: "/gym-owner/pt-redeem",
    element: <PTRedeemPage />,
  },
  {
    path: "/gym-owner/member-rating",
    element: <MemberRatingPage />,
  },
  {
    path: "/gym-owner/refer-earn",
    element: <ReferEarnPage />,
  },
  {
    path: "/gym-owner/permissions",
    element: <PermissionsPage />,
  },
  {
    path: "/gym-owner/activity-log",
    element: <ActivityLogPage />,
  },
  {
    path: "/gym-owner/payment-verification",
    element: <PaymentVerificationPage />,
  },
  {
    path: "/gym-owner/lead/:id",
    element: <LeadProfilePage />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;