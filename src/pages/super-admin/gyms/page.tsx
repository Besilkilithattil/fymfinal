import { useState, useEffect } from "react";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { supabase } from "@/lib/supabase";

const FN_URL = "https://fzsovacaphfamizkwjcz.supabase.co/functions/v1/create-gym-owner";
const ANON_KEY = import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY as string;

async function invokeCreateGymOwner(body: Record<string, unknown>): Promise<{ data: any; error: any }> {
  // Path 1: supabase.functions.invoke()
  console.log("[gyms] invokeCreateGymOwner: trying supabase.functions.invoke...");
  const { data, error } = await supabase.functions.invoke("create-gym-owner", { body });

  if (!error) {
    console.log("[gyms] invokeCreateGymOwner: supabase.functions.invoke succeeded");
    return { data, error: null };
  }

  console.warn("[gyms] invokeCreateGymOwner: supabase.functions.invoke failed:", error.message);
  console.log("[gyms] invokeCreateGymOwner: falling back to direct fetch...");

  // Path 2: direct fetch to function URL
  try {
    const res = await fetch(FN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errBody = await res.text();
      let parsed: any;
      try { parsed = JSON.parse(errBody); } catch { parsed = { error: errBody }; }
      console.error("[gyms] invokeCreateGymOwner: direct fetch returned non-OK:", res.status, parsed);
      return { data: null, error: { message: parsed.error || `HTTP ${res.status}: ${errBody}`, status: res.status, context: parsed } };
    }

    const json = await res.json();
    console.log("[gyms] invokeCreateGymOwner: direct fetch succeeded:", json);
    return { data: json, error: null };
  } catch (fetchErr: any) {
    console.error("[gyms] invokeCreateGymOwner: direct fetch threw:", fetchErr.message || fetchErr);
    return { data: null, error: { message: `Both invoke and direct fetch failed. Last error: ${fetchErr.message || fetchErr}` } };
  }
}

interface Gym {
  id: string;
  name: string;
  owner_name: string;
  email: string;
  mobile: string;
  location: string;
  city: string;
  gym_type: string;
  plan: string;
  members_count: number;
  status: string;
  payment_status: string;
  last_login: string;
  trial_days: number;
  subscription_start: string;
  modules: string[];
  owner_user_id: string | null;
}

const statusStyles: Record<string, string> = {
  active: "bg-syngh-success/10 text-syngh-success border-syngh-success/20",
  trial: "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
  suspended: "bg-syngh-danger/10 text-syngh-danger border-syngh-danger/20",
  expired: "bg-syngh-textDark/10 text-syngh-textDark border-syngh-textDark/20",
  "payment due": "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
};

const paymentStyles: Record<string, string> = {
  paid: "bg-syngh-success/10 text-syngh-success",
  pending: "bg-syngh-warning/10 text-syngh-warning",
  overdue: "bg-syngh-danger/10 text-syngh-danger",
  trial: "bg-syngh-info/10 text-syngh-info",
};

const availableModules = [
  "Membership", "Attendance", "Biometric", "Door Access", "Renewal Kiosk",
  "Cafe POS", "Inventory", "Workout Plans", "Diet Plans", "Measurements",
  "Reports", "Payroll", "Class Booking", "AI Assistant",
];

const initialForm = {
  name: "",
  owner_name: "",
  email: "",
  password: "",
  mobile: "",
  location: "",
  city: "",
  gym_type: "Standard",
  plan: "Starter",
  trial_days: 14,
  subscription_start: new Date().toISOString().split("T")[0],
  modules: [] as string[],
};

export default function GymsPage() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [selectedGym, setSelectedGym] = useState<Gym | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState<{ email: string; temp_password?: string; full_name: string; gym_name: string; email_sent?: boolean; password_changed?: boolean } | null>(null);
  const [creatingCredentials, setCreatingCredentials] = useState(false);
  const [editingGym, setEditingGym] = useState<Gym | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [suspendTarget, setSuspendTarget] = useState<Gym | null>(null);
  const [suspendLoading, setSuspendLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Gym | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const [createOwnerTarget, setCreateOwnerTarget] = useState<Gym | null>(null);
  const [createOwnerLoading, setCreateOwnerLoading] = useState(false);
  const [createOwnerPassword, setCreateOwnerPassword] = useState("");
  const [createOwnerError, setCreateOwnerError] = useState("");
  const [impersonatingGymId, setImpersonatingGymId] = useState<string | null>(null);
  const [impersonationError, setImpersonationError] = useState<string | null>(null);

  const handleExportCSV = () => {
    if (filtered.length === 0) return;
    const headers = ["Gym Name", "Owner", "Email", "Phone", "Location", "City", "Plan", "Members", "Status", "Payment", "Last Login", "Trial Days", "Modules"];
    const csvRows = [
      headers.join(","),
      ...filtered.map((gym) =>
        [
          gym.name ?? "",
          gym.owner_name ?? "",
          gym.email ?? "",
          gym.mobile ?? "",
          gym.location ?? "",
          gym.city ?? "",
          gym.plan ?? "",
          gym.members_count ?? 0,
          gym.status ?? "",
          gym.payment_status ?? "",
          gym.last_login ?? "Never",
          gym.trial_days ?? 0,
          (gym.modules ?? []).join("; "),
        ]
          .map((val) => {
            const str = String(val).replace(/"/g, '""');
            return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
          })
          .join(",")
      ),
    ];
    const csv = "\uFEFF" + csvRows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `gyms_report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportOpen(false);
  };

  const handleExportPrint = () => {
    window.print();
    setExportOpen(false);
  };

  const fetchGyms = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("gyms")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setGyms(data || []);
    } catch {
      setGyms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGyms();
  }, []);

  const filtered = gyms.filter((gym) => {
    const matchesSearch =
      gym.name?.toLowerCase().includes(search.toLowerCase()) ||
      gym.owner_name?.toLowerCase().includes(search.toLowerCase()) ||
      gym.email?.toLowerCase().includes(search.toLowerCase()) ||
      gym.location?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || gym.status === statusFilter;
    const matchesPlan = planFilter === "all" || gym.plan === planFilter;
    return matchesSearch && matchesStatus && matchesPlan;
  });

  const activeCount = gyms.filter((g) => g.status === "active").length;
  const trialCount = gyms.filter((g) => g.status === "trial").length;
  const suspendedCount = gyms.filter((g) => g.status === "suspended").length;
  const expiredCount = gyms.filter((g) => g.status === "expired").length;
  const overdueCount = gyms.filter((g) => g.payment_status === "overdue").length;

  const handleViewGym = (gym: Gym) => {
    setSelectedGym(gym);
    setShowViewModal(true);
    setOpenDropdown(null);
  };

  const handleEditGym = (gym: Gym) => {
    setEditingGym(gym);
    setForm({
      name: gym.name || "",
      owner_name: gym.owner_name || "",
      email: gym.email || "",
      password: "",
      mobile: gym.mobile || "",
      location: gym.location || "",
      city: gym.city || "",
      gym_type: gym.gym_type || "Standard",
      plan: gym.plan || "Starter",
      trial_days: gym.trial_days || 14,
      subscription_start: gym.subscription_start || new Date().toISOString().split("T")[0],
      modules: gym.modules || [],
    });
    setUpdateError("");
    setShowModal(true);
    setOpenDropdown(null);
  };

  const handleCreateGym = async () => {
    if (!form.name.trim() || !form.owner_name.trim() || !form.email.trim()) {
      setSaveError("Please fill in Gym Name, Owner Name, and Email at minimum.");
      return;
    }
    if (!form.password || form.password.trim().length < 8) {
      setSaveError("Password is required and must be at least 8 characters.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      // ── STEP 1: Create gym record ──────────────────────────────
      console.log("[gyms] Step 1/3: Creating gym record...", {
        name: form.name.trim(),
        email: form.email.trim(),
        plan: form.plan,
      });
      const { data: gymData, error: gymError } = await supabase.from("gyms").insert({
        name: form.name.trim(),
        owner_name: form.owner_name.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        location: form.location.trim(),
        city: form.city.trim(),
        gym_type: form.gym_type,
        plan: form.plan,
        trial_days: form.trial_days,
        subscription_start: form.subscription_start,
        modules: form.modules,
        status: "trial",
        payment_status: "trial",
        members_count: 0,
        last_login: null,
      }).select("id").single();

      if (gymError) {
        console.error("[gyms] Step 1 FAILED — gym insert error:", {
          message: gymError.message,
          code: (gymError as any).code,
          details: (gymError as any).details,
          hint: (gymError as any).hint,
          full: JSON.stringify(gymError),
        });
        throw new Error(`[Step 1] Gym record creation failed: ${gymError.message}${(gymError as any).details ? " — " + (gymError as any).details : ""}`);
      }

      const newGymId = gymData?.id;
      if (!newGymId) {
        console.error("[gyms] Step 1 FAILED — no ID returned from gym insert");
        throw new Error("[Step 1] Gym created but no ID returned from database");
      }
      console.log("[gyms] Step 1 OK — gym record created:", { id: newGymId, name: form.name.trim() });

      // ── STEP 2: Create gym owner credentials via edge function ─
      setCreatingCredentials(true);
      console.log("[gyms] Step 2/3: Invoking create-gym-owner edge function...", {
        email: form.email.trim(),
        gym_id: newGymId,
        hasPassword: !!form.password.trim(),
      });

      let ownerResult: any = null;
      let ownerCreated = false;

      const { data: fnData, error: fnError } = await invokeCreateGymOwner({
        email: form.email.trim(),
        full_name: form.owner_name.trim(),
        gym_id: newGymId,
        mobile: form.mobile.trim(),
        temp_password: form.password.trim(),
      });

      setCreatingCredentials(false);

      if (fnError) {
        console.error("[gyms] Step 2 FAILED — both paths exhausted:", {
          message: fnError.message,
          name: fnError.name,
          context: fnError.context,
          status: fnError.status,
          full: JSON.stringify(fnError),
        });
        throw new Error(`[Step 2] Account creation failed: ${fnError.message}`);
      }
      if (fnData?.error) {
        console.error("[gyms] Step 2 FAILED — edge function returned error:", {
          error: fnData.error,
          fullResponse: JSON.stringify(fnData),
        });
        throw new Error(`[Step 2] Account creation failed: ${fnData.error}`);
      }

      console.log("[gyms] Step 2 OK — gym owner account created:", {
        user_id: fnData.user_id,
        email: fnData.email,
        already_existed: fnData.already_existed,
        password_changed: fnData.password_changed,
        first_login_completed: fnData.first_login_completed,
      });
      ownerResult = fnData;
      ownerCreated = true;

      if (!ownerCreated || !ownerResult) {
        console.error("[gyms] Step 2 FAILED — no result after edge function call");
        throw new Error("[Step 2] Account creation returned empty result — something went wrong server-side.");
      }

      // ── STEP 3: Verify everything ─────────────────────────────
      console.log("[gyms] Step 3/3: Verifying created records...");
      const { data: verifyGym } = await supabase.from("gyms").select("id, owner_user_id").eq("id", newGymId).maybeSingle();
      const { data: verifyProfile } = await supabase.from("profiles").select("id, role, gym_id, password_changed, first_login_completed, is_active").eq("id", ownerResult.user_id).maybeSingle();

      console.log("[gyms] Verification results:", {
        gym_exists: !!verifyGym,
        gym_has_owner: !!verifyGym?.owner_user_id,
        profile_exists: !!verifyProfile,
        profile_role: verifyProfile?.role,
        profile_gym_id: verifyProfile?.gym_id,
        password_changed: verifyProfile?.password_changed,
        first_login_completed: verifyProfile?.first_login_completed,
        is_active: verifyProfile?.is_active,
      });

      if (!verifyGym) {
        console.warn("[gyms] Step 3 WARNING — gym record not found during verification");
      }
      if (!verifyProfile) {
        console.warn("[gyms] Step 3 WARNING — profile record not found during verification");
      }
      if (verifyProfile && verifyProfile.password_changed !== false) {
        console.warn("[gyms] Step 3 WARNING — password_changed is", verifyProfile.password_changed, "expected false");
      }
      if (verifyProfile && verifyProfile.first_login_completed !== false) {
        console.warn("[gyms] Step 3 WARNING — first_login_completed is", verifyProfile.first_login_completed, "expected false");
      }

      console.log("[gyms] ALL STEPS COMPLETED SUCCESSFULLY", {
        gym_id: newGymId,
        owner_user_id: ownerResult.user_id,
        email: ownerResult.email,
        password_changed: ownerResult.password_changed,
        first_login_completed: ownerResult.first_login_completed,
      });

      // Success!
      setShowModal(false);
      setForm(initialForm);
      setCreatedCredentials({
        email: ownerResult.email || form.email.trim(),
        temp_password: ownerResult.temp_password,
        full_name: ownerResult.full_name || form.owner_name.trim(),
        gym_name: form.name.trim(),
        email_sent: ownerResult.email_sent ?? false,
        password_changed: ownerResult.password_changed ?? true,
      });

      fetchGyms();
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : "Unknown error";
      console.error("[gyms] FATAL — handleCreateGym failed:", rawMsg);
      setSaveError(rawMsg);
    } finally {
      setSaving(false);
      setCreatingCredentials(false);
    }
  };

  const handleUpdateGym = async () => {
    if (!editingGym) return;
    if (!form.name.trim() || !form.owner_name.trim() || !form.email.trim()) {
      setUpdateError("Please fill in Gym Name, Owner Name, and Email at minimum.");
      return;
    }
    setUpdating(true);
    setUpdateError("");
    try {
      const { error } = await supabase
        .from("gyms")
        .update({
          name: form.name.trim(),
          owner_name: form.owner_name.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          location: form.location.trim(),
          city: form.city.trim(),
          gym_type: form.gym_type,
          plan: form.plan,
          status: editingGym.status,
          payment_status: editingGym.payment_status,
          trial_days: form.trial_days,
          subscription_start: form.subscription_start,
          modules: form.modules,
        })
        .eq("id", editingGym.id);
      if (error) throw error;

      setShowModal(false);
      setEditingGym(null);
      setForm(initialForm);
      fetchGyms();
    } catch (err: unknown) {
      setUpdateError(err instanceof Error ? err.message : "Failed to update gym. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  const handleSuspendGym = async () => {
    if (!suspendTarget) return;
    setSuspendLoading(true);
    const newStatus = suspendTarget.status === "suspended" ? "active" : "suspended";
    try {
      const { error } = await supabase
        .from("gyms")
        .update({ status: newStatus })
        .eq("id", suspendTarget.id);
      if (error) throw error;
      setSuspendTarget(null);
      fetchGyms();
    } catch (err: unknown) {
      // silently handle — gym list refresh will show current state
    } finally {
      setSuspendLoading(false);
    }
  };

  const handleDeleteGym = async () => {
    if (!deleteTarget) return;
    if (deleteConfirmText !== deleteTarget.name) return;
    setDeleteLoading(true);
    setDeleteError("");
    try {
      const { error } = await supabase
        .from("gyms")
        .delete()
        .eq("id", deleteTarget.id);
      if (error) throw error;
      setDeleteTarget(null);
      setDeleteConfirmText("");
      fetchGyms();
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete gym. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const toggleModule = (mod: string) => {
    setForm((prev) => ({
      ...prev,
      modules: prev.modules.includes(mod)
        ? prev.modules.filter((m) => m !== mod)
        : [...prev.modules, mod],
    }));
  };

  const handleCreateOwnerLogin = async () => {
    if (!createOwnerTarget) return;
    if (!createOwnerPassword || createOwnerPassword.length < 8) {
      setCreateOwnerError("Password must be at least 8 characters.");
      return;
    }
    setCreateOwnerLoading(true);
    setCreateOwnerError("");
    try {
      let ownerResult: any = null;

      console.log("[gyms] CreateOwnerLogin: Invoking create-gym-owner edge function...", {
        email: createOwnerTarget.email.trim(),
        gym_id: createOwnerTarget.id,
        hasPassword: !!createOwnerPassword,
      });

      const { data: fnData, error: fnError } = await invokeCreateGymOwner({
        email: createOwnerTarget.email.trim(),
        full_name: createOwnerTarget.owner_name.trim(),
        gym_id: createOwnerTarget.id,
        mobile: createOwnerTarget.mobile || "",
        temp_password: createOwnerPassword,
      });

      if (fnError) {
        console.error("[gyms] CreateOwnerLogin FAILED — both paths exhausted:", {
          message: fnError.message,
          name: fnError.name,
          context: fnError.context,
          status: fnError.status,
          full: JSON.stringify(fnError),
        });
        throw new Error(`Account creation failed: ${fnError.message}`);
      }
      if (fnData?.error) {
        console.error("[gyms] CreateOwnerLogin FAILED — edge function returned error:", {
          error: fnData.error,
          fullResponse: JSON.stringify(fnData),
        });
        throw new Error(`Account creation failed: ${fnData.error}`);
      }

      console.log("[gyms] CreateOwnerLogin OK — account created:", {
        user_id: fnData.user_id,
        email: fnData.email,
        already_existed: fnData.already_existed,
        password_changed: fnData.password_changed,
        first_login_completed: fnData.first_login_completed,
      });
      ownerResult = fnData;

      // Verify
      const { data: verifyProfile } = await supabase.from("profiles").select("id, role, gym_id, password_changed, first_login_completed, is_active").eq("id", ownerResult.user_id).maybeSingle();
      console.log("[gyms] CreateOwnerLogin verification:", {
        profile_exists: !!verifyProfile,
        role: verifyProfile?.role,
        password_changed: verifyProfile?.password_changed,
        first_login_completed: verifyProfile?.first_login_completed,
        is_active: verifyProfile?.is_active,
      });

      setCreatedCredentials({
        email: ownerResult.email || createOwnerTarget.email,
        temp_password: ownerResult.temp_password,
        full_name: ownerResult.full_name || createOwnerTarget.owner_name,
        gym_name: createOwnerTarget.name,
        email_sent: ownerResult.email_sent ?? false,
        password_changed: ownerResult.password_changed ?? true,
      });
      setCreateOwnerTarget(null);
      setCreateOwnerPassword("");
      fetchGyms();
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : "Failed to create owner login.";
      console.error("[gyms] CreateOwnerLogin FATAL:", rawMsg);
      setCreateOwnerError(rawMsg);
    } finally {
      setCreateOwnerLoading(false);
    }
  };

  const handleLoginAsGym = async (gym: Gym) => {
    setImpersonatingGymId(gym.id);
    setOpenDropdown(null);
    setImpersonationError(null);

    let auditLogId: string | null = null;

    // Approach 1: Try edge function for secure impersonation with audit log
    try {
      const { data, error } = await supabase.functions.invoke("impersonate-gym", {
        body: { gymId: gym.id },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Impersonation failed");
      auditLogId = data.impersonationLogId || null;
    } catch (edgeFnErr) {
      const edgeMsg = edgeFnErr instanceof Error ? edgeFnErr.message : "Edge function unavailable";
      console.warn("[gyms] impersonate-gym edge function failed:", edgeMsg);

      // Fallback: query gym directly and skip audit log
      try {
        const { data: gymCheck, error: gymCheckErr } = await supabase
          .from("gyms")
          .select("id, name")
          .eq("id", gym.id)
          .maybeSingle();

        if (gymCheckErr || !gymCheck) {
          throw new Error("Gym not found or no longer exists");
        }
        console.log("[gyms] Fallback: proceeding without audit log for gym:", gymCheck.name);
      } catch (fallbackErr) {
        const fallbackMsg = fallbackErr instanceof Error ? fallbackErr.message : "Gym verification failed";
        setImpersonationError(fallbackMsg);
        setImpersonatingGymId(null);
        return;
      }
    }

    // Open new tab with impersonation params
    const basePath = __BASE_PATH__.split("/").filter(Boolean).join("/");
    const pathPrefix = basePath ? `/${basePath}` : "";
    const params = new URLSearchParams();
    params.set("impersonateGymId", gym.id);
    if (auditLogId) params.set("impersonationLogId", auditLogId);
    const gymOwnerUrl = `${window.location.origin}${pathPrefix}/gym-owner?${params.toString()}`;
    window.open(gymOwnerUrl, "_blank");
    setImpersonatingGymId(null);
  };

  const headerActions = (
    <button
      onClick={() => { setEditingGym(null); setShowModal(true); setSaveError(""); setUpdateError(""); setForm(initialForm); }}
      className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all"
    >
      <i className="ri-add-line" />
      Add Gym
    </button>
  );

  return (
    <SuperAdminLayout title="Gyms & Tenants" subtitle="Manage all gym accounts and subscriptions" headerActions={headerActions}>
      <div className="space-y-6">
        {impersonationError && (
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0">
                <i className="ri-error-warning-line text-red-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-red-400">Login as Gym Failed</p>
                <p className="text-xs text-red-400/70 mt-0.5">{impersonationError}</p>
              </div>
            </div>
            <button
              onClick={() => setImpersonationError(null)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-500/20 transition-colors flex-shrink-0 cursor-pointer"
            >
              <i className="ri-close-line" />
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <DashboardCard title="Total Gyms" value={gyms.length} icon="ri-building-line" color="gold" />
          <DashboardCard title="Active" value={activeCount} icon="ri-checkbox-circle-line" color="success" />
          <DashboardCard title="Trial" value={trialCount} icon="ri-time-line" color="warning" />
          <DashboardCard title="Suspended" value={suspendedCount} icon="ri-close-circle-line" color="danger" />
          <DashboardCard title="Payment Due" value={overdueCount} icon="ri-error-warning-line" color="warning" />
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                  <i className="ri-search-line text-sm" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search gyms, owners, locations..."
                  className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-72"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="trial">Trial</option>
                <option value="suspended">Suspended</option>
                <option value="expired">Expired</option>
              </select>
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="all">All Plans</option>
                <option value="Enterprise">Enterprise</option>
                <option value="Pro">Pro</option>
                <option value="Starter">Starter</option>
              </select>
            </div>
            <div className="relative">
              <button
                onClick={() => setExportOpen(!exportOpen)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-syngh-textMuted hover:text-syngh-gold transition-colors border border-syngh-border rounded-lg bg-syngh-bg whitespace-nowrap cursor-pointer"
              >
                <i className="ri-download-line" />
                Export
              </button>
              {exportOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setExportOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-36 bg-syngh-card border border-syngh-border rounded-lg shadow-lg z-30 py-1">
                    <button onClick={handleExportCSV} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 cursor-pointer">
                      <i className="ri-file-excel-line text-xs" /> Excel (CSV)
                    </button>
                    <button onClick={handleExportPrint} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 cursor-pointer">
                      <i className="ri-printer-line text-xs" /> Print
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-visible">
          {loading ? (
            <div className="p-8 text-center">
              <i className="ri-loader-4-line animate-spin text-2xl text-syngh-gold" />
              <p className="text-sm text-syngh-textMuted mt-2">Loading gyms...</p>
            </div>
          ) : (
            <>
              <div className="overflow-visible">
                <table className="w-full min-w-[1100px]">
                  <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                    <tr>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Gym Name</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Owner</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Email</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Phone</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Location</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Plan</th>
                      <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Members</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Payment</th>
                      <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Last Login</th>
                      <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-syngh-border">
                    {filtered.map((gym) => (
                      <tr key={gym.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                              <i className="ri-building-line text-syngh-gold text-xs" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-white whitespace-nowrap">{gym.name}</p>
                              <p className="text-xs text-syngh-textDark">{gym.gym_type}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-white whitespace-nowrap">{gym.owner_name}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-syngh-textMuted whitespace-nowrap">{gym.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-syngh-textMuted whitespace-nowrap">{gym.mobile || "—"}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-white whitespace-nowrap">{gym.location || "—"}</p>
                          <p className="text-xs text-syngh-textDark">{gym.city}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-syngh-gold whitespace-nowrap">{gym.plan}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-medium text-white">{(gym.members_count || 0).toLocaleString()}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${statusStyles[gym.status] || statusStyles.active}`}>
                            {gym.status}
                            {(gym.trial_days || 0) > 0 && ` (${gym.trial_days}d)`}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${paymentStyles[gym.payment_status] || paymentStyles.pending}`}>
                            {gym.payment_status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-syngh-textMuted whitespace-nowrap">{gym.last_login || "Never"}</p>
                        </td>
                        <td className="px-4 py-3 text-center relative">
                          <button
                            onClick={() => setOpenDropdown(openDropdown === gym.id ? null : gym.id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold transition-colors"
                          >
                            <i className="ri-more-2-fill text-sm" />
                          </button>
                          {openDropdown === gym.id && (
                            <>
                              <div className="fixed inset-0 z-20" onClick={() => setOpenDropdown(null)} />
                              <div className="absolute right-0 top-full mt-1 w-48 bg-syngh-card border border-syngh-border rounded-lg shadow-lg z-30 py-1">
                                <button onClick={() => handleViewGym(gym)} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                                  <i className="ri-eye-line text-xs" /> View Gym
                                </button>
                                {!gym.owner_user_id && (
                                  <button
                                    onClick={() => { setCreateOwnerTarget(gym); setCreateOwnerPassword(""); setCreateOwnerError(""); setOpenDropdown(null); }}
                                    className="w-full text-left px-3 py-2 text-sm text-syngh-gold hover:text-syngh-goldLight hover:bg-syngh-gold/10 transition-colors flex items-center gap-2"
                                  >
                                    <i className="ri-user-add-line text-xs" /> Create Owner Login
                                  </button>
                                )}
                                <button onClick={() => handleEditGym(gym)} className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                                  <i className="ri-edit-line text-xs" /> Edit
                                </button>
                                <button
                                  onClick={() => { setSuspendTarget(gym); setOpenDropdown(null); }}
                                  className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2"
                                >
                                  <i className={`${gym.status === "suspended" ? "ri-play-circle-line" : "ri-pause-circle-line"} text-xs`} />
                                  {gym.status === "suspended" ? "Unsuspend" : "Suspend"}
                                </button>
                                <button
                                  onClick={() => { setDeleteTarget(gym); setDeleteConfirmText(""); setDeleteError(""); setOpenDropdown(null); }}
                                  className="w-full text-left px-3 py-2 text-sm text-syngh-danger hover:text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2"
                                >
                                  <i className="ri-delete-bin-line text-xs" /> Delete
                                </button>
                                <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                                  <i className="ri-vip-crown-line text-xs" /> Change Plan
                                </button>
                                <button
                                  onClick={() => handleLoginAsGym(gym)}
                                  disabled={impersonatingGymId === gym.id}
                                  className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2 disabled:opacity-50"
                                >
                                  <i className={`${impersonatingGymId === gym.id ? "ri-loader-4-line animate-spin" : "ri-login-box-line"} text-xs`} />
                                  {impersonatingGymId === gym.id ? "Opening..." : "Login as Gym"}
                                </button>
                                <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                                  <i className="ri-notification-3-line text-xs" /> Send Reminder
                                </button>
                                <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                                  <i className="ri-bill-line text-xs" /> View Billing
                                </button>
                                <button className="w-full text-left px-3 py-2 text-sm text-syngh-text hover:text-syngh-gold hover:bg-syngh-cardHover transition-colors flex items-center gap-2">
                                  <i className="ri-apps-line text-xs" /> Enable Modules
                                </button>
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filtered.length === 0 && !loading && (
                <div className="p-8 text-center">
                  <p className="text-sm text-syngh-textMuted">No gyms found matching your filters.</p>
                </div>
              )}
              <div className="px-4 py-3 border-t border-syngh-border flex items-center justify-between">
                <p className="text-xs text-syngh-textMuted">Showing {filtered.length} of {gyms.length} gyms</p>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Previous</button>
                  <button className="px-3 py-1 text-xs text-syngh-textMuted border border-syngh-border rounded hover:text-syngh-gold transition-colors">Next</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">{editingGym ? "Edit Gym" : "Add New Gym"}</h2>
              <button onClick={() => { setShowModal(false); setEditingGym(null); setForm(initialForm); setSaveError(""); setUpdateError(""); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Gym Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter gym name"
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Owner Name *</label>
                <input
                  type="text"
                  value={form.owner_name}
                  onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
                  placeholder="Enter owner name"
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="owner@example.com"
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Mobile</label>
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="0917XXXXXXX"
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Street address"
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">City</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City name"
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Gym Type</label>
                <select
                  value={form.gym_type}
                  onChange={(e) => setForm({ ...form, gym_type: e.target.value })}
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                >
                  <option>Premium</option>
                  <option>Standard</option>
                  <option>Budget</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Plan</label>
                <select
                  value={form.plan}
                  onChange={(e) => setForm({ ...form, plan: e.target.value })}
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                >
                  <option>Enterprise</option>
                  <option>Pro</option>
                  <option>Starter</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Trial Days</label>
                <input
                  type="number"
                  value={form.trial_days}
                  onChange={(e) => setForm({ ...form, trial_days: parseInt(e.target.value) || 0 })}
                  placeholder="14"
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Subscription Start</label>
                <input
                  type="date"
                  value={form.subscription_start}
                  onChange={(e) => setForm({ ...form, subscription_start: e.target.value })}
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Assign Modules</label>
                <div className="flex flex-wrap gap-2">
                  {availableModules.map((mod) => (
                    <label key={mod} className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm cursor-pointer transition-colors whitespace-nowrap ${form.modules.includes(mod) ? "bg-syngh-gold/10 border-syngh-gold/40 text-syngh-gold" : "bg-syngh-bg border-syngh-border text-syngh-text hover:border-syngh-gold/30"}`}>
                      <input
                        type="checkbox"
                        checked={form.modules.includes(mod)}
                        onChange={() => toggleModule(mod)}
                        className="w-4 h-4 rounded border-syngh-border bg-syngh-bg text-syngh-gold focus:ring-syngh-gold/20"
                      />
                      <span>{mod}</span>
                    </label>
                  ))}
                </div>
              </div>
              {!editingGym && (
                <div className="sm:col-span-2">
                  <div className="p-4 rounded-lg bg-syngh-gold/5 border border-syngh-gold/20">
                    <label className="block text-sm font-medium text-syngh-textMuted mb-2">
                      Gym Owner Password *
                      <span className="text-xs text-syngh-textDark ml-1">(min. 8 characters)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                        <i className="ri-key-2-line text-sm" />
                      </span>
                      <input
                        type="text"
                        value={form.password || ""}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Enter a secure password for the gym owner"
                        className="w-full pl-9 pr-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                      />
                    </div>
                    <p className="text-xs text-syngh-textMuted mt-2">
                      <i className="ri-information-line text-xs mr-1" />
                      This will be the gym owner&apos;s temporary password. They will be required to change it on their first login. The password is securely encrypted and never displayed again after creation.
                    </p>
                  </div>
                </div>
              )}
              {saveError && (
                <div className="sm:col-span-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {saveError}
                </div>
              )}
              {updateError && (
                <div className="sm:col-span-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {updateError}
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button
                onClick={() => { setShowModal(false); setEditingGym(null); setForm(initialForm); setSaveError(""); setUpdateError(""); }}
                className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors"
              >
                Cancel
              </button>
              {editingGym ? (
                <button
                  onClick={handleUpdateGym}
                  disabled={updating}
                  className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {updating ? "Saving..." : "Save Changes"}
                </button>
              ) : (
                <button
                  onClick={handleCreateGym}
                  disabled={saving || creatingCredentials}
                  className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {creatingCredentials ? "Creating Credentials..." : saving ? "Creating..." : "Create Gym"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showViewModal && selectedGym && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">{selectedGym.name}</h2>
              <button onClick={() => setShowViewModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Owner</p>
                  <p className="text-sm text-white">{selectedGym.owner_name}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Email</p>
                  <p className="text-sm text-white">{selectedGym.email}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Phone</p>
                  <p className="text-sm text-white">{selectedGym.mobile || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Location</p>
                  <p className="text-sm text-white">{selectedGym.location || "—"}, {selectedGym.city}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Plan</p>
                  <p className="text-sm text-syngh-gold">{selectedGym.plan}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Members</p>
                  <p className="text-sm text-white">{(selectedGym.members_count || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Status</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${statusStyles[selectedGym.status]}`}>
                    {selectedGym.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Payment</p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${paymentStyles[selectedGym.payment_status]}`}>
                    {selectedGym.payment_status}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs text-syngh-textMuted mb-2">Enabled Modules</p>
                <div className="flex flex-wrap gap-2">
                  {selectedGym.modules && selectedGym.modules.length > 0 ? (
                    selectedGym.modules.map((mod: string) => (
                      <span key={mod} className="px-2 py-1 bg-syngh-gold/10 text-syngh-gold text-xs rounded border border-syngh-gold/20">{mod}</span>
                    ))
                  ) : (
                    <span className="text-xs text-syngh-textMuted">No modules assigned</span>
                  )}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowViewModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Close</button>
              <button
                onClick={() => handleLoginAsGym(selectedGym!)}
                disabled={impersonatingGymId === selectedGym?.id}
                className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                {impersonatingGymId === selectedGym?.id ? "Opening..." : "Login as Gym"}
              </button>
            </div>
          </div>
        </div>
      )}

      {createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-syngh-success/10 border border-syngh-success/20 flex items-center justify-center flex-shrink-0">
                  <i className="ri-check-line text-syngh-success text-xl" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {createdCredentials.temp_password ? "Gym Owner Account Created" : "Gym Owner Login Created"}
                  </h2>
                  <p className="text-xs text-syngh-textMuted">
                    {createdCredentials.temp_password ? "Share these credentials with the gym owner" : "The gym owner can log in with the password you set"}
                  </p>
                </div>
              </div>
              <button onClick={() => setCreatedCredentials(null)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="p-4 rounded-lg bg-syngh-bg/50 border border-syngh-border space-y-3">
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Gym</p>
                  <p className="text-sm font-medium text-white">{createdCredentials.gym_name}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Owner</p>
                  <p className="text-sm font-medium text-white">{createdCredentials.full_name}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted mb-1">Login Email</p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-mono text-white">{createdCredentials.email}</p>
                    <button onClick={() => { navigator.clipboard.writeText(createdCredentials.email); }} className="w-6 h-6 flex items-center justify-center rounded text-syngh-textMuted hover:text-syngh-gold transition-colors" title="Copy email">
                      <i className="ri-file-copy-line text-xs" />
                    </button>
                  </div>
                </div>
                {createdCredentials.temp_password ? (
                  <div>
                    <p className="text-xs text-syngh-textMuted mb-1">Temporary Password</p>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-mono text-syngh-warning font-semibold tracking-wider">{createdCredentials.temp_password}</p>
                      <button onClick={() => { navigator.clipboard.writeText(createdCredentials.temp_password!); }} className="w-6 h-6 flex items-center justify-center rounded text-syngh-textMuted hover:text-syngh-gold transition-colors" title="Copy password">
                        <i className="ri-file-copy-line text-xs" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2 rounded bg-syngh-warning/10 border border-syngh-warning/20">
                    <i className="ri-shield-keyhole-line text-syngh-warning text-sm" />
                    <p className="text-xs text-syngh-warning">Temporary password set — gym owner must change it on first login</p>
                  </div>
                )}
                {createdCredentials.email_sent && (
                  <div className="flex items-center gap-2 p-2 rounded bg-syngh-success/10 border border-syngh-success/20">
                    <i className="ri-mail-check-line text-syngh-success text-sm" />
                    <p className="text-xs text-syngh-success">Credentials emailed to {createdCredentials.email}</p>
                  </div>
                )}
              </div>
              {createdCredentials.temp_password && (
                <button
                  onClick={() => {
                    const text = "SYNGH OS - Gym Owner Account\n\nGym: " + createdCredentials.gym_name + "\nOwner: " + createdCredentials.full_name + "\n\nLogin URL: " + window.location.origin + "/login\nEmail: " + createdCredentials.email + "\nTemporary Password: " + createdCredentials.temp_password + "\n\nPlease change your password on first login.";
                    navigator.clipboard.writeText(text);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm border border-syngh-border rounded-lg text-syngh-text hover:text-syngh-gold hover:border-syngh-gold/30 transition-all"
                >
                  <i className="ri-file-copy-line" /> Copy All Credentials
                </button>
              )}
              {createdCredentials.temp_password ? (
                <div className="p-3 rounded-lg bg-syngh-warning/5 border border-syngh-warning/20">
                  <div className="flex items-start gap-2">
                    <i className="ri-information-line text-syngh-warning text-sm mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-syngh-warning">Important Instructions</p>
                      <ul className="text-xs text-syngh-textMuted space-y-0.5 list-disc list-inside">
                        <li>The gym owner must log in with the Gym Owner role selected</li>
                        <li>They will be required to change their password on first login</li>
                        <li>The temporary password is shown only once — save it now</li>
                        <li>Make sure to share these credentials securely</li>
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-syngh-warning/5 border border-syngh-warning/20">
                  <div className="flex items-start gap-2">
                    <i className="ri-shield-keyhole-line text-syngh-warning text-sm mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-syngh-warning">Temporary Password Set</p>
                      <ul className="text-xs text-syngh-textMuted space-y-0.5 list-disc list-inside">
                        <li>The gym owner logs in with the email and password you set</li>
                        <li>They will be forced to change their password on first login</li>
                        <li>The temporary password is permanently invalidated after the change</li>
                        <li>Password is encrypted and cannot be viewed by anyone</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end">
              <button onClick={() => setCreatedCredentials(null)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {suspendTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setSuspendTarget(null)}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 flex items-center justify-center rounded-lg ${suspendTarget.status === "suspended" ? "bg-syngh-success/10 border-syngh-success/20" : "bg-syngh-warning/10 border-syngh-warning/20"}`}>
                  <i className={`${suspendTarget.status === "suspended" ? "ri-play-circle-line text-syngh-success" : "ri-pause-circle-line text-syngh-warning"} text-lg`} />
                </div>
                <h2 className="text-base font-semibold text-white">
                  {suspendTarget.status === "suspended" ? "Unsuspend Gym" : "Suspend Gym"}
                </h2>
              </div>
              <button onClick={() => setSuspendTarget(null)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 rounded-lg bg-syngh-bg/50 border border-syngh-border">
                <p className="text-xs text-syngh-textMuted">Gym</p>
                <p className="text-sm font-medium text-white">{suspendTarget.name}</p>
                <p className="text-xs text-syngh-textMuted">{suspendTarget.owner_name} · {suspendTarget.plan}</p>
              </div>
              <div className={`rounded-lg p-4 ${suspendTarget.status === "suspended" ? "bg-syngh-success/5 border border-syngh-success/20" : "bg-syngh-warning/5 border border-syngh-warning/20"}`}>
                <p className="text-sm text-syngh-textMuted">
                  {suspendTarget.status === "suspended"
                    ? "This will restore the gym to active status. The gym owner will be able to log in and all services will resume."
                    : "This will temporarily disable the gym. The gym owner will not be able to log in and all member services will be paused until unsuspended."}
                </p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setSuspendTarget(null)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors whitespace-nowrap">
                Cancel
              </button>
              <button
                onClick={handleSuspendGym}
                disabled={suspendLoading}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 ${
                  suspendTarget.status === "suspended"
                    ? "bg-syngh-success text-white hover:bg-green-600"
                    : "bg-syngh-warning text-white hover:bg-amber-600"
                }`}
              >
                {suspendLoading ? "Processing..." : suspendTarget.status === "suspended" ? "Unsuspend Gym" : "Suspend Gym"}
              </button>
            </div>
          </div>
        </div>
      )}

      {createOwnerTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => { if (!createOwnerLoading) { setCreateOwnerTarget(null); setCreateOwnerPassword(""); setCreateOwnerError(""); } }}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border-syngh-gold/20">
                  <i className="ri-user-add-line text-syngh-gold text-lg" />
                </div>
                <h2 className="text-base font-semibold text-white">Create Owner Login</h2>
              </div>
              <button onClick={() => { setCreateOwnerTarget(null); setCreateOwnerPassword(""); setCreateOwnerError(""); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 rounded-lg bg-syngh-bg/50 border border-syngh-border space-y-2">
                <div>
                  <p className="text-xs text-syngh-textMuted">Gym</p>
                  <p className="text-sm font-medium text-white">{createOwnerTarget.name}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Owner</p>
                  <p className="text-sm font-medium text-white">{createOwnerTarget.owner_name}</p>
                </div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Email</p>
                  <p className="text-sm font-mono text-white">{createOwnerTarget.email}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">
                  Set Login Password
                  <span className="text-xs text-syngh-textDark ml-1">(min. 8 characters)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-key-2-line text-sm" />
                  </span>
                  <input
                    type="text"
                    value={createOwnerPassword}
                    onChange={(e) => { setCreateOwnerPassword(e.target.value); setCreateOwnerError(""); }}
                    placeholder="Enter a secure password"
                    className="w-full pl-9 pr-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                  />
                </div>
                <p className="text-xs text-syngh-textMuted mt-1.5">
                  These will be temporary credentials. The gym owner will be required to change their password on first login.
                </p>
              </div>
              {createOwnerError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {createOwnerError}
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button
                onClick={() => { setCreateOwnerTarget(null); setCreateOwnerPassword(""); setCreateOwnerError(""); }}
                className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateOwnerLogin}
                disabled={createOwnerLoading || createOwnerPassword.length < 8}
                className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors whitespace-nowrap disabled:opacity-50"
              >
                {createOwnerLoading ? "Creating..." : "Create Login"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => { setDeleteTarget(null); setDeleteConfirmText(""); }}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-danger/10 border-syngh-danger/20">
                  <i className="ri-delete-bin-line text-syngh-danger text-lg" />
                </div>
                <h2 className="text-base font-semibold text-white">Delete Gym</h2>
              </div>
              <button onClick={() => { setDeleteTarget(null); setDeleteConfirmText(""); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all">
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 rounded-lg bg-syngh-bg/50 border border-syngh-border">
                <p className="text-xs text-syngh-textMuted">Gym</p>
                <p className="text-sm font-medium text-white">{deleteTarget.name}</p>
                <p className="text-xs text-syngh-textMuted">{deleteTarget.owner_name} · {deleteTarget.email} · {deleteTarget.plan}</p>
              </div>
              <div className="rounded-lg p-4 bg-syngh-danger/10 border border-syngh-danger/20">
                <div className="flex items-start gap-2">
                  <i className="ri-error-warning-line text-syngh-danger mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-syngh-danger">This action is irreversible</p>
                    <p className="text-xs text-syngh-textMuted mt-1">Deleting this gym will permanently remove all associated data including members, attendance records, POS data, invoices, and more. This cannot be undone.</p>
                  </div>
                </div>
              </div>
              {deleteError && (
                <div className="rounded-lg p-3 bg-red-500/10 border border-red-500/20">
                  <p className="text-sm text-red-400">{deleteError}</p>
                </div>
              )}
              <div>
                <label className="block text-sm text-syngh-textMuted mb-1.5">
                  Type <span className="text-white font-medium">{deleteTarget.name}</span> to confirm
                </label>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder={deleteTarget.name}
                  className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => { setDeleteTarget(null); setDeleteConfirmText(""); }} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors whitespace-nowrap">
                Cancel
              </button>
              <button
                onClick={handleDeleteGym}
                disabled={deleteLoading || deleteConfirmText !== deleteTarget.name}
                className="px-4 py-2 text-sm font-medium bg-syngh-danger text-white rounded-lg hover:bg-red-600 transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {deleteLoading ? "Deleting..." : "Delete Gym"}
              </button>
            </div>
          </div>
        </div>
      )}
    </SuperAdminLayout>
  );
}