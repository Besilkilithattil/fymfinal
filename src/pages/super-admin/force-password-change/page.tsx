import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";

const passwordChecks = [
  { id: "length", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "upper", label: "At least one uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "lower", label: "At least one lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { id: "number", label: "At least one number", test: (p: string) => /[0-9]/.test(p) },
  { id: "special", label: "At least one special character (!@#$%^&*)", test: (p: string) => /[!@#$%^&*]/.test(p) },
];

export default function ForcePasswordChange() {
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
        .select("password_changed, first_login_completed, role")
        .eq("id", sessionUser.id)
        .maybeSingle();

      if (!profile || (profile.role !== "gym_owner" && profile.role !== "staff")) {
        navigate("/login");
        return;
      }

      // If both password_changed AND first_login_completed are true, no need to be here
      if (profile.password_changed === true && profile.first_login_completed === true) {
        navigate("/gym-owner");
        return;
      }
    }
    checkSession();
  }, [navigate]);

  const allChecksPassed = passwordChecks.every((c) => c.test(newPassword));
  const passwordsMatch = newPassword === confirmPassword && newPassword.length > 0;
  const canSubmit = currentPassword.length > 0 && allChecksPassed && passwordsMatch && !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!currentPassword) {
      setError("Please enter your current (temporary) password.");
      return;
    }
    if (!allChecksPassed) {
      setError("Please meet all password requirements for your new password.");
      return;
    }
    if (!passwordsMatch) {
      setError("New passwords do not match.");
      return;
    }
    if (currentPassword === newPassword) {
      setError("Your new password must be different from your current temporary password.");
      return;
    }

    setLoading(true);
    try {
      // Step 1: Verify the current password by re-authenticating
      const { error: reAuthError } = await supabase.auth.signInWithPassword({
        email: userEmail,
        password: currentPassword,
      });

      if (reAuthError) {
        setError("Current password is incorrect. Please enter the temporary password you received.");
        setLoading(false);
        return;
      }

      // Step 2: Update to the new password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }

      // Step 3: Mark password_changed and first_login_completed in the profile
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;

      if (userId) {
        await supabase
          .from("profiles")
          .update({
            password_changed: true,
            first_login_completed: true,
          })
          .eq("id", userId);

        // Load gym data into session storage
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .maybeSingle();

        if (profile?.gym_id) {
          const { data: gym } = await supabase
            .from("gyms")
            .select("*")
            .eq("id", profile.gym_id)
            .maybeSingle();

          if (gym) {
            sessionStorage.setItem("gymOwnerGym", JSON.stringify({
              id: gym.id,
              name: gym.name,
              owner_name: gym.owner_name,
              email: gym.email,
              location: gym.location,
              city: gym.city,
              gym_type: gym.gym_type,
              plan: gym.plan,
              status: gym.status,
              modules: gym.modules || [],
              members_count: gym.members_count || 0,
            }));

            await supabase
              .from("gyms")
              .update({ last_login: new Date().toISOString() })
              .eq("id", gym.id);
          }
        }

        sessionStorage.setItem("userRole", profile?.role === "staff" ? "staff" : "gym-owner");
      }

      setSuccess(true);
      setTimeout(() => {
        navigate("/gym-owner");
      }, 2000);
    } catch (err) {
      setError("Unexpected error: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-syngh-bg flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-syngh-gold/5 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-syngh-gold/5 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-xl bg-syngh-warning/10 border border-syngh-warning/20">
            <i className="ri-shield-keyhole-line text-syngh-warning text-3xl" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wider mb-1">First Login — Change Password</h1>
          <p className="text-syngh-textMuted text-sm">For security, you must change your temporary password before accessing the dashboard.</p>
          {userEmail && (
            <p className="text-syngh-gold text-xs mt-2">{userEmail}</p>
          )}
        </div>

        <div className="bg-syngh-card/80 backdrop-blur-sm border border-syngh-border rounded-xl p-8">
          {success ? (
            <div className="text-center py-6">
              <div className="w-14 h-14 mx-auto mb-4 flex items-center justify-center rounded-full bg-syngh-success/10 border border-syngh-success/20">
                <i className="ri-check-line text-syngh-success text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-1">Password Updated!</h3>
              <p className="text-sm text-syngh-textMuted">Your temporary password has been permanently invalidated. Redirecting to your dashboard...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Current (Temporary) Password */}
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">
                  Current Password (Temporary)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-key-2-line text-base" />
                  </span>
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => { setCurrentPassword(e.target.value); setError(""); }}
                    placeholder="Enter the temporary password you received"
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
                <p className="text-xs text-syngh-textDark mt-1.5">
                  This is the temporary password provided by your Super Admin. It will be permanently invalidated after this change.
                </p>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">New Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-lock-line text-base" />
                  </span>
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setError(""); }}
                    placeholder="Create a strong new password"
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
              </div>

              {/* Password Requirements */}
              {newPassword.length > 0 && (
                <div className="space-y-1.5 p-3 rounded-lg bg-syngh-bg/50 border border-syngh-border">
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
                  {currentPassword && newPassword === currentPassword && (
                    <div className="flex items-center gap-2 text-xs mt-1.5 pt-1.5 border-t border-syngh-border">
                      <span className="w-4 h-4 flex items-center justify-center rounded-full bg-syngh-danger/10 text-syngh-danger">
                        <i className="ri-close-line text-[10px]" />
                      </span>
                      <span className="text-syngh-danger">Must be different from your current password</span>
                    </div>
                  )}
                </div>
              )}

              {/* Confirm New Password */}
              <div>
                <label className="block text-sm font-medium text-syngh-textMuted mb-2">Confirm New Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark">
                    <i className="ri-lock-password-line text-base" />
                  </span>
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setError(""); }}
                    placeholder="Re-enter your new password"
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
                  <p className="text-xs text-red-400 mt-1.5">Passwords do not match</p>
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
                {loading ? "Verifying & Updating..." : "Change Password & Continue"}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-syngh-textDark mt-6">
          This is a one-time security measure. Your temporary password will be permanently invalidated after this change.
        </p>
      </div>
    </div>
  );
}