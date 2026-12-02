import React, { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder = "••••••••",
  label = "Password",
  error = "",
  required = true,
  disabled = false,
  autoComplete = "current-password",
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5"
        >
          {label} {required && <span className="text-[#38C9E8]">*</span>}
        </label>
      )}

      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#7667FF] transition-colors">
          <Lock className="w-4 h-4" />
        </div>

        <input
          id={id}
          name={name}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`w-full pl-10 pr-11 py-2.5 text-sm rounded-xl glass-input transition-all duration-200 ${
            error
              ? "border-red-500/80 focus:border-red-500 focus:ring-red-500/20"
              : "border-white/10 hover:border-white/20 focus:border-[#7667FF] focus:ring-[#7667FF]/20"
          }`}
        />

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          tabIndex={-1}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors focus:outline-none"
        >
          {showPassword ? (
            <EyeOff className="w-4 h-4 text-[#38C9E8]" />
          ) : (
            <Eye className="w-4 h-4" />
          )}
        </button>
      </div>

      {error && (
        <p className="mt-1 text-xs text-red-400 flex items-center gap-1 animate-fadeIn">
          {error}
        </p>
      )}
    </div>
  );
}
