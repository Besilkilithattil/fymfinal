import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import DietDashboardTab from "@/pages/gym-owner/diet-plans/components/DietDashboardTab";
import DietLibraryTab from "@/pages/gym-owner/diet-plans/components/DietLibraryTab";
import ActiveDietAssignmentsTab from "@/pages/gym-owner/diet-plans/components/ActiveDietAssignmentsTab";
import MemberFoodLogsTab from "@/pages/gym-owner/diet-plans/components/MemberFoodLogsTab";
import DietProgressTab from "@/pages/gym-owner/diet-plans/components/DietProgressTab";
import FoodLibraryTab from "@/pages/gym-owner/diet-plans/components/FoodLibraryTab";
import DietCategoriesTab from "@/pages/gym-owner/diet-plans/components/DietCategoriesTab";
import DietReviewsTab from "@/pages/gym-owner/diet-plans/components/DietReviewsTab";
import CreateDietPlanModal from "@/pages/gym-owner/diet-plans/components/CreateDietPlanModal";
import AssignDietModal from "@/pages/gym-owner/diet-plans/components/AssignDietModal";
import DietPlanDetailModal from "@/pages/gym-owner/diet-plans/components/DietPlanDetailModal";
import DietTrainerReviewModal from "@/pages/gym-owner/diet-plans/components/DietTrainerReviewModal";
import DietBeforeAfterModal from "@/pages/gym-owner/diet-plans/components/DietBeforeAfterModal";
import {
  dietPlans,
  activeDietAssignments,
  beforeAfterDietResults,
} from "@/mocks/dietPlans";

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: "ri-dashboard-line" },
  { id: "library", label: "Diet Plan Library", icon: "ri-file-list-3-line" },
  { id: "create", label: "Create Diet Plan", icon: "ri-add-circle-line" },
  { id: "assign", label: "Assign Diet Plan", icon: "ri-user-add-line" },
  { id: "assignments", label: "Active Assignments", icon: "ri-calendar-check-line" },
  { id: "foodlogs", label: "Member Food Logs", icon: "ri-book-2-line" },
  { id: "progress", label: "Progress & Results", icon: "ri-line-chart-line" },
  { id: "foodlibrary", label: "Food Library", icon: "ri-restaurant-line" },
  { id: "categories", label: "Diet Categories", icon: "ri-folder-line" },
  { id: "reviews", label: "Reviews", icon: "ri-star-line" },
];

export default function DietPlansPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showPlanDetail, setShowPlanDetail] = useState(false);
  const [showTrainerReview, setShowTrainerReview] = useState(false);
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);
  const [toast, setToast] = useState("");

  const [selectedPlan, setSelectedPlan] = useState<typeof dietPlans[0] | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<typeof activeDietAssignments[0] | null>(null);
  const [selectedResult, setSelectedResult] = useState<typeof beforeAfterDietResults[0] | null>(null);

  const showToastMsg = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const handleViewPlan = (plan: typeof dietPlans[0]) => {
    setSelectedPlan(plan);
    setShowPlanDetail(true);
  };

  const handleAssignPlan = (plan: typeof dietPlans[0] | null = null) => {
    setSelectedPlan(plan);
    setShowAssignModal(true);
  };

  const handleReviewDiet = (item: typeof activeDietAssignments[0]) => {
    setSelectedAssignment(item);
    setShowTrainerReview(true);
  };

  const headerActions = (
    <div className="flex gap-2">
      <button
        onClick={() => setShowCreateModal(true)}
        className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all whitespace-nowrap"
      >
        <i className="ri-add-line" />
        Create Plan
      </button>
      <button
        onClick={() => handleAssignPlan()}
        className="flex items-center gap-2 px-4 py-2 bg-syngh-success/10 text-syngh-success border border-syngh-success/20 rounded-lg text-sm font-medium hover:bg-syngh-success/20 transition-all whitespace-nowrap"
      >
        <i className="ri-user-add-line" />
        Assign
      </button>
    </div>
  );

  return (
    <GymOwnerLayout title="Diet Plans" subtitle="Create, manage, and assign nutrition plans" headerActions={headerActions}>
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-lg text-sm text-gray-900 animate-in slide-in-from-right duration-300">
          <i className="ri-check-line text-green-500" />
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === "create") {
                  setShowCreateModal(true);
                } else if (tab.id === "assign") {
                  handleAssignPlan();
                } else {
                  setActiveTab(tab.id);
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-all whitespace-nowrap ${
                activeTab === tab.id && tab.id !== "create" && tab.id !== "assign"
                  ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/40"
                  : "text-syngh-textMuted border-syngh-border hover:text-white hover:border-syngh-textMuted"
              }`}
            >
              <i className={`${tab.icon} text-sm`} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "dashboard" && (
          <DietDashboardTab
            onViewPlan={(id) => {
              const plan = dietPlans.find((p) => p.id === id);
              if (plan) handleViewPlan(plan);
            }}
            onViewReports={() => setActiveTab("reviews")}
          />
        )}
        {activeTab === "library" && (
          <DietLibraryTab
            onViewPlan={handleViewPlan}
            onAssignPlan={handleAssignPlan}
            onCreatePlan={() => setShowCreateModal(true)}
          />
        )}
        {activeTab === "assignments" && (
          <ActiveDietAssignmentsTab
            onReviewDiet={handleReviewDiet}
          />
        )}
        {activeTab === "foodlogs" && (
          <MemberFoodLogsTab />
        )}
        {activeTab === "progress" && (
          <DietProgressTab
            onViewProgress={() => {}}
            onReviewDiet={handleReviewDiet}
          />
        )}
        {activeTab === "foodlibrary" && (
          <FoodLibraryTab onAddFood={() => showToastMsg("Add Food feature coming soon")} />
        )}
        {activeTab === "categories" && <DietCategoriesTab />}
        {activeTab === "reviews" && (
          <DietReviewsTab
            onViewBeforeAfter={(r) => { setSelectedResult(r); setShowBeforeAfter(true); }}
          />
        )}
      </div>

      {/* Modals */}
      <CreateDietPlanModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSave={() => { showToastMsg("Diet plan created successfully!"); }}
      />

      <AssignDietModal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        preselectedPlan={selectedPlan}
        onAssign={() => { showToastMsg("Diet plan assigned successfully!"); }}
      />

      {showPlanDetail && selectedPlan && (
        <DietPlanDetailModal
          plan={selectedPlan}
          onClose={() => setShowPlanDetail(false)}
          onAssign={() => { setShowPlanDetail(false); handleAssignPlan(selectedPlan); }}
        />
      )}

      {showTrainerReview && selectedAssignment && (
        <DietTrainerReviewModal
          assignment={selectedAssignment}
          onClose={() => setShowTrainerReview(false)}
          onSave={() => { showToastMsg("Diet review saved successfully!"); }}
        />
      )}

      {showBeforeAfter && selectedResult && (
        <DietBeforeAfterModal result={selectedResult} onClose={() => setShowBeforeAfter(false)} />
      )}
    </GymOwnerLayout>
  );
}