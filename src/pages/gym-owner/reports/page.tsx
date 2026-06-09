import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import OverviewTab from "./components/OverviewTab";
import MembershipSalesTab from "./components/MembershipSalesTab";
import RenewalsTab from "./components/RenewalsTab";
import AddOnsTab from "./components/AddOnsTab";
import POSSalesTab from "./components/POSSalesTab";
import StaffSalesTab from "./components/StaffSalesTab";
import PaymentModesTab from "./components/PaymentModesTab";
import ClientBehaviorTab from "./components/ClientBehaviorTab";
import InventoryReportsTab from "./components/InventoryReportsTab";
import CafePOSReportsTab from "./components/CafePOSReportsTab";
import ExportActions from "@/components/feature/ExportActions";

const salesReportTabs = [
  { id: "overview", label: "Overview", icon: "ri-dashboard-line" },
  { id: "membership", label: "Membership Sales", icon: "ri-vip-crown-line" },
  { id: "renewals", label: "Renewals", icon: "ri-refresh-line" },
  { id: "addons", label: "Add-ons", icon: "ri-add-circle-line" },
  { id: "pos", label: "POS Sales", icon: "ri-shopping-bag-line" },
  { id: "staff", label: "Staff Sales", icon: "ri-user-star-line" },
  { id: "payments", label: "Payment Modes", icon: "ri-wallet-3-line" },
  { id: "client", label: "Client Behavior", icon: "ri-user-heart-line" },
  { id: "inventory", label: "Inventory Reports", icon: "ri-archive-line" },
  { id: "cafe-pos", label: "Cafe POS Reports", icon: "ri-cup-line" },
];

export default function SalesReportsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "overview");
  const [dateFrom, setDateFrom] = useState("2026-05-01");
  const [dateTo, setDateTo] = useState("2026-05-31");
  const [branch, setBranch] = useState("");
  const [planType, setPlanType] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [salesType, setSalesType] = useState("");
  const [staffUser, setStaffUser] = useState("");
  const [memberStatus, setMemberStatus] = useState("");
  const [leadSource, setLeadSource] = useState("");
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const renderTab = () => {
    switch (activeTab) {
      case "overview":      return <OverviewTab />;
      case "membership":    return <MembershipSalesTab />;
      case "renewals":      return <RenewalsTab />;
      case "addons":        return <AddOnsTab />;
      case "pos":           return <POSSalesTab />;
      case "staff":         return <StaffSalesTab />;
      case "payments":      return <PaymentModesTab />;
      case "client":        return <ClientBehaviorTab />;
      case "inventory":     return <InventoryReportsTab />;
      case "cafe-pos":      return <CafePOSReportsTab />;
      default:              return <OverviewTab />;
    }
  };

  return (
    <GymOwnerLayout
      title="Sales Reports"
      subtitle="Comprehensive sales analytics and performance insights"
      headerActions={
        <ExportActions
          moduleName="Reports"
          recordName="Sales Reports"
          variant="pill"
        />
      }
    >
      <div className="space-y-5">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <button onClick={() => navigate("/gym-owner")} className="text-syngh-textMuted hover:text-syngh-gold transition-colors cursor-pointer">Dashboard</button>
          <i className="ri-arrow-right-s-line text-syngh-textMuted text-xs" />
          <span className="text-syngh-gold font-medium">Sales Reports</span>
        </div>

        {/* Filter Bar */}
        <div className="syngh-card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 text-syngh-gold">
                <i className="ri-filter-3-line text-sm" />
              </div>
              <span className="text-sm font-semibold text-syngh-text">Report Filters</span>
            </div>
            <button
              onClick={() => setFiltersExpanded(!filtersExpanded)}
              className="syngh-btn-sm px-3 py-1.5 flex items-center gap-1.5"
            >
              {filtersExpanded ? <i className="ri-arrow-up-s-line text-sm" /> : <i className="ri-arrow-down-s-line text-sm" />}
              {filtersExpanded ? "Collapse" : "Expand"}
            </button>
          </div>

          {/* Always visible: Date range + Branch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-3">
            <div>
              <label className="block text-xs text-syngh-textMuted mb-1.5">From Date</label>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" />
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted mb-1.5">To Date</label>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm" />
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted mb-1.5">Branch</label>
              <select value={branch} onChange={(e) => setBranch(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                <option value="">All Branches</option>
                <option>Makati Main</option>
                <option>Quezon City</option>
                <option>Pasig</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted mb-1.5">Sale Type</label>
              <select value={salesType} onChange={(e) => setSalesType(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                <option value="">All Types</option>
                <option>New Membership</option>
                <option>Renewal</option>
                <option>Upgrade</option>
                <option>Add-on</option>
                <option>PT Package</option>
                <option>GroupX</option>
                <option>POS / Cafe</option>
                <option>Transfer Fee</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted mb-1.5">Payment Mode</label>
              <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                <option value="">All Modes</option>
                <option>Cash</option>
                <option>GCash</option>
                <option>Maya</option>
                <option>Card</option>
                <option>Bank Transfer</option>
                <option>Cheque</option>
                <option>Installment</option>
              </select>
            </div>
          </div>

          {/* Expandable filters */}
          {filtersExpanded && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3 pt-3 border-t border-syngh-border">
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1.5">Plan Type</label>
                <select value={planType} onChange={(e) => setPlanType(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  <option value="">All Plans</option>
                  <option>Basic</option>
                  <option>Standard</option>
                  <option>Premium</option>
                  <option>VIP</option>
                  <option>PT Subscription</option>
                  <option>GroupX</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1.5">Staff / User</label>
                <select value={staffUser} onChange={(e) => setStaffUser(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  <option value="">All Staff</option>
                  <option>Jenny Santos</option>
                  <option>Carlos Reyes</option>
                  <option>Coach Mark</option>
                  <option>Coach Lisa</option>
                  <option>Marco Garcia</option>
                  <option>Anna Lim</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1.5">Member Status</label>
                <select value={memberStatus} onChange={(e) => setMemberStatus(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  <option value="">All Statuses</option>
                  <option>Active</option>
                  <option>Expired</option>
                  <option>Expiring Soon</option>
                  <option>Blocked</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1.5">Lead Source</label>
                <select value={leadSource} onChange={(e) => setLeadSource(e.target.value)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                  <option value="">All Sources</option>
                  <option>Facebook</option>
                  <option>Instagram</option>
                  <option>Google</option>
                  <option>Walk-in</option>
                  <option>Referral</option>
                  <option>Website</option>
                  <option>TikTok</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button className="syngh-btn-primary flex items-center gap-2 px-5 py-2.5 text-sm whitespace-nowrap">
              <i className="ri-filter-3-line" /> Generate Report
            </button>
            <button
              onClick={() => {
                setDateFrom("2026-05-01");
                setDateTo("2026-05-31");
                setBranch("");
                setPlanType("");
                setPaymentMode("");
                setSalesType("");
                setStaffUser("");
                setMemberStatus("");
                setLeadSource("");
              }}
              className="flex items-center gap-2 px-4 py-2.5 text-sm text-syngh-textMuted border border-syngh-border rounded-xl hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-close-line" /> Clear
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="overflow-x-auto pb-1">
          <div className="flex gap-2 min-w-max">
            {salesReportTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`syngh-tab flex items-center gap-2 px-4 py-2.5 text-sm whitespace-nowrap ${activeTab === tab.id ? "active" : ""}`}
              >
                <i className={`${tab.icon} text-sm`} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="syngh-animate-fadeInUp">
          {renderTab()}
        </div>
      </div>
    </GymOwnerLayout>
  );
}