import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  PlusCircle,
  Sparkles,
  Briefcase,
  Building2,
  DollarSign,
  MapPin,
  CheckCircle2,
  Loader2,
  Save,
  ArrowRight,
} from "lucide-react";

export default function CreateJob({ onNavigate }) {
  const { user, token } = useAuth();
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Engineering & AI Infrastructure");
  const [location, setLocation] = useState("San Francisco, CA");
  const [workMode, setWorkMode] = useState("Hybrid");
  const [employmentType, setEmploymentType] = useState("Full-time");
  const [experienceRange, setExperienceRange] = useState("5+ years");
  const [salary, setSalary] = useState("$165,000 - $215,000");
  const [openings, setOpenings] = useState(1);
  const [requiredSkills, setRequiredSkills] = useState("React, TypeScript, Python, Vector DBs, Gemini API, Docker");
  const [preferredSkills, setPreferredSkills] = useState("Kubernetes, OpenTelemetry, Redis");
  const [description, setDescription] = useState("");

  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleGenerateAI = async () => {
    if (!title) {
      alert("Please enter a Job Title first so AI can contextualize the requisition.");
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/v1/hirer/jobs/generate-description", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          department,
          experienceLevel: experienceRange,
          employmentType,
          requiredSkills,
        }),
      });

      const data = await res.json();
      if (res.ok && data.executiveSummary) {
        const fullDesc = `${data.executiveSummary}\n\nCore Responsibilities:\n${data.responsibilities?.map((r) => `• ${r}`).join("\n")}\n\nRequired Qualifications:\n${data.requiredQualifications?.map((q) => `• ${q}`).join("\n")}\n\nFirst 90 Days Expectations:\n${data.first90DaysGoals?.map((g) => `• ${g}`).join("\n")}`;
        setDescription(fullDesc);
      }
    } catch (e) {
      alert("Error generating description.");
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      alert("Please provide both Job Title and Description.");
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch("/api/v1/hirer/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          department,
          location,
          workMode,
          employmentType,
          experienceRange,
          salary,
          openings,
          requiredSkills,
          preferredSkills,
          description,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          onNavigate("jobs");
        }, 1500);
      }
    } catch (e) {
      alert("Error publishing requisition.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38C9E8]/10 border border-[#38C9E8]/30 text-xs font-semibold text-[#38C9E8] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#38C9E8]" />
              <span>AI Job Requisition Composer</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Publish New Job Opening</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Define role parameters and auto-generate comprehensive, bias-free technical job descriptions.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateAI}
            disabled={generating}
            className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-[#38C9E8]/40 text-[#38C9E8] text-xs font-semibold flex items-center gap-2 self-start sm:self-auto transition-all shadow"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Auto-Draft with Gemini</span>
          </button>
        </div>

        {success && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Job opening published successfully! Redirecting to management console...</span>
          </div>
        )}
      </div>

      <form onSubmit={handlePublish} className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/15 space-y-6">
        {/* Core Requisition Data */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Requisition Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Staff AI Platform Engineer"
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Core Engineering / AI Infrastructure"
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="San Francisco, CA"
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Work Mode</label>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl glass-input bg-[#101629]"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Employment Type</label>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl glass-input bg-[#101629]"
            >
              <option value="Full-time">Full-time</option>
              <option value="Contract">Contract</option>
              <option value="Part-time">Part-time</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Compensation Range</label>
            <input
              type="text"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="$160,000 - $210,000"
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Experience Required</label>
            <input
              type="text"
              value={experienceRange}
              onChange={(e) => setExperienceRange(e.target.value)}
              placeholder="5+ years"
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Open Positions</label>
            <input
              type="number"
              min="1"
              max="20"
              value={openings}
              onChange={(e) => setOpenings(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
            />
          </div>
        </div>

        {/* Skills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Required Technical Skills (Comma separated)
            </label>
            <input
              type="text"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              placeholder="React, TypeScript, Python, Vector DBs..."
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Preferred / Nice-to-Have Skills
            </label>
            <input
              type="text"
              value={preferredSkills}
              onChange={(e) => setPreferredSkills(e.target.value)}
              placeholder="Kubernetes, OpenTelemetry, Redis..."
              className="w-full px-3.5 py-2 text-xs rounded-xl glass-input font-mono"
            />
          </div>
        </div>

        {/* Job Description Textarea */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-medium text-slate-400">
              Detailed Job Description *
            </label>
            <button
              type="button"
              onClick={handleGenerateAI}
              className="text-xs text-[#38C9E8] hover:underline flex items-center gap-1 font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Draft with AI</span>
            </button>
          </div>
          <textarea
            rows={10}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Click 'Auto-Draft with Gemini' above to generate responsibilities, expectations, and benefits, or write manually..."
            className="w-full p-3 text-xs rounded-xl glass-input leading-relaxed"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={publishing}
            className="py-3 px-8 rounded-xl btn-luxury-primary text-xs font-semibold flex items-center gap-2 shadow-xl"
          >
            {publishing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Publishing Requisition...</span>
              </>
            ) : (
              <>
                <span>Publish Requisition Live</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
