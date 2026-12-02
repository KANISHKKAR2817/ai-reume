import React from "react";

export default function TalentOrbitLogo({
  size = "md",
  showWordmark = true,
  showTagline = false,
  className = "",
  animated = false,
}) {
  // Sizing matrix for logo icon & text
  const sizeMap = {
    xs: {
      svg: 22,
      text: "text-sm",
      tagline: "text-[9px]",
      gap: "gap-1.5",
    },
    sm: {
      svg: 28,
      text: "text-base",
      tagline: "text-[10px]",
      gap: "gap-2",
    },
    md: {
      svg: 36,
      text: "text-xl",
      tagline: "text-xs",
      gap: "gap-2.5",
    },
    lg: {
      svg: 48,
      text: "text-2xl sm:text-3xl",
      tagline: "text-xs sm:text-sm",
      gap: "gap-3.5",
    },
    xl: {
      svg: 64,
      text: "text-3xl sm:text-4xl",
      tagline: "text-sm",
      gap: "gap-4",
    },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center ${currentSize.gap} select-none ${className}`}>
      {/* Planetary Orbit Symbol */}
      <div className="relative shrink-0 flex items-center justify-center">
        <svg
          width={currentSize.svg}
          height={currentSize.svg}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`filter drop-shadow-[0_0_12px_rgba(77,141,255,0.45)] ${
            animated ? "transition-transform hover:scale-105 duration-300" : ""
          }`}
        >
          <defs>
            {/* Core Planet Spherical Gradient */}
            <radialGradient
              id="planetGradient"
              cx="38%"
              cy="35%"
              r="62%"
              fx="32%"
              fy="28%"
            >
              <stop offset="0%" stopColor="#55E6FF" />
              <stop offset="35%" stopColor="#4D8DFF" />
              <stop offset="75%" stopColor="#253C78" />
              <stop offset="100%" stopColor="#0B132B" />
            </radialGradient>

            {/* Atmosphere Rim Light */}
            <radialGradient
              id="atmosphereGlow"
              cx="50%"
              cy="50%"
              r="50%"
            >
              <stop offset="75%" stopColor="#4D8DFF" stopOpacity="0" />
              <stop offset="95%" stopColor="#55E6FF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#9065FF" stopOpacity="0.4" />
            </radialGradient>

            {/* Orbital Ring Primary Gradient */}
            <linearGradient
              id="orbitalRingGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#55E6FF" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#4D8DFF" stopOpacity="0.8" />
              <stop offset="80%" stopColor="#9065FF" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#55E6FF" stopOpacity="0.1" />
            </linearGradient>

            {/* Secondary Counter Orbital Ring */}
            <linearGradient
              id="counterRingGrad"
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#9065FF" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#4D8DFF" stopOpacity="0.5" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </linearGradient>

            {/* Satellite Node Glow */}
            <radialGradient id="satelliteGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor="#55E6FF" />
              <stop offset="100%" stopColor="#4D8DFF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ambient Outer Halo */}
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="url(#atmosphereGlow)"
            opacity="0.6"
          />

          {/* Back Arc of Secondary Counter Orbit Ring */}
          <ellipse
            cx="50"
            cy="50"
            rx="44"
            ry="14"
            transform="rotate(-30 50 50)"
            stroke="url(#counterRingGrad)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.45"
          />

          {/* Back Arc of Primary Orbital Ring */}
          <path
            d="M 12 40 A 42 16 -24 0 1 88 60"
            stroke="url(#orbitalRingGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.35"
          />

          {/* Central Planet (Talent Sphere) */}
          <circle
            cx="50"
            cy="50"
            r="23"
            fill="url(#planetGradient)"
          />

          {/* Inner Planet Atmosphere Rim */}
          <circle
            cx="50"
            cy="50"
            r="22.5"
            stroke="#55E6FF"
            strokeWidth="0.8"
            strokeOpacity="0.6"
          />

          {/* Front Arc of Primary Orbital Ring (Sweeping Over Front of Planet) */}
          <path
            d="M 88 60 A 42 16 -24 0 1 12 40"
            stroke="url(#orbitalRingGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Front Arc Accent Glow */}
          <path
            d="M 76 56 A 42 16 -24 0 0 1 24 44"
            stroke="#55E6FF"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.75"
          />

          {/* Luminous Orbital Satellite / Opportunity Node */}
          <circle
            cx="82"
            cy="46"
            r="5"
            fill="url(#satelliteGlow)"
          />
          <circle
            cx="82"
            cy="46"
            r="2.2"
            fill="#FFFFFF"
          />

          {/* Secondary Micro-satellite Node on Left */}
          <circle
            cx="22"
            cy="54"
            r="2.5"
            fill="#55E6FF"
            opacity="0.85"
          />
        </svg>
      </div>

      {/* Typography: Wordmark & Optional Tagline */}
      {showWordmark && (
        <div className="flex flex-col justify-center">
          <div className={`font-black tracking-tight leading-none ${currentSize.text} text-[#0B1226] dark:text-white flex items-center`}>
            <span>Talent</span>
            <span className="bg-gradient-to-r from-[#4D8DFF] via-[#9065FF] to-[#55E6FF] bg-clip-text text-transparent ml-0.5">
              Orbit
            </span>
          </div>

          {showTagline && (
            <span
              className={`text-[#475569] dark:text-[#A6B2CC] font-medium tracking-wide mt-1 ${currentSize.tagline}`}
            >
              Your Talent. Your Universe. Your Opportunity.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
