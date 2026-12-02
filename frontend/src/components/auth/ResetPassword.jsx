import React, { useState } from "react";
import { KeyRound, ArrowRight, ArrowLeft, Loader2, Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";
import PasswordInput from "./PasswordInput";
import PasswordStrengthMeter, { getPasswordStrength } from "./PasswordStrengthMeter";
import { useAuth } from "../../context/AuthContext";

export default function ResetPassword({ token: initialToken = "", onNavigate }) {
  const { resetPassword } = useAuth();
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!token.trim()) {
      setError("Password reset token is required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const strength = getPasswordStrength(newPassword);
    if (strength.score < 3) {
      setError("Please choose a stronger password meeting security requirements.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword({
        token: token.trim(),
        newPassword,
        confirmPassword,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Back button */}
      <div className="mb-4 text-left">
        <button
          type="button"
          onClick={() => onNavigate("login")}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
          <span>Back to sign in</span>
        </button>
      </div>

      {/* Header */}
      <div className="mb-6 text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-[#101A32]/80 border border-slate-200 dark:border-[#4D8DFF]/30 text-xs font-medium text-slate-800 dark:text-slate-300 mb-2">
          <KeyRound className="w-3.5 h-3.5 text-[#4D8DFF] dark:text-[#55E6FF]" />
          <span>Security Protocol</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Create new password
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          Enter your single-use verification token and choose a secure new password.
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">{error}</div>
        </div>
      )}

      {/* Success State */}
      {success ? (
        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4 animate-fadeIn">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <h3 className="text-base font-bold text-white">Password Updated Successfully</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your TalentOrbit account credentials have been updated with end-to-end bcrypt encryption. You may now sign in.
          </p>

          <button
            type="button"
            onClick={() => onNavigate("login")}
            className="w-full py-3 px-4 rounded-xl btn-luxury-primary text-sm font-semibold flex items-center justify-center gap-2 shadow-lg"
          >
            <span>Proceed to Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Reset Form */
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Reset Token */}
          <div>
            <label
              htmlFor="reset-token"
              className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1"
            >
              Security Token <span className="text-[#38C9E8]">*</span>
            </label>
            <input
              id="reset-token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste 64-character token"
              className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl glass-input border-white/10"
            />
          </div>

          {/* New Password */}
          <div>
            <PasswordInput
              id="new-pass"
              name="newPassword"
              label="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              required
            />
            <PasswordStrengthMeter password={newPassword} />
          </div>

          {/* Confirm New Password */}
          <PasswordInput
            id="confirm-new-pass"
            name="confirmPassword"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
            autoComplete="new-password"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl btn-luxury-primary text-sm font-semibold flex items-center justify-center gap-2 group shadow-lg focus:outline-none focus:ring-2 focus:ring-[#7667FF]/50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Encrypting new password...</span>
              </>
            ) : (
              <>
                <span>Update Password</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
