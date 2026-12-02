import React from "react";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthLayout from "./components/auth/AuthLayout";
import CandidateDashboard from "./components/dashboard/CandidateDashboard";
import HirerDashboard from "./components/dashboard/HirerDashboard";
import TalentOrbitLogo from "./components/common/TalentOrbitLogo";
import CosmicBackground from "./components/common/CosmicBackground";
import { Loader2 } from "lucide-react";

function MainRouter() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <CosmicBackground className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center justify-center text-center p-6">
          <TalentOrbitLogo size="xl" showWordmark={true} showTagline={true} animated={true} />

          <div className="mt-8 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-widest text-[#A6B2CC] bg-[#101A32]/80 px-4 py-2 rounded-full border border-[#4D8DFF]/20 backdrop-blur-md">
            <Loader2 className="w-4 h-4 animate-spin text-[#55E6FF]" />
            <span>Calibrating TalentOrbit Intelligence...</span>
          </div>
        </div>
      </CosmicBackground>
    );
  }

  // Authenticated state: role-based destination
  if (isAuthenticated && user) {
    if (user.role === "hirer") {
      return <HirerDashboard />;
    }
    return <CandidateDashboard />;
  }

  // Unauthenticated: Master Authentication Experience
  return <AuthLayout />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainRouter />
      </AuthProvider>
    </ThemeProvider>
  );
}
