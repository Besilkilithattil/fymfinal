import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import DashboardTab from "@/pages/gym-owner/workout-plans/components/DashboardTab";
import PlanLibraryTab from "@/pages/gym-owner/workout-plans/components/PlanLibraryTab";
import CreatePlanModal from "@/pages/gym-owner/workout-plans/components/CreatePlanModal";
import AssignPlanModal from "@/pages/gym-owner/workout-plans/components/AssignPlanModal";
import ActiveAssignmentsTab from "@/pages/gym-owner/workout-plans/components/ActiveAssignmentsTab";
import MemberProgressTab from "@/pages/gym-owner/workout-plans/components/MemberProgressTab";
import ExerciseLibraryTab from "@/pages/gym-owner/workout-plans/components/ExerciseLibraryTab";
import CategoriesTab from "@/pages/gym-owner/workout-plans/components/CategoriesTab";
import ReviewsResultsTab from "@/pages/gym-owner/workout-plans/components/ReviewsResultsTab";
import PlanDetailModal from "@/pages/gym-owner/workout-plans/components/PlanDetailModal";
import TrainerReviewModal from "@/pages/gym-owner/workout-plans/components/TrainerReviewModal";
import BeforeAfterModal from "@/pages/gym-owner/workout-plans/components/BeforeAfterModal";
import {
  workoutPlans,
  exerciseLibrary,
  activeAssignments,
  memberProgress,
  beforeAfterResults,
} from "@/mocks/workoutPlans";

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: "ri-dashboard-line" },
  { id: "library", label: "Plan Library", icon: "ri-file-list-3-line" },
  { id: "create", label: "Create Plan", icon: "ri-add-circle-line" },
  { id: "assign", label: "Assign Plan", icon: "ri-user-add-line" },
  { id: "assignments", label: "Active Assignments", icon: "ri-calendar-check-line" },
  { id: "progress", label: "Member Progress", icon: "ri-line-chart-line" },
  { id: "exercises", label: "Exercise Library", icon: "ri-heart-pulse-line" },
  { id: "categories", label: "Categories", icon: "ri-folder-line" },
  { id: "reviews", label: "Reviews & Results", icon: "ri-star-line" },
];

export default function WorkoutPlansPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showPlanDetail, setShowPlanDetail] = useState(false);
  const [showTrainerReview, setShowTrainerReview] = useState(false);
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState<typeof workoutPlans[0] | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<typeof activeAssignments[0] | null>(null);
  const [selectedProgress, setSelectedProgress] = useState<typeof memberProgress[0] | null>(null);
  const [selectedResult, setSelectedResult] = useState<typeof beforeAfterResults[0] | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<typeof exerciseLibrary[0] | null>(null);

  const handleViewPlan = (plan: typeof workoutPlans[0]) => {
    setSelectedPlan(plan);
    setShowPlanDetail(true);
  };

  const handleAssignPlan = (plan: typeof workoutPlans[0] | null = null) => {
    setSelectedPlan(plan);
    setShowAssignModal(true);
  };

  const handleReviewWorkout = (item: typeof activeAssignments[0] | typeof memberProgress[0]) => {
    setSelectedAssignment({
      ...item,
      status: (item as typeof activeAssignments[0]).status || "Active",
      completionPercent: (item as typeof activeAssignments[0]).completionPercent || (item as typeof memberProgress[0]).completion,
      workoutsCompleted: (item as typeof activeAssignments[0]).workoutsCompleted,
      totalWorkouts: (item as typeof activeAssignments[0]).totalWorkouts,
      lastWorkout: (item as typeof activeAssignments[0]).lastWorkout,
      nextReview: (item as typeof activeAssignments[0]).nextReview || "-",
      memberPhoto: (item as typeof activeAssignments[0]).memberPhoto || "",
      beforeMeasurement: (item as typeof activeAssignments[0]).beforeMeasurement ?? true,
      progressPhoto: (item as typeof activeAssignments[0]).progressPhoto ?? true,
      appAccess: (item as typeof activeAssignments[0]).appAccess ?? true,
      trainerReview: (item as typeof activeAssignments[0]).trainerReview ?? true,
      goalTarget: (item as typeof activeAssignments[0]).goalTarget || "",
      startDate: item.startDate,
      endDate: item.endDate,
    });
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
    <GymOwnerLayout title="Workout Plans" subtitle="Create, manage, and assign workout plans" headerActions={headerActions}>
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
          <DashboardTab
            onViewPlan={(id) => {
              const plan = workoutPlans.find((p) => p.id === id);
              if (plan) handleViewPlan(plan);
            }}
            onViewMember={() => {}}
            onViewReports={() => setActiveTab("reviews")}
          />
        )}
        {activeTab === "library" && (
          <PlanLibraryTab
            onViewPlan={handleViewPlan}
            onAssignPlan={handleAssignPlan}
            onCreatePlan={() => setShowCreateModal(true)}
          />
        )}
        {activeTab === "assignments" && (
          <ActiveAssignmentsTab
            onViewAssignment={(a) => setSelectedAssignment(a)}
            onReviewWorkout={handleReviewWorkout}
          />
        )}
        {activeTab === "progress" && (
          <MemberProgressTab
            onViewProgress={(p) => setSelectedProgress(p)}
            onReviewWorkout={handleReviewWorkout}
          />
        )}
        {activeTab === "exercises" && (
          <ExerciseLibraryTab onViewExercise={(e) => setSelectedExercise(e)} />
        )}
        {activeTab === "categories" && <CategoriesTab />}
        {activeTab === "reviews" && (
          <ReviewsResultsTab onViewBeforeAfter={(r) => { setSelectedResult(r); setShowBeforeAfter(true); }} />
        )}
      </div>

      {/* Modals */}
      <CreatePlanModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSave={() => {}}
      />

      <AssignPlanModal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        preselectedPlan={selectedPlan}
        onAssign={() => {}}
      />

      {showPlanDetail && selectedPlan && (
        <PlanDetailModal
          plan={selectedPlan}
          onClose={() => setShowPlanDetail(false)}
          onAssign={() => { setShowPlanDetail(false); handleAssignPlan(selectedPlan); }}
        />
      )}

      {showTrainerReview && selectedAssignment && (
        <TrainerReviewModal
          assignment={selectedAssignment}
          onClose={() => setShowTrainerReview(false)}
          onSave={() => {}}
        />
      )}

      {showBeforeAfter && selectedResult && (
        <BeforeAfterModal result={selectedResult} onClose={() => setShowBeforeAfter(false)} />
      )}
    </GymOwnerLayout>
  );
}