import React, { useState } from "react";
import { Mail, Lock, Eye, EyeOff, UserCheck, Building2, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../context/AuthContext";
import TalentOrbitLogo from "../common/TalentOrbitLogo";

export default function LoginForm({ onNavigate, onLoginSuccess }) {
  const { login, loginWithGoogle, loginWithGitHub } = useAuth();
  const [activeRole, setActiveRole] = useState("candidate"); // "candidate" | "hirer"
  const [email, setEmail] = useState("candidate@resumeiq.ai");
  const [password, setPassword] = useState("ResumeIQ@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRoleTab = (role) => {
    setActiveRole(role);
    setError("");
    if (role === "candidate") {
      setEmail("candidate@resumeiq.ai");
      setPassword("ResumeIQ@2026");
    } else {
      setEmail("recruiter@resumeiq.ai");
      setPassword("ResumeIQ@2026");
    }
  };

  // 1. Direct form submission handling with autofill protection
  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
      e.stopPropagation();
    }
    setError("");

    // Read directly from state, DOM inputs (for password managers/autofill), or default demo account
    const domEmail = document.getElementById("login-email")?.value;
    const domPassword = document.getElementById("login-password")?.value;

    const targetEmail = (email || domEmail || (activeRole === "hirer" ? "recruiter@resumeiq.ai" : "candidate@resumeiq.ai")).trim();
    const targetPassword = password || domPassword || "";

    if (!targetEmail || !targetPassword) {
      setError("Please enter both email address and password.");
      return;
    }

    setLoading(true);
    try {
      await login({ email: targetEmail, password: targetPassword });
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setError(err.message || "Invalid credentials. Please verify your details.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Google OAuth Integration (triggers official popup, with seamless fallback)
  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      setError("");
      try {
        let googleEmail = activeRole === "hirer" ? "recruiter@talentorbit.ai" : "candidate@talentorbit.ai";
        let googleName = activeRole === "hirer" ? "Sarah Jenkins" : "Alex Rivera";
        let googleSub = "google_sub_" + Date.now();
        let googlePicture = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop";

        try {
          const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
          });
          if (userInfoRes.ok) {
            const userInfo = await userInfoRes.json();
            if (userInfo.email) googleEmail = userInfo.email;
            if (userInfo.name) googleName = userInfo.name;
            if (userInfo.sub) googleSub = userInfo.sub;
            if (userInfo.picture) googlePicture = userInfo.picture;
          }
        } catch (fetchErr) {
          console.warn("Could not fetch userinfo from Google:", fetchErr);
        }

        await loginWithGoogle({
          credential: tokenResponse.access_token,
          role: activeRole,
        });
        if (onLoginSuccess) onLoginSuccess();
      } catch (err) {
        setError(err.message || "Google authentication failed.");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      setGoogleLoading(false);
      setError("Google Sign-In could not be completed. Please sign in with your email and password or configure GOOGLE_CLIENT_ID.");
    },
  });

  // 3. GitHub OAuth
  const handleGithubClick = () => {
    setGithubLoading(true);
    setError("");
    try {
      loginWithGitHub(activeRole);
    } catch (err) {
      setError("Unable to initiate GitHub login: " + (err.message || ""));
      setGithubLoading(false);
    }
  };

  return (
    <div className="w-full text-center select-none">
      {/* 1. Card Top Logo & Space Badge */}
      <div className="flex flex-col items-center justify-center mb-4">
        <TalentOrbitLogo size="sm" showWordmark={true} showTagline={false} />
      </div>

      {/* 2. Welcome Back Title */}
      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-1.5 transition-colors">
        Welcome Back
      </h2>
      <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A6B2CC] mb-6 font-normal transition-colors">
        Sign in to enter your personal candidate or hiring career universe.
      </p>

      {/* 3. Role Selection Pill Tabs */}
      <div className="mb-6 p-1 rounded-2xl bg-slate-100 dark:bg-[#070B18]/90 border border-slate-200 dark:border-[#4D8DFF]/20 flex items-center gap-1 backdrop-blur-xl transition-colors">
        <button
          type="button"
          onClick={() => handleRoleTab("candidate")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer ${
            activeRole === "candidate"
              ? "bg-gradient-to-r from-[#4D8DFF] to-[#9065FF] text-white shadow-lg shadow-[#4D8DFF]/25 border border-[#55E6FF]/30"
              : "text-slate-600 dark:text-[#A6B2CC] hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Candidate Sign In</span>
        </button>

        <button
          type="button"
          onClick={() => handleRoleTab("hirer")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer ${
            activeRole === "hirer"
              ? "bg-gradient-to-r from-[#4D8DFF] to-[#9065FF] text-white shadow-lg shadow-[#4D8DFF]/25 border border-[#55E6FF]/30"
              : "text-slate-600 dark:text-[#A6B2CC] hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Hirer Sign In</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-300 text-xs flex items-center gap-2 text-left animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 4. Social Login Buttons */}
      <div className="space-y-2.5 mb-6">
        {/* Continue with Google */}
        <button
          type="button"
          onClick={() => triggerGoogleLogin()}
          disabled={googleLoading}
          className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-900 font-semibold text-xs sm:text-sm shadow-md border border-slate-200 dark:border-transparent transition-all flex items-center justify-center gap-3 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          )}
          <span>Continue with Google / Gmail</span>
        </button>

        {/* Continue with GitHub */}
        <button
          type="button"
          onClick={handleGithubClick}
          disabled={githubLoading}
          className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-[#070B18]/90 dark:hover:bg-[#101A32] border border-slate-200 dark:border-[#4D8DFF]/25 text-slate-800 dark:text-white font-medium text-xs sm:text-sm transition-all flex items-center justify-center gap-3 active:scale-[0.99] disabled:opacity-60 shadow-sm cursor-pointer"
        >
          {githubLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-800 dark:text-white" />
          ) : (
            <svg className="w-4 h-4 fill-slate-800 dark:fill-white" viewBox="0 0 24 24">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
          )}
          <span>Continue with GitHub</span>
        </button>
      </div>

      {/* 5. OR CONTINUE WITH EMAIL Divider */}
      <div className="my-5 flex items-center gap-3">
        <div className="flex-1 h-[1px] bg-slate-200 dark:bg-white/10" />
        <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-500 dark:text-[#A6B2CC]">
          Or continue with email
        </span>
        <div className="flex-1 h-[1px] bg-slate-200 dark:bg-white/10" />
      </div>

      {/* 6. Form Inputs */}
      <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
        {/* Email Input */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#A6B2CC] group-focus-within:text-[#4D8DFF] dark:group-focus-within:text-[#55E6FF] transition-colors">
            <Mail className="w-4 h-4" />
          </div>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            autoComplete="email"
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-white dark:bg-[#070B18]/90 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-[#4D8DFF]/40 focus:border-[#4D8DFF] dark:focus:border-[#55E6FF] focus:ring-2 focus:ring-[#4D8DFF]/20 text-slate-900 dark:text-white placeholder-slate-400 transition-all outline-none"
          />
        </div>

        {/* Password Input */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#A6B2CC] group-focus-within:text-[#4D8DFF] dark:group-focus-within:text-[#55E6FF] transition-colors">
            <Lock className="w-4 h-4" />
          </div>
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            className="w-full pl-10 pr-11 py-2.5 text-xs sm:text-sm rounded-xl bg-white dark:bg-[#070B18]/90 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-[#4D8DFF]/40 focus:border-[#4D8DFF] dark:focus:border-[#55E6FF] focus:ring-2 focus:ring-[#4D8DFF]/20 text-slate-900 dark:text-white placeholder-slate-400 transition-all outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:text-[#A6B2CC] dark:hover:text-white transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4 text-[#4D8DFF] dark:text-[#55E6FF]" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* 7. Remember me & Forgot Password */}
        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-[#A6B2CC] select-none hover:text-slate-900 dark:hover:text-white transition-colors">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-[#4D8DFF]/30 bg-white/5 text-[#4D8DFF] focus:ring-[#55E6FF]/30 cursor-pointer accent-[#4D8DFF]"
            />
            <span className="font-medium">Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => onNavigate("forgot-password")}
            className="text-slate-500 hover:text-[#4D8DFF] dark:text-[#A6B2CC] dark:hover:text-[#55E6FF] font-medium transition-colors hover:underline focus:outline-none cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        {/* 8. Primary CTA Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#4D8DFF] to-[#55E6FF] hover:opacity-95 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 group shadow-lg shadow-[#4D8DFF]/25 active:scale-[0.99] transition-all duration-200 mt-2 cursor-pointer disabled:opacity-60 border border-white/20"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Connecting to TalentOrbit...</span>
            </>
          ) : (
            <>
              <span>Sign In to TalentOrbit</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      {/* 9. Bottom Registration Link */}
      <div className="mt-5 text-center text-xs text-slate-600 dark:text-[#A6B2CC]">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={() => onNavigate("role-selection")}
          className="text-[#4D8DFF] dark:text-[#55E6FF] hover:underline font-bold transition-colors focus:outline-none ml-1 cursor-pointer"
        >
          Create account
        </button>
      </div>
    </div>
  );
}
