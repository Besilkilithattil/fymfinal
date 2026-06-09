import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMember } from "@/contexts/MemberContext";

export default function MemberChangePassword() {
  const navigate = useNavigate();
  const { user } = useMember();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!oldPassword) errs.oldPassword = "Please enter your temporary password";
    if (!newPassword) errs.newPassword = "Please enter a new password";
    else if (newPassword.length < 8) errs.newPassword = "Password must be at least 8 characters";
    else if (!/[A-Z]/.test(newPassword)) errs.newPassword = "Must contain at least one uppercase letter";
    else if (!/[0-9]/.test(newPassword)) errs.newPassword = "Must contain at least one number";
    else if (!/[!@#$%^&*]/.test(newPassword)) errs.newPassword = "Must contain at least one special character (!@#$%^&*)";
    if (!confirmPassword) errs.confirmPassword = "Please confirm your new password";
    else if (newPassword !== confirmPassword) errs.confirmPassword = "Passwords do not match";
    if (oldPassword === newPassword && oldPassword) errs.newPassword = "New password must be different from temporary password";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        navigate("/member/dashboard");
      }, 2000);
    }, 1200);
  };

  const getPasswordStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[!@#$%^&*]/.test(pwd)) score++;
    return score;
  };

  const strengthScore = getPasswordStrength(newPassword);
  const strengthLabel = ["", "Weak", "Weak", "Fair", "Good", "Strong"][strengthScore] || "";
  const strengthColor = ["", "#DC2626", "#DC2626", "#F59E0B", "#16A34A", "#16A34A"][strengthScore] || "";
  const strengthWidth = `${(strengthScore / 5) * 100}%`;

  if (success) {
    return (
      <div className="min-h-screen flex justify-center items-center" style={{ background: "#E8E8ED" }}>
        <div className="w-full max-w-[430px] min-h-screen flex flex-col justify-center px-6 py-8 bg-white md:shadow-2xl md:rounded-[32px] md:my-4 md:min-h-[800px]" style={{ background: "var(--syngh-bg)" }}>
          <div className="flex flex-col items-center text-center space-y-5">
            <div className="w-20 h-20 flex items-center justify-center rounded-full" style={{ background: "rgba(22, 163, 74, 0.1)", border: "2px solid rgba(22, 163, 74, 0.25)" }}>
              <i className="ri-check-line text-4xl" style={{ color: "#16A34A" }} />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-2" style={{ color: "var(--syngh-text)" }}>Password Changed!</h2>
              <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>Your password has been updated successfully. Redirecting to your dashboard...</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm" style={{ background: "rgba(22, 163, 74, 0.08)", border: "1px solid rgba(22, 163, 74, 0.15)", color: "#16A34A" }}>
              <i className="ri-shield-check-line" />
              Password Status set to: Changed
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex justify-center items-center" style={{ background: "#E8E8ED" }}>
      <div className="w-full max-w-[430px] min-h-screen flex flex-col px-6 py-8 bg-white md:shadow-2xl md:rounded-[32px] md:my-4 md:min-h-[800px] md:overflow-hidden" style={{ background: "var(--syngh-bg)" }}>
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 flex items-center justify-center rounded-2xl" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.25)" }}>
            <i className="ri-lock-password-line text-2xl" style={{ color: "#D4AF37" }} />
          </div>
          <div>
            <h1 className="text-lg font-bold" style={{ color: "var(--syngh-text)" }}>Change Password</h1>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Required before accessing your account</p>
          </div>
        </div>

        {/* Security Banner */}
        <div className="flex items-start gap-3 p-4 rounded-xl mb-6" style={{ background: "rgba(212, 175, 55, 0.06)", border: "1px solid rgba(212, 175, 55, 0.2)" }}>
          <i className="ri-error-warning-line text-lg flex-shrink-0 mt-0.5" style={{ color: "#B8960B" }} />
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: "var(--syngh-text)" }}>Security Required</p>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>
              You are logged in with a <strong>temporary password</strong>. You must change it before accessing your account. Your gym admin cannot see your new password.
            </p>
          </div>
        </div>

        {/* Member Info */}
        <div className="flex items-center gap-3 p-3 rounded-xl mb-6" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
            {user?.name?.charAt(0) || "J"}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>{user?.name || "John Michael Santos"}</p>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Gym Code: SYNGH-CALOOCAN · Username: MEM-000245</p>
          </div>
        </div>

        <div className="space-y-5 flex-1">
          {/* Old Password */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>
              Old Temporary Password <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2 px-3 py-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: `1px solid ${errors.oldPassword ? "#DC2626" : "var(--syngh-border)"}` }}>
              <i className="ri-lock-line text-base" style={{ color: "var(--syngh-text-muted)" }} />
              <input
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => { setOldPassword(e.target.value); setErrors((p) => { const n = { ...p }; delete n.oldPassword; return n; }); }}
                placeholder="Enter temporary password"
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: "var(--syngh-text)" }}
              />
              <button onClick={() => setShowOld(!showOld)} className="w-5 h-5 flex items-center justify-center" style={{ color: "var(--syngh-text-muted)" }}>
                <i className={showOld ? "ri-eye-off-line text-sm" : "ri-eye-line text-sm"} />
              </button>
            </div>
            {errors.oldPassword && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><i className="ri-error-warning-line" />{errors.oldPassword}</p>}
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>
              New Password <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2 px-3 py-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: `1px solid ${errors.newPassword ? "#DC2626" : "var(--syngh-border)"}` }}>
              <i className="ri-lock-password-line text-base" style={{ color: "var(--syngh-text-muted)" }} />
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setErrors((p) => { const n = { ...p }; delete n.newPassword; return n; }); }}
                placeholder="Enter new password"
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: "var(--syngh-text)" }}
              />
              <button onClick={() => setShowNew(!showNew)} className="w-5 h-5 flex items-center justify-center" style={{ color: "var(--syngh-text-muted)" }}>
                <i className={showNew ? "ri-eye-off-line text-sm" : "ri-eye-line text-sm"} />
              </button>
            </div>
            {/* Password Strength Bar */}
            {newPassword.length > 0 && (
              <div className="mt-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Strength</span>
                  <span className="text-xs font-semibold" style={{ color: strengthColor }}>{strengthLabel}</span>
                </div>
                <div className="w-full h-1.5 rounded-full" style={{ background: "var(--syngh-border)" }}>
                  <div className="h-full rounded-full transition-all duration-300" style={{ width: strengthWidth, background: strengthColor }} />
                </div>
              </div>
            )}
            {errors.newPassword && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><i className="ri-error-warning-line" />{errors.newPassword}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>
              Confirm New Password <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2 px-3 py-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: `1px solid ${errors.confirmPassword ? "#DC2626" : "var(--syngh-border)"}` }}>
              <i className="ri-shield-check-line text-base" style={{ color: "var(--syngh-text-muted)" }} />
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setErrors((p) => { const n = { ...p }; delete n.confirmPassword; return n; }); }}
                placeholder="Re-enter new password"
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: "var(--syngh-text)" }}
              />
              <button onClick={() => setShowConfirm(!showConfirm)} className="w-5 h-5 flex items-center justify-center" style={{ color: "var(--syngh-text-muted)" }}>
                <i className={showConfirm ? "ri-eye-off-line text-sm" : "ri-eye-line text-sm"} />
              </button>
            </div>
            {errors.confirmPassword && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><i className="ri-error-warning-line" />{errors.confirmPassword}</p>}
          </div>

          {/* Password Requirements */}
          <div className="rounded-xl p-3 space-y-2" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
            <p className="text-xs font-semibold" style={{ color: "var(--syngh-text)" }}>Password Requirements</p>
            {[
              { label: "Minimum 8 characters", met: newPassword.length >= 8 },
              { label: "At least one uppercase letter", met: /[A-Z]/.test(newPassword) },
              { label: "At least one number", met: /[0-9]/.test(newPassword) },
              { label: "At least one special character (!@#$%^&*)", met: /[!@#$%^&*]/.test(newPassword) },
              { label: "Different from temporary password", met: newPassword !== oldPassword && newPassword.length > 0 },
            ].map((req, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${req.met ? "bg-green-100" : "bg-gray-100"}`}>
                  <i className={`text-[10px] ${req.met ? "ri-check-line text-green-600" : "ri-close-line text-gray-400"}`} />
                </div>
                <span className={`text-xs ${req.met ? "text-green-600" : ""}`} style={!req.met ? { color: "var(--syngh-text-muted)" } : {}}>{req.label}</span>
              </div>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3.5 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <i className="ri-loader-4-line animate-spin" /> Changing Password...
              </span>
            ) : (
              "Change Password & Continue"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}