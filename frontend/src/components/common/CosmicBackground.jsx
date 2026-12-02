import React, { useMemo } from "react";
import { useTheme } from "../../context/ThemeContext";

export default function CosmicBackground({ children, className = "" }) {
  const { isDark } = useTheme();

  // Generate a set of deterministic twinkling stars
  const stars = useMemo(() => {
    return Array.from({ length: 45 }).map((_, i) => {
      // Deterministic pseudo-random values
      const top = ((i * 37 + 13) % 97) + "%";
      const left = ((i * 53 + 7) % 97) + "%";
      const size = (i % 3 === 0 ? 2.5 : i % 2 === 0 ? 1.8 : 1.2) + "px";
      const delay = ((i * 0.4) % 4).toFixed(1) + "s";
      const duration = (2.5 + ((i * 0.3) % 3)).toFixed(1) + "s";
      const color = isDark
        ? i % 4 === 0
          ? "#55E6FF" // Soft Cyan
          : i % 3 === 0
          ? "#9065FF" // Cosmic Purple
          : i % 5 === 0
          ? "#4D8DFF" // Electric Blue
          : "#FFFFFF" // Pure White
        : i % 4 === 0
        ? "#0284C7"
        : i % 3 === 0
        ? "#7C3AED"
        : i % 5 === 0
        ? "#2563EB"
        : "#94A3B8";

      return { id: i, top, left, size, delay, duration, color };
    });
  }, [isDark]);

  return (
    <div
      className={`relative min-h-screen w-full transition-colors duration-300 overflow-hidden ${className}`}
    >
      {/* 1. Deep Space / Starlight Cosmic Layers */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Subtle Nebula Ambient Glow 1 */}
        <div
          className={`absolute -top-32 -right-32 w-[650px] h-[650px] rounded-full blur-[140px] transition-opacity duration-500 ${
            isDark ? "opacity-25" : "opacity-35"
          }`}
          style={{
            background: isDark
              ? "radial-gradient(circle, #4D8DFF 0%, #101A32 70%, transparent 100%)"
              : "radial-gradient(circle, rgba(77, 141, 255, 0.4) 0%, rgba(220, 235, 255, 0.6) 60%, transparent 100%)",
          }}
        />

        {/* Subtle Nebula Ambient Glow 2 */}
        <div
          className={`absolute -bottom-40 -left-40 w-[700px] h-[700px] rounded-full blur-[150px] transition-opacity duration-500 ${
            isDark ? "opacity-25" : "opacity-30"
          }`}
          style={{
            background: isDark
              ? "radial-gradient(circle, #9065FF 0%, #101A32 70%, transparent 100%)"
              : "radial-gradient(circle, rgba(144, 101, 255, 0.35) 0%, rgba(235, 225, 255, 0.5) 60%, transparent 100%)",
          }}
        />

        {/* Soft Cyan Highlight Nebula */}
        <div
          className={`absolute top-1/3 right-1/4 w-[450px] h-[450px] rounded-full blur-[130px] transition-opacity duration-500 ${
            isDark ? "opacity-15" : "opacity-20"
          }`}
          style={{
            background: isDark
              ? "radial-gradient(circle, #55E6FF 0%, #4D8DFF 60%, transparent 100%)"
              : "radial-gradient(circle, rgba(85, 230, 255, 0.35) 0%, rgba(77, 141, 255, 0.2) 60%, transparent 100%)",
          }}
        />

        {/* 2. Soft Animated Twinkling Stars */}
        {stars.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              top: s.top,
              left: s.left,
              width: s.size,
              height: s.size,
              backgroundColor: s.color,
              animation: `starTwinkle ${s.duration} ease-in-out infinite`,
              animationDelay: s.delay,
              boxShadow: `0 0 4px ${s.color}`,
              opacity: isDark ? 0.8 : 0.4,
            }}
          />
        ))}

        {/* 3. Elegant Thin Orbital Rings Background SVG */}
        <svg
          className={`absolute right-0 top-0 w-[1000px] h-[1000px] pointer-events-none transform -translate-y-1/4 translate-x-1/4 transition-opacity duration-300 ${
            isDark ? "opacity-20" : "opacity-25"
          }`}
          viewBox="0 0 1000 1000"
          fill="none"
        >
          {/* Outer Giant Orbital Ring */}
          <ellipse
            cx="500"
            cy="500"
            rx="450"
            ry="280"
            transform="rotate(-28 500 500)"
            stroke="url(#bgOrbitalGrad1)"
            strokeWidth="1.2"
            strokeDasharray="6 8"
          />

          {/* Middle Accent Orbital Ring */}
          <ellipse
            cx="500"
            cy="500"
            rx="360"
            ry="190"
            transform="rotate(-15 500 500)"
            stroke="url(#bgOrbitalGrad2)"
            strokeWidth="1.5"
          />

          {/* Inner Ring */}
          <ellipse
            cx="500"
            cy="500"
            rx="240"
            ry="110"
            transform="rotate(22 500 500)"
            stroke="url(#bgOrbitalGrad3)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />

          <defs>
            <linearGradient id="bgOrbitalGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4D8DFF" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#9065FF" stopOpacity="0.4" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="bgOrbitalGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#55E6FF" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#4D8DFF" stopOpacity="0.3" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="bgOrbitalGrad3" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9065FF" stopOpacity="0.7" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Micro Star Dust Texture */}
        <div className={`absolute inset-0 starfield-bg ${isDark ? "opacity-30" : "opacity-15"}`} />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 w-full flex-1 flex flex-col">{children}</div>
    </div>
  );
}
