import React, { useState } from "react";
import { User, Mail, ArrowRight, ArrowLeft, Loader2, Sparkles, AlertCircle, ShieldCheck } from "lucide-react";
import PasswordInput from "./PasswordInput";
import PasswordStrengthMeter, { getPasswordStrength } from "./PasswordStrengthMeter";
import GoogleSignIn from "./GoogleSignIn";
import { useAuth } from "../../context/AuthContext";

export default function CandidateSignup({ onNavigate, onSignupSuccess }) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const strength = getPasswordStrength(password);
    if (strength.score < 3) {
      setError("Please choose a stronger password meeting the security criteria below.");
      return;
    }

    if (!agreeTerms) {
      setError("You must accept the Terms of Service and Privacy Policy to proceed.");
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        role: "candidate",
      });
      if (onSignupSuccess) onSignupSuccess();
    } catch (err) {
      setError(err.message || "Failed to create candidate account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Header */}
      <div className="mb-5 text-left">
        <button
          type="button"
          onClick={() => onNavigate("role-selection")}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-3 transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
          <span>Change role</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4D8DFF]/10 border border-[#4D8DFF]/30 text-xs font-medium text-[#4D8DFF] dark:text-[#55E6FF] mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#4D8DFF] dark:text-[#55E6FF]" />
          <span>Candidate Account Creation</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Accelerate your career
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          Join thousands of professionals landing offers with TalentOrbit career intelligence.
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">{error}</div>
        </div>
      )}

      {/* Signup Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Full Name */}
        <div>
          <label
            htmlFor="cand-name"
            className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1"
          >
            Full Name <span className="text-[#38C9E8]">*</span>
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#7667FF] transition-colors">
              <User className="w-4 h-4" />
            </div>
            <input
              id="cand-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Alex Rivera"
              autoComplete="name"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl glass-input"
            />
          </div>
        </div>

        {/* Email Address */}
        <div>
          <label
            htmlFor="cand-email"
            className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1"
          >
            Email Address <span className="text-[#38C9E8]">*</span>
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#7667FF] transition-colors">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="cand-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex.rivera@example.com"
              autoComplete="email"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl glass-input"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <PasswordInput
            id="cand-password"
            name="password"
            label="Create Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
          />
          <PasswordStrengthMeter password={password} />
        </div>

        {/* Confirm Password */}
        <PasswordInput
          id="cand-confirm"
          name="confirmPassword"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repeat your password"
          autoComplete="new-password"
          required
        />

        {/* Terms Agreement */}
        <div className="pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 select-none">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-white/20 bg-white/5 text-[#7667FF] focus:ring-[#7667FF]/30 cursor-pointer accent-[#7667FF]"
            />
            <span className="leading-tight text-slate-400">
              I agree to the{" "}
              <a href="#terms" className="text-[#38C9E8] hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#privacy" className="text-[#38C9E8] hover:underline">
                Privacy Policy
              </a>
              .
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl btn-luxury-primary text-sm font-semibold flex items-center justify-center gap-2 group shadow-lg focus:outline-none focus:ring-2 focus:ring-[#7667FF]/50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating your profile...</span>
            </>
          ) : (
            <>
              <span>Create Candidate Account</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      {/* OR Divider */}
      <div className="my-4 flex items-center gap-3">
        <div className="flex-1 h-[1px] bg-slate-200 dark:bg-white/10" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Or sign up with
        </span>
        <div className="flex-1 h-[1px] bg-slate-200 dark:bg-white/10" />
      </div>

      {/* Google Sign Up */}
      <GoogleSignIn
        role="candidate"
        onSuccess={onSignupSuccess}
        onError={(err) => setError(err)}
      />

      {/* Back to Login */}
      <div className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => onNavigate("login")}
          className="text-[#4D8DFF] dark:text-[#55E6FF] hover:underline font-bold transition-colors cursor-pointer"
        >
          Sign in
        </button>
      </div>
    </div>
  );
}
