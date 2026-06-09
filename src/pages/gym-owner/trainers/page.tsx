import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import ExportActions from "@/components/feature/ExportActions";
import { supabase } from "@/lib/supabase";
import {
  trainerList,
  staffAttendance as rawAttendance,
  trainerPerformance,
  trainerReviews,
} from "@/mocks/classesTrainersWorkoutEvents";
import { trainerPTSessions, trainerPTPerformance } from "@/mocks/addons";
import {
  staffListFull,
  staffDocuments,
  staffSalaryHistory,
  staffCommissionHistory,
  staffActivityLogs,
  staffNotes,
  staffPerformanceSummary,
  staffReportsData,
  type StaffRecord,
} from "@/mocks/staffData";
import AddStaffModal from "@/pages/gym-owner/trainers/components/AddStaffModal";
import StaffProfileModal from "@/pages/gym-owner/trainers/components/StaffProfileModal";

const tabs = ["Staff List", "Trainer List", "Add Staff", "Attendance", "Performance", "Commission", "Salary", "Documents", "Reports"];

const formatPeso = (v: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(v);

const roleColorMap: Record<string, string> = {
  "Gym Owner": "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20",
  Owner: "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20",
  Manager: "bg-syngh-info/10 text-syngh-info border-syngh-info/20",
  "Sales Manager": "bg-syngh-info/10 text-syngh-info border-syngh-info/20",
  Receptionist: "bg-syngh-success/10 text-syngh-success border-syngh-success/20",
  Trainer: "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
  Nutritionist: "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
  "Cafe Staff": "bg-pink-500/10 text-pink-400 border-pink-500/20",
  Accountant: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
  Cleaner: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
  "Support Staff": "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
  Maintenance: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
  Security: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
};

export default function TrainersStaffPage() {
  const [activeTab, setActiveTab] = useState("Staff List");
  const [search, setSearch] = useState("");
  const [attendanceDateFilter, setAttendanceDateFilter] = useState("Today");
  const [attendanceCustomDate, setAttendanceCustomDate] = useState("2026-05-30");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffRecord | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<typeof trainerList[0] | null>(null);
  const [showTrainerProfile, setShowTrainerProfile] = useState(false);
  const [trainerProfileTab, setTrainerProfileTab] = useState("Overview");
  const [staffData, setStaffData] = useState<StaffRecord[]>([...staffListFull]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState("");
  const [showConfirmSave, setShowConfirmSave] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffRecord | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusTargetStaff, setStatusTargetStaff] = useState<StaffRecord | null>(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [statusError, setStatusError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetStaff, setDeleteTargetStaff] = useState<StaffRecord | null>(null);
  const [deleteConfirmPassword, setDeleteConfirmPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [authRole, setAuthRole] = useState<string>("");
  const [authEmail, setAuthEmail] = useState<string>("");
  const isSaving = useRef(false);

  const currentUser = staffData.find((s) => s.role === "Gym Owner" || s.role === "Owner");
  const canEdit = authRole === "gym_owner" || authRole === "super_admin" || currentUser?.role === "Gym Owner" || currentUser?.role === "Owner" || currentUser?.role === "Manager";

  const handleToggleStatus = (staff: StaffRecord) => {
    if (!canEdit) return;
    setStatusTargetStaff(staff);
    setConfirmPassword("");
    setStatusError("");
    setShowStatusModal(true);
  };

  const handleDeleteStaff = (staff: StaffRecord) => {
    if (!canEdit) return;
    setDeleteTargetStaff(staff);
    setDeleteConfirmPassword("");
    setDeleteError("");
    setShowDeleteModal(true);
  };

  const confirmDeleteStaff = async () => {
    if (!deleteTargetStaff) return;
    if (!deleteConfirmPassword.trim()) {
      setDeleteError("Please enter your password to confirm.");
      return;
    }
    // Verify against actual Supabase auth
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: deleteConfirmPassword.trim(),
    });
    if (signInError) {
      setDeleteError("Incorrect password. Please try again.");
      return;
    }
    try {
      const { error } = await supabase
        .from("staff")
        .delete()
        .eq("id", deleteTargetStaff.id);
      if (error) throw error;
      await fetchStaff();
      setShowDeleteModal(false);
      setDeleteTargetStaff(null);
      setDeleteConfirmPassword("");
      setDeleteError("");
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete staff");
    }
  };

  const confirmToggleStatus = () => {
    handleToggleStatusDb();
  };

  // ── Supabase persistence ──────────────────────────────────────────────────
  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      setDbError("");
      const { data, error } = await supabase
        .from("staff")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const mapped: StaffRecord[] = data.map((s: any) => ({
          id: s.id,
          staffId: s.staff_id,
          name: s.name,
          mobile: s.mobile || "",
          email: s.email || "",
          gender: s.gender || "Male",
          dob: s.dob || "",
          address: s.address || "",
          emergencyContact: s.emergency_contact || "",
          social: typeof s.social === "object" && s.social ? s.social : { facebook: "", instagram: "", tiktok: "", youtube: "" },
          photo: s.photo || (s.name || "ST").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase(),
          staffType: s.staff_type || "Full Time",
          role: s.role,
          assignedGym: s.assigned_gym || "",
          assignedBranch: s.assigned_branch || "",
          joiningDate: s.joining_date || "",
          employmentStatus: s.employment_status || "Active",
          department: s.department || "",
          specialization: s.specialization || "",
          username: s.username || "",
          hasLogin: s.has_login || false,
          forcePasswordChange: s.force_password_change !== false,
          permissions: typeof s.permissions === "object" && s.permissions ? s.permissions : {},
          salaryType: s.salary_type || "Fixed + Commission",
          fixedSalary: Number(s.fixed_salary) || 0,
          commissionType: s.commission_type || "Percentage",
          commissionRate: Number(s.commission_rate) || 0,
          commissionBasedOn: Array.isArray(s.commission_based_on) ? s.commission_based_on : [],
          targetRule: s.target_rule || "No Target",
          targetAmount: Number(s.target_amount) || 0,
          targetCount: s.target_count || 0,
          targetCommissionRate: Number(s.target_commission_rate) || 0,
          payoutCycle: s.payout_cycle || "Monthly",
          status: s.status || "Active",
          lastLogin: s.last_login || "",
          loginStatus: s.login_status || "No Login",
          loginIp: s.login_ip || "",
          device: s.device || "",
          user_id: s.user_id || null,
        }));
        setStaffData(mapped);
      } else {
        setStaffData([]);
      }
    } catch (err: any) {
      setDbError(err.message || "Failed to load staff from database");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSaveStaff = useCallback(async (formData: Record<string, unknown>) => {
    if (isSaving.current) return;
    isSaving.current = true;
    try {
      setDbError("");
      const isEditing = !!editingStaff;
      const socialData = {
        facebook: (formData.socialFacebook as string) || "",
        instagram: (formData.socialInstagram as string) || "",
        tiktok: (formData.socialTiktok as string) || "",
        youtube: (formData.socialYoutube as string) || "",
      };

      const staffId = isEditing
        ? editingStaff.staffId
        : `STF-${Date.now().toString().slice(-6)}`;

      const name = (formData.name as string) || "ST";
      const photo = name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();
      const hasLogin = formData.hasLogin as boolean;
      const createPassword = formData.createPassword as string;
      // Get gym_id from session (set during gym owner login)
      const storedGym = sessionStorage.getItem("gymOwnerGym");
      let gymId = "";
      if (storedGym) {
        try { gymId = JSON.parse(storedGym).id || ""; } catch { /* ignore */ }
      }
      // Fallback: get from auth profile
      if (!gymId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase.from("profiles").select("gym_id").eq("id", user.id).maybeSingle();
          gymId = profile?.gym_id || "";
        }
      }

      const staffRow: any = {
        staff_id: staffId,
        name,
        mobile: formData.mobile,
        email: formData.email,
        gender: formData.gender,
        dob: formData.dob,
        address: formData.address,
        emergency_contact: formData.emergencyContact,
        social: socialData,
        photo,
        staff_type: formData.staffType,
        role: formData.role,
        assigned_gym: formData.assignedGym,
        assigned_branch: formData.assignedBranch,
        joining_date: formData.joiningDate,
        employment_status: formData.employmentStatus,
        department: formData.department,
        specialization: formData.specialization,
        username: formData.username,
        has_login: hasLogin,
        force_password_change: formData.forcePasswordChange,
        permissions: formData.permissions,
        salary_type: formData.salaryType,
        fixed_salary: formData.fixedSalary,
        commission_type: formData.commissionType,
        commission_rate: formData.commissionRate,
        commission_based_on: formData.commissionBasedOn,
        target_rule: formData.targetRule,
        target_amount: formData.targetAmount,
        target_count: formData.targetCount,
        target_commission_rate: formData.targetCommissionRate,
        payout_cycle: formData.payoutCycle,
        status: (formData.employmentStatus as string) === "Active" ? "Active" : "Inactive",
        last_login: "",
        login_status: hasLogin ? "Not logged in" : "No Login",
        login_ip: "",
        device: "",
        gym_id: gymId,
      };

      if (isEditing && editingStaff) {
        const { error } = await supabase.from("staff").update(staffRow).eq("id", editingStaff.id);
        if (error) throw error;

        // If login is enabled and password provided, create/update auth account
        if (hasLogin && createPassword) {
          try {
            const { data: authResult, error: authError } = await supabase.functions.invoke("create-staff-account", {
              body: {
                email: formData.email,
                password: createPassword,
                name,
                role: (formData.role as string) || "Trainer",
                gymId,
                mobile: formData.mobile,
              },
            });
            if (authError) {
              console.error("Failed to create auth account for staff:", authError);
              setDbError("Staff record saved but auth account creation failed: " + (authError.message || "Unknown") + ". Staff won't be able to log in until this is fixed.");
            } else if (authResult?.userId) {
              await supabase.from("staff").update({ user_id: authResult.userId, has_login: true }).eq("id", editingStaff.id);
            }
          } catch (authErr: any) {
            console.error("Error creating auth account:", authErr);
            setDbError("Staff record saved but auth account creation failed: " + (authErr?.message || "Unknown") + ". Try again from the staff profile.");
          }
        } else if (hasLogin && !createPassword) {
          // Login enabled but no new password — keep existing auth, just update staff table
          // If editingStaff already has user_id, no auth changes needed
        }
      } else {
        const { data: insertedRow, error } = await supabase.from("staff").insert(staffRow).select("id").single();
        if (error) throw error;

        // Create auth account if login enabled
        if (hasLogin && createPassword) {
          const newStaffId = insertedRow?.id;
          try {
            const { data: authResult, error: authError } = await supabase.functions.invoke("create-staff-account", {
              body: {
                email: formData.email,
                password: createPassword,
                name,
                role: (formData.role as string) || "Trainer",
                gymId,
                mobile: formData.mobile,
              },
            });
            if (authError) {
              console.error("Failed to create auth account for staff:", authError);
              setDbError("Staff record saved but auth account creation failed: " + (authError.message || "Unknown") + ". Staff won't be able to log in until this is fixed.");
            } else if (authResult?.userId && newStaffId) {
              await supabase.from("staff").update({ user_id: authResult.userId, has_login: true }).eq("id", newStaffId);
            }
          } catch (authErr: any) {
            console.error("Error creating auth account:", authErr);
            setDbError("Staff record saved but auth account creation failed: " + (authErr?.message || "Unknown") + ". Try again from the staff profile.");
          }
        }
      }

      await fetchStaff();
      setEditingStaff(null);
      setShowAddModal(false);
      if (activeTab === "Add Staff") setActiveTab("Staff List");
    } catch (err: any) {
      setDbError(err.message || "Failed to save staff");
    } finally {
      isSaving.current = false;
    }
  }, [editingStaff, fetchStaff, activeTab]);

  const handleToggleStatusDb = useCallback(async () => {
    if (!statusTargetStaff) return;
    if (!confirmPassword.trim()) {
      setStatusError("Please enter your password to confirm.");
      return;
    }
    // Verify against actual Supabase auth
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: confirmPassword.trim(),
    });
    if (signInError) {
      setStatusError("Incorrect password. Please try again.");
      return;
    }
    const newStatus = statusTargetStaff.status === "Active" ? "Inactive" : "Active";
    try {
      const { error } = await supabase
        .from("staff")
        .update({
          status: newStatus,
          employment_status: newStatus,
          has_login: newStatus === "Active" ? statusTargetStaff.hasLogin : false,
          login_status: newStatus === "Active" ? statusTargetStaff.loginStatus : "Locked - Inactive",
          last_login: newStatus === "Active" ? statusTargetStaff.lastLogin : "Forced logout",
        })
        .eq("id", statusTargetStaff.id);
      if (error) throw error;
      await fetchStaff();
      setShowStatusModal(false);
      setStatusTargetStaff(null);
      setConfirmPassword("");
      setStatusError("");
    } catch (err: any) {
      setStatusError(err.message || "Failed to update status");
    }
  }, [statusTargetStaff, confirmPassword, fetchStaff, authEmail]);

  useEffect(() => {
    fetchStaff();
    // Get auth user role and email for permission checks and password verification
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setAuthEmail(data.user.email || "");
        supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle().then(({ data: profile }) => {
          if (profile?.role) setAuthRole(profile.role);
        });
      }
    });
  }, [fetchStaff]);

  const totalStaff = staffData.length;
  const activeTrainers = trainerList.filter((t) => t.status === "Active").length;
  const todayAttendance = rawAttendance.filter((a) => a.status === "Present").length;
  const ptRevenue = trainerList.reduce((a, t) => a + t.ptRevenue, 0);
  const topTrainer = [...trainerList].sort((a, b) => b.ptRevenue - a.ptRevenue)[0];

  const filteredStaff = useMemo(() =>
    staffData.filter((s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.role.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.mobile.includes(search)
    ),
    [staffData, search]
  );

  const filteredTrainers = useMemo(() =>
    trainerList.filter((t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.specialization.toLowerCase().includes(search.toLowerCase())
    ),
    [search]
  );

  const filteredAttendance = useMemo(() => {
    const today = new Date("2026-05-31");
    return rawAttendance.filter((a) => {
      const matchesSearch =
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.role.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;

      const recordDate = new Date(a.date);
      if (isNaN(recordDate.getTime())) return true;

      switch (attendanceDateFilter) {
        case "Today":
          return recordDate.toDateString() === today.toDateString();
        case "Yesterday": {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          return recordDate.toDateString() === yesterday.toDateString();
        }
        case "This Week": {
          const weekStart = new Date(today);
          weekStart.setDate(weekStart.getDate() - weekStart.getDay());
          weekStart.setHours(0, 0, 0, 0);
          return recordDate >= weekStart;
        }
        case "This Month": {
          return recordDate.getMonth() === today.getMonth() && recordDate.getFullYear() === today.getFullYear();
        }
        case "Custom": {
          const custom = new Date(attendanceCustomDate);
          return recordDate.toDateString() === custom.toDateString();
        }
        default:
          return true;
      }
    });
  }, [search, attendanceDateFilter, attendanceCustomDate]);

  const headerActions = (
    <div className="flex items-center gap-2">
      <ExportActions moduleName="Staff/Trainers" recordName="Staff Report" variant="btn" />
      <button
        onClick={() => setShowAddModal(true)}
        className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm whitespace-nowrap"
      >
        <i className="ri-user-add-line" /> Add Staff
      </button>
    </div>
  );

  // ── Sales & Coach Performance Ranking ────────────────────────────────────
  const renderDashboard = () => {
    const salesStaff = staffData
      .filter((s) => s.role !== "Trainer" && s.role !== "Nutritionist")
      .map((s) => {
        const perf = staffPerformanceSummary.find((p) => p.staffId === s.staffId);
        const commissions = staffCommissionHistory.filter((c) => c.staffId === s.staffId);
        return {
          ...s,
          revenue: perf?.totalRevenue || commissions.reduce((a, c) => a + c.amount, 0),
          salesCount: commissions.length,
          newMembers: perf?.newMembers || 0,
          renewals: perf?.renewals || 0,
        };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const coaches = staffData
      .filter((s) => s.role === "Trainer" || s.role === "Nutritionist")
      .map((s) => {
        const perf = staffPerformanceSummary.find((p) => p.staffId === s.staffId);
        const tPerf = trainerPerformance.find((p) => p.name === s.name);
        return {
          ...s,
          ptRevenue: perf?.ptRevenue || tPerf?.revenueGenerated || 0,
          ptSessions: perf?.ptSales || tPerf?.totalSessions || 0,
          avgRating: tPerf?.avgSessionRating || 0,
        };
      })
      .sort((a, b) => b.ptRevenue - a.ptRevenue)
      .slice(0, 5);

    const maxSalesRev = salesStaff[0]?.revenue || 1;
    const maxCoachRev = coaches[0]?.ptRevenue || 1;

    const SalesBar = ({ staff, rank }: { staff: typeof salesStaff[0]; rank: number }) => {
      const barHeight = Math.max(16, (staff.revenue / maxSalesRev) * 100);
      const color = rank === 1 ? "bg-syngh-gold" : rank === 2 ? "bg-syngh-gold/80" : rank === 3 ? "bg-syngh-gold/60" : "bg-syngh-gold/30";
      return (
        <div
          className="flex flex-col items-center gap-1 w-14 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => { setSelectedStaff(staff); setShowProfile(true); }}
          title={`${staff.name} — ${formatPeso(staff.revenue)}`}
        >
          <span className="text-[9px] font-semibold text-syngh-gold whitespace-nowrap">
            {formatPeso(staff.revenue)}
          </span>
          <div className="relative w-10 h-20 bg-syngh-bg border border-syngh-border rounded-lg overflow-hidden">
            <div className={`absolute bottom-0 left-0 right-0 ${color} transition-all duration-700 rounded-t-lg`} style={{ height: `${barHeight}%` }} />
          </div>
          <div className="rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold font-medium w-7 h-7 text-[9px]">
            {staff.photo}
          </div>
          <span className="truncate w-full text-center text-[9px] font-medium" style={{ color: "var(--syngh-text)" }}>
            {staff.name.split(" ")[0]}
          </span>
          <div className="flex items-center gap-0.5">
            {rank === 1 && <i className="ri-trophy-fill text-syngh-gold text-[9px]" />}
            {rank === 2 && <i className="ri-medal-fill text-syngh-textDark text-[9px]" />}
            {rank === 3 && <i className="ri-medal-fill text-orange-400 text-[9px]" />}
            {rank > 3 && <span className="text-[9px] text-syngh-textMuted">#{rank}</span>}
          </div>
        </div>
      );
    };

    const CoachBar = ({ staff, rank }: { staff: typeof coaches[0]; rank: number }) => {
      const barHeight = Math.max(16, (staff.ptRevenue / maxCoachRev) * 100);
      const color = rank === 1 ? "bg-syngh-success" : rank === 2 ? "bg-syngh-success/80" : rank === 3 ? "bg-syngh-success/60" : "bg-syngh-success/30";
      return (
        <div
          className="flex flex-col items-center gap-1 w-14 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => { setSelectedStaff(staff); setShowProfile(true); }}
          title={`${staff.name} — ${formatPeso(staff.ptRevenue)} — ${staff.ptSessions} PT sessions`}
        >
          <span className="text-[9px] font-semibold text-syngh-success whitespace-nowrap">
            {formatPeso(staff.ptRevenue)}
          </span>
          <div className="relative w-10 h-20 bg-syngh-bg border border-syngh-border rounded-lg overflow-hidden">
            <div className={`absolute bottom-0 left-0 right-0 ${color} transition-all duration-700 rounded-t-lg`} style={{ height: `${barHeight}%` }} />
          </div>
          <div className="rounded-full bg-syngh-success/10 border border-syngh-success/20 flex items-center justify-center text-syngh-success font-medium w-7 h-7 text-[9px]">
            {staff.photo}
          </div>
          <span className="truncate w-full text-center text-[9px] font-medium" style={{ color: "var(--syngh-text)" }}>
            {staff.name.split(" ")[0]}
          </span>
          <div className="flex items-center gap-0.5">
            {rank === 1 && <i className="ri-trophy-fill text-syngh-success text-[9px]" />}
            {rank === 2 && <i className="ri-medal-fill text-syngh-textDark text-[9px]" />}
            {rank === 3 && <i className="ri-medal-fill text-orange-400 text-[9px]" />}
            {rank > 3 && <span className="text-[9px] text-syngh-textMuted">#{rank}</span>}
            {staff.avgRating > 0 && (
              <span className="flex items-center gap-0.5 text-[9px] text-syngh-textDark">
                <i className="ri-star-fill text-syngh-success text-[9px]" /> {staff.avgRating}
              </span>
            )}
          </div>
          <span className="text-[9px] text-syngh-textDark">
            {staff.ptSessions} PT
          </span>
        </div>
      );
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top 5 Sales Staff */}
        <div className="syngh-card-elevated p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>
                Top 5 Sales Staff
              </h3>
              <p className="text-[10px] text-syngh-textDark mt-0.5">By total collection & sales revenue</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-syngh-textDark">Top</span>
              <span className="text-sm font-semibold text-syngh-gold">{salesStaff.length}</span>
            </div>
          </div>
          <div className="flex items-end gap-3 overflow-x-auto pb-2">
            {salesStaff.map((staff, i) => (
              <SalesBar key={staff.id} staff={staff} rank={i + 1} />
            ))}
          </div>
        </div>

        {/* Top 5 Coaches */}
        <div className="syngh-card-elevated p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>
                Top 5 Coaches
              </h3>
              <p className="text-[10px] text-syngh-textDark mt-0.5">By PT collection & sessions provided</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-syngh-textDark">Top</span>
              <span className="text-sm font-semibold text-syngh-success">{coaches.length}</span>
            </div>
          </div>
          <div className="flex items-end gap-3 overflow-x-auto pb-2">
            {coaches.map((staff, i) => (
              <CoachBar key={staff.id} staff={staff} rank={i + 1} />
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ── Staff List ─────────────────────────────────────────────────────────────
  const renderStaffList = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff..."
                className="syngh-input-3d pl-9 pr-4 py-2 w-64 text-sm placeholder-syngh-textDark"
              />
            </div>
            <select className="px-3 py-2 syngh-input-3d text-sm">
              <option>All Roles</option>
              <option>Gym Owner</option>
              <option>Manager</option>
              <option>Trainer</option>
              <option>Receptionist</option>
              <option>Cafe Staff</option>
              <option>Cleaner</option>
              <option>Support Staff</option>
            </select>
            <select className="px-3 py-2 syngh-input-3d text-sm">
              <option>All Branches</option>
              <option>Makati Main</option>
              <option>Quezon City</option>
              <option>Pasig</option>
              <option>Taguig</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button className="syngh-btn-sm flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap">
              <i className="ri-download-line" /> Export
            </button>
          </div>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-16 gap-2">
            <i className="ri-loader-4-line animate-spin text-syngh-gold text-lg" />
            <span className="text-sm text-syngh-textDark">Loading staff...</span>
          </div>
        )}
        {dbError && !loading && (
          <div className="p-4 bg-syngh-danger/5 border border-syngh-danger/20 rounded-lg m-4">
            <div className="flex items-start gap-3">
              <i className="ri-error-warning-line text-syngh-danger mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-syngh-danger font-medium">Database Error</p>
                <p className="text-xs text-syngh-textDark mt-1">{dbError}</p>
              </div>
              <button
                onClick={() => fetchStaff()}
                className="px-3 py-1.5 text-xs bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg hover:bg-syngh-gold/20 transition-all whitespace-nowrap"
              >
                <i className="ri-refresh-line mr-1" /> Retry
              </button>
            </div>
          </div>
        )}
        {!loading && !dbError && staffData.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-16 h-16 rounded-full bg-syngh-gold/10 flex items-center justify-center">
              <i className="ri-user-add-line text-syngh-gold text-2xl" />
            </div>
            <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>No staff added yet</p>
            <p className="text-xs text-syngh-textDark">Click "Add Staff" to start building your team</p>
            <button
              onClick={() => { setEditingStaff(null); setShowAddModal(true); }}
              className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-all whitespace-nowrap"
            >
              <i className="ri-user-add-line mr-2" /> Add Your First Staff
            </button>
          </div>
        )}
        {!loading && !dbError && staffData.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full" style={{ minWidth: "1000px" }}>
              <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                <tr>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Staff</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Role</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Contact</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Branch</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Joining Date</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Salary</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Login</th>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                  <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {filteredStaff.map((s) => (
                  <tr key={s.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-medium">
                          {s.photo}
                        </div>
                        <div>
                          <p className="text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{s.name}</p>
                          <p className="text-xs text-syngh-gold font-mono">{s.staffId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${roleColorMap[s.role] || "bg-syngh-textDark/10 text-syngh-textDark"}`}>
                        {s.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{s.mobile}</p>
                      <p className="text-xs text-syngh-textDark">{s.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textDark whitespace-nowrap">{s.assignedBranch}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-textDark whitespace-nowrap">{s.joiningDate}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{s.salaryType}</p>
                      {s.fixedSalary > 0 && (
                        <p className="text-xs text-syngh-gold">{formatPeso(s.fixedSalary)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        s.hasLogin
                          ? "bg-syngh-success/10 text-syngh-success"
                          : "bg-syngh-textDark/10 text-syngh-textDark"
                      }`}>
                        <i className={s.hasLogin ? "ri-check-line" : "ri-close-line"} />
                        {s.hasLogin ? "Enabled" : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                        s.status === "Active"
                          ? "bg-syngh-success/10 text-syngh-success"
                          : "bg-syngh-danger/10 text-syngh-danger"
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => { setSelectedStaff(s); setShowProfile(true); }}
                          className="syngh-btn-icon"
                          title="View Profile"
                        >
                          <i className="ri-eye-line text-sm" />
                        </button>
                        <button
                          onClick={() => {
                            if (canEdit) {
                              setEditingStaff(s);
                              setShowAddModal(true);
                            }
                          }}
                          className={`syngh-btn-icon ${!canEdit ? "opacity-50 cursor-not-allowed" : ""}`}
                          title={canEdit ? "Edit" : "Only admin can edit"}
                          disabled={!canEdit}
                        >
                          <i className="ri-pencil-line text-sm" />
                        </button>
                        <button
                          onClick={() => {
                            if (canEdit) handleToggleStatus(s);
                          }}
                          className={`w-7 h-7 flex items-center justify-center rounded-md transition-all ${
                            canEdit
                              ? "text-syngh-textMuted hover:text-syngh-danger hover:bg-syngh-danger/10"
                              : "text-syngh-textMuted opacity-50 cursor-not-allowed"
                          }`}
                          title={canEdit ? (s.status === "Active" ? "Deactivate" : "Activate") : "Only admin can change status"}
                          disabled={!canEdit}
                        >
                          <i className={s.status === "Active" ? "ri-user-unfollow-line text-sm" : "ri-user-follow-line text-sm"} />
                        </button>
                        <button
                          onClick={() => {
                            if (canEdit) handleDeleteStaff(s);
                          }}
                          className={`w-7 h-7 flex items-center justify-center rounded-md transition-all ${
                            canEdit
                              ? "text-syngh-textMuted hover:text-red-400 hover:bg-red-500/10"
                              : "text-syngh-textMuted opacity-50 cursor-not-allowed"
                          }`}
                          title={canEdit ? "Delete Staff" : "Only admin can delete"}
                          disabled={!canEdit}
                        >
                          <i className="ri-delete-bin-line text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // ── Trainer List ───────────────────────────────────────────────────────────
  const renderTrainerList = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trainers..."
              className="syngh-input-3d pl-9 pr-4 py-2 w-64 text-sm placeholder-syngh-textDark"
            />
          </div>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Trainer</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Specialization</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Members</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">PT Sessions</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">PT Revenue</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Rating</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Commission</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredTrainers.map((t) => {
                const fullStaff = staffData.find((s) => s.name === t.name);
                return (
                  <tr key={t.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-medium">
                          {t.photo}
                        </div>
                        <div>
                          <p className="text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{t.name}</p>
                          <p className="text-xs text-syngh-gold font-mono">{t.staffId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-syngh-gold whitespace-nowrap">{t.specialization}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{t.assignedMembers}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{t.ptSessions}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm text-syngh-success whitespace-nowrap">{formatPeso(t.ptRevenue)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <i className="ri-star-fill text-syngh-gold text-xs" />
                        <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{t.rating}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>
                        {fullStaff?.commissionRate || 0}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {(() => {
                        const s = staffData.find((sf) => sf.name === t.name);
                        const liveStatus = s?.status || t.status;
                        return (
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${liveStatus === "Active" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-danger/10 text-syngh-danger"}`}>
                            {liveStatus}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            const s = staffData.find((sf) => sf.name === t.name);
                            if (s) { setSelectedStaff(s); setShowProfile(true); }
                            else { setSelectedTrainer(t); setShowTrainerProfile(true); }
                          }}
                          className="syngh-btn-icon"
                        >
                          <i className="ri-eye-line text-sm" />
                        </button>
                        <button
                          onClick={() => {
                            const s = staffData.find((sf) => sf.name === t.name);
                            if (s && canEdit) {
                              setEditingStaff(s);
                              setShowAddModal(true);
                            }
                          }}
                          className={`syngh-btn-icon ${!canEdit ? "opacity-50 cursor-not-allowed" : ""}`}
                          title={canEdit ? "Edit" : "Only admin can edit"}
                          disabled={!canEdit}
                        >
                          <i className="ri-pencil-line text-sm" />
                        </button>
                        <button className="syngh-btn-icon">
                          <i className="ri-user-add-line text-sm" />
                        </button>
                        <button
                          onClick={() => {
                            const s = staffData.find((sf) => sf.name === t.name);
                            if (s && canEdit) handleToggleStatus(s);
                          }}
                          className={`syngh-btn-icon ${!canEdit ? "opacity-50 cursor-not-allowed" : ""}`}
                          title={(() => {
                            const s = staffData.find((sf) => sf.name === t.name);
                            const liveStatus = s?.status || t.status;
                            return canEdit ? (liveStatus === "Active" ? "Deactivate" : "Activate") : "Only admin can change status";
                          })()}
                          disabled={!canEdit}
                        >
                          {(() => {
                            const s = staffData.find((sf) => sf.name === t.name);
                            const liveStatus = s?.status || t.status;
                            return <i className={liveStatus === "Active" ? "ri-user-unfollow-line text-sm" : "ri-user-follow-line text-sm"} />;
                          })()}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ── Attendance ─────────────────────────────────────────────────────────────
  const renderAttendance = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex gap-3 items-center flex-wrap">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff..."
                className="syngh-input-3d pl-9 pr-4 py-2 w-64 text-sm placeholder-syngh-textDark"
              />
            </div>
            <select
              value={attendanceDateFilter}
              onChange={(e) => setAttendanceDateFilter(e.target.value)}
              className="px-3 py-2 syngh-input-3d text-sm"
            >
              <option>Today</option>
              <option>Yesterday</option>
              <option>This Week</option>
              <option>This Month</option>
              <option>Custom</option>
            </select>
            {attendanceDateFilter === "Custom" && (
              <input
                type="date"
                value={attendanceCustomDate}
                onChange={(e) => setAttendanceCustomDate(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              />
            )}
            <select className="px-3 py-2 syngh-input-3d text-sm">
              <option>All Roles</option>
              <option>Trainer</option>
              <option>Receptionist</option>
              <option>Cafe Staff</option>
            </select>
          </div>
          <button className="syngh-btn-sm flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-success">{filteredAttendance.filter((a) => a.status === "Present").length}</p>
          <p className="text-xs text-syngh-textDark">Present</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-danger">{filteredAttendance.filter((a) => a.status === "Absent").length}</p>
          <p className="text-xs text-syngh-textDark">Absent</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-warning">{filteredAttendance.filter((a) => a.status === "Late").length}</p>
          <p className="text-xs text-syngh-textDark">Late</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-gold">{(() => {
            const totalHours = filteredAttendance.reduce((sum, a) => {
              const [h, m] = a.hours.split("h").map((s) => parseInt(s.replace("m", "").trim()) || 0);
              return sum + h + m / 60;
            }, 0);
            const avg = filteredAttendance.length > 0 ? totalHours / filteredAttendance.length : 0;
            const h = Math.floor(avg);
            const m = Math.round((avg - h) * 60);
            return `${h}h ${m}m`;
          })()}</p>
          <p className="text-xs text-syngh-textDark">Avg Hours</p>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Staff</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Role</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Check In</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Check Out</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Hours</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {filteredAttendance.map((a, i) => (
                <tr key={i} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
                        <i className="ri-user-line text-syngh-gold text-xs" />
                      </div>
                      <p className="text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{a.name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${roleColorMap[a.role] || "bg-syngh-textDark/10 text-syngh-textDark"}`}>{a.role}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textDark whitespace-nowrap">{a.date}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{a.checkIn}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-textDark whitespace-nowrap">{a.checkOut}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-syngh-gold whitespace-nowrap">{a.hours}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${a.status === "Present" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-danger/10 text-syngh-danger"}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ── Performance ────────────────────────────────────────────────────────────
  const renderPerformance = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {trainerPerformance.map((t) => (
          <div key={t.id} className="syngh-card-elevated p-5">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-syngh-border">
              <div className="w-10 h-10 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-sm font-medium">
                {t.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>{t.name}</p>
                <div className="flex items-center gap-1">
                  <i className="ri-star-fill text-syngh-gold text-xs" />
                  <span className="text-xs text-syngh-textDark">{t.avgSessionRating}</span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {[
                { label: "PT Packages Sold", value: t.ptPackagesSold },
                { label: "Renewals Influenced", value: t.renewalsInfluenced },
                { label: "Member Retention", value: `${t.memberRetention}%`, color: "text-syngh-success" },
                { label: "Revenue Generated", value: formatPeso(t.revenueGenerated), color: "text-syngh-gold" },
                { label: "Attendance Rate", value: `${t.attendanceRate}%` },
                { label: "Total Sessions", value: t.totalSessions },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="text-xs text-syngh-textDark">{label}</span>
                  <span className={`text-sm font-medium ${color || ""}`} style={!color ? { color: "var(--syngh-text)" } : {}}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="syngh-card-elevated p-5">
        <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--syngh-text)" }}>Client Reviews</h3>
        <div className="space-y-3">
          {trainerReviews.map((r) => (
            <div key={r.id} className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{r.member}</p>
                  <p className="text-xs text-syngh-textDark">{r.trainer} · {r.date}</p>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <i key={i} className={`${i < r.rating ? "ri-star-fill" : "ri-star-line"} text-syngh-gold text-xs`} />
                  ))}
                </div>
              </div>
              <p className="text-sm text-syngh-textDark">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ── Commission ─────────────────────────────────────────────────────────────
  const renderCommission = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {trainerPerformance.map((t) => {
          const staffData2 = staffData.find((s) => s.name === t.name);
          const rate = staffData2?.commissionRate || 0;
          const commission = t.revenueGenerated * (rate / 100);
          return (
            <div key={t.id} className="syngh-card-elevated p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-medium">
                  {t.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{t.name}</p>
                  <p className="text-xs text-syngh-textDark">{staffData.find((s) => s.name === t.name)?.commissionBasedOn?.join(", ") || "All"}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-syngh-textDark">Revenue Generated</span>
                  <span className="text-xs" style={{ color: "var(--syngh-text)" }}>{formatPeso(t.revenueGenerated)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-syngh-textDark">Commission Rate</span>
                  <span className="text-xs" style={{ color: "var(--syngh-text)" }}>{rate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-syngh-textDark">Target</span>
                  <span className="text-xs" style={{ color: "var(--syngh-text)" }}>
                    {staffData2?.targetRule === "No Target" ? "No Target" : formatPeso(staffData2?.targetAmount || 0)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-syngh-border pt-2 mt-2">
                  <span className="text-xs font-semibold text-syngh-gold">Commission Earned</span>
                  <span className="text-xs font-semibold text-syngh-gold">{formatPeso(commission)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="px-4 py-3 border-b border-syngh-border flex items-center justify-between">
          <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Commission Summary - May 2026</h3>
          <button className="syngh-btn-sm flex items-center gap-2 px-3 py-1.5 text-xs whitespace-nowrap">
            <i className="ri-download-line" /> Export
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Staff</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Sale Type</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Invoice</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Amount</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Rate</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Commission</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {staffCommissionHistory.map((c) => {
                const staff = staffData.find((s) => s.staffId === c.staffId);
                return (
                  <tr key={c.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>
                      {staff?.name || c.staffId}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-info/10 text-syngh-info">
                        {c.saleType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-syngh-gold whitespace-nowrap">{c.invoiceNo}</td>
                    <td className="px-4 py-3 text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{c.member}</td>
                    <td className="px-4 py-3 text-right text-sm" style={{ color: "var(--syngh-text)" }}>{formatPeso(c.amount)}</td>
                    <td className="px-4 py-3 text-right text-sm text-syngh-warning">{c.commissionRate}%</td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-syngh-gold">{formatPeso(c.commissionEarned)}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-success/10 text-syngh-success">
                        {c.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ── Salary ─────────────────────────────────────────────────────────────────
  const renderSalary = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <select className="px-3 py-2 syngh-input-3d text-sm">
            <option>May 2026</option>
            <option>April 2026</option>
            <option>March 2026</option>
            <option>February 2026</option>
          </select>
          <select className="px-3 py-2 syngh-input-3d text-sm">
            <option>All Branches</option>
            <option>Makati Main</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all whitespace-nowrap">
            <i className="ri-money-cny-circle-line" /> Generate Payroll
          </button>
          <button className="syngh-btn-sm flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap">
            <i className="ri-download-line" /> Export
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-gold">
            {formatPeso(staffSalaryHistory.filter((s) => s.month === "2026-05").reduce((a, s) => a + s.netSalary, 0))}
          </p>
          <p className="text-xs text-syngh-textDark">Total Net Salary</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-success">
            {formatPeso(staffSalaryHistory.filter((s) => s.month === "2026-05").reduce((a, s) => a + s.commission, 0))}
          </p>
          <p className="text-xs text-syngh-textDark">Total Commission</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-danger">
            {formatPeso(staffSalaryHistory.filter((s) => s.month === "2026-05").reduce((a, s) => a + s.deductions, 0))}
          </p>
          <p className="text-xs text-syngh-textDark">Total Deductions</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-info">
            {staffSalaryHistory.filter((s) => s.month === "2026-05").length}
          </p>
          <p className="text-xs text-syngh-textDark">Staff Paid</p>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="px-4 py-3 border-b border-syngh-border">
          <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Salary Report - May 2026</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Staff</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Role</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Fixed Salary</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Commission</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Deductions</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Bonus</th>
                <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Net Salary</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {staffSalaryHistory.filter((s) => s.month === "2026-05").map((sal) => {
                const staff2 = staffData.find((s) => s.staffId === sal.staffId);
                return (
                  <tr key={sal.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-medium">
                          {staff2?.photo || "ST"}
                        </div>
                        <p className="text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>
                          {staff2?.name || sal.staffId}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${roleColorMap[staff2?.role || ""] || "bg-syngh-textDark/10 text-syngh-textDark"}`}>
                        {staff2?.role || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm" style={{ color: "var(--syngh-text)" }}>{formatPeso(sal.fixedSalary)}</td>
                    <td className="px-4 py-3 text-right text-sm text-syngh-success">{formatPeso(sal.commission)}</td>
                    <td className="px-4 py-3 text-right text-sm text-syngh-danger">{formatPeso(sal.deductions)}</td>
                    <td className="px-4 py-3 text-right text-sm text-syngh-gold">{formatPeso(sal.bonus)}</td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-syngh-gold">{formatPeso(sal.netSalary)}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-success/10 text-syngh-success">
                        {sal.paidStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button className="syngh-btn-icon" title="Print Payslip">
                          <i className="ri-printer-line text-sm" />
                        </button>
                        <button className="syngh-btn-icon" title="Download">
                          <i className="ri-download-line text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ── Documents ──────────────────────────────────────────────────────────────
  const renderDocuments = () => (
    <div className="space-y-4">
      <div className="syngh-card-elevated p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
            <i className="ri-search-line text-sm" />
          </span>
          <input
            type="text"
            placeholder="Search documents..."
            className="syngh-input-3d pl-9 pr-4 py-2 w-64 text-sm placeholder-syngh-textDark"
          />
        </div>
        <select className="px-3 py-2 syngh-input-3d text-sm">
          <option>All Types</option>
          <option>ID</option>
          <option>Employment Agreement</option>
          <option>Resume</option>
          <option>Certificates</option>
          <option>NBI / Police Clearance</option>
        </select>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-info">{staffDocuments.length}</p>
          <p className="text-xs text-syngh-textDark">Total Documents</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-success">{staffDocuments.filter((d) => d.status === "Verified").length}</p>
          <p className="text-xs text-syngh-textDark">Verified</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-warning">{staffDocuments.filter((d) => d.status === "Pending").length}</p>
          <p className="text-xs text-syngh-textDark">Pending</p>
        </div>
        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-syngh-gold">{staffData.filter((s) => staffDocuments.some((d) => d.staffId === s.staffId)).length}</p>
          <p className="text-xs text-syngh-textDark">Staff with Docs</p>
        </div>
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Staff</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Document</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Type</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Size</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Uploaded</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {staffDocuments.map((d) => {
                const staff3 = staffData.find((s) => s.staffId === d.staffId);
                return (
                  <tr key={d.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-syngh-gold/10 flex items-center justify-center text-syngh-gold text-xs">
                          {staff3?.photo || "ST"}
                        </div>
                        <span className="text-sm whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{staff3?.name || d.staffId}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <i className="ri-file-text-line text-syngh-gold" />
                        <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{d.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-info/10 text-syngh-info whitespace-nowrap">
                        {d.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-syngh-textDark">{d.fileSize}</td>
                    <td className="px-4 py-3 text-sm text-syngh-textDark whitespace-nowrap">{d.uploadedDate}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        d.status === "Verified" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-warning/10 text-syngh-warning"
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button className="syngh-btn-icon"><i className="ri-eye-line text-sm" /></button>
                        <button className="syngh-btn-icon"><i className="ri-download-line text-sm" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ── Reports ────────────────────────────────────────────────────────────────
  const renderReports = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {["Staff Performance Report", "Trainer PT Report", "Commission Report", "Salary Report", "Attendance Report", "Activity Report"].map((report) => (
          <div key={report} className="syngh-card-elevated p-4 flex flex-col items-center gap-3 hover:border-syngh-gold/30 transition-all cursor-pointer">
            <div className="w-12 h-12 rounded-xl bg-syngh-gold/10 flex items-center justify-center text-syngh-gold">
              <i className="ri-file-chart-line text-xl" />
            </div>
            <p className="text-xs font-medium text-center" style={{ color: "var(--syngh-text)" }}>{report}</p>
            <button className="px-3 py-1.5 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-xs hover:bg-syngh-gold/20 transition-all whitespace-nowrap">
              Generate
            </button>
          </div>
        ))}
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="px-4 py-3 border-b border-syngh-border">
          <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Recent Generated Reports</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-syngh-bg/50 border-b border-syngh-border">
              <tr>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Report Name</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Type</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Generated By</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-syngh-border">
              {staffReportsData.map((r) => (
                <tr key={r.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <i className="ri-file-chart-line text-syngh-gold" />
                      <span className="text-sm font-medium whitespace-nowrap" style={{ color: "var(--syngh-text)" }}>{r.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-syngh-info/10 text-syngh-info">
                      {r.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-syngh-textDark whitespace-nowrap">{r.generatedBy}</td>
                  <td className="px-4 py-3 text-sm text-syngh-textDark whitespace-nowrap">{r.date}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      r.status === "Generated"
                        ? "bg-syngh-success/10 text-syngh-success"
                        : "bg-syngh-textDark/10 text-syngh-textDark"
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button className="syngh-btn-icon"><i className="ri-eye-line text-sm" /></button>
                      <button className="syngh-btn-icon"><i className="ri-download-line text-sm" /></button>
                      <button className="syngh-btn-icon"><i className="ri-printer-line text-sm" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const tabContent: Record<string, React.ReactNode> = {
    "Staff List": renderStaffList(),
    "Trainer List": renderTrainerList(),
    "Add Staff": null,
    Attendance: renderAttendance(),
    Performance: renderPerformance(),
    Commission: renderCommission(),
    Salary: renderSalary(),
    Documents: renderDocuments(),
    Reports: renderReports(),
  };

  return (
    <GymOwnerLayout
      title="Trainers / Staff"
      subtitle="Manage staff, trainers, performance, salary, and commissions"
      headerActions={headerActions}
    >
      <div className="space-y-6">
        {renderDashboard()}

        {/* Tab Nav */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                if (tab === "Add Staff") {
                  setEditingStaff(null);
                  setShowAddModal(true);
                }
              }}
              className={`syngh-tab px-3 py-2 whitespace-nowrap ${activeTab === tab ? "active" : ""}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab !== "Add Staff" && tabContent[activeTab]}
      </div>

      {/* Add Staff Multi-Step Modal */}
      <AddStaffModal
        open={showAddModal}
        editStaff={editingStaff || undefined}
        onClose={() => {
          setShowAddModal(false);
          setEditingStaff(null);
          if (activeTab === "Add Staff") setActiveTab("Staff List");
        }}
        onSave={handleSaveStaff}
      />

      {/* Staff Profile Modal */}
      <StaffProfileModal
        open={showProfile}
        onClose={() => setShowProfile(false)}
        staff={selectedStaff}
        salaryHistory={staffSalaryHistory}
        commissionHistory={staffCommissionHistory}
        activityLogs={staffActivityLogs}
        documents={staffDocuments}
        notes={staffNotes}
      />

      {/* Legacy Trainer Profile Modal (for trainer-only view) */}
      {showTrainerProfile && selectedTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-3xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold font-semibold">
                  {selectedTrainer.photo}
                </div>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>{selectedTrainer.name}</h2>
                  <p className="text-sm text-syngh-gold">{selectedTrainer.specialization}</p>
                </div>
              </div>
              <button onClick={() => setShowTrainerProfile(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 px-6 pt-4">
              {["Overview", "PT Performance"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTrainerProfileTab(t)}
                  className={`syngh-tab ${trainerProfileTab === t ? "active" : ""}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="p-6 space-y-4">
              {trainerProfileTab === "Overview" && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                      <p className="text-lg font-bold" style={{ color: "var(--syngh-text)" }}>{selectedTrainer.assignedMembers}</p>
                      <p className="text-xs text-syngh-textDark">Members</p>
                    </div>
                    <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                      <p className="text-lg font-bold" style={{ color: "var(--syngh-text)" }}>{selectedTrainer.ptSessions}</p>
                      <p className="text-xs text-syngh-textDark">Sessions</p>
                    </div>
                    <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                      <p className="text-lg font-bold text-syngh-gold">{formatPeso(selectedTrainer.ptRevenue)}</p>
                      <p className="text-xs text-syngh-textDark">Revenue</p>
                    </div>
                    <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <i className="ri-star-fill text-syngh-gold" />
                        <p className="text-lg font-bold" style={{ color: "var(--syngh-text)" }}>{selectedTrainer.rating}</p>
                      </div>
                      <p className="text-xs text-syngh-textDark">Rating</p>
                    </div>
                  </div>
                  <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                    <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>Client Reviews</h4>
                    <div className="space-y-2">
                      {trainerReviews.filter((r) => r.trainer === selectedTrainer.name).map((r) => (
                        <div key={r.id} className="border-b border-syngh-border pb-2 last:border-0 last:pb-0">
                          <div className="flex justify-between items-center mb-1">
                            <p className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>{r.member}</p>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: r.rating }).map((_, i) => (
                                <i key={i} className="ri-star-fill text-syngh-gold text-xs" />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-syngh-textDark">{r.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {trainerProfileTab === "PT Performance" && (
                <div className="space-y-4">
                  {(() => {
                    const perf = trainerPTPerformance.find((p) => p.trainer === selectedTrainer.name);
                    if (!perf) return <p className="text-sm text-syngh-textDark text-center py-8">No PT performance data</p>;
                    return (
                      <>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                            <p className="text-lg font-bold" style={{ color: "var(--syngh-text)" }}>{perf.totalSessions}</p>
                            <p className="text-xs text-syngh-textDark">Total Sessions</p>
                          </div>
                          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                            <p className="text-lg font-bold text-syngh-success">{perf.completed}</p>
                            <p className="text-xs text-syngh-textDark">Completed</p>
                          </div>
                          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                            <p className="text-lg font-bold text-syngh-danger">{perf.cancelled}</p>
                            <p className="text-xs text-syngh-textDark">Cancelled</p>
                          </div>
                          <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3 text-center">
                            <p className="text-lg font-bold text-syngh-gold">{formatPeso(perf.revenue)}</p>
                            <p className="text-xs text-syngh-textDark">Revenue</p>
                          </div>
                        </div>
                        <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                          <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--syngh-text)" }}>PT Session History</h4>
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr>
                                  <th className="text-left text-xs text-syngh-textMuted px-3 py-2">Date</th>
                                  <th className="text-left text-xs text-syngh-textMuted px-3 py-2">Member</th>
                                  <th className="text-left text-xs text-syngh-textMuted px-3 py-2">Type</th>
                                  <th className="text-left text-xs text-syngh-textMuted px-3 py-2">Status</th>
                                  <th className="text-left text-xs text-syngh-textMuted px-3 py-2">Rating</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-syngh-border">
                                {trainerPTSessions.filter((s) => s.trainerName === selectedTrainer.name).map((s) => (
                                  <tr key={s.id}>
                                    <td className="px-3 py-2 text-sm" style={{ color: "var(--syngh-text)" }}>{s.date}</td>
                                    <td className="px-3 py-2 text-sm" style={{ color: "var(--syngh-text)" }}>{s.member}</td>
                                    <td className="px-3 py-2">
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-syngh-info/10 text-syngh-info">
                                        {s.trainingType}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2">
                                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${s.status === "Completed" ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-textDark/10 text-syngh-textDark"}`}>
                                        {s.status}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2">
                                      {s.rating > 0 ? (
                                        <div className="flex items-center gap-1">
                                          <i className="ri-star-fill text-syngh-gold text-xs" />
                                          <span className="text-sm" style={{ color: "var(--syngh-text)" }}>{s.rating}</span>
                                        </div>
                                      ) : <span className="text-xs text-syngh-textDark">—</span>}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end">
              <button onClick={() => setShowTrainerProfile(false)} className="syngh-pill px-4 py-2 text-sm whitespace-nowrap">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Password Confirmation Modal for Activate/Deactivate */}
      {showStatusModal && statusTargetStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                statusTargetStaff.status === "Active"
                  ? "bg-syngh-danger/10 text-syngh-danger"
                  : "bg-syngh-success/10 text-syngh-success"
              }`}>
                <i className={statusTargetStaff.status === "Active" ? "ri-user-unfollow-line" : "ri-user-follow-line"} />
              </div>
              <div>
                <h3 className="text-base font-semibold" style={{ color: "var(--syngh-text)" }}>
                  {statusTargetStaff.status === "Active" ? "Deactivate Staff" : "Activate Staff"}
                </h3>
                <p className="text-xs text-syngh-textDark">
                  {statusTargetStaff.name} — {statusTargetStaff.role}
                </p>
              </div>
            </div>

            <div className="p-3 bg-syngh-bg border border-syngh-border rounded-lg mb-4">
              <div className="flex items-start gap-2">
                <i className="ri-information-line text-syngh-warning text-sm mt-0.5" />
                <p className="text-xs text-syngh-textDark">
                  {statusTargetStaff.status === "Active"
                    ? "Deactivating will lock login access, force logout from all devices, and prevent new task assignments."
                    : "Activating will restore login access and allow task assignments."}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-syngh-textMuted mb-1.5">Confirm your password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                  <i className="ri-lock-line text-sm" />
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setStatusError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") confirmToggleStatus();
                  }}
                  placeholder="Enter admin password"
                  className="w-full syngh-input-3d pl-9 pr-4 py-2.5 text-sm placeholder-syngh-textDark"
                />
              </div>
              {statusError && (
                <p className="text-xs text-syngh-danger mt-1.5 flex items-center gap-1">
                  <i className="ri-error-warning-line" /> {statusError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowStatusModal(false);
                  setStatusTargetStaff(null);
                  setConfirmPassword("");
                  setStatusError("");
                }}
                className="syngh-pill px-4 py-2 text-sm whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                onClick={confirmToggleStatus}
                className={`px-4 py-2 text-sm font-medium rounded-lg text-white transition-all whitespace-nowrap ${
                  statusTargetStaff.status === "Active"
                    ? "bg-syngh-danger hover:bg-red-600"
                    : "bg-syngh-success hover:bg-green-600"
                }`}
              >
                {statusTargetStaff.status === "Active" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Password Confirmation Modal for Delete */}
      {showDeleteModal && deleteTargetStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center">
                <i className="ri-delete-bin-line" />
              </div>
              <div>
                <h3 className="text-base font-semibold" style={{ color: "var(--syngh-text)" }}>
                  Delete Staff
                </h3>
                <p className="text-xs text-syngh-textDark">
                  {deleteTargetStaff.name} — {deleteTargetStaff.role}
                </p>
              </div>
            </div>

            <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-lg mb-4">
              <div className="flex items-start gap-2">
                <i className="ri-error-warning-line text-red-400 text-sm mt-0.5" />
                <p className="text-xs text-syngh-textDark">
                  This will permanently remove {deleteTargetStaff.name} from the system. All records including salary history, attendance logs, and commissions will be retained but unlinked. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-syngh-textMuted mb-1.5">Confirm your password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                  <i className="ri-lock-line text-sm" />
                </span>
                <input
                  type="password"
                  value={deleteConfirmPassword}
                  onChange={(e) => {
                    setDeleteConfirmPassword(e.target.value);
                    setDeleteError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") confirmDeleteStaff();
                  }}
                  placeholder="Enter admin password"
                  className="w-full syngh-input-3d pl-9 pr-4 py-2.5 text-sm placeholder-syngh-textDark"
                />
              </div>
              {deleteError && (
                <p className="text-xs text-syngh-danger mt-1.5 flex items-center gap-1">
                  <i className="ri-error-warning-line" /> {deleteError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteTargetStaff(null);
                  setDeleteConfirmPassword("");
                  setDeleteError("");
                }}
                className="syngh-pill px-4 py-2 text-sm whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteStaff}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 transition-all whitespace-nowrap"
              >
                Delete Staff
              </button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}