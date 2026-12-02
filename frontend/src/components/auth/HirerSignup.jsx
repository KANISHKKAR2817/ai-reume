import React, { useState } from "react";
import { User, Mail, Building2, Briefcase, ArrowRight, ArrowLeft, Loader2, Sparkles, AlertCircle } from "lucide-react";
import PasswordInput from "./PasswordInput";
import PasswordStrengthMeter, { getPasswordStrength } from "./PasswordStrengthMeter";
import GoogleSignIn from "./GoogleSignIn";
import { useAuth } from "../../context/AuthContext";

export default function HirerSignup({ onNavigate, onSignupSuccess }) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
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
      setError("Please enter your business or work email address.");
      return;
    }

    if (!companyName.trim()) {
      setError("Company or organization name is required.");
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
      setError("You must accept the Enterprise Terms of Service to proceed.");
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        companyName: companyName.trim(),
        jobTitle: jobTitle.trim() || "Talent Acquisition",
        password,
        confirmPassword,
        role: "hirer",
      });
      if (onSignupSuccess) onSignupSuccess();
    } catch (err) {
      setError(err.message || "Failed to create hirer workspace.");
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
          <span>Hirer & Talent Enterprise Account</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Supercharge your hiring
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          Deploy AI-screened candidate pipelines and discover world-class talent faster.
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">{error}</div>
        </div>
      )}

      {/* Hirer Signup Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Full Name */}
        <div>
          <label
            htmlFor="hirer-name"
            className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1"
          >
            Full Name <span className="text-[#38C9E8]">*</span>
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#38C9E8] transition-colors">
              <User className="w-4 h-4" />
            </div>
            <input
              id="hirer-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Sarah Jenkins"
              autoComplete="name"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl glass-input"
            />
          </div>
        </div>

        {/* Work Email */}
        <div>
          <label
            htmlFor="hirer-email"
            className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1"
          >
            Work Email <span className="text-[#38C9E8]">*</span>
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#38C9E8] transition-colors">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="hirer-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sarah.jenkins@company.com"
              autoComplete="email"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl glass-input"
            />
          </div>
        </div>

        {/* Company Name & Job Title Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="hirer-company"
              className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1"
            >
              Company Name <span className="text-[#38C9E8]">*</span>
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#38C9E8] transition-colors">
                <Building2 className="w-4 h-4" />
              </div>
              <input
                id="hirer-company"
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Nexus Labs"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl glass-input"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="hirer-title"
              className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1"
            >
              Job Title
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#38C9E8] transition-colors">
                <Briefcase className="w-4 h-4" />
              </div>
              <input
                id="hirer-title"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Head of Talent"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl glass-input"
              />
            </div>
          </div>
        </div>

        {/* Password */}
        <div>
          <PasswordInput
            id="hirer-password"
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
          id="hirer-confirm"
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
              className="mt-0.5 w-4 h-4 rounded border-white/20 bg-white/5 text-[#38C9E8] focus:ring-[#38C9E8]/30 cursor-pointer accent-[#38C9E8]"
            />
            <span className="leading-tight text-slate-400">
              I agree to the Enterprise Terms of Service, Recruitment Fair Play policy and Privacy Terms.
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl btn-luxury-primary text-sm font-semibold flex items-center justify-center gap-2 group shadow-lg focus:outline-none focus:ring-2 focus:ring-[#38C9E8]/50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Configuring hirer workspace...</span>
            </>
          ) : (
            <>
              <span>Launch Hirer Workspace</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      {/* OR Divider */}
      <div className="my-4 flex items-center gap-3">
        <div className="flex-1 h-[1px] bg-slate-200 dark:bg-white/10" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Or register with
        </span>
        <div className="flex-1 h-[1px] bg-slate-200 dark:bg-white/10" />
      </div>

      {/* Google Sign Up */}
      <GoogleSignIn
        role="hirer"
        onSuccess={onSignupSuccess}
        onError={(err) => setError(err)}
      />

      {/* Back to Login */}
      <div className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
        Already have a Hirer account?{" "}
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
