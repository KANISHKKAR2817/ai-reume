import React from "react";
import { Zap, BarChart3, ShieldCheck, Orbit, CheckCircle2 } from "lucide-react";

export default function BrandVisualization() {
  return (
    <div className="relative w-full h-full flex flex-col justify-between py-2 sm:py-4 px-2 sm:px-4 lg:px-6 select-none transition-colors duration-300">
      {/* 1. Cosmic Typography */}
      <div className="space-y-3 max-w-xl text-left">
        {/* Headline exactly matching design */}
        <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-white tracking-tight leading-[1.12]">
          Your Talent. Your<br />
          Universe. <span className="bg-gradient-to-r from-[#607AFE] to-[#8C6DFF] bg-clip-text text-transparent">Your</span><br />
          <span className="bg-gradient-to-r from-[#607AFE] to-[#8C6DFF] bg-clip-text text-transparent">Opportunity.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-sm text-[#A6B2CC] font-normal leading-relaxed max-w-lg pt-1">
          A futuristic AI-powered recruitment ecosystem connecting elite candidates and forward-thinking recruiters in an intelligent, unified career orbit.
        </p>

        {/* 3 Cosmic Value Pillars */}
        <div className="pt-3 grid grid-cols-3 gap-3 max-w-md">
          {/* Card 1 */}
          <div className="flex flex-col items-center text-center p-3.5 rounded-2xl bg-[#101A32]/60 border border-[#4D8DFF]/20 backdrop-blur-md hover:border-[#4D8DFF]/40 transition-all duration-300 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-[#1A2645]/80 border border-[#4D8DFF]/30 flex items-center justify-center text-[#55E6FF] mb-2 shadow-inner">
              <Zap className="w-4 h-4 fill-[#55E6FF]/20" />
            </div>
            <span className="text-xs font-semibold text-white leading-tight">
              Orbital AI Matching
            </span>
          </div>

          {/* Card 2 */}
          <div className="flex flex-col items-center text-center p-3.5 rounded-2xl bg-[#101A32]/60 border border-[#4D8DFF]/20 backdrop-blur-md hover:border-[#4D8DFF]/40 transition-all duration-300 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-[#1A2645]/80 border border-[#4D8DFF]/30 flex items-center justify-center text-[#55E6FF] mb-2 shadow-inner">
              <BarChart3 className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-white leading-tight">
              Universe Analytics
            </span>
          </div>

          {/* Card 3 */}
          <div className="flex flex-col items-center text-center p-3.5 rounded-2xl bg-[#101A32]/60 border border-[#4D8DFF]/20 backdrop-blur-md hover:border-[#4D8DFF]/40 transition-all duration-300 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-[#1A2645]/80 border border-[#4D8DFF]/30 flex items-center justify-center text-[#55E6FF] mb-2 shadow-inner">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-white leading-tight">
              Space-Grade Security
            </span>
          </div>
        </div>
      </div>

      {/* 2. Center 3D Isometric Holographic Planetary Orbit & Resume Visual */}
      <div className="relative my-7 py-3 flex items-center justify-center">
        {/* Glowing cosmic orbital rings behind the card */}
        <div className="absolute w-[440px] h-[220px] rounded-[100%] border border-[#4D8DFF]/35 transform -rotate-12 shadow-[0_0_70px_rgba(77,141,255,0.25)] pointer-events-none" />
        <div className="absolute w-72 h-72 rounded-full border border-[#9065FF]/20 pointer-events-none" />

        {/* 3D Tilted Card Container */}
        <div className="relative z-10 w-full max-w-sm">
          {/* Main Tilted Candidate Resume Document (Alex Rivera) */}
          <div
            className="p-5 rounded-2xl bg-[#101A32]/90 border border-white/10 shadow-2xl backdrop-blur-2xl transform -rotate-2 hover:rotate-0 transition-transform duration-500 text-left"
            style={{
              boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.5), 0 0 35px rgba(77, 141, 255, 0.15)",
            }}
          >
            {/* Document Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#1A2645] border border-[#4D8DFF]/40 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                  AR
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    Alex Rivera
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4D8DFF] fill-[#4D8DFF]/20" />
                  </div>
                  <div className="text-[10px] text-[#A6B2CC]">Senior AI & Full-Stack Engineer</div>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#55E6FF]/15 text-[#55E6FF] border border-[#55E6FF]/30 font-semibold">
                98% ATS
              </span>
            </div>

            {/* Document Skeleton Lines */}
            <div className="py-3 space-y-2">
              <div className="h-2 w-3/4 bg-white/20 rounded-full" />
              <div className="h-2 w-full bg-white/10 rounded-full" />
            </div>

            {/* Skill Pills */}
            <div className="pt-1 flex gap-1.5 flex-wrap">
              {["React", "TypeScript", "PyTorch"].map((skill) => (
                <span
                  key={skill}
                  className="text-[9px] font-mono px-2.5 py-0.5 rounded bg-[#070B18]/80 text-[#A6B2CC] border border-white/10"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Floating Overlaid "Match Score 98.4%" Badge with Cyan Glow */}
          <div
            className="absolute -bottom-4 -right-4 p-3.5 rounded-2xl bg-[#0B132B]/95 border-2 border-[#55E6FF] shadow-2xl backdrop-blur-2xl flex items-center gap-4 transform translate-y-1 text-left"
            style={{
              boxShadow: "0 15px 35px rgba(0, 0, 0, 0.6), 0 0 30px rgba(85, 230, 255, 0.4)",
            }}
          >
            <div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-[#A6B2CC]">
                Orbital Match Score
              </div>
              <div className="text-2xl font-black text-white flex items-center gap-1.5">
                <span>98.4%</span>
                <span className="text-xs text-[#55E6FF] font-semibold font-mono">Quantum Match</span>
              </div>
            </div>

            {/* Circular Orbit Radar Glyph */}
            <div className="relative w-10 h-10 rounded-full border-2 border-[#55E6FF] flex items-center justify-center shadow-[0_0_15px_rgba(85,230,255,0.4)]">
              <Orbit className="w-5 h-5 text-[#55E6FF]" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Trust Badge */}
      <div className="pt-1 flex items-center gap-3">
        {/* Avatars Stack */}
        <div className="flex -space-x-2">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces"
            alt="User avatar"
            className="w-7 h-7 rounded-full border-2 border-[#101A32] object-cover"
          />
          <img
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces"
            alt="User avatar"
            className="w-7 h-7 rounded-full border-2 border-[#101A32] object-cover"
          />
          <img
            src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=faces"
            alt="User avatar"
            className="w-7 h-7 rounded-full border-2 border-[#101A32] object-cover"
          />
        </div>

        <div className="text-xs text-[#A6B2CC] transition-colors">
          Trusted by <span className="font-semibold text-white">10,000+ professionals</span> across the technology universe
        </div>
      </div>
    </div>
  );
}
