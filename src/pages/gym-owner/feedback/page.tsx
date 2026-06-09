import { useState, useMemo } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import ExportActions from "@/components/feature/ExportActions";
import { KpiCard } from "@/components/feature/DashboardComponents";
import { feedbackData } from "@/mocks/feedback";
import type { FeedbackItem } from "@/mocks/feedback";
import FeedbackTable from "./components/FeedbackTable";
import FeedbackAnalytics from "./components/FeedbackAnalytics";
import FeedbackModals from "./components/FeedbackModals";

const tabs = [
  { key: "all", label: "All Feedback", count: 30 },
  { key: "member", label: "Member Feedback", count: 22 },
  { key: "trainer", label: "Trainer Feedback", count: 5 },
  { key: "class", label: "Class Feedback", count: 6 },
  { key: "product", label: "Product Feedback", count: 4 },
  { key: "complaints", label: "Complaints", count: 8 },
  { key: "resolved", label: "Resolved", count: 10 },
  { key: "analytics", label: "Feedback Analytics", count: 0 },
];

export default function FeedbackPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [showView, setShowView] = useState(false);
  const [showReply, setShowReply] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showResolve, setShowResolve] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [items, setItems] = useState<FeedbackItem[]>(feedbackData);

  const filtered = useMemo(() => {
    return items.filter((f) => {
      const matchesSearch =
        f.member.toLowerCase().includes(search.toLowerCase()) ||
        f.message.toLowerCase().includes(search.toLowerCase()) ||
        f.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "All" || f.category === categoryFilter;
      const matchesStatus = statusFilter === "All" || f.status === statusFilter;
      const matchesPriority = priorityFilter === "All" || f.priority === priorityFilter;

      let matchesTab = true;
      if (activeTab === "member") matchesTab = f.source === "Member";
      else if (activeTab === "trainer") matchesTab = f.source === "Trainer";
      else if (activeTab === "class") matchesTab = f.category === "Class";
      else if (activeTab === "product") matchesTab = f.category === "Cafe / Products";
      else if (activeTab === "complaints") matchesTab = f.rating <= 3;
      else if (activeTab === "resolved") matchesTab = f.status === "Resolved";
      else if (activeTab === "analytics") matchesTab = false;

      return matchesSearch && matchesCategory && matchesStatus && matchesPriority && matchesTab;
    });
  }, [items, search, categoryFilter, statusFilter, priorityFilter, activeTab]);

  const stats = useMemo(() => {
    const total = items.length;
    const avgRating = (items.reduce((sum, f) => sum + f.rating, 0) / total).toFixed(1);
    const openComplaints = items.filter((f) => f.rating <= 3 && f.status !== "Resolved" && f.status !== "Closed").length;
    const resolved = items.filter((f) => f.status === "Resolved").length;
    const positive = items.filter((f) => f.rating >= 4).length;
    return { total, avgRating, openComplaints, resolved, positive };
  }, [items]);

  const updateItem = (id: number, updates: Partial<FeedbackItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const headerActions = (
    <button onClick={() => setShowAdd(true)} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
      <i className="ri-add-line" />
      Add Feedback
    </button>
  );

  return (
    <GymOwnerLayout title="Feedback" subtitle="Manage member feedback, complaints, and suggestions" headerActions={headerActions}>
      <div className="space-y-6">
        {/* Dashboard Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 syngh-stagger">
          <KpiCard title="Total Feedback" value={stats.total} icon="ri-feedback-line" color="gold" sparkline={[20, 25, 22, 30, 28, 32, 27, 35, 30, 38, 35, 40]} />
          <KpiCard title="Average Rating" value={stats.avgRating} icon="ri-star-line" color="gold" sparkline={[3.2, 3.5, 3.4, 3.8, 3.6, 3.9, 3.7, 4.0, 3.8, 4.1, 3.9, 4.2]} />
          <KpiCard title="Open Complaints" value={stats.openComplaints} icon="ri-alert-line" color="danger" sparkline={[8, 10, 7, 12, 9, 11, 8, 14, 10, 13, 9, 12]} />
          <KpiCard title="Resolved Issues" value={stats.resolved} icon="ri-check-double-line" color="success" sparkline={[5, 7, 6, 9, 8, 10, 7, 12, 10, 13, 11, 14]} />
          <KpiCard title="Positive Feedback" value={stats.positive} icon="ri-emotion-happy-line" color="success" sparkline={[12, 14, 13, 16, 15, 18, 14, 20, 17, 22, 19, 24]} />
        </div>

        {/* Tabs */}
        <div className="syngh-card-elevated p-1.5">
          <div className="flex flex-wrap gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`syngh-tab flex items-center gap-2 px-4 py-2 ${activeTab === tab.key ? "active" : ""}`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? "bg-syngh-gold/20 text-syngh-gold" : "bg-syngh-bg text-syngh-text-dark"}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        {activeTab !== "analytics" && (
          <div className="syngh-filter-bar">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-text-dark">
                    <i className="ri-search-line text-sm" />
                  </span>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search feedback..."
                    className="syngh-input-3d pl-9 pr-4 py-2 w-full sm:w-64"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="syngh-input-3d px-3 py-2"
                >
                  <option value="All">All Categories</option>
                  <option>Gym Experience</option>
                  <option>Trainer</option>
                  <option>Class</option>
                  <option>Cleanliness</option>
                  <option>Equipment</option>
                  <option>Cafe / Products</option>
                  <option>Billing</option>
                  <option>App / System</option>
                  <option>Complaint</option>
                  <option>Suggestion</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="syngh-input-3d px-3 py-2"
                >
                  <option value="All">All Status</option>
                  <option>New</option>
                  <option>In Review</option>
                  <option>Resolved</option>
                  <option>Closed</option>
                </select>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="syngh-input-3d px-3 py-2"
                >
                  <option value="All">All Priority</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
              <ExportActions
                moduleName="Feedback"
                recordName="Feedback Report"
                data={filtered as unknown as Record<string, unknown>[]}
                fileName="feedback_report"
                variant="btn"
              />
            </div>
          </div>
        )}

        {/* Content */}
        {activeTab === "analytics" ? (
          <FeedbackAnalytics />
        ) : (
          <FeedbackTable
            data={filtered}
            onView={(f) => { setSelectedFeedback(f); setShowView(true); }}
            onReply={(f) => { setSelectedFeedback(f); setShowReply(true); }}
            onAssign={(f) => { setSelectedFeedback(f); setShowAssign(true); }}
            onResolve={(f) => { setSelectedFeedback(f); setShowResolve(true); }}
            onTicket={(f) => { setSelectedFeedback(f); setShowTicket(true); }}
          />
        )}
      </div>

      <FeedbackModals
        selected={selectedFeedback}
        showView={showView}
        showReply={showReply}
        showAssign={showAssign}
        showResolve={showResolve}
        showTicket={showTicket}
        showAdd={showAdd}
        onCloseView={() => setShowView(false)}
        onCloseReply={() => setShowReply(false)}
        onCloseAssign={() => setShowAssign(false)}
        onCloseResolve={() => setShowResolve(false)}
        onCloseTicket={() => setShowTicket(false)}
        onCloseAdd={() => setShowAdd(false)}
        onSendReply={() => {
          if (selectedFeedback) {
            updateItem(selectedFeedback.id, { reply: "Reply sent", status: "In Review" });
          }
          setShowReply(false);
          setShowView(false);
        }}
        onAssign={() => {
          if (selectedFeedback) {
            updateItem(selectedFeedback.id, { status: "In Review" });
          }
          setShowAssign(false);
        }}
        onResolve={() => {
          if (selectedFeedback) {
            updateItem(selectedFeedback.id, { status: "Resolved" });
          }
          setShowResolve(false);
        }}
        onCreateTicket={() => {
          if (selectedFeedback) {
            updateItem(selectedFeedback.id, { ticketId: selectedFeedback.ticketId || `TKT-${String(selectedFeedback.id).padStart(3, "0")}` });
          }
          setShowTicket(false);
        }}
        onAddFeedback={() => {
          setShowAdd(false);
        }}
      />
    </GymOwnerLayout>
  );
}