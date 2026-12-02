import React, { useState, useEffect } from "react";
import { Orbit, Sparkles, ArrowRight } from "lucide-react";

/**
 * OrbitIntroAnimation: A captivating cosmic orbital intro sequence
 * that plays for ~2.5 seconds upon entering the TalentOrbit login portal,
 * then smoothly dissolves into the authentication layout.
 */
export default function OrbitIntroAnimation({ onComplete }) {
  const [phase, setPhase] = useState(0); // 0: Calibrating, 1: Harmonizing, 2: Entering
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Phase 1 -> Phase 2 -> Phase 3 -> Dismiss
    const tPhase1 = setTimeout(() => setPhase(1), 850);
    const tPhase2 = setTimeout(() => setPhase(2), 1700);

    // Progress bar animation
    const startTime = performance.now();
    const duration = 2500;
    let animId;

    function updateProgress(now) {
      const elapsed = now - startTime;
      const pct = Math.min(Math.round((elapsed / duration) * 100), 100);
      setProgress(pct);
      if (elapsed < duration) {
        animId = requestAnimationFrame(updateProgress);
      } else {
        triggerExit();
      }
    }
    animId = requestAnimationFrame(updateProgress);

    // Keyboard shortcut to skip (Escape or Space)
    function onKeyDown(e) {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        triggerExit();
      }
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(tPhase1);
      clearTimeout(tPhase2);
      cancelAnimationFrame(animId);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const triggerExit = () => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 450);
  };

  const phaseMessages = [
    "Calibrating Orbital Resonance...",
    "Harmonizing Talent & Opportunity Universes...",
    "Entering TalentOrbit Portal...",
  ];

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070B18] text-white overflow-hidden transition-all duration-500 select-none ${
        isExiting
          ? "opacity-0 scale-105 pointer-events-none"
          : "opacity-100 scale-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at center, #101A32 0%, #070B18 70%, #040711 100%)",
      }}
    >
      {/* 1. Ambient Nebula Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-gradient-to-tr from-[#4D8DFF]/25 via-[#9065FF]/20 to-[#55E6FF]/25 blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[#55E6FF]/15 blur-[90px] pointer-events-none" />

      {/* 2. Skip Intro Button (Top Right) */}
      <div className="absolute top-6 right-6 sm:top-8 sm:right-8 z-20">
        <button
          type="button"
          onClick={triggerExit}
          className="group px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#4D8DFF]/50 text-xs font-medium text-[#A6B2CC] hover:text-white backdrop-blur-md transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-lg shadow-black/40"
        >
          <span>Skip Intro</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#55E6FF] group-hover:translate-x-0.5 transition-transform" />
          <span className="text-[10px] text-slate-500 uppercase ml-0.5 font-mono">
            [ESC]
          </span>
        </button>
      </div>

      {/* 3. Central Multi-Ring Orbital Visualization */}
      <div className="relative w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] flex items-center justify-center">
        {/* Expanding Gravitational Pulse Waves */}
        <div className="absolute inset-0 rounded-full border border-[#55E6FF]/30 animate-ping opacity-25" />
        <div
          className="absolute inset-6 rounded-full border border-[#9065FF]/30 animate-pulse opacity-30"
          style={{ animationDuration: "2.4s" }}
        />

        {/* Outer Orbit (Tilted -12deg) */}
        <div
          className="absolute w-[320px] h-[130px] sm:w-[400px] sm:h-[160px] rounded-[50%] border border-dashed border-[#55E6FF]/30 pointer-events-none"
          style={{
            transform: "rotate(-12deg)",
            boxShadow: "0 0 30px rgba(85, 230, 255, 0.15)",
          }}
        >
          {/* Outer Satellite Photon */}
          <div
            className="absolute w-3.5 h-3.5 -top-1.5 left-1/2 rounded-full bg-[#55E6FF] shadow-[0_0_15px_#55E6FF]"
            style={{
              animation: "orbitSpin 6s linear infinite",
              transformOrigin: "0 80px",
            }}
          />
        </div>

        {/* Middle Orbit (Tilted 38deg, Counter-Rotating) */}
        <div
          className="absolute w-[260px] h-[110px] sm:w-[330px] sm:h-[135px] rounded-[50%] border border-[#9065FF]/50 pointer-events-none"
          style={{
            transform: "rotate(38deg)",
            boxShadow: "0 0 25px rgba(144, 101, 255, 0.2)",
          }}
        >
          {/* Cosmic Purple Satellite */}
          <div
            className="absolute w-3 h-3 -top-1.5 left-1/2 rounded-full bg-[#9065FF] shadow-[0_0_12px_#9065FF]"
            style={{
              animation: "orbitSpinReverse 4.5s linear infinite",
              transformOrigin: "0 68px",
            }}
          />
        </div>

        {/* Inner Orbit (Tilted -28deg, Electric Blue Fast) */}
        <div
          className="absolute w-[200px] h-[85px] sm:w-[250px] sm:h-[105px] rounded-[50%] border border-[#4D8DFF]/60 pointer-events-none"
          style={{
            transform: "rotate(-28deg)",
            boxShadow: "0 0 20px rgba(77, 141, 255, 0.3)",
          }}
        >
          {/* Electric Blue Satellite */}
          <div
            className="absolute w-2.5 h-2.5 -top-1 left-1/2 rounded-full bg-white shadow-[0_0_12px_#4D8DFF]"
            style={{
              animation: "orbitSpin 3s linear infinite",
              transformOrigin: "0 52px",
            }}
          />
        </div>

        {/* Central Talent Planet Core */}
        <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center shadow-[0_0_60px_rgba(77,141,255,0.6)]">
          {/* Spherical Gradient Sphere */}
          <div
            className="w-full h-full rounded-full relative overflow-hidden"
            style={{
              background:
                "radial-gradient(circle at 35% 32%, #55E6FF 0%, #4D8DFF 38%, #203366 75%, #0A1126 100%)",
            }}
          >
            {/* Atmospheric Specular Glint */}
            <div className="absolute top-2 left-3 w-8 h-8 rounded-full bg-white/40 blur-[4px]" />
            {/* Soft Equatorial Banding */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-transparent" />
          </div>

          {/* Central Orbit Glyph */}
          <div className="absolute z-20 pointer-events-none">
            <Orbit className="w-10 h-10 text-white/90 animate-spin" style={{ animationDuration: "12s" }} />
          </div>
        </div>
      </div>

      {/* 4. Brand Typography & Status Telemetry */}
      <div className="relative z-10 mt-6 sm:mt-8 flex flex-col items-center text-center px-4 max-w-md">
        {/* Wordmark */}
        <div className="flex items-center gap-2">
          <span className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Talent
          </span>
          <span className="text-3xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-[#4D8DFF] via-[#9065FF] to-[#55E6FF] bg-clip-text text-transparent">
            Orbit
          </span>
        </div>

        {/* Tagline */}
        <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#A6B2CC] tracking-wider uppercase">
          Your Talent. Your Universe. Your Opportunity.
        </p>

        {/* Telemetry Progress Bar */}
        <div className="mt-6 w-56 sm:w-64 h-1.5 bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4D8DFF] via-[#9065FF] to-[#55E6FF] transition-all duration-100 shadow-[0_0_12px_#55E6FF]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Dynamic Status Text */}
        <div className="mt-3.5 flex items-center gap-2 text-xs font-semibold text-[#55E6FF] tracking-wide">
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-[#4D8DFF]" />
          <span>{phaseMessages[phase]}</span>
          <span className="font-mono text-[11px] text-[#A6B2CC] ml-1">
            {progress}%
          </span>
        </div>
      </div>

      {/* CSS Keyframes for GPU-accelerated orbit revolutions */}
      <style>{`
        @keyframes orbitSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes orbitSpinReverse {
          from {
            transform: rotate(360deg);
          }
          to {
            transform: rotate(0deg);
          }
        }
      `}</style>
    </div>
  );
}
