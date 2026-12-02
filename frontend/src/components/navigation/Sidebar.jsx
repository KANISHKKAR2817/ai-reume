import React from "react";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutGrid,
  UserRound,
  FileScan,
  Sparkles,
  FileText,
  TrendingUp,
  Briefcase,
  Orbit,
  MessageSquareCode,
  Send,
  Bookmark,
  Settings,
  Building2,
  PlusCircle,
  Users,
  BarChart3,
  LogOut,
  X,
  GitCompare,
  Radar,
  ScanSearch,
  Kanban,
  Video,
  Code2,
  FileSignature,
  ShieldCheck,
  SlidersHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

export default function Sidebar({
  isOpen,
  onClose,
  activeView,
  onNavigate,
  isCollapsed = false,
  onToggleCollapse,
  activeAppsCount = 0,
  savedJobsCount = 0,
}) {
  const { user, logout } = useAuth();
  const isHirer = user?.role === "hirer";
  const [avatarError, setAvatarError] = React.useState(false);
  const [hoveredTooltip, setHoveredTooltip] = React.useState(null);

  React.useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  React.useEffect(() => {
    if (!isCollapsed) {
      setHoveredTooltip(null);
    }
  }, [isCollapsed]);

  const handleMouseEnterItem = (e, label, badge = null) => {
    if (!isCollapsed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredTooltip({
      label,
      badge: badge !== null && badge !== undefined ? String(badge) : null,
      top: rect.top + rect.height / 2,
    });
  };

  const handleMouseLeaveItem = () => {
    setHoveredTooltip(null);
  };

  const candidateGroups = [
    {
      group: "Core",
      items: [
        {
          id: "dashboard",
          aliases: ["career-universe", "dashboard"],
          label: "Career Universe",
          icon: LayoutGrid,
        },
        {
          id: "profile",
          aliases: ["candidate-profile", "profile"],
          label: "Candidate Profile",
          icon: UserRound,
        },
      ],
    },
    {
      group: "AI Studio",
      items: [
        {
          id: "orbit-ai",
          aliases: ["orbit-ai", "ai-chat", "copilot"],
          label: "Orbit AI",
          icon: Sparkles,
          badge: "PRO",
          badgeColor: "bg-gradient-to-r from-violet-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-400/30",
        },
        {
          id: "resume-analyzer",
          aliases: ["ai-resume-analyzer", "resume-analyzer"],
          label: "AI Resume Analyzer",
          icon: FileScan,
          badge: "ATS",
          badgeColor: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/20",
        },
        {
          id: "resume-enhancer",
          aliases: ["ai-resume-enhancer", "resume-enhancer"],
          label: "AI Resume Enhancer",
          icon: Sparkles,
        },
        {
          id: "resume-builder",
          aliases: ["resume-builder"],
          label: "Resume Builder",
          icon: FileText,
        },
        {
          id: "skill-gap",
          aliases: ["skill-gap"],
          label: "Skill Gap Analyzer",
          icon: TrendingUp,
        },
      ],
    },
    {
      group: "Opportunities",
      items: [
        {
          id: "find-jobs",
          aliases: ["discover", "find-jobs", "my-applications", "saved-jobs"],
          label: "Discover Opportunities",
          icon: Briefcase,
          badgeNumber: activeAppsCount,
        },
        {
          id: "job-matching",
          aliases: ["orbital-matching", "job-matching"],
          label: "Orbital Job Matching",
          icon: Orbit,
        },
        {
          id: "interview-prep",
          aliases: ["interview-prep"],
          label: "Interview Preparation",
          icon: MessageSquareCode,
        },
      ],
    },
  ];

  const hirerGroups = [
    {
      group: "Command",
      items: [
        { id: "dashboard", aliases: ["dashboard", "command-center"], label: "Command Center", icon: Radar },
        { id: "ai-assistant", aliases: ["ai-assistant", "ai-copilot", "orbit-ai"], label: "Orbit AI", icon: Sparkles, badge: "AI", badgeColor: "bg-violet-500/20 text-violet-300 border border-violet-400/30" },
        { id: "create-job", aliases: ["create-job", "create-opportunity"], label: "Create Opportunity", icon: PlusCircle, badge: "+", badgeColor: "bg-cyan-500/15 text-cyan-300 border border-cyan-400/25", iconColor: "text-cyan-400" },
      ],
    },
    {
      group: "Requisitions & Talent",
      items: [
        { id: "jobs", aliases: ["jobs", "requisitions-deck"], label: "Requisitions", icon: Briefcase, badgeNumber: 20 },
        { id: "applications", aliases: ["applications", "candidate-applications"], label: "Candidate Applications", icon: Users, badgeNumber: 4 },
        { id: "screening", aliases: ["screening", "resume-screening"], label: "Orbital Resume Screening", icon: ScanSearch, badge: "Bulk", badgeColor: "bg-cyan-500/15 text-cyan-300 border border-cyan-400/20" },
        { id: "comparison", aliases: ["comparison", "candidate-compare"], label: "Candidate Compare", icon: GitCompare },
      ],
    },
    {
      group: "Pipeline & Evaluation",
      items: [
        { id: "pipeline", aliases: ["pipeline", "trajectory-board"], label: "Trajectory Board", icon: Kanban },
        { id: "interview-intelligence", aliases: ["interview-intelligence", "interviews"], label: "Interview Intelligence", icon: Video, badgeNumber: 1, greenBadge: true },
        { id: "skill-assessments", aliases: ["skill-assessments"], label: "Skill Assessments", icon: Code2 },
        { id: "offer-management", aliases: ["offer-management"], label: "Offer Management", icon: FileSignature },
      ],
    },
    {
      group: "Insights & Enterprise",
      items: [
        { id: "analytics", aliases: ["analytics", "hiring-analytics"], label: "Hiring Analytics", icon: BarChart3 },
        { id: "company-profile", aliases: ["company-profile", "enterprise-profile"], label: "Enterprise Profile", icon: Building2 },
        { id: "team-permissions", aliases: ["team-permissions"], label: "Team & Permissions", icon: ShieldCheck },
        { id: "settings", aliases: ["settings", "settings-audit"], label: "Settings & Audit Logs", icon: SlidersHorizontal },
      ],
    },
  ];

  const navGroups = isHirer ? hirerGroups : candidateGroups;

  const getInitials = (name = "TO") =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();

  const defaultDisplayName = user?.fullName || (isHirer ? "Sarah Jenkins" : "Alex Rivera");

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      <aside
        id="sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 h-screen shrink-0 flex flex-col bg-white/95 dark:bg-[#070B19]/95 backdrop-blur-2xl border-r border-slate-200/80 dark:border-white/[0.07] transition-[width,transform] duration-300 ease-in-out select-none ${
          isCollapsed ? "w-[236px] lg:w-[68px]" : "w-[236px]"
          isCollapsed ? "w-[256px] lg:w-[72px]" : "w-[256px]"
        } ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Sleek Brand Header */}
        {isCollapsed ? (
          <div className="h-14 flex items-center justify-center border-b border-slate-200/70 dark:border-white/[0.06] shrink-0">
          <div className="h-[60px] flex items-center justify-center border-b border-slate-200/70 dark:border-white/[0.06] shrink-0">
            {onToggleCollapse && (
              <button
                type="button"
                onClick={() => {
                  setHoveredTooltip(null);
                  onToggleCollapse();
                }}
                onMouseEnter={(e) => handleMouseEnterItem(e, "Expand Sidebar")}
                onMouseLeave={handleMouseLeaveItem}
                className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500/15 to-cyan-500/15 hover:from-indigo-500/25 hover:to-cyan-500/25 border border-indigo-500/25 dark:border-cyan-400/25 text-indigo-600 dark:text-cyan-300 flex items-center justify-center transition-all cursor-pointer group"
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/15 to-cyan-500/15 hover:from-indigo-500/25 hover:to-cyan-500/25 border border-indigo-500/25 dark:border-cyan-400/25 text-indigo-600 dark:text-cyan-300 flex items-center justify-center transition-all cursor-pointer group"
                title="Expand Sidebar"
                aria-label="Expand Sidebar"
              >
                <PanelLeftOpen className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <PanelLeftOpen className="w-[18px] h-[18px] group-hover:scale-110 transition-transform" />
              </button>
            )}
          </div>
        ) : (
          <div className="h-14 px-3.5 flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.06] shrink-0">
          <div className="h-[60px] px-4 flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.06] shrink-0">
            <button
              type="button"
              onClick={() => {
                setHoveredTooltip(null);
                onNavigate("dashboard");
                if (onClose) onClose();
              }}
              className="flex items-center gap-2.5 min-w-0 text-left group focus:outline-none cursor-pointer"
              className="flex items-center gap-3 min-w-0 text-left group focus:outline-none cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg shrink-0 bg-gradient-to-br from-indigo-500/20 via-violet-500/15 to-cyan-500/20 border border-indigo-400/30 flex items-center justify-center shadow-[0_0_14px_-4px_rgba(99,102,241,0.45)]">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <div className="w-9 h-9 rounded-xl shrink-0 bg-gradient-to-br from-indigo-500/20 via-violet-500/15 to-cyan-500/20 border border-indigo-400/30 flex items-center justify-center shadow-[0_0_14px_-4px_rgba(99,102,241,0.45)]">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="3" fill="#67E8F9" />
                  <ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(-28 12 12)" stroke="#818CF8" strokeWidth="1.6" />
                  <ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(32 12 12)" stroke="#22D3EE" strokeWidth="1.2" />
                  <circle cx="19.2" cy="8.2" r="1.4" fill="#38BDF8" />
                </svg>
              </div>
              <div className="leading-tight min-w-0">
                <span className="block font-display font-bold text-[14.5px] tracking-tight text-slate-900 dark:text-white">
                <span className="block font-display font-bold text-[15px] tracking-tight text-slate-900 dark:text-white">
                  Talent<span className="text-indigo-500 dark:text-indigo-400">Orbit</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[9.5px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-indigo-300/80">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-indigo-300/80 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {isHirer ? "Hirer" : "Candidate"}
                </span>
              </div>
            </button>

            <div className="flex items-center gap-1">
              {onToggleCollapse && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  title="Collapse Sidebar"
                  aria-label="Collapse Sidebar"
                >
                  <PanelLeftClose className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Unified Compact Navigation Groups */}
        <nav className={`flex-1 overflow-y-auto no-scrollbar py-3 space-y-3.5 ${isCollapsed ? "px-1.5" : "px-2.5"}`}>
        <nav className={`flex-1 overflow-y-auto no-scrollbar py-3.5 space-y-4 ${isCollapsed ? "px-2" : "px-3"}`}>
          {navGroups.map((group, gIdx) => (
            <div key={group.group}>
              {isCollapsed ? (
                gIdx > 0 && <div className="w-7 h-px mx-auto my-2 bg-slate-200/70 dark:bg-white/[0.08]" />
                gIdx > 0 && <div className="w-8 h-px mx-auto my-2 bg-slate-200/70 dark:bg-white/[0.08]" />
              ) : (
                <div className="flex items-center gap-2 px-2 mb-1.5">
                  <span className="text-[9.5px] font-mono font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 shrink-0">
                <div className="flex items-center gap-2 px-2.5 mb-1.5">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 shrink-0">
                    {group.group}
                  </span>
                  <div className="h-px flex-1 bg-slate-200/70 dark:bg-white/[0.05]" />
                </div>
              )}

              <div className="space-y-0.5">
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.aliases
                    ? item.aliases.includes(activeView)
                    : activeView === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={isCollapsed ? undefined : item.label}
                      onMouseEnter={(e) => handleMouseEnterItem(e, item.label, item.badge || item.badgeNumber)}
                      onMouseLeave={handleMouseLeaveItem}
                      onClick={() => {
                        setHoveredTooltip(null);
                        if (item.id === "create-job" || item.id === "create-opportunity") {
                          window._openTalentOrbitLaunchModal?.();
                        }
                        onNavigate(item.id);
                        if (onClose) onClose();
                      }}
                      className={`relative flex items-center transition-all duration-150 cursor-pointer group ${
                        isCollapsed
                          ? `w-9 h-9 mx-auto justify-center rounded-lg ${
                          ? `w-10 h-10 mx-auto justify-center rounded-xl ${
                              isActive
                                ? "bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-400/35 shadow-[0_0_10px_rgba(34,211,238,0.22)]"
                                : "text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] border border-transparent"
                            }`
                          : `w-full justify-between px-2.5 py-1.5 rounded-lg text-[12.5px] ${
                          : `w-full justify-between px-3 py-2 rounded-xl text-[13px] ${
                              isActive
                                ? "bg-gradient-to-r from-indigo-500/[0.15] via-indigo-500/[0.08] to-cyan-500/[0.05] text-slate-900 dark:text-white border border-indigo-500/25 dark:border-cyan-400/25 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] font-semibold"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/[0.04] border border-transparent font-medium"
                            }`
                      }`}
                    >
                      {!isCollapsed && isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-gradient-to-b from-cyan-400 to-indigo-500 shadow-[0_0_8px_rgba(34,211,238,0.75)]" />
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-gradient-to-b from-cyan-400 to-indigo-500 shadow-[0_0_8px_rgba(34,211,238,0.75)]" />
                      )}

                      {isCollapsed && isActive && (
                        <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-gradient-to-b from-indigo-500 to-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                        <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-gradient-to-b from-indigo-500 to-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                      )}

                      <span className={`flex items-center gap-2 ${isCollapsed ? "justify-center" : "min-w-0 truncate"}`}>
                      <span className={`flex items-center gap-2.5 ${isCollapsed ? "justify-center" : "min-w-0 truncate"}`}>
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                          className={`w-[17px] h-[17px] shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                            item.iconColor ||
                            (isActive
                              ? "text-cyan-500 dark:text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.45)]"
                              : "text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200")
                          }`}
                        />
                        {!isCollapsed && <span className="truncate tracking-tight">{item.label}</span>}
                      </span>

                      {isCollapsed ? (
                        item.badgeNumber !== undefined && item.badgeNumber > 0 ? (
                          <span className="absolute top-0.5 right-0.5 min-w-[14px] h-[14px] px-1 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-[8.5px] font-mono font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#070B19] pointer-events-none">
                            {item.badgeNumber > 9 ? "9+" : item.badgeNumber}
                          </span>
                        ) : null
                      ) : (
                        <div className="flex items-center justify-end shrink-0 gap-1">
                          {item.badge && (
                            <span
                              className={`px-1.5 py-0.2 text-[9px] font-mono font-bold uppercase tracking-wider rounded border shrink-0 ${
                                isActive
                                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/40"
                                  : item.badgeColor || "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/20"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}

                          {item.badgeNumber !== undefined && item.badgeNumber > 0 && (
                            <span
                              className={`h-[18px] flex items-center justify-center shrink-0 text-[10px] font-mono font-bold rounded-full ${
                                item.badgeNumber > 9 ? "min-w-[20px] px-1.5" : "w-[18px]"
                              } ${
                                isActive
                                  ? "bg-cyan-500/20 text-cyan-500 dark:text-cyan-300 border border-cyan-400/35"
                                  : item.greenBadge
                                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-400/30"
                                  : "bg-slate-200/80 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 border border-slate-300/40 dark:border-white/[0.08]"
                              }`}
                            >
                              {item.badgeNumber}
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Purposeful Candidate Pipeline Summary Dock (replaces removed sidebar bloat cleanly) */}
        {!isHirer && !isCollapsed && (
          <div className="px-2.5 pb-2 shrink-0">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500/[0.07] via-white/[0.02] to-cyan-500/[0.07] border border-slate-200/70 dark:border-white/[0.07] space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[9.5px] font-mono uppercase tracking-[0.12em] text-slate-400">
                  Opportunity Hub
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate("my-applications");
                    if (onClose) onClose();
                  }}
                  className="p-2 rounded-lg bg-white/60 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] border border-slate-200/60 dark:border-white/[0.06] text-left transition cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <Send className="w-3 h-3 text-cyan-400" />
                    <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                      {activeAppsCount}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-cyan-300 mt-0.5 truncate">
                    Applied
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate("saved-jobs");
                    if (onClose) onClose();
                  }}
                  className="p-2 rounded-lg bg-white/60 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] border border-slate-200/60 dark:border-white/[0.06] text-left transition cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <Bookmark className="w-3 h-3 text-indigo-400" />
                    <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                      {savedJobsCount}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-indigo-300 mt-0.5 truncate">
                    Saved
                  </p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sidebar Footer */}
        {isCollapsed ? (
          <div className="p-2 border-t border-slate-200/70 dark:border-white/[0.06] shrink-0 flex flex-col items-center gap-2">
            {!isHirer && (
              <button
                type="button"
                onClick={() => {
                  setHoveredTooltip(null);
                  onNavigate("settings");
                  if (onClose) onClose();
                }}
                onMouseEnter={(e) => handleMouseEnterItem(e, "Universe Settings")}
                onMouseLeave={handleMouseLeaveItem}
                className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                  activeView === "settings"
                    ? "bg-indigo-500/15 text-indigo-400 dark:text-cyan-300 border border-indigo-500/30 dark:border-cyan-400/30"
                    : "text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                }`}
              >
                <Settings className="w-4 h-4 shrink-0" />
              </button>
            )}

            <div
              onClick={() => {
                setHoveredTooltip(null);
                onNavigate(isHirer ? "company-profile" : "profile");
                if (onClose) onClose();
              }}
              onMouseEnter={(e) => handleMouseEnterItem(e, defaultDisplayName, isHirer ? "Hirer" : "Candidate")}
              onMouseLeave={handleMouseLeaveItem}
              className="relative cursor-pointer p-0.5 group"
            >
              {user?.avatar && !avatarError ? (
                <img
                  src={user.avatar}
                  alt={defaultDisplayName}
                  className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-white/10 group-hover:ring-cyan-400/60"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-[11px] font-bold text-white">
                  {getInitials(defaultDisplayName)}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#070B19]" />
            </div>

            <button
              type="button"
              onClick={logout}
              onMouseEnter={(e) => handleMouseEnterItem(e, "Sign Out")}
              onMouseLeave={handleMouseLeaveItem}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="p-2.5 border-t border-slate-200/70 dark:border-white/[0.06] space-y-1.5 shrink-0">
          <div className="p-3 border-t border-slate-200/70 dark:border-white/[0.06] space-y-2 shrink-0">
            {!isHirer && (
              <button
                type="button"
                onClick={() => {
                  onNavigate("settings");
                  if (onClose) onClose();
                }}
                className={`relative w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] transition-all cursor-pointer ${
                className={`relative w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeView === "settings"
                    ? "bg-gradient-to-r from-indigo-500/[0.15] to-cyan-500/[0.05] text-slate-900 dark:text-white border border-cyan-400/25 font-semibold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/[0.04] border border-transparent font-medium"
                }`}
              >
                <Settings
                  className={`w-4 h-4 shrink-0 ${
                  className={`w-[17px] h-[17px] shrink-0 ${
                    activeView === "settings" ? "text-cyan-400" : "text-slate-400"
                  }`}
                />
                <span className="truncate">Universe Settings</span>
              </button>
            )}

            <div className="flex items-center justify-between p-1.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]">
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]">
              <div
                onClick={() => {
                  onNavigate(isHirer ? "company-profile" : "profile");
                  if (onClose) onClose();
                }}
                className="flex items-center gap-2 min-w-0 cursor-pointer"
                className="flex items-center gap-2.5 min-w-0 cursor-pointer"
              >
                <div className="relative shrink-0">
                  {user?.avatar && !avatarError ? (
                    <img
                      src={user.avatar}
                      alt={defaultDisplayName}
                      className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-white/10"
                      className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 dark:ring-white/10"
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-[10.5px] font-bold text-white">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white">
                      {getInitials(defaultDisplayName)}
                    </div>
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-white dark:border-[#070B19]" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white dark:border-[#070B19]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold text-slate-900 dark:text-white truncate leading-tight">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {defaultDisplayName}
                  </p>
                  <p className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate">
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {isHirer ? "VP Technical Talent" : user?.email || "candidate@resumeiq.ai"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                {isHirer && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate("settings");
                      if (onClose) onClose();
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                    title="Workspace Settings"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {isCollapsed && hoveredTooltip && (
          <aside
            style={{ top: `${hoveredTooltip.top}px` }}
            className="fixed left-[74px] -translate-y-1/2 z-[100] pointer-events-none flex items-center animate-fadeIn select-none drop-shadow-2xl"
            className="fixed left-[78px] -translate-y-1/2 z-[100] pointer-events-none flex items-center animate-fadeIn select-none drop-shadow-2xl"
          >
            <div className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-slate-900 dark:border-r-[#0B1124] -mr-[1px]" />
            <div className="px-2.5 py-1.5 rounded-lg bg-slate-900/95 dark:bg-[#0B1124]/95 text-white text-[11.5px] font-semibold border border-slate-700/80 dark:border-cyan-500/30 backdrop-blur-xl flex items-center gap-2 whitespace-nowrap">
              <span>{hoveredTooltip.label}</span>
              {hoveredTooltip.badge && (
                <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-indigo-500/25 text-cyan-300 border border-cyan-400/30">
                  {hoveredTooltip.badge}
                </span>
              )}
            </div>
          </aside>
        )}
      </aside>
    </>
  );
}
