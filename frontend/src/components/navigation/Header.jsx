import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  User,
  Sparkles,
  Settings,
  LogOut,
  CheckCircle2,
  Award,
  Rocket,
} from "lucide-react";

export default function Header({
  onToggleSidebar,
  isSidebarCollapsed,
  onToggleCollapse,
  activeView,
  onNavigate,
  onOpenCmdPalette,
  onOpenAtsModal,
}) {
  const { user, token, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  const [notifications, setNotifications] = useState([
    {
      id: "notif-1",
      title: "High-Gravity Match Detected (86%)",
      desc: "Aether AI Cloud posted Lead Full-Stack Architect.",
      time: "14m ago",
      unread: true,
      icon: Sparkles,
      color: "text-cyan-400",
    },
    {
      id: "notif-2",
      title: "ATS Orbital Score Updated",
      desc: user?.profile?.atsScore
        ? `Your latest resume scored ${user.profile.atsScore}%.`
        : "Upload your resume in AI Studio to calculate your ATS score.",
      time: "2h ago",
      unread: true,
      icon: Award,
      color: "text-emerald-400",
    },
    {
      id: "notif-3",
      title: "Shortlist Milestone Reached",
      desc: "1 active application moved to Shortlist review.",
      time: "1d ago",
      unread: true,
      icon: CheckCircle2,
      color: "text-indigo-400",
    },
  ]);

  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifPopover(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync real notifications if token available
  useEffect(() => {
    async function fetchNotifications() {
      if (!token) return;
      try {
        const res = await fetch("/api/v1/shared/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.notifications && data.notifications.length > 0) {
            setNotifications(
              data.notifications.map((n) => ({
                id: n.id,
                title: n.title || "TalentOrbit Update",
                desc: n.message || n.desc || "",
                time: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "Recently",
                unread: !n.isRead,
                icon: Sparkles,
                color: "text-cyan-400",
              }))
            );
          }
        }
      } catch (e) {}
    }
    fetchNotifications();
  }, [token]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      if (token) {
        await fetch("/api/v1/shared/notifications/read-all", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (e) {}
  };

  const getInitials = (name) => {
    if (!name) return "AR";
    const parts = name.split(" ");
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : name.slice(0, 2).toUpperCase();
  };

  const [timeframe, setTimeframe] = useState("30D");

  const viewLabels = {
    dashboard: "Career Universe",
    "career-universe": "Career Universe",
    "orbit-ai": "Orbit AI",
    "ai-chat": "Orbit AI",
    copilot: "Orbit AI",
    profile: "Candidate Profile",
    "candidate-profile": "Candidate Profile",
    "resume-analyzer": "AI Resume Analyzer",
    "ai-resume-analyzer": "AI Resume Analyzer",
    "resume-enhancer": "AI Resume Enhancer",
    "ai-resume-enhancer": "AI Resume Enhancer",
    "resume-builder": "Resume Builder",
    "find-jobs": "Discover Opportunities",
    discover: "Discover Opportunities",
    "job-matching": "Orbital Job Matching",
    "orbital-matching": "Orbital Job Matching",
    "skill-gap": "Skill Gap Analyzer",
    "interview-prep": "Interview Preparation",
    "my-applications": "My Applications",
    "saved-jobs": "Saved Jobs",
    notifications: "Notifications",
    settings: "Universe Settings",
  };

  const hirerBreadcrumbs = {
    dashboard: "Command Center",
    "command-center": "Command Center",
    "career-universe": "Command Center",
    "ai-assistant": "Orbit AI",
    "ai-copilot": "Orbit AI",
    "orbit-ai": "Orbit AI",
    jobs: "Requisitions Deck",
    "requisitions-deck": "Requisitions Deck",
    "create-job": "Create Opportunity",
    applications: "Candidate Applications",
    "candidate-applications": "Candidate Applications",
    screening: "Orbital Resume Screening",
    "resume-screening": "Orbital Resume Screening",
    comparison: "Candidate Compare",
    "candidate-compare": "Candidate Compare",
    pipeline: "Trajectory Board",
    "trajectory-board": "Trajectory Board",
    "interview-intelligence": "Interview Intelligence",
    interviews: "Interview Intelligence",
    "skill-assessments": "Skill Assessments",
    "offer-management": "Offer Management",
    analytics: "Hiring Analytics",
    "hiring-analytics": "Hiring Analytics",
    "company-profile": "Enterprise Profile",
    "enterprise-profile": "Enterprise Profile",
    "team-permissions": "Team & Permissions",
    settings: "Settings & Audit Logs",
    "settings-audit": "Settings & Audit Logs",
  };

  const breadcrumbTitle = viewLabels[activeView] || "Career Universe";

  const isRootDashboard = activeView === "dashboard" || activeView === "career-universe" || activeView === "command-center";

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-white/80 dark:bg-obsidian-950/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.07] transition-colors">
      {/* Left: Mobile Menu + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 -ml-1 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-[13px] truncate">
          {user?.role === "hirer" ? (
            isRootDashboard ? (
              <span className="font-display font-semibold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Nexus Command Center
              </span>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate("dashboard")}
                  className="hidden sm:inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Nexus Intelligence Labs
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 shrink-0 hidden sm:inline" />
                <span className="font-display font-semibold text-slate-900 dark:text-white truncate">
                  {hirerBreadcrumbs[activeView] || "Command Center"}
                </span>
              </>
            )
          ) : (
            isRootDashboard ? (
              <span className="font-display font-semibold text-slate-900 dark:text-white truncate">
                Personal Career Universe
              </span>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate("dashboard")}
                  className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors truncate hidden sm:inline cursor-pointer"
                >
                  Personal Career Universe
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 shrink-0 hidden sm:inline" />
                <span className="font-display font-semibold text-slate-900 dark:text-white truncate">
                  {breadcrumbTitle}
                </span>
              </>
            )
          )}
        </div>
      </div>

      {/* Center/Right: Command Search + Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Timeframe Switcher (7D / 30D / 90D) for Hirer */}
        {user?.role === "hirer" && (
          <div className="hidden md:inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08]">
            {["7D", "30D", "90D"].map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => {
                  setTimeframe(tf);
                  window._setTalentOrbitTimeframe?.(tf);
                }}
                className={`px-2 py-1 rounded-lg text-[10.5px] font-mono font-semibold transition-all cursor-pointer ${
                  timeframe === tf
                    ? "bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-400/30"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        )}

        {/* Interactive Command Search Trigger (⌘K) */}
        <button
          type="button"
          onClick={onOpenCmdPalette}
          className="group flex items-center justify-between gap-3 w-40 sm:w-64 md:w-72 h-9 px-3 rounded-lg bg-slate-100/90 dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] hover:border-indigo-500/40 dark:hover:border-white/[0.16] text-xs text-slate-500 dark:text-slate-400 transition-all cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors" />
            <span className="truncate">{user?.role === "hirer" ? "Command deck..." : "Search platform..."}</span>
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium rounded bg-white dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/[0.08]">
            ⌘K
          </kbd>
        </button>

        {/* Notifications Popover Trigger */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu(false);
              setShowNotifPopover((prev) => !prev);
            }}
            className="relative p-2 rounded-lg bg-slate-100/80 dark:bg-obsidian-850 border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-indigo-500 text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-white dark:ring-obsidian-950">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifPopover && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-white/[0.09] shadow-2xl overflow-hidden origin-top-right z-50 animate-scale-in">
              <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/[0.07] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    Notifications
                  </span>
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                    {unreadCount} unread
                  </span>
                </div>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-white/[0.05] max-h-72 overflow-y-auto">
                {notifications.map((n) => {
                  const Icon = n.icon;
                  return (
                    <div
                      key={n.id}
                      className={`px-4 py-3 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors ${
                        n.unread ? "bg-indigo-500/[0.03]" : ""
                      }`}
                    >
                      <div className="mt-0.5 w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/[0.05] flex items-center justify-center shrink-0">
                        <Icon className={`w-3.5 h-3.5 ${n.color}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {n.title}
                          </p>
                          <span className="text-[10px] text-slate-400 shrink-0">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {n.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-slate-100/80 dark:bg-obsidian-850 border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-amber-300 hover:bg-slate-200/70 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
          title="Toggle Dark/Light Mode"
          aria-label="Toggle theme"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-300" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {/* Profile Menu Trigger */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifPopover(false);
              setShowProfileMenu((prev) => !prev);
            }}
            className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-obsidian-850 border border-slate-200/80 dark:border-white/[0.08] hover:bg-slate-200/70 dark:hover:bg-obsidian-800 transition-colors cursor-pointer"
          >
            {user?.avatar && !avatarError ? (
              <img
                src={user.avatar}
                alt={user?.fullName || "User Avatar"}
                className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-200 dark:ring-white/10"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-[10px] font-bold text-white">
                {getInitials(user?.fullName || (user?.role === "hirer" ? "Sarah Jenkins" : "Alex Rivera"))}
              </div>
            )}
            <span className="hidden md:block text-xs font-medium text-slate-800 dark:text-slate-200">
              {user?.fullName || (user?.role === "hirer" ? "Sarah Jenkins" : "Alex Rivera")}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-white/[0.09] shadow-2xl py-1.5 origin-top-right z-50 animate-scale-in">
              <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-white/[0.06] flex items-center gap-2.5">
                {user?.avatar && !avatarError ? (
                  <img
                    src={user.avatar}
                    alt={user?.fullName || "User Avatar"}
                    className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200 dark:ring-white/10 shrink-0"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {getInitials(user?.fullName || (user?.role === "hirer" ? "Sarah Jenkins" : "Alex Rivera"))}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {user?.fullName || (user?.role === "hirer" ? "Sarah Jenkins" : "Alex Rivera")}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {user?.role === "hirer"
                      ? user?.companyName || user?.jobTitle || "Verified Recruiter"
                      : user?.profile?.headline || user?.email || "Senior Full-Stack & GenAI"}
                  </p>
                </div>
              </div>

              {user?.role === "hirer" ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      onNavigate("company");
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Company Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      onNavigate("pipeline");
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Hiring Pipeline</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      onNavigate("profile");
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>View Profile ({user?.profile?.profileCompletion || 85}%)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      if (onOpenAtsModal) onOpenAtsModal();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Run ATS Resume Audit</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  onNavigate("settings");
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Universe Settings</span>
              </button>

              <div className="my-1 border-t border-slate-100 dark:border-white/[0.06]" />

              <button
                type="button"
                onClick={logout}
                className="w-full px-3.5 py-2 text-left text-xs text-rose-600 dark:text-rose-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-500" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Launch Opportunity Primary CTA for Hirer */}
        {user?.role === "hirer" && (
          <button
            type="button"
            onClick={() => {
              if (window._openTalentOrbitLaunchModal) {
                window._openTalentOrbitLaunchModal();
              } else {
                onNavigate("create-job");
              }
            }}
            className="h-9 px-3.5 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 hover:brightness-110 shadow-[0_0_22px_rgba(34,211,238,0.35)] inline-flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Launch Opportunity</span>
          </button>
        )}
      </div>
    </header>
  );
}
