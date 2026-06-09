import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMember } from "@/contexts/MemberContext";
import { supabase } from "@/lib/supabase";

export default function MemberLogin() {
  const navigate = useNavigate();
  const { login } = useMember();
  const [method, setMethod] = useState<"password" | "otp">("password");
  const [step, setStep] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");

    if (method === "password") {
      const trimmedEmail = email.trim();
      const trimmedMobile = mobile.trim();

      if (!trimmedEmail && !trimmedMobile) {
        setError("Please enter your email or mobile number");
        return;
      }
      if (!password) {
        setError("Please enter your password");
        return;
      }

      setLoading(true);

      try {
        let loginEmail = trimmedEmail;

        if (!loginEmail && trimmedMobile) {
          const { data: memberByMobile } = await supabase
            .from("members")
            .select("email")
            .eq("mobile", trimmedMobile)
            .maybeSingle();

          if (!memberByMobile?.email) {
            setError("Invalid email or password");
            setLoading(false);
            return;
          }
          loginEmail = memberByMobile.email;
        }

        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password,
        });

        if (authError) {
          setError("Invalid email or password");
          setLoading(false);
          return;
        }

        if (!authData.user) {
          setError("Invalid email or password");
          setLoading(false);
          return;
        }

        const { data: member } = await supabase
          .from("members")
          .select("*")
          .eq("email", loginEmail)
          .maybeSingle();

        if (!member) {
          setError("No member account found. Please contact your gym.");
          setLoading(false);
          return;
        }

        login({
          id: String(member.id),
          name: member.name || "Member",
          email: member.email || loginEmail,
          mobile: member.mobile || trimmedMobile,
          memberId: member.member_code || String(member.id),
          plan: member.plan || "Standard",
          status: member.membership_status || "Active",
        });

        navigate("/member/dashboard");
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }

      return;
    }

    if (method === "otp") {
      if (!mobile.trim()) {
        setError("Please enter your mobile number");
        return;
      }
      setError("OTP login is not yet available. Please use password login.");
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    const trimmedEmail = email.trim();
    const trimmedMobile = mobile.trim();

    if (!trimmedEmail && !trimmedMobile) {
      setError("Please enter your email or mobile number");
      return;
    }

    setLoading(true);

    try {
      let resetEmail = trimmedEmail;

      if (!resetEmail && trimmedMobile) {
        const { data: memberByMobile } = await supabase
          .from("members")
          .select("email")
          .eq("mobile", trimmedMobile)
          .maybeSingle();
        resetEmail = memberByMobile?.email || "";
      }

      if (resetEmail) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(resetEmail);
        if (resetError) {
          setError("Unable to send reset email. Please try again.");
          setLoading(false);
          return;
        }
      }

      setStep("login");
      setError("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center" style={{ background: "#E8E8ED" }}>
      <div className="w-full max-w-[430px] min-h-screen flex flex-col justify-center px-6 py-8 bg-white md:shadow-2xl md:rounded-[32px] md:my-4 md:min-h-[800px] md:overflow-hidden" style={{ background: "var(--syngh-bg)" }}>
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 flex items-center justify-center rounded-2xl mb-4" style={{ background: "rgba(212, 175, 55, 0.1)", border: "1px solid rgba(212, 175, 55, 0.25)" }}>
            <i className="ri-apps-line text-3xl" style={{ color: "#D4AF37" }} />
          </div>
          <h1 className="text-2xl font-bold tracking-wider" style={{ color: "var(--syngh-text)" }}>SYNGH</h1>
          <p className="text-xs tracking-widest uppercase mt-0.5" style={{ color: "#D4AF37" }}>Member Portal</p>
        </div>

        {step === "login" && (
          <div className="space-y-5">
            {/* Method Toggle */}
            <div className="flex gap-2 p-1 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
              <button
                onClick={() => { setMethod("password"); setError(""); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${method === "password" ? "text-white" : ""}`}
                style={method === "password" ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { color: "var(--syngh-text-muted)" }}
              >
                Password
              </button>
              <button
                onClick={() => { setMethod("otp"); setError(""); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${method === "otp" ? "text-white" : ""}`}
                style={method === "otp" ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { color: "var(--syngh-text-muted)" }}
              >
                OTP
              </button>
            </div>

            {(method === "password" || method === "otp") && (
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>
                  {method === "otp" ? "Mobile Number" : "Email or Mobile Number"}
                </label>
                <div className="flex items-center gap-2 px-3 py-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                  <i className={`${method === "otp" ? "ri-smartphone-line" : "ri-user-line"} text-base`} style={{ color: "var(--syngh-text-muted)" }} />
                  <input
                    type={method === "otp" ? "tel" : "text"}
                    value={method === "otp" ? mobile : email}
                    onChange={(e) => {
                      if (method === "otp") setMobile(e.target.value);
                      else setEmail(e.target.value);
                    }}
                    placeholder={method === "otp" ? "09XXXXXXXXX" : "Enter email or mobile"}
                    className="flex-1 bg-transparent text-sm outline-none"
                    style={{ color: "var(--syngh-text)" }}
                  />
                </div>
              </div>
            )}

            {method === "password" && (
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Password</label>
                <div className="flex items-center gap-2 px-3 py-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                  <i className="ri-lock-line text-base" style={{ color: "var(--syngh-text-muted)" }} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="flex-1 bg-transparent text-sm outline-none"
                    style={{ color: "var(--syngh-text)" }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs" style={{ background: "rgba(220, 38, 38, 0.08)", border: "1px solid rgba(220, 38, 38, 0.15)", color: "#DC2626" }}>
                <i className="ri-error-warning-line" />
                {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-semibold text-white transition-all whitespace-nowrap"
              style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Please wait..." : "Login"}
            </button>

            <button
              onClick={() => { setStep("forgot"); setError(""); }}
              className="w-full text-center text-xs font-medium"
              style={{ color: "#B8960B" }}
            >
              Forgot Password?
            </button>
          </div>
        )}

        {step === "forgot" && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold mb-1" style={{ color: "var(--syngh-text)" }}>Reset Password</h2>
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Enter your email or mobile to receive reset instructions.</p>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Email or Mobile Number</label>
              <div className="flex items-center gap-2 px-3 py-3 rounded-xl" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                <i className="ri-user-line text-base" style={{ color: "var(--syngh-text-muted)" }} />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email or mobile"
                  className="flex-1 bg-transparent text-sm outline-none"
                  style={{ color: "var(--syngh-text)" }}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs" style={{ background: "rgba(220, 38, 38, 0.08)", border: "1px solid rgba(220, 38, 38, 0.15)", color: "#DC2626" }}>
                <i className="ri-error-warning-line" />
                {error}
              </div>
            )}

            <button
              onClick={handleForgotPassword}
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-semibold text-white transition-all whitespace-nowrap"
              style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <button
              onClick={() => { setStep("login"); setError(""); }}
              className="w-full text-center text-xs font-medium"
              style={{ color: "#B8960B" }}
            >
              Back to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}