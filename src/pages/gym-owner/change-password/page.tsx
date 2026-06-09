import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { supabase } from "@/lib/supabase";

const passwordChecks = [
  { id: "length", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "upper", label: "At least one uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "lower", label: "At least one lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { id: "number", label: "At least one number", test: (p: string) => /[0-9]/.test(p) },
  { id: "special", label: "At least one special character (!@#$%^&*)", test: (p: string) => /[!@#$%^&*]/.test(p) },
];

export default function GymOwnerChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data?.session?.user;
      if (!sessionUser) {
        navigate("/login");
        return;
      }
      setUserEmail(sessionUser.email || "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", sessionUser.id)
        .maybeSingle();

      if (!profile || profile.role !== "gym_owner") {
        navigate("/login");
        return;
      }
    }
    checkSession();
  }, [navigate]);

  const allChecksPassed = passwordChecks.every((c) => c.test(newPassword));
  const passwordsMatch = newPassword === confirmPassword && newPassword.length > 0;
  const currentFilled = currentPassword.length > 0;
  const notSameAsCurrent = newPassword !== currentPassword;
  const canSubmit = allChecksPassed && passwordsMatch && currentFilled && notSameAsCurrent && !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!currentFilled) {
      setError("Please enter your current password.");
      return;
    }
    if (!allChecksPassed) {
      setError("Please meet all password requirements.");
      return;
    }
    if (!passwordsMatch) {
      setError("New passwords do not match.");
      return;
    }
    if (!notSameAsCurrent) {
      setError("New password must be different from current password.");
      return;
    }

    setLoading(true);
    try {
      // Verify current password by attempting sign-in
      const { data: sessionData } = await supabase.auth.getSession();
      const email = sessionData?.session?.user?.email;
      if (!email) {
        setError("Session expired. Please log in again.");
        setLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: currentPassword,
      });

      if (signInError) {
        setError("Current password is incorrect.");
        setLoading(false);
        return;
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }

      // Mark password as changed in profile
      const userId = sessionData?.session?.user?.id;
      if (userId) {
        await supabase
          .from("profiles")
          .update({ password_changed: true })
          .eq("id", userId);
      }

      setSuccess(true);
    } catch (err) {
      setError("Unexpected error: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <GymOwnerLayout title="Change Password" subtitle="Security">
        <div className="flex items-center justify-center py-20">
          <div className="w-full max-w-md text-center">
            <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-full bg-syngh-success/10 border border-syngh-success/20">
              <i className="ri-check-line text-syngh-success text-3xl" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Password Changed!</h2>
            <p className="text-sm text-syngh-textMuted mb-6">
              Your password has been updated successfully. No one — not even the Super Admin — can view your password.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => navigate("/gym-owner")}
                className="px-5 py-2.5 bg-syngh-gold text-syngh-bg text-sm font-medium rounded-lg hover:bg-syngh-goldDark transition-colors whitespace-nowrap"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => { setSuccess(false); setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); }}
                className="px-5 py-2.5 border border-syngh-border text-syngh-textMuted text-sm rounded-lg hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors whitespace-nowrap"
              >
                Change Again
              </button>
            </div>
          </div>
        </div>
      </GymOwnerLayout>
    );
  }

  return (
    <GymOwnerLayout title="Change Password" subtitle="Update your login credentials">
      <div className="flex justify-center py-8">
        <div className="w-full max-w-lg">
          <div className="syngh-card-elevated p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex-shrink-0">
                <i className="ri-lock-password-line text-lg text-syngh-gold" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Update Password</h3>
                <p className="text-xs text-syngh-textMuted">{userEmail}</p>
              </div>
            </div>

            {/* Security note */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-syngh-gold/5 border border-syngh-gold/20 mb-6">
              <i className="ri-shield-check-line text-syngh-gold text-sm mt-0.5 flex-shrink-0" />
              <p className="text-xs text-syngh-textMuted">
                Your password is <strong className="text-white">encrypted</strong> and cannot be viewed by anyone — not the Super Admin, not other staff, not even support. Only you know your password.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Current Password */}
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">
                  Current Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-key-2-line text-base" />
                  </span>
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => { setCurrentPassword(e.target.value); setError(""); }}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-3 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark hover:text-syngh-gold transition-colors"
                  >
                    <i className={`ri-${showCurrent ? "eye-off" : "eye"}-line text-base`} />
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">
                  New Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-lock-line text-base" />
                  </span>
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setError(""); }}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-10 py-3 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark hover:text-syngh-gold transition-colors"
                  >
                    <i className={`ri-${showNew ? "eye-off" : "eye"}-line text-base`} />
                  </button>
                </div>

                {newPassword.length > 0 && (
                  <div className="mt-3 space-y-1.5 p-3 rounded-lg bg-syngh-bg/50 border border-syngh-border">
                    <p className="text-xs text-syngh-textMuted mb-2">Password Requirements</p>
                    {passwordChecks.map((check) => {
                      const passed = check.test(newPassword);
                      return (
                        <div key={check.id} className="flex items-center gap-2 text-xs">
                          <span className={`w-4 h-4 flex items-center justify-center rounded-full ${passed ? "bg-syngh-success/10 text-syngh-success" : "bg-syngh-textDark/10 text-syngh-textDark"}`}>
                            <i className={`ri-${passed ? "check" : "close"}-line text-[10px]`} />
                          </span>
                          <span className={passed ? "text-syngh-textMuted" : "text-syngh-textDark"}>{check.label}</span>
                        </div>
                      );
                    })}
                    {newPassword.length > 0 && newPassword === currentPassword && (
                      <div className="flex items-center gap-2 text-xs text-red-400 mt-1">
                        <i className="ri-error-warning-line text-[10px]" />
                        <span>Must be different from current password</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">
                  Confirm New Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-lock-password-line text-base" />
                  </span>
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setError(""); }}
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-10 py-3 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark hover:text-syngh-gold transition-colors"
                  >
                    <i className={`ri-${showConfirm ? "eye-off" : "eye"}-line text-base`} />
                  </button>
                </div>
                {confirmPassword.length > 0 && !passwordsMatch && (
                  <p className="text-xs text-red-400 mt-1.5 flex items-center gap-1">
                    <i className="ri-error-warning-line" /> Passwords do not match
                  </p>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full py-3 bg-syngh-gold hover:bg-syngh-goldDark text-syngh-bg font-semibold text-sm rounded-lg transition-all duration-200 border border-syngh-gold/20 disabled:opacity-50 whitespace-nowrap"
              >
                {loading ? "Updating Password..." : "Change Password"}
              </button>
            </form>

            <p className="text-center text-xs text-syngh-textDark mt-4">
              After changing your password, you will remain logged in. Your previous password will be permanently invalidated.
            </p>
          </div>
        </div>
      </div>
    </GymOwnerLayout>
  );
}