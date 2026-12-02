import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../navigation/Sidebar";
import Header from "../navigation/Header";

// Candidate Sub-views
import CandidateOverview from "../candidate/CandidateOverview";
import CandidateProfile from "../candidate/CandidateProfile";
import ResumeAnalyzer from "../candidate/ResumeAnalyzer";
import ResumeEnhancer from "../candidate/ResumeEnhancer";
import ResumeBuilder from "../candidate/ResumeBuilder";
import JobDiscovery from "../candidate/JobDiscovery";
import AIJobMatching from "../candidate/AIJobMatching";
import SkillGapAnalyzer from "../candidate/SkillGapAnalyzer";
import InterviewPrep from "../candidate/InterviewPrep";
import CandidateSettings from "../candidate/CandidateSettings";
import OrbitAIChat from "../common/OrbitAIChat";

export default function CandidateDashboard() {
  const { token } = useAuth();
  const [activeView, setActiveView] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [savedJobsCount, setSavedJobsCount] = useState(1);
  const [activeAppsCount, setActiveAppsCount] = useState(2);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("talentorbit_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [selectedJobToMatch, setSelectedJobToMatch] = useState(null);
  const [discoveryTab, setDiscoveryTab] = useState("browse");

  // Sync live counts for Saved Jobs & Applications
  const refreshStats = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/v1/candidate/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.stats) {
          if (typeof data.stats.savedJobsCount === "number") {
            setSavedJobsCount(data.stats.savedJobsCount);
          }
          if (typeof data.stats.applicationsSubmitted === "number") {
            setActiveAppsCount(data.stats.applicationsSubmitted);
          }
        }
      }
    } catch (e) {}
  }, [token]);

  useEffect(() => {
    refreshStats();

    const handleSavedUpdated = () => refreshStats();
    const handleAppsUpdated = () => refreshStats();

    window.addEventListener("talentorbit_saved_jobs_updated", handleSavedUpdated);
    window.addEventListener("talentorbit_applications_updated", handleAppsUpdated);

    return () => {
      window.removeEventListener("talentorbit_saved_jobs_updated", handleSavedUpdated);
      window.removeEventListener("talentorbit_applications_updated", handleAppsUpdated);
    };
  }, [refreshStats]);

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("talentorbit_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };

  const handleNavigate = (view) => {
    if (view === "my-applications" || view === "notifications") {
      setDiscoveryTab("applications");
      setActiveView("find-jobs");
    } else if (view === "saved-jobs") {
      setDiscoveryTab("saved");
      setActiveView("find-jobs");
    } else if (view === "find-jobs" || view === "discover") {
      setDiscoveryTab("browse");
      setActiveView("find-jobs");
    } else {
      setActiveView(view);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isCurrentView = (key, aliases = []) => {
    return activeView === key || aliases.includes(activeView);
  };

  return (
    <div className="relative z-10 flex min-h-screen w-full bg-slate-50 dark:bg-obsidian-950 text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-200 overflow-x-hidden transition-colors duration-300">
      {/* Left Navigation Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeView={activeView}
        onNavigate={handleNavigate}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
        savedJobsCount={savedJobsCount}
        activeAppsCount={activeAppsCount}
        unreadNotifsCount={3}
      />

      {/* Main Workspace Area */}
      <div className={`flex-1 flex flex-col min-w-0 min-h-screen transition-[padding] duration-300 ease-in-out ${isSidebarCollapsed ? "lg:pl-[68px]" : "lg:pl-[236px]"}`}>
      <div className={`flex-1 flex flex-col min-w-0 min-h-screen transition-[padding] duration-300 ease-in-out ${isSidebarCollapsed ? "lg:pl-[72px]" : "lg:pl-[256px]"}`}>
        <Header
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
          activeView={activeView}
          onNavigate={handleNavigate}
          onOpenCmdPalette={() => window._openTalentOrbitCmdPalette?.()}
          onOpenAtsModal={() => window._openTalentOrbitAtsModal?.()}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-7 max-w-[1440px] w-full mx-auto">
          {isCurrentView("dashboard", ["career-universe"]) && (
            <CandidateOverview
              onNavigate={handleNavigate}
              onOpenAtsModal={() => window._openTalentOrbitAtsModal?.()}
              onOpenCmdPalette={() => window._openTalentOrbitCmdPalette?.()}
            />
          )}

          {isCurrentView("orbit-ai", ["ai-chat", "copilot"]) && (
            <OrbitAIChat role="candidate" onNavigate={handleNavigate} />
          )}

          {isCurrentView("profile", ["candidate-profile"]) && <CandidateProfile />}

          {isCurrentView("resume-analyzer", ["ai-resume-analyzer"]) && <ResumeAnalyzer />}

          {isCurrentView("resume-enhancer", ["ai-resume-enhancer"]) && <ResumeEnhancer />}

          {isCurrentView("resume-builder") && <ResumeBuilder />}

          {isCurrentView("find-jobs", ["discover", "my-applications", "saved-jobs", "notifications"]) && (
            <JobDiscovery
              onNavigate={handleNavigate}
              initialTab={discoveryTab}
              onTabChange={setDiscoveryTab}
              activeAppsCount={activeAppsCount}
              savedJobsCount={savedJobsCount}
              onSavedCountChange={(cnt) => setSavedJobsCount(cnt)}
              onSelectJobToMatch={(job) => {
                setSelectedJobToMatch(job);
                setActiveView("job-matching");
              }}
            />
          )}

          {isCurrentView("job-matching", ["orbital-matching"]) && (
            <AIJobMatching
              initialJob={selectedJobToMatch}
              onNavigate={handleNavigate}
            />
          )}

          {isCurrentView("skill-gap") && <SkillGapAnalyzer onNavigate={handleNavigate} />}

          {isCurrentView("interview-prep") && <InterviewPrep onNavigate={handleNavigate} />}

          {isCurrentView("settings") && <CandidateSettings />}
        </main>
      </div>
    </div>
  );
}
