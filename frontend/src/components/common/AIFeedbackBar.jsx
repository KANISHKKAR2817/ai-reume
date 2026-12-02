import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { ThumbsUp, ThumbsDown, CheckCircle2, AlertCircle } from "lucide-react";

const FEEDBACK_OPTIONS = [
  { id: "helpful", label: "Helpful" },
  { id: "not_helpful", label: "Not Helpful" },
  { id: "incorrect", label: "Incorrect" },
  { id: "too_generic", label: "Too Generic" },
  { id: "missing_information", label: "Missing Info" },
];

export default function AIFeedbackBar({
  task,
  promptVersion = "3.0.0",
  scoringVersion = null,
  targetId = null,
}) {
  const { token } = useAuth();
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submitRating = async (rating) => {
    if (!token || submitting) return;
    setSelected(rating);
    setSubmitting(true);
    try {
      await fetch("/api/v1/shared/ai/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          task,
          rating,
          promptVersion,
          scoringVersion,
          targetId,
        }),
      });
    } catch {
      // Non-blocking feedback logging
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
      <span className="text-slate-400 font-mono">
        {selected ? (
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> Feedback logged ({selected.replace(/_/g, " ")})
          </span>
        ) : (
          "Rate AI accuracy & usefulness:"
        )}
      </span>

      <div className="flex flex-wrap items-center gap-1.5">
        {FEEDBACK_OPTIONS.map((opt) => {
          const active = selected === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={submitting}
              onClick={() => submitRating(opt.id)}
              className={`px-2 py-0.5 rounded-md border text-[10.5px] font-medium transition cursor-pointer inline-flex items-center gap-1 ${
                active
                  ? opt.id === "helpful"
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-amber-500/40 bg-amber-500/15 text-amber-300"
                  : "border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white hover:border-white/20"
              }`}
            >
              {opt.id === "helpful" && <ThumbsUp className="w-2.5 h-2.5" />}
              {opt.id === "not_helpful" && <ThumbsDown className="w-2.5 h-2.5" />}
              {opt.id === "incorrect" && <AlertCircle className="w-2.5 h-2.5" />}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
