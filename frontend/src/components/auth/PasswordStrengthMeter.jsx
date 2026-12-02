import React from "react";
import { Check, X } from "lucide-react";

export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "", checks: [] };

  const checks = [
    { id: "length", label: "At least 8 characters", valid: password.length >= 8 },
    { id: "cases", label: "Upper & lowercase letters", valid: /[A-Z]/.test(password) && /[a-z]/.test(password) },
    { id: "number", label: "At least one number", valid: /[0-9]/.test(password) },
    { id: "symbol", label: "Special symbol (!@#$%^&*)", valid: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ];

  const score = checks.filter((c) => c.valid).length;

  let label = "Weak";
  let color = "bg-red-500";
  let text = "text-red-400";

  if (score === 2) {
    label = "Fair";
    color = "bg-amber-500";
    text = "text-amber-400";
  } else if (score === 3) {
    label = "Good";
    color = "bg-[#38C9E8]";
    text = "text-[#38C9E8]";
  } else if (score === 4) {
    label = "Strong";
    color = "bg-gradient-to-r from-[#7667FF] to-[#38C9E8]";
    text = "text-[#7667FF]";
  }

  return { score, label, color, text, checks };
}

export default function PasswordStrengthMeter({ password }) {
  if (!password) return null;

  const { score, label, color, text, checks } = getPasswordStrength(password);

  return (
    <div className="mt-2 space-y-2 p-3 rounded-xl bg-black/20 border border-white/5 backdrop-blur-sm">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">Password strength:</span>
        <span className={`font-semibold ${text}`}>{label}</span>
      </div>

      {/* Progress Bars */}
      <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-full rounded-full transition-all duration-300 ${
              score >= step ? color : "bg-white/10"
            }`}
          />
        ))}
      </div>

      {/* Checks */}
      <div className="grid grid-cols-2 gap-1 pt-1">
        {checks.map((item) => (
          <div key={item.id} className="flex items-center gap-1.5 text-[11px]">
            {item.valid ? (
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            )}
            <span className={item.valid ? "text-slate-300" : "text-slate-500"}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
