import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Building2,
  Globe,
  MapPin,
  Users,
  Save,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  Loader2,
} from "lucide-react";

export default function CompanyProfile() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const [company, setCompany] = useState({
    name: "Nexus Intelligence Labs",
    website: "https://nexusintel.ai",
    industry: "Enterprise AI & Cloud Infrastructure",
    companySize: "150-500 employees",
    location: "San Francisco, CA & Remote",
    description: "Nexus Intelligence Labs pioneers autonomous multi-agent recruitment networks and foundational workplace intelligence systems.",
    culture: "Autonomous ownership, intellectual transparency, 90th percentile compensation, and rapid experimentation.",
    benefits: [
      "Top-tier health, dental, and vision with 100% premium coverage",
      "Flexible hybrid & remote options with home office stipend",
      "Generous 401(k) matching and equity packages",
      "$3,500 annual continuous learning and conference budget",
    ],
  });

  const [newBenefit, setNewBenefit] = useState("");

  useEffect(() => {
    async function loadCompany() {
      try {
        const res = await fetch("/api/v1/hirer/company", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.company) setCompany(data.company);
        }
      } catch (e) {
      } finally {
        setLoading(false);
      }
    }
    loadCompany();
  }, [token]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    try {
      const res = await fetch("/api/v1/hirer/company", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(company),
      });

      if (res.ok) {
        setSuccessMsg("Company dossier updated and synchronized across all published requisitions!");
        setTimeout(() => setSuccessMsg(""), 3500);
      }
    } catch (e) {
      alert("Error updating company profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddBenefit = () => {
    if (newBenefit.trim()) {
      setCompany({ ...company, benefits: [...(company.benefits || []), newBenefit.trim()] });
      setNewBenefit("");
    }
  };

  const handleRemoveBenefit = (idx) => {
    setCompany({ ...company, benefits: company.benefits.filter((_, i) => i !== idx) });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-fadeIn">
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden border border-white/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#38C9E8] to-[#0EA5E9] p-[1.5px] shadow-xl">
              <div className="w-full h-full rounded-[14px] bg-[#101629] flex items-center justify-center">
                <Building2 className="w-8 h-8 text-[#38C9E8]" />
              </div>
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#38C9E8]/10 border border-[#38C9E8]/20 text-[10px] font-bold text-[#38C9E8] uppercase tracking-wider mb-1">
                Verified Organization Dossier
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">{company.name}</h2>
              <p className="text-xs text-slate-300 mt-0.5">{company.industry}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="py-2.5 px-5 rounded-xl btn-luxury-primary text-xs font-semibold flex items-center gap-2 shadow-lg"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Profile</span>
          </button>
        </div>

        {successMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Core Attributes */}
        <div className="p-6 rounded-3xl glass-panel border border-white/15 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#38C9E8]" />
            <span>Company Identity & Dimensions</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Company Name</label>
              <input
                type="text"
                value={company.name}
                onChange={(e) => setCompany({ ...company, name: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Website URL</label>
              <input
                type="url"
                value={company.website}
                onChange={(e) => setCompany({ ...company, website: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Industry Sector</label>
              <input
                type="text"
                value={company.industry}
                onChange={(e) => setCompany({ ...company, industry: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Company Size</label>
              <input
                type="text"
                value={company.companySize}
                onChange={(e) => setCompany({ ...company, companySize: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Headquarters Location</label>
              <input
                type="text"
                value={company.location}
                onChange={(e) => setCompany({ ...company, location: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Company Overview</label>
            <textarea
              rows={3}
              value={company.description}
              onChange={(e) => setCompany({ ...company, description: e.target.value })}
              className="w-full p-2.5 text-xs rounded-xl glass-input leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Workplace Culture & Philosophy</label>
            <textarea
              rows={2}
              value={company.culture}
              onChange={(e) => setCompany({ ...company, culture: e.target.value })}
              className="w-full p-2.5 text-xs rounded-xl glass-input leading-relaxed"
            />
          </div>
        </div>

        {/* Perks & Benefits */}
        <div className="p-6 rounded-3xl glass-panel border border-white/15 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Perks & Competitive Benefits</span>
            </h3>
          </div>

          <div className="space-y-2">
            {company.benefits?.map((b, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs">
                <span className="text-slate-200">• {b}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveBenefit(idx)}
                  className="text-slate-400 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-2">
            <input
              type="text"
              value={newBenefit}
              onChange={(e) => setNewBenefit(e.target.value)}
              placeholder="Add perk (e.g. $3,500 learning budget, remote stipend)..."
              className="flex-1 px-3.5 py-2 text-xs rounded-xl glass-input"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddBenefit();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddBenefit}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold"
            >
              Add Perk
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="py-3 px-6 rounded-xl btn-luxury-primary text-xs font-semibold flex items-center gap-2 shadow-xl"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Update Organization Dossier</span>
          </button>
        </div>
      </form>
    </div>
  );
}
