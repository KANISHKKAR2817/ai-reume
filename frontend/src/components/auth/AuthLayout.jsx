import React, { useState } from "react";
import CosmicBackground from "../common/CosmicBackground";
import TalentOrbitLogo from "../common/TalentOrbitLogo";
import FluidCursor from "../common/FluidCursor";
import OrbitIntroAnimation from "./OrbitIntroAnimation";
import EcosystemModal from "./EcosystemModal";
import BrandVisualization from "./BrandVisualization";
import LoginForm from "./LoginForm";
import RoleSelection from "./RoleSelection";
import CandidateSignup from "./CandidateSignup";
import HirerSignup from "./HirerSignup";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
import ThemeToggle from "./ThemeToggle";
import { useTheme } from "../../context/ThemeContext";
import { ShieldCheck, Sparkles, Orbit } from "lucide-react";

export default function AuthLayout({ onAuthSuccess }) {
  const { theme } = useTheme();
  // Cinematic orbital intro animation on startup
  const [showOrbitIntro, setShowOrbitIntro] = useState(true);
  // Navigation views: "login" | "role-selection" | "candidate-signup" | "hirer-signup" | "forgot-password" | "reset-password"
  const [currentView, setCurrentView] = useState("login");
  const [navigationParams, setNavigationParams] = useState({});
  const [showEcosystem, setShowEcosystem] = useState(false);
  const [footerInfoModal, setFooterInfoModal] = useState(null); // null | "terms" | "privacy" | "status"

  const handleNavigate = (view, params = {}) => {
    setNavigationParams(params);
    setCurrentView(view);
  };

  const handleSelectRole = (role) => {
    if (role === "hirer") {
      setCurrentView("hirer-signup");
    } else {
      setCurrentView("candidate-signup");
    }
  };

  return (
    <CosmicBackground className="flex flex-col justify-between selection:bg-[#4D8DFF]/30">
      {/* 0. Cinematic Cosmic Orbital Intro Animation on Startup */}
      {showOrbitIntro && (
        <OrbitIntroAnimation onComplete={() => setShowOrbitIntro(false)} />
      )}

      {/* Interactive Fluid Liquid Ink Cursor (Exclusive to Login/Auth Page - Compact & Layered Behind Content) */}
      <FluidCursor
        rainbow={false}
        colors={["#4f8cff", "#8b5cf6", "#2dd4bf"]}
        colorSpeed={0.8}
        intensity={0.65}
        size={0.45}
        force={0.65}
        swirl={2.2}
        trail={1.1}
        momentum={0.85}
        shading={0.8}
        glow={0.35}
        quality="high"
        clickSplash={true}
        intro={true}
        contained={false}
        theme={theme || "dark"}
        zIndex={0}
      />

      {/* 1. TOP NAVBAR HEADER */}
      <header className="relative z-20 w-full px-6 lg:px-12 py-5 flex items-center justify-between border-b border-slate-200 dark:border-white/[0.06] bg-white/40 dark:bg-transparent backdrop-blur-md transition-colors duration-300">
        {/* Left: TalentOrbit Planetary Logo & Tagline (Clickable to replay orbit intro) */}
        <div
          onClick={() => setShowOrbitIntro(true)}
          className="flex items-center gap-4 cursor-pointer group"
          title="Click to replay Orbit Intro Animation"
        >
          <TalentOrbitLogo size="sm" showWordmark={true} showTagline={false} animated={true} />

          <span className="text-slate-300 dark:text-slate-600 font-light hidden md:inline">|</span>

          <span className="text-xs text-slate-500 dark:text-[#A6B2CC] font-normal hidden md:inline tracking-wide group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors">
            Your Talent. Your Universe. Your Opportunity.
          </span>
        </div>

        {/* Right: Navigation Pills + Theme Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="flex items-center gap-1 bg-slate-100 dark:bg-[#101A32]/70 border border-slate-200 dark:border-[#4D8DFF]/20 rounded-full p-1 backdrop-blur-md shadow-sm transition-colors duration-300">
            <button
              type="button"
              onClick={() => handleNavigate("login")}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                currentView === "login"
                  ? "bg-gradient-to-r from-[#4D8DFF] to-[#9065FF] text-white shadow-md shadow-[#4D8DFF]/25"
                  : "text-slate-600 dark:text-[#A6B2CC] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Universe Home
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("role-selection")}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                currentView === "role-selection"
                  ? "bg-gradient-to-r from-[#4D8DFF] to-[#9065FF] text-white shadow-md shadow-[#4D8DFF]/25"
                  : "text-slate-600 dark:text-[#A6B2CC] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setShowEcosystem(true)}
              className="px-3.5 py-1 rounded-full text-xs font-semibold text-slate-600 dark:text-[#A6B2CC] hover:text-[#4D8DFF] dark:hover:text-[#55E6FF] hover:bg-slate-200/60 dark:hover:bg-white/5 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Orbit className="w-3.5 h-3.5 text-[#4D8DFF] dark:text-[#55E6FF]" />
              <span>Ecosystem</span>
            </button>
          </nav>

          {/* Theme Toggle (Dark & Light) */}
          <div className="ml-1">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* 2. MAIN BODY (Split View: Left Hero Brand Visualization + Right Auth Card) */}
      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
        {/* Left Side: Brand Visualization (Career Universe Hero) */}
        <div className="w-full lg:w-7/12 flex-1">
          <BrandVisualization />
        </div>

        {/* Right Side: Authentication Card */}
        <div className="w-full lg:w-5/12 flex justify-center lg:justify-end">
          <div
            className="w-full max-w-[460px] rounded-[32px] p-6 sm:p-8 bg-white/90 dark:bg-[#101A32]/80 border border-slate-200 dark:border-[#4D8DFF]/25 backdrop-blur-3xl transition-all duration-300 relative shadow-2xl"
            style={{
              boxShadow:
                "0 25px 60px -15px rgba(0, 0, 0, 0.6), 0 0 50px rgba(77, 141, 255, 0.12)",
            }}
          >
            {currentView === "login" && (
              <LoginForm
                onNavigate={handleNavigate}
                onLoginSuccess={onAuthSuccess}
              />
            )}

            {currentView === "role-selection" && (
              <RoleSelection
                onSelectRole={handleSelectRole}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === "candidate-signup" && (
              <CandidateSignup
                onNavigate={handleNavigate}
                onSignupSuccess={onAuthSuccess}
              />
            )}

            {currentView === "hirer-signup" && (
              <HirerSignup
                onNavigate={handleNavigate}
                onSignupSuccess={onAuthSuccess}
              />
            )}

            {currentView === "forgot-password" && (
              <ForgotPassword
                onNavigate={handleNavigate}
              />
            )}

            {currentView === "reset-password" && (
              <ResetPassword
                token={navigationParams.token}
                onNavigate={handleNavigate}
              />
            )}
          </div>
        </div>
      </main>

      {/* 3. FULL-WIDTH FOOTER */}
      <footer className="relative z-20 w-full px-6 lg:px-12 py-4 border-t border-slate-200 dark:border-white/[0.08] bg-white/60 dark:bg-[#070B18]/70 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#A6B2CC] transition-colors duration-300">
        {/* Left: SOC 2 & Privacy Compliance */}
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#4D8DFF] dark:text-[#55E6FF]" />
          <span className="font-medium text-slate-800 dark:text-white">SOC 2 Type II & GDPR Compliant</span>
          <span className="text-slate-300 dark:text-slate-600 font-light hidden sm:inline">|</span>
          <span className="text-slate-500 dark:text-[#A6B2CC] hidden sm:inline">Quantum-Grade Data Encryption</span>
        </div>

        {/* Center/Right: Copyright & Clean Links (Matching Screenshot) */}
        <div className="flex items-center gap-5 text-slate-500 dark:text-[#A6B2CC]">
          <span>&copy; {new Date().getFullYear()} TalentOrbit Inc.</span>
          <button
            type="button"
            onClick={() => setFooterInfoModal("terms")}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() => setFooterInfoModal("privacy")}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => setFooterInfoModal("status")}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            System Orbit Status
          </button>
        </div>
      </footer>

      {/* 4. ECOSYSTEM MODAL */}
      <EcosystemModal
        isOpen={showEcosystem}
        onClose={() => setShowEcosystem(false)}
        onSelectRole={(role) => {
          if (role === "hirer") {
            setCurrentView("hirer-signup");
          } else {
            setCurrentView("candidate-signup");
          }
        }}
      />

      {/* 5. FOOTER INFO MODAL */}
      {footerInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-[#101A32] rounded-2xl p-6 max-w-md w-full border border-slate-200 dark:border-[#4D8DFF]/30 shadow-2xl space-y-4 text-left">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white capitalize">
                {footerInfoModal === "status" ? "Orbital Telemetry Status" : footerInfoModal}
              </h3>
              <button
                type="button"
                onClick={() => setFooterInfoModal(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                &times;
              </button>
            </div>
            <div className="text-xs text-slate-600 dark:text-[#A6B2CC] leading-relaxed space-y-2">
              {footerInfoModal === "terms" && (
                <p>
                  TalentOrbit guarantees candidate data sovereignty, transparent AI resume evaluations, and unbiased algorithmic scoring. Your career records are strictly governed by candidate consent.
                </p>
              )}
              {footerInfoModal === "privacy" && (
                <p>
                  We implement end-to-end bcrypt encryption and strict data minimization. Your personal contact details and portfolio assets are never sold or shared with unverified parties.
                </p>
              )}
              {footerInfoModal === "status" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                    <span>Neural Matching Engine</span>
                    <span className="text-emerald-500 font-bold">100% Operational</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5">
                    <span>Multimodal Resume Parser</span>
                    <span className="text-emerald-500 font-bold">100% Operational</span>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span>Authentication & SSO Orbits</span>
                    <span className="text-emerald-500 font-bold">100% Operational</span>
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setFooterInfoModal(null)}
              className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-xs font-semibold text-slate-900 dark:text-white transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </CosmicBackground>
  );
}
