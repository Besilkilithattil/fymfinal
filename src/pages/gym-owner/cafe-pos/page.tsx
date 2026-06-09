import { useState, useCallback } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { posDashboardStats, notifications } from "@/mocks/posInventory";
import POSCounterTab from "./components/POSCounterTab";
import OnlineOrdersTab from "./components/OnlineOrdersTab";
import OrderQueueTab from "./components/OrderQueueTab";
import OrderHistoryTab from "./components/OrderHistoryTab";
import InvoicesTab from "./components/InvoicesTab";
import DiscountsTab from "./components/DiscountsTab";
import ProductsTab from "./components/ProductsTab";
import InventoryTab from "./components/InventoryTab";
import ReportsTab from "./components/ReportsTab";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const tabs = [
  { id: "pos", label: "POS Counter", icon: "ri-store-line" },
  { id: "online", label: "Online Orders", icon: "ri-smartphone-line" },
  { id: "queue", label: "Order Queue", icon: "ri-loader-4-line" },
  { id: "history", label: "Order History", icon: "ri-history-line" },
  { id: "invoices", label: "Invoices", icon: "ri-file-list-line" },
  { id: "discounts", label: "Discounts", icon: "ri-coupon-line" },
  { id: "products", label: "Products", icon: "ri-shopping-bag-line" },
  { id: "inventory", label: "Inventory", icon: "ri-archive-line" },
  { id: "reports", label: "Reports", icon: "ri-bar-chart-line" },
];

export default function CafePosPage() {
  const [activeTab, setActiveTab] = useState("pos");
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifs, setNotifs] = useState(notifications);
  const stats = posDashboardStats;

  const handleCheckoutComplete = useCallback(() => {
    // Checkout completed - could update stats here
  }, []);

  const handleShowOrderDetail = useCallback(() => {
    // Show order detail
  }, []);

  const clearNotification = (id: number) => {
    setNotifs((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <GymOwnerLayout
      title="Cafe POS"
      subtitle="Point of Sale for cafe and store"
      headerActions={
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="syngh-topbar-icon relative"
            >
              <i className="ri-notification-3-line text-base" />
              {notifs.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-syngh-danger text-white text-[10px] font-bold rounded-full">
                  {notifs.length}
                </span>
              )}
            </button>
            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 syngh-modal z-50 p-0 overflow-hidden">
                <div className="px-4 py-3 border-b border-syngh-border flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-syngh-text">Notifications</h3>
                  <button onClick={() => setNotifs([])} className="text-xs text-syngh-textMuted hover:text-syngh-gold">
                    Clear All
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifs.length === 0 ? (
                    <div className="text-center py-6">
                      <i className="ri-inbox-line text-2xl text-syngh-textDark mb-2" />
                      <p className="text-xs text-syngh-textMuted">No notifications</p>
                    </div>
                  ) : (
                    notifs.map((n) => (
                      <div key={n.id} className="px-4 py-3 border-b border-syngh-border/50 hover:bg-syngh-bg transition-colors">
                        <div className="flex items-start gap-2">
                          <div className={`w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 ${n.type === "success" ? "bg-syngh-success/10 text-syngh-success" : n.type === "danger" ? "bg-syngh-danger/10 text-syngh-danger" : n.type === "warning" ? "bg-syngh-warning/10 text-syngh-warning" : "bg-syngh-info/10 text-syngh-info"}`}>
                            <i className={`${n.type === "success" ? "ri-check-line" : n.type === "danger" ? "ri-close-line" : n.type === "warning" ? "ri-alert-line" : "ri-information-line"} text-sm`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-syngh-text">{n.title}</p>
                            <p className="text-xs text-syngh-textMuted">{n.message}</p>
                            <p className="text-[10px] text-syngh-textDark mt-1">{n.time}</p>
                          </div>
                          <button onClick={() => clearNotification(n.id)} className="w-5 h-5 flex items-center justify-center text-syngh-textDark hover:text-syngh-danger flex-shrink-0">
                            <i className="ri-close-line text-xs" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          <span className="text-sm text-syngh-textMuted">{new Date().toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" })}</span>
          <span className="text-sm text-syngh-gold font-medium">{new Date().toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      }
    >
      <div className="flex flex-col gap-4 min-h-0 h-full">
        {/* Dashboard Stats - Only show on POS Counter tab */}
        {activeTab === "pos" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 syngh-stagger">
            <DashboardCard title="Today Sales" value={formatPeso(stats.totalSales)} icon="ri-money-cny-circle-line" color="gold" />
            <DashboardCard title="Transactions" value={stats.totalTransactions} icon="ri-file-list-3-line" color="info" />
            <DashboardCard title="Online Orders" value={stats.pendingOnlineOrders} icon="ri-smartphone-line" color="warning" />
            <DashboardCard title="Ready for Pickup" value={stats.readyForPickup} icon="ri-notification-3-line" color="success" />
            <DashboardCard title="Low Stock Items" value={stats.lowStockItems} icon="ri-error-warning-line" color="danger" />
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`syngh-tab ${activeTab === tab.id ? "active" : ""} px-3 py-2 text-xs flex items-center gap-2`}
            >
              <span className="w-4 h-4 flex items-center justify-center"><i className={`${tab.icon} text-sm`} /></span>
              {tab.label}
              {tab.id === "online" && stats.pendingOnlineOrders > 0 && (
                <span className="w-5 h-5 flex items-center justify-center bg-syngh-danger text-white text-[10px] font-bold rounded-full ml-1">
                  {stats.pendingOnlineOrders}
                </span>
              )}
              {tab.id === "queue" && stats.preparingOrders > 0 && (
                <span className="w-5 h-5 flex items-center justify-center bg-syngh-warning text-white text-[10px] font-bold rounded-full ml-1">
                  {stats.preparingOrders}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 min-h-0 overflow-hidden">
          {activeTab === "pos" && <POSCounterTab onCheckoutComplete={handleCheckoutComplete} onShowOrderDetail={handleShowOrderDetail} />}
          {activeTab === "online" && <OnlineOrdersTab />}
          {activeTab === "queue" && <OrderQueueTab />}
          {activeTab === "history" && <OrderHistoryTab />}
          {activeTab === "invoices" && <InvoicesTab />}
          {activeTab === "discounts" && <DiscountsTab />}
          {activeTab === "products" && <ProductsTab />}
          {activeTab === "inventory" && <InventoryTab />}
          {activeTab === "reports" && <ReportsTab />}
        </div>
      </div>

      {/* Click outside to close notifications */}
      {showNotifications && (
        <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
      )}
    </GymOwnerLayout>
  );
}