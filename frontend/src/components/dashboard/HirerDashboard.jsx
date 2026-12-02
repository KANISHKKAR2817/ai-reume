import React, { useState } from "react";
import Sidebar from "../navigation/Sidebar";
import Header from "../navigation/Header";

// Hirer Sub-views
import HirerOverview from "../hirer/HirerOverview";
import CompanyProfile from "../hirer/CompanyProfile";
import JobManagement from "../hirer/JobManagement";
import CreateJob from "../hirer/CreateJob";
import CandidateApplications from "../hirer/CandidateApplications";
import AIScreening from "../hirer/AIScreening";
import CandidateComparison from "../hirer/CandidateComparison";
import RecruitmentPipeline from "../hirer/RecruitmentPipeline";
import InterviewIntelligence from "../hirer/InterviewIntelligence";
import HiringAnalytics from "../hirer/HiringAnalytics";
import HirerSettings from "../hirer/HirerSettings";
import AIHiringAssistant from "../hirer/AIHiringAssistant";

export default function HirerDashboard() {
  const [activeView, setActiveView] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("talentorbit_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [launchModalTrigger, setLaunchModalTrigger] = useState(0);

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("talentorbit_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };

  const handleNavigate = (view, context = {}) => {
    if (view === "create-job" || view === "create-opportunity") {
      setLaunchModalTrigger((t) => t + 1);
      if (typeof window._openTalentOrbitLaunchModal === "function") {
        window._openTalentOrbitLaunchModal();
      }
    }
    setActiveView(view);
    if (context.jobId) {
      setSelectedJobId(context.jobId);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B18] text-slate-900 dark:text-white flex relative selection:bg-[#4D8DFF]/30 transition-colors duration-300">
      {/* Responsive Luxury Hirer Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeView={activeView}
        onNavigate={handleNavigate}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 min-h-screen transition-[padding] duration-300 ease-in-out ${isSidebarCollapsed ? "lg:pl-[68px]" : "lg:pl-[236px]"}`}>
      <div className={`flex-1 flex flex-col min-w-0 min-h-screen transition-[padding] duration-300 ease-in-out ${isSidebarCollapsed ? "lg:pl-[72px]" : "lg:pl-[256px]"}`}>
        <Header
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
          activeView={activeView}
          onNavigate={handleNavigate}
          onOpenCmdPalette={() => window._openTalentOrbitHirerCmd?.()}
        />

        <main className="flex-1 p-3 sm:p-5 lg:p-6 overflow-y-auto">
          <HirerOverview
            onNavigate={handleNavigate}
            initialView={activeView}
            launchModalTrigger={launchModalTrigger}
          />
        </main>
      </div>
    </div>
  );
}
