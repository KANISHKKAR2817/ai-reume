import React, { useState } from "react";
import { Mail, ArrowRight, ArrowLeft, Loader2, Sparkles, AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function ForgotPassword({ onNavigate }) {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      setSuccessData(res);
    } catch (err) {
      setError(err.message || "Failed to process recovery request.");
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
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
          <span>Back to sign in</span>
        </button>
      </div>

      {/* Header */}
      <div className="mb-6 text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-[#101A32]/80 border border-slate-200 dark:border-[#4D8DFF]/30 text-xs font-medium text-slate-800 dark:text-slate-300 mb-2">
          <KeyRound className="w-3.5 h-3.5 text-[#4D8DFF] dark:text-[#55E6FF]" />
          <span>Account Recovery</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Reset your password
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          Enter your email address and we&apos;ll send you an encrypted, single-use recovery link.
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
      {successData ? (
        <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-left space-y-4 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Reset Link Dispatched</h4>
              <p className="text-xs text-emerald-300">Safe recovery instructions generated.</p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {successData.message}
          </p>

          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() => onNavigate("reset-password")}
              className="w-full py-2.5 px-4 rounded-xl bg-[#7667FF] hover:bg-[#5B4BF5] text-white text-xs font-semibold transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <span>Enter Reset Token</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("login")}
              className="w-full py-2.5 px-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 transition-colors"
            >
              Return to Sign In
            </button>
          </div>
        </div>
      ) : (
        /* Form */
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5"
            >
              Registered Email Address <span className="text-[#38C9E8]">*</span>
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#7667FF] transition-colors">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@talentorbit.ai"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl glass-input"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl btn-luxury-primary text-sm font-semibold flex items-center justify-center gap-2 group shadow-lg focus:outline-none focus:ring-2 focus:ring-[#7667FF]/50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating recovery token...</span>
              </>
            ) : (
              <>
                <span>Send Password Reset Link</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
