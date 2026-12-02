import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  Users,
  Award,
  DollarSign,
  Download,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  CheckCircle2
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from "recharts";
import { useAuth } from "../../context/AuthContext";

export default function HiringAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("90d");
  const [exportNotification, setExportNotification] = useState("");

  const { token } = useAuth();

  useEffect(() => {
    if (token) fetchAnalytics();
  }, [token]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/hirer/analytics", {
        credentials: "include",
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = () => {
    if (!data) return;
    const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonStr);
    downloadAnchor.setAttribute("download", `TalentOrbit_Hiring_Intelligence_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setExportNotification("Report exported successfully to your downloads.");
    setTimeout(() => setExportNotification(""), 3500);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
          ))}
        </div>
        <div className="h-80 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
      </div>
    );
  }

  const { metrics, applicationTrends, candidateSources, jobPerformance } = data || {
    metrics: { averageTimeToHire: "18 days", interviewPassRate: "34%", offerAcceptanceRate: "88%", costPerHireSavings: "$4,200" },
    applicationTrends: [],
    candidateSources: [],
    jobPerformance: []
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#101629]/90 to-[#18213f]/80 p-6 rounded-2xl border border-white/10 backdrop-blur-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#38C9E8]/15 text-[#38C9E8] border border-[#38C9E8]/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Talent Velocity & ROI
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Hiring Analytics & Intelligence</h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time pipeline throughput, recruitment conversion funnels, and sourcing channel efficiency.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Time Filter */}
          <div className="flex items-center bg-black/40 border border-white/10 rounded-xl p-1 text-xs">
            <button
              onClick={() => setTimeRange("30d")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                timeRange === "30d" ? "bg-[#7667FF] text-white font-semibold" : "text-slate-400 hover:text-white"
              }`}
            >
              30D
            </button>
            <button
              onClick={() => setTimeRange("90d")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                timeRange === "90d" ? "bg-[#7667FF] text-white font-semibold" : "text-slate-400 hover:text-white"
              }`}
            >
              90D
            </button>
            <button
              onClick={() => setTimeRange("all")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                timeRange === "all" ? "bg-[#7667FF] text-white font-semibold" : "text-slate-400 hover:text-white"
              }`}
            >
              All Time
            </button>
          </div>

          <button
            onClick={handleExportReport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-all shadow-md"
          >
            <Download className="w-3.5 h-3.5 text-[#38C9E8]" />
            Export Data
          </button>
        </div>
      </div>

      {exportNotification && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {exportNotification}
        </div>
      )}

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-2xl bg-[#101629]/80 border border-white/10 hover:border-[#7667FF]/30 transition-all shadow-lg group">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Avg Time to Hire</span>
            <div className="w-8 h-8 rounded-lg bg-[#7667FF]/15 flex items-center justify-center text-[#7667FF]">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white group-hover:text-[#7667FF] transition-colors">
            {metrics.averageTimeToHire}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-2 font-medium">
            <ArrowDownRight className="w-3.5 h-3.5" />
            <span>-4.2 days faster</span>
            <span className="text-slate-500 text-[11px]">vs industry avg</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-2xl bg-[#101629]/80 border border-white/10 hover:border-[#38C9E8]/30 transition-all shadow-lg group">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Interview Pass Rate</span>
            <div className="w-8 h-8 rounded-lg bg-[#38C9E8]/15 flex items-center justify-center text-[#38C9E8]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white group-hover:text-[#38C9E8] transition-colors">
            {metrics.interviewPassRate}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-purple-400 mt-2 font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Top 10% Caliber</span>
            <span className="text-slate-500 text-[11px]">high selectivity</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-2xl bg-[#101629]/80 border border-white/10 hover:border-emerald-500/30 transition-all shadow-lg group">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Offer Acceptance Rate</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white group-hover:text-emerald-400 transition-colors">
            {metrics.offerAcceptanceRate}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-2 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+12% vs last quarter</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-2xl bg-[#101629]/80 border border-white/10 hover:border-amber-400/30 transition-all shadow-lg group">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">AI Screening Savings</span>
            <div className="w-8 h-8 rounded-lg bg-amber-400/15 flex items-center justify-center text-amber-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white group-hover:text-amber-400 transition-colors">
            {metrics.costPerHireSavings}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-amber-400 mt-2 font-medium">
            <span>Per requisition</span>
            <span className="text-slate-500 text-[11px]">in recruiter hours</span>
          </div>
        </div>
      </div>

      {/* CHARTS ROW 1: Sourcing Channels & Application Velocity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart (2 Cols) */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#101629]/80 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Application & Selection Pipeline Throughput</h3>
              <p className="text-xs text-slate-400 mt-0.5">Tracking candidate progression through the hiring funnel</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7667FF]"></span>
                <span className="text-slate-300">Applications</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38C9E8]"></span>
                <span className="text-slate-300">Shortlisted</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span className="text-slate-300">Hires</span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={applicationTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7667FF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#7667FF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorShort" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38C9E8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#38C9E8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d1322",
                    borderColor: "rgba(255,255,255,0.15)",
                    borderRadius: "12px",
                    color: "#F8FAFC",
                    fontSize: "12px"
                  }}
                />
                <Area type="monotone" dataKey="applications" stroke="#7667FF" strokeWidth={2.5} fillOpacity={1} fill="url(#colorApps)" />
                <Area type="monotone" dataKey="shortlisted" stroke="#38C9E8" strokeWidth={2} fillOpacity={1} fill="url(#colorShort)" />
                <Area type="monotone" dataKey="hires" stroke="#10B981" strokeWidth={2} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Source Distribution Pie Chart (1 Col) */}
        <div className="p-6 rounded-2xl bg-[#101629]/80 border border-white/10 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Inbound Source Distribution</h3>
            <p className="text-xs text-slate-400 mt-0.5">Where high-converting applicants arrive from</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={candidateSources}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {candidateSources.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} stroke="rgba(0,0,0,0.4)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `${value}%`}
                  contentStyle={{
                    backgroundColor: "#0d1322",
                    borderColor: "rgba(255,255,255,0.15)",
                    borderRadius: "10px",
                    color: "#F8FAFC",
                    fontSize: "11px"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-white/5">
            {candidateSources.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.fill }}></span>
                <span className="text-slate-300 truncate">{s.name} ({s.value}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2: Requisition Velocity Bar Chart */}
      <div className="p-6 rounded-2xl bg-[#101629]/80 border border-white/10 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-white">Active Requisition Performance</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Total applicant volume vs candidate semantic qualification match rate by role
          </p>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={jobPerformance} margin={{ top: 10, right: 20, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="title" stroke="#64748B" fontSize={11} tickLine={false} interval={0} angle={-10} textAnchor="end" />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0d1322",
                  borderColor: "rgba(255,255,255,0.15)",
                  borderRadius: "12px",
                  color: "#F8FAFC",
                  fontSize: "12px"
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
              <Bar dataKey="applicants" fill="#7667FF" name="Total Inbound Applicants" radius={[6, 6, 0, 0]} />
              <Bar dataKey="matchRate" fill="#38C9E8" name="Avg Match Score %" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
