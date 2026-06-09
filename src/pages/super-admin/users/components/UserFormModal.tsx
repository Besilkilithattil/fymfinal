import { useState, useEffect } from "react";
import type { InternalUser } from "@/mocks/internalUsers";
import { userRoles, accessScopes } from "@/mocks/internalUsers";

interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (user: InternalUser) => void;
  user: InternalUser | null;
}

export default function UserFormModal({ open, onClose, onSave, user }: UserFormModalProps) {
  const [form, setForm] = useState<Partial<InternalUser>>({
    fullName: "",
    email: "",
    mobile: "",
    username: "",
    role: "Support",
    accessScope: "Support Only",
    status: "active",
    forcePasswordChange: true,
  });
  const [tempPassword, setTempPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>();

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        username: user.username,
        role: user.role,
        accessScope: user.accessScope,
        status: user.status,
        forcePasswordChange: user.forcePasswordChange,
      });
      setTempPassword("");
    } else {
      setForm({
        fullName: "",
        email: "",
        mobile: "",
        username: "",
        role: "Support",
        accessScope: "Support Only",
        status: "active",
        forcePasswordChange: true,
      });
      setTempPassword("");
    }
    setErrors({});
  }, [user, open]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName?.trim()) e.fullName = "Full name is required";
    if (!form.email?.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email format";
    if (!form.mobile?.trim()) e.mobile = "Mobile is required";
    if (!form.username?.trim()) e.username = "Username is required";
    if (!user && !tempPassword.trim()) e.password = "Temporary password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const now = new Date().toISOString().split("T")[0];
    const saved: InternalUser = {
      id: user?.id || `USR-${Date.now().toString(36).toUpperCase()}`,
      fullName: form.fullName || "",
      email: form.email || "",
      mobile: form.mobile || "",
      username: form.username || "",
      role: form.role || "Support",
      accessScope: form.accessScope || "Support Only",
      status: (form.status as "active" | "inactive") || "active",
      lastLogin: user?.lastLogin || "Never",
      createdBy: user?.createdBy || "Carlos Reyes",
      createdAt: user?.createdAt || now,
      updatedAt: now,
      profilePhoto: user?.profilePhoto || "",
      forcePasswordChange: form.forcePasswordChange ?? true,
      loginCount: user?.loginCount || 0,
      twoFactorEnabled: user?.twoFactorEnabled || false,
    };
    onSave(saved);
  };

  const handleRoleChange = (role: string) => {
    const scopeMap: Record<string, string> = {
      "Main Super Admin": "All Platform",
      "Admin": "All Platform",
      "Support": "Support Only",
      "Sales": "Sales Only",
      "Billing Staff": "Billing Only",
      "Technical Support": "Technical Only",
      "Read Only Auditor": "Read Only",
    };
    setForm((prev) => ({ ...prev, role, accessScope: scopeMap[role] || prev.accessScope }));
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="syngh-modal w-full max-w-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className={`ri-${user ? "edit-line" : "user-add-line"} text-syngh-gold text-lg`} />
            </div>
            <h2 className="text-lg font-semibold text-white">{user ? "Edit User" : "Create User"}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-syngh-textMuted mb-1.5">Full Name <span className="text-syngh-danger">*</span></label>
              <input
                value={form.fullName || ""}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="e.g. Juan dela Cruz"
                className="w-full px-3 py-2 syngh-input-3d text-sm"
              />
              {errors.fullName && <p className="text-xs text-syngh-danger mt-1">{errors.fullName}</p>}
            </div>
            <div>
              <label className="block text-sm text-syngh-textMuted mb-1.5">Email <span className="text-syngh-danger">*</span></label>
              <input
                type="email"
                value={form.email || ""}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="e.g. juan@syngh.os"
                className="w-full px-3 py-2 syngh-input-3d text-sm"
              />
              {errors.email && <p className="text-xs text-syngh-danger mt-1">{errors.email}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-syngh-textMuted mb-1.5">Mobile <span className="text-syngh-danger">*</span></label>
              <input
                value={form.mobile || ""}
                onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                placeholder="e.g. +63 917 123 4567"
                className="w-full px-3 py-2 syngh-input-3d text-sm"
              />
              {errors.mobile && <p className="text-xs text-syngh-danger mt-1">{errors.mobile}</p>}
            </div>
            <div>
              <label className="block text-sm text-syngh-textMuted mb-1.5">Username <span className="text-syngh-danger">*</span></label>
              <input
                value={form.username || ""}
                onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                placeholder="e.g. juan.dc"
                className="w-full px-3 py-2 syngh-input-3d text-sm"
              />
              {errors.username && <p className="text-xs text-syngh-danger mt-1">{errors.username}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-syngh-textMuted mb-1.5">Role <span className="text-syngh-danger">*</span></label>
              <select
                value={form.role || "Support"}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full px-3 py-2 syngh-input-3d text-sm"
              >
                {userRoles.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-syngh-textMuted mb-1.5">Access Scope <span className="text-syngh-danger">*</span></label>
              <select
                value={form.accessScope || "Support Only"}
                onChange={(e) => setForm((p) => ({ ...p, accessScope: e.target.value }))}
                className="w-full px-3 py-2 syngh-input-3d text-sm"
              >
                {accessScopes.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-syngh-textMuted mb-1.5">Status</label>
              <select
                value={form.status || "active"}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as "active" | "inactive" }))}
                className="w-full px-3 py-2 syngh-input-3d text-sm"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            {!user && (
              <div>
                <label className="block text-sm text-syngh-textMuted mb-1.5">Temporary Password <span className="text-syngh-danger">*</span></label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tempPassword}
                    onChange={(e) => setTempPassword(e.target.value)}
                    placeholder="Auto-generate or type"
                    className="flex-1 px-3 py-2 syngh-input-3d text-sm"
                  />
                  <button
                    onClick={() => setTempPassword(Math.random().toString(36).slice(2, 10) + "A1!")}
                    className="px-3 py-2 text-sm syngh-btn-secondary whitespace-nowrap"
                  >
                    Generate
                  </button>
                </div>
                {errors.password && <p className="text-xs text-syngh-danger mt-1">{errors.password}</p>}
              </div>
            )}
          </div>

          <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-syngh-border bg-syngh-bg/50">
            <input
              type="checkbox"
              checked={form.forcePasswordChange ?? true}
              onChange={(e) => setForm((p) => ({ ...p, forcePasswordChange: e.target.checked }))}
              className="w-4 h-4 rounded border-syngh-border accent-syngh-gold"
            />
            <div>
              <p className="text-sm font-medium text-white">Force Password Change on First Login</p>
              <p className="text-xs text-syngh-textMuted">User must change password after first login</p>
            </div>
          </label>
        </div>

        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap">
            Cancel
          </button>
          <button onClick={handleSubmit} className="syngh-btn-primary text-sm px-4 py-2">
            {user ? "Save Changes" : "Create User"}
          </button>
        </div>
      </div>
    </div>
  );
}