import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("super-admin");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [accountCreation, setAccountCreation] = useState<{ gym_name: string; owner_name: string; gym_id: string; } | null>(null);
  const [creatingAccount, setCreatingAccount] = useState(false);
  const navigate = useNavigate();

  const handleCreateAccount = async () => {
    if (!accountCreation || !password || password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setCreatingAccount(true);
    setError("");
    try {
      let ownerCreated = false;
      let newUserId: string | null = null;

      // Create gym owner via edge function only — uses Admin API with email_confirm: true (no emails sent, account active immediately)
      console.log("[login] Creating gym owner via edge function...");
      const { data: fnData, error: fnError } = await supabase.functions.invoke("create-gym-owner", {
        body: {
          email: email.trim(),
          full_name: accountCreation.owner_name,
          gym_id: accountCreation.gym_id,
          mobile: "",
          temp_password: password,
        },
      });

      if (fnError) {
        console.error("[login] Edge function failed:", fnError.message);
        throw new Error("Failed to create your account. Please try again. If the issue persists, contact your Super Admin.");
      }
      if (fnData?.error) {
        console.error("[login] Edge function returned error:", fnData.error);
        throw new Error(fnData.error);
      }

      console.log("[login] Account created successfully:", fnData);
      newUserId = fnData.user_id;
      ownerCreated = true;

      if (!ownerCreated || !newUserId) {
        throw new Error("Account creation failed — neither approach worked.");
      }

      // Account created — now try logging in automatically
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        console.error("[login] Sign-in after account creation failed:", authError);
        setError("Account was created but automatic sign-in failed: " + authError.message + ". Please try signing in again on the Gym Owner tab — your account is ready.");
        setCreatingAccount(false);
        return;
      }

      const user = authData.user;
      if (!user) {
        setError("Account created but no user was returned from authentication. Please try signing in again.");
        setCreatingAccount(false);
        return;
      }

      setAccountCreation(null);
      finishGymOwnerLogin(user.id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[login] handleCreateAccount failed:", msg);
      setError(msg);
    } finally {
      setCreatingAccount(false);
    }
  };

  const finishGymOwnerLogin = async (userId: string) => {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      setError("Profile query error: " + profileError.message);
      setLoading(false);
      return;
    }

    const gymId = profile?.gym_id;
    if (!gymId) {
      setError("No gym associated with this account. Please contact your Super Admin.");
      setLoading(false);
      return;
    }

    const { data: gym } = await supabase
      .from("gyms")
      .select("*")
      .eq("id", gymId)
      .maybeSingle();

    if (!gym) {
      setError("No gym found for this account. Please contact your Super Admin.");
      setLoading(false);
      return;
    }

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
    sessionStorage.setItem("userRole", "gym-owner");

    await supabase
      .from("gyms")
      .update({ last_login: new Date().toISOString() })
      .eq("id", gym.id);

    const pwdChanged = profile?.password_changed;
    if (pwdChanged === false) {
      navigate("/force-change-password");
    } else {
      navigate("/gym-owner");
    }
    setLoading(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setAccountCreation(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (authError) {
        // If gym owner login fails, check if the gym exists but has no owner account yet
        if (role === "gym-owner") {
          console.log("[login] Auth failed for gym-owner, checking for ownerless gym...");
          const { data: ownerlessGym } = await supabase
            .from("gyms")
            .select("id, name, owner_name, email")
            .eq("email", trimmedEmail)
            .is("owner_user_id", null)
            .maybeSingle();

          if (ownerlessGym) {
            console.log("[login] Found ownerless gym:", ownerlessGym);
            setError("");
            setAccountCreation({
              gym_name: ownerlessGym.name,
              owner_name: ownerlessGym.owner_name,
              gym_id: ownerlessGym.id,
            });
            setLoading(false);
            return;
          }
          console.log("[login] No ownerless gym found for:", trimmedEmail);
        }

        // If staff login fails, check if staff record exists but has no user_id (no auth account yet)
        if (role === "staff") {
          console.log("[login] Auth failed for staff, checking for staff record without auth...");
          const { data: staffRecord } = await supabase
            .from("staff")
            .select("id, name, email, role, gym_id, mobile, has_login, user_id")
            .eq("email", trimmedEmail)
            .maybeSingle();

          if (staffRecord) {
            if (!staffRecord.user_id) {
              console.log("[login] Found staff record without auth (user_id is null):", staffRecord);
              setError(
                "Your staff profile exists but a login account hasn't been created yet. Please ask your Gym Owner to edit your profile in Staff > Trainers/Staff and enable 'Login Access' with a password."
              );
            } else if (!staffRecord.has_login) {
              console.log("[login] Found staff record with has_login=false:", staffRecord);
              setError(
                "Your staff profile has login disabled. Please ask your Gym Owner to enable 'Login Access' for your account."
              );
            } else {
              // has user_id and has_login=true, but auth failed — probably wrong password
              console.log("[login] Staff record has auth linked but sign-in failed — wrong password likely");
            }
            setLoading(false);
            return;
          }
          console.log("[login] No staff record found for:", trimmedEmail);
        }

        // User-friendly error messages instead of raw Supabase codes
        const friendlyMsg =
          authError.message.includes("Invalid login credentials")
            ? "Invalid email or password. Please check your credentials and try again."
            : authError.message.includes("Email not confirmed")
            ? "Your email hasn't been confirmed yet. Please check your inbox."
            : authError.message;
        setError(friendlyMsg);
        setLoading(false);
        return;
      }

      const user = authData.user;
      if (!user) {
        setError("No user returned from auth");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        setError("Profile query error: " + profileError.message + " (code: " + profileError.code + ")");
        setLoading(false);
        return;
      }

      const userRole = profile?.role || "";

      if (role === "super-admin") {
        if (userRole !== "super_admin") {
          setError("Role mismatch: expected super_admin, got '" + userRole + "'. Profile: " + JSON.stringify(profile));
          setLoading(false);
          return;
        }
        sessionStorage.setItem("userRole", "super-admin");
        navigate("/super-admin");
        return;
      }

      if (role === "gym-owner") {
        if (userRole !== "gym_owner") {
          setError("Role mismatch: expected gym_owner, got '" + userRole + "'");
          setLoading(false);
          return;
        }

        await finishGymOwnerLogin(user.id);
        return;
      }

      if (role === "staff") {
        if (userRole !== "staff") {
          setError("This account is registered as '" + userRole + "' not 'staff'. Please select the correct role tab above. If you believe this is an error, ask your Gym Owner to check your account in Staff > Trainers/Staff.");
          setLoading(false);
          return;
        }

        const gymId = profile.gym_id;
        if (!gymId) {
          setError("Your staff account is not linked to any gym. Please contact your Gym Owner to reassign your account.");
          setLoading(false);
          return;
        }

        const { data: gym, error: gymError } = await supabase
          .from("gyms")
          .select("*")
          .eq("id", gymId)
          .maybeSingle();

        if (gymError) {
          setError("Failed to load gym data: " + gymError.message);
          setLoading(false);
          return;
        }

        if (!gym) {
          setError("The gym linked to your account no longer exists. Please contact your Super Admin.");
          setLoading(false);
          return;
        }

        if (gym.status === "suspended") {
          setError("Your gym account has been suspended. Please contact your Gym Owner or Super Admin.");
          setLoading(false);
          return;
        }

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
        sessionStorage.setItem("userRole", "staff");

        navigate("/gym-owner");
        return;
      }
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
          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-xl bg-syngh-gold/10 border border-syngh-gold/20">
            <i className="ri-apps-line text-syngh-gold text-3xl" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-wider mb-1">SYNGH</h1>
          <p className="text-syngh-gold text-sm tracking-widest uppercase">Operating System</p>
          <p className="text-syngh-textDark text-xs mt-2">Powered by SYNGH Fitness</p>
        </div>

        <div className="bg-syngh-card/80 backdrop-blur-sm border border-syngh-border rounded-xl p-8">
          {accountCreation && (
            <div className="mb-6 p-4 rounded-lg bg-syngh-gold/5 border border-syngh-gold/20 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <i className="ri-user-add-line text-syngh-gold text-sm" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Account Not Found</p>
                  <p className="text-xs text-syngh-textMuted mt-1">
                    A gym named <span className="text-syngh-gold font-medium">{accountCreation.gym_name}</span> exists with this email, but the login account hasn't been created yet.
                  </p>
                  <p className="text-xs text-syngh-textMuted mt-1">
                    Owner: <span className="text-white">{accountCreation.owner_name}</span>
                  </p>
                </div>
              </div>
              <div className="p-2 rounded bg-syngh-bg/50 border border-syngh-border">
                <p className="text-xs text-syngh-textMuted">
                  This will create the account using the email and password you already entered. The gym owner will be required to change their password on first login.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setAccountCreation(null); }}
                  className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateAccount}
                  disabled={creatingAccount || password.length < 8}
                  className="flex-1 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {creatingAccount ? "Creating..." : "Create Account & Sign In"}
                </button>
              </div>
              {password.length < 8 && (
                <p className="text-xs text-syngh-warning">Password must be at least 8 characters.</p>
              )}
            </div>
          )}

          <div className="flex gap-2 mb-6 p-1 bg-syngh-bg rounded-lg border border-syngh-border">
            {[
              { id: "super-admin", label: "Super Admin" },
              { id: "gym-owner", label: "Gym Owner" },
              { id: "staff", label: "Staff" },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => { setRole(r.id); setError(""); setAccountCreation(null); }}
                className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap
                  ${role === r.id
                    ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20"
                    : "text-syngh-textMuted hover:text-syngh-text border border-transparent"
                  }
                `}
              >
                {r.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-syngh-textMuted mb-2">
                Email
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark">
                  <i className="ri-mail-line text-base" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); setAccountCreation(null); }}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-syngh-textMuted mb-2">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark">
                  <i className="ri-lock-line text-base" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-3 syngh-input-3d text-sm placeholder-syngh-textDark transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-syngh-textDark hover:text-syngh-gold transition-colors"
                >
                  <i className={`ri-${showPassword ? "eye-off" : "eye"}-line text-base`} />
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs break-all">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-syngh-border bg-syngh-bg text-syngh-gold focus:ring-syngh-gold/20"
                />
                <span className="text-sm text-syngh-textMuted">Remember me</span>
              </label>
              <button
                type="button"
                className="text-sm text-syngh-gold hover:text-syngh-goldLight transition-colors"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-syngh-gold hover:bg-syngh-goldDark text-syngh-bg font-semibold text-sm rounded-lg transition-all duration-200 border border-syngh-gold/20 disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => navigate("/member/login")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all"
            style={{ background: "rgba(212, 175, 55, 0.06)", borderColor: "rgba(212, 175, 55, 0.25)", color: "#D4AF37" }}
          >
            <i className="ri-smartphone-line" />
            Member Portal &rarr;
          </button>
          <p className="text-xs text-syngh-textDark mt-2">For gym members to access their account</p>
        </div>

        <p className="text-center text-xs text-syngh-textDark mt-4">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}