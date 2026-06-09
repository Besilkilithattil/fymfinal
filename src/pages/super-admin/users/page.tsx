import { useState, useCallback } from "react";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import { KpiCard } from "@/components/feature/DashboardComponents";
import { internalUsers, loginHistory } from "@/mocks/internalUsers";
import type { InternalUser } from "@/mocks/internalUsers";
import { useActivityLogStatic } from "@/hooks/useActivityLog";
import UsersTab from "./components/UsersTab";
import RolesTab from "./components/RolesTab";
import LoginHistoryTab from "./components/LoginHistoryTab";
import ActivityLogsTab from "./components/ActivityLogsTab";
import UserFormModal from "./components/UserFormModal";
import UserDetailModal from "./components/UserDetailModal";
import ChangeRoleModal from "./components/ChangeRoleModal";
import ResetPasswordModal from "./components/ResetPasswordModal";
import DeleteConfirmModal from "./components/DeleteConfirmModal";

const currentUserRole = "Main Super Admin";

const tabs = [
  { id: "users", label: "Users", icon: "ri-team-line", count: internalUsers.length },
  { id: "roles", label: "Roles", icon: "ri-shield-check-line", count: 7 },
  { id: "permissions", label: "Permissions", icon: "ri-key-line", count: 0 },
  { id: "access", label: "Access Scope", icon: "ri-global-line", count: 0 },
  { id: "login-history", label: "Login History", icon: "ri-login-circle-line", count: loginHistory.length },
  { id: "activity-logs", label: "Activity Logs", icon: "ri-file-list-line", count: 15 },
];

export default function UsersRolesPage() {
  const { logAction } = useActivityLogStatic();
  const [users, setUsers] = useState<InternalUser[]>(internalUsers);
  const [activeTab, setActiveTab] = useState("users");
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showChangeRoleModal, setShowChangeRoleModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<InternalUser | null>(null);
  const [deleteBlockMsg, setDeleteBlockMsg] = useState("");

  const showToast = useCallback((message: string, type: "success" | "error" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const activeUsers = users.filter((u) => u.status === "active");
  const adminCount = users.filter((u) => u.role === "Admin" || u.role === "Main Super Admin").length;
  const supportCount = users.filter((u) => u.role === "Support" || u.role === "Technical Support").length;
  const inactiveCount = users.filter((u) => u.status === "inactive").length;
  const todayLogins = loginHistory.filter((l) => l.loginTime.startsWith("2026-05-31") && l.status === "success").length;

  const handleSaveUser = (user: InternalUser) => {
    const exists = users.find((u) => u.id === user.id);
    if (exists) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? user : u)));
      logAction("Users", "Edit", user.fullName, `User profile updated`);
      showToast(`User "${user.fullName}" updated successfully`, "success");
    } else {
      setUsers((prev) => [...prev, user]);
      logAction("Users", "Create", user.fullName, `New user created with role ${user.role}`);
      showToast(`User "${user.fullName}" created successfully`, "success");
    }
    setShowFormModal(false);
    setSelectedUser(null);
  };

  const handleView = (user: InternalUser) => {
    setSelectedUser(user);
    setShowDetailModal(true);
  };

  const handleEdit = (user: InternalUser) => {
    setSelectedUser(user);
    setShowFormModal(true);
    setShowDetailModal(false);
  };

  const handleResetPassword = (user: InternalUser) => {
    setSelectedUser(user);
    setShowResetPasswordModal(true);
    setShowDetailModal(false);
  };

  const handleResetPasswordConfirm = (user: InternalUser, password: string) => {
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, forcePasswordChange: true, updatedAt: new Date().toISOString().split("T")[0] } : u)));
    logAction("Users", "Reset Password", user.fullName, "Password reset with temporary password");
    showToast(`Password reset for "${user.fullName}"`, "success");
    setShowResetPasswordModal(false);
  };

  const handleChangeRole = (user: InternalUser) => {
    setSelectedUser(user);
    setShowChangeRoleModal(true);
    setShowDetailModal(false);
  };

  const handleChangeRoleConfirm = (user: InternalUser, newRole: string, reason: string) => {
    const scopeMap: Record<string, string> = {
      "Main Super Admin": "All Platform",
      "Admin": "All Platform",
      "Support": "Support Only",
      "Sales": "Sales Only",
      "Billing Staff": "Billing Only",
      "Technical Support": "Technical Only",
      "Read Only Auditor": "Read Only",
    };
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? { ...u, role: newRole, accessScope: scopeMap[newRole] || u.accessScope, updatedAt: new Date().toISOString().split("T")[0] }
          : u
      )
    );
    logAction("Users", "Change Role", user.fullName, `Role changed from ${user.role} to ${newRole}. Reason: ${reason}`);
    showToast(`Role changed for "${user.fullName}" to ${newRole}`, "success");
    setShowChangeRoleModal(false);
  };

  const handleActivate = (user: InternalUser) => {
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, status: "active" as const, updatedAt: new Date().toISOString().split("T")[0] } : u)));
    logAction("Users", "Activate", user.fullName, "User account activated");
    showToast(`User "${user.fullName}" activated`, "success");
  };

  const handleDeactivate = (user: InternalUser) => {
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, status: "inactive" as const, updatedAt: new Date().toISOString().split("T")[0] } : u)));
    logAction("Users", "Deactivate", user.fullName, "User account deactivated");
    showToast(`User "${user.fullName}" deactivated`, "warning");
  };

  const handleDelete = (user: InternalUser) => {
    if (currentUserRole !== "Main Super Admin") {
      setDeleteBlockMsg("Only Main Super Admin can delete users.");
      setSelectedUser(user);
      setShowDeleteModal(true);
      return;
    }
    if (user.role === "Main Super Admin") {
      setDeleteBlockMsg("Main Super Admin cannot be deleted.");
      setSelectedUser(user);
      setShowDeleteModal(true);
      return;
    }
    setDeleteBlockMsg("");
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = (user: InternalUser, reason: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    logAction("Users", "Delete", user.fullName, `User deleted. Reason: ${reason}`);
    showToast(`User "${user.fullName}" deleted`, "success");
    setShowDeleteModal(false);
  };

  const headerActions = (
    <button
      onClick={() => { setSelectedUser(null); setShowFormModal(true); }}
      className="syngh-btn-primary text-sm px-4 py-2"
    >
      <i className="ri-user-add-line mr-1" /> Create User
    </button>
  );

  return (
    <SuperAdminLayout title="Users & Roles" subtitle="Manage internal users, roles, permissions, and access control" headerActions={headerActions}>
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <KpiCard title="Total Internal Users" value={users.length} icon="ri-team-line" color="gold" />
          <KpiCard title="Active Users" value={activeUsers.length} icon="ri-checkbox-circle-line" color="success" />
          <KpiCard title="Admins" value={adminCount} icon="ri-shield-user-line" color="gold" />
          <KpiCard title="Support Users" value={supportCount} icon="ri-customer-service-2-line" color="info" />
          <KpiCard title="Inactive Users" value={inactiveCount} icon="ri-pause-circle-line" color="warning" />
          <KpiCard title="Today Logins" value={todayLogins} icon="ri-login-circle-line" color="success" />
        </div>

        {/* Main Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`syngh-tab ${activeTab === tab.id ? "active" : ""}`}
            >
              <i className={`${tab.icon} mr-1.5`} />
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {(activeTab === "users" || activeTab === "permissions" || activeTab === "access") && (
          <UsersTab
            users={users}
            onView={handleView}
            onEdit={handleEdit}
            onResetPassword={handleResetPassword}
            onChangeRole={handleChangeRole}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
            onDelete={handleDelete}
            currentUserRole={currentUserRole}
          />
        )}
        {activeTab === "roles" && <RolesTab />}
        {activeTab === "login-history" && <LoginHistoryTab />}
        {activeTab === "activity-logs" && <ActivityLogsTab />}
      </div>

      {/* Modals */}
      <UserFormModal
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSave={handleSaveUser}
        user={selectedUser}
      />

      <UserDetailModal
        open={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        user={selectedUser}
        onEdit={handleEdit}
        onResetPassword={handleResetPassword}
        onChangeRole={handleChangeRole}
        onActivate={handleActivate}
        onDeactivate={handleDeactivate}
      />

      <ChangeRoleModal
        open={showChangeRoleModal}
        onClose={() => setShowChangeRoleModal(false)}
        onConfirm={handleChangeRoleConfirm}
        user={selectedUser}
      />

      <ResetPasswordModal
        open={showResetPasswordModal}
        onClose={() => setShowResetPasswordModal(false)}
        onConfirm={handleResetPasswordConfirm}
        user={selectedUser}
      />

      <DeleteConfirmModal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        user={selectedUser}
        canDelete={!deleteBlockMsg}
        blockReason={deleteBlockMsg}
      />

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg syngh-animate-slideInRight"
          style={{
            background: toast.type === "success" ? "rgba(22,163,74,0.08)" : toast.type === "error" ? "rgba(220,38,38,0.08)" : "rgba(245,158,11,0.08)",
            borderColor: toast.type === "success" ? "rgba(22,163,74,0.2)" : toast.type === "error" ? "rgba(220,38,38,0.2)" : "rgba(245,158,11,0.2)",
            color: toast.type === "success" ? "#16A34A" : toast.type === "error" ? "#DC2626" : "#D97706",
          }}
        >
          <i className={`${toast.type === "success" ? "ri-checkbox-circle-line" : toast.type === "error" ? "ri-close-circle-line" : "ri-alert-line"} text-lg`} />
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}
    </SuperAdminLayout>
  );
}