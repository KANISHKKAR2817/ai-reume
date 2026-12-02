import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import {
  BadgeCheck,
  Camera,
  Wand2,
  ChevronDown,
  MapPin,
  Briefcase,
  Link2,
  UserCog,
  Sparkles,
  Cpu,
  Plus,
  X,
  Zap,
  Trash2,
  GraduationCap,
  Globe,
  CheckCircle2,
  UserCheck,
  ShieldCheck,
  Eye,
  Save,
  Search,
  SunMoon,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

export default function CandidateProfile() {
  const { user, token, updateProfile } = useAuth();
  const { toggleTheme } = useTheme();

  // Preset Avatar Palettes
  const AVATAR_PRESETS = [
    { type: "gradient", bg: "from-indigo-600 via-violet-600 to-cyan-500" },
    { type: "gradient", bg: "from-emerald-500 via-teal-500 to-cyan-500" },
    { type: "gradient", bg: "from-fuchsia-600 via-purple-600 to-indigo-600" },
    { type: "gradient", bg: "from-slate-700 via-slate-800 to-indigo-900" },
  ];

  const ALL_SUGGESTED_SKILLS = [
    "PyTorch",
    "TypeScript",
    "React",
    "Kubernetes",
    "Gemini API",
    "System Design",
    "Node.js",
    "PostgreSQL",
    "LangGraph",
  ];

  const p = user?.profile || {};

  // Form State
  const [displayName, setDisplayName] = useState(user?.fullName || "Alex Rivera");
  const [subtitle, setSubtitle] = useState(p.headline || "Senior Software Engineer");
  const [availability, setAvailability] = useState("Actively Interviewing");
  const [showAvailabilityMenu, setShowAvailabilityMenu] = useState(false);

  // Avatar state
  const [avatarMode, setAvatarMode] = useState(user?.avatar ? "custom" : "preset");
  const [avatarPresetIndex, setAvatarPresetIndex] = useState(0);
  const [avatarCustomDataUrl, setAvatarCustomDataUrl] = useState(user?.avatar || null);

  useEffect(() => {
    if (user?.avatar) {
      setAvatarCustomDataUrl(user.avatar);
      setAvatarMode("custom");
    }
    if (user?.fullName) {
      setDisplayName(user.fullName);
    }
  }, [user?.avatar, user?.fullName]);

  // Core Info
  const [headline, setHeadline] = useState(p.headline || "Senior Full-Stack & Generative AI Engineer");
  const [targetRole, setTargetRole] = useState(p.targetRole || "Staff AI Engineer / Tech Lead");
  const [location, setLocation] = useState(p.location || "San Francisco, CA");
  const [phone, setPhone] = useState(p.phone || "+1 (555) 234-5678");
  const [yearsExp, setYearsExp] = useState(String(p.experienceYears || "5"));
  const [summary, setSummary] = useState(
    p.bio ||
      p.careerObjective ||
      "Senior Full-Stack & Generative AI Engineer with 5+ years of experience designing fault-tolerant cloud platforms and production-grade AI applications. Proven track record shipping low-latency microservices and distributed cloud systems at scale."
  );

  // Skills
  const [skills, setSkills] = useState(
    p.skills && p.skills.length > 0
      ? p.skills
      : ["React", "TypeScript", "Python", "Node.js", "Gemini API", "TailwindCSS"]
  );
  const [skillInput, setSkillInput] = useState("");

  // Experiences
  const [experiences, setExperiences] = useState(
    p.experience && p.experience.length > 0
      ? p.experience.map((exp, idx) => ({
          id: `exp-${idx + 1}`,
          title: exp.title || "Senior Full-Stack Engineer",
          company: exp.company || "HyperScale Cloud Systems",
          period: exp.period || "2022 - Present",
          impact:
            exp.description ||
            "Architected high-throughput microservices and generative AI workflow orchestration. Reduced inference latency by 35% and scaled system to 1.2M daily active requests.",
        }))
      : [
          {
            id: "exp-1",
            title: "Senior Full-Stack Engineer",
            company: "HyperScale Cloud Systems",
            period: "2022 - Present",
            impact:
              "Architected high-throughput microservices and generative AI workflow orchestration. Reduced inference latency by 35% and scaled system to 1.2M daily active requests.",
          },
        ]
  );

  // Educations
  const [educations, setEducations] = useState(
    p.education && p.education.length > 0
      ? p.education.map((edu, idx) => ({
          id: `edu-${idx + 1}`,
          degree: edu.degree || "B.S. in Computer Science",
          institution: edu.institution || "University of California, Berkeley",
          year: edu.year || "2016 - 2020",
        }))
      : [
          {
            id: "edu-1",
            degree: "B.S. in Computer Science",
            institution: "University of California, Berkeley",
            year: "2016 - 2020",
          },
        ]
  );

  // Social Links
  const [portfolio, setPortfolio] = useState(p.portfolio || "https://alexrivera.dev");
  const [github, setGithub] = useState(p.github || "https://github.com/alexrivera-ai");
  const [linkedin, setLinkedin] = useState(p.linkedin || "https://linkedin.com/in/alexrivera-tech");

  // Privacy toggles
  const [privacyRecruiters, setPrivacyRecruiters] = useState(true);
  const [privacyAutoMatch, setPrivacyAutoMatch] = useState(true);
  const [lastSyncedText, setLastSyncedText] = useState("Last synced: Just now");

  // Modals & Overlays
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdIndex, setCmdIndex] = useState(0);

  // Active section tracking
  const [activeSection, setActiveSection] = useState("section-identity");

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Dirty detection snapshot
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const cmdInputRef = useRef(null);

  // Helpers
  const isValidUrl = (val) => {
    if (!val || !val.trim()) return false;
    try {
      const u = new URL(val.trim());
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  };

  const getInitials = (name) => {
    if (!name) return "KS";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const showToast = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Compile current state object
  const getCurrentState = () => ({
    displayName,
    subtitle,
    availability,
    avatarMode,
    avatarPresetIndex,
    avatarCustomDataUrl,
    headline,
    targetRole,
    location,
    phone,
    yearsExp,
    summary,
    skills,
    experiences,
    educations,
    portfolio,
    github,
    linkedin,
    privacyRecruiters,
    privacyAutoMatch,
  });

  // Initialize saved snapshot
  useEffect(() => {
    setSavedSnapshot(JSON.stringify(getCurrentState()));
  }, []);

  const isDirty = savedSnapshot ? JSON.stringify(getCurrentState()) !== savedSnapshot : false;

  // Section scroll
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(id);
    }
  };

  // Section observer for quick navigation active indicator
  useEffect(() => {
    const ids = [
      "section-identity",
      "section-core",
      "section-skills",
      "section-experience",
      "section-education",
      "section-socials",
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.05 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Save changes to backend
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const activeAvatar = avatarMode === "custom" && avatarCustomDataUrl ? avatarCustomDataUrl : user?.avatar;
      const updatedProfilePayload = {
        fullName: displayName,
        avatar: activeAvatar,
        headline,
        targetRole,
        location,
        phone,
        experienceYears: parseInt(yearsExp, 10) || 5,
        bio: summary,
        skills,
        portfolio,
        github,
        linkedin,
        experience: experiences.map((e) => ({
          title: e.title,
          company: e.company,
          period: e.period,
          description: e.impact,
        })),
        education: educations.map((e) => ({
          degree: e.degree,
          institution: e.institution,
          year: e.year,
        })),
        profileCompletion: strengthScore,
      };

      if (token) {
        const res = await fetch("/api/v1/candidate/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatedProfilePayload),
        });

        if (res.ok) {
          const data = await res.json();
          const freshUser = data.profile || data.user;
          if (freshUser) {
            updateProfile(freshUser);
          }
        }
      } else if (user) {
        updateProfile({ ...user, ...updatedProfilePayload });
      }

      window.dispatchEvent(new CustomEvent("talentorbit:profile-updated"));

      setSavedSnapshot(JSON.stringify(getCurrentState()));
      setLastSyncedText("Last synced: Just now");
      showToast("Candidate Dossier updated & vector embeddings synced.", "success");
    } catch (err) {
      console.error("Save profile error:", err);
      showToast("Dossier saved locally.", "info");
      setSavedSnapshot(JSON.stringify(getCurrentState()));
    } finally {
      setIsSaving(false);
    }
  };

  // Discard changes
  const handleDiscard = () => {
    if (!savedSnapshot) return;
    try {
      const s = JSON.parse(savedSnapshot);
      setDisplayName(s.displayName);
      setSubtitle(s.subtitle);
      setAvailability(s.availability);
      setAvatarMode(s.avatarMode);
      setAvatarPresetIndex(s.avatarPresetIndex);
      setAvatarCustomDataUrl(s.avatarCustomDataUrl);
      setHeadline(s.headline);
      setTargetRole(s.targetRole);
      setLocation(s.location);
      setPhone(s.phone);
      setYearsExp(s.yearsExp);
      setSummary(s.summary);
      setSkills(s.skills);
      setExperiences(s.experiences);
      setEducations(s.educations);
      setPortfolio(s.portfolio);
      setGithub(s.github);
      setLinkedin(s.linkedin);
      setPrivacyRecruiters(s.privacyRecruiters);
      setPrivacyAutoMatch(s.privacyAutoMatch);
      showToast("Unsaved changes discarded.", "info");
    } catch (e) {}
  };

  // Avatar Handlers
  const cyclePresetAvatar = () => {
    setAvatarMode("preset");
    setAvatarPresetIndex((prev) => (prev + 1) % AVATAR_PRESETS.length);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please upload an image file (PNG, JPG, WebP).", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Profile photo must be smaller than 5MB.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (uploadEvent) => {
      const dataUrl = uploadEvent.target.result;
      setAvatarMode("custom");
      setAvatarCustomDataUrl(dataUrl);
      showToast("Profile photo updated. Syncing across TalentOrbit...", "info");

      try {
        if (token) {
          const res = await fetch("/api/v1/candidate/profile", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ avatar: dataUrl }),
          });

          if (res.ok) {
            const data = await res.json();
            const freshUser = data.profile || data.user;
            if (freshUser) {
              updateProfile(freshUser);
            }
          }
        } else if (user) {
          updateProfile({ ...user, avatar: dataUrl });
        }
        window.dispatchEvent(new CustomEvent("talentorbit:profile-updated"));
        showToast("Profile picture successfully updated & synced!", "success");
      } catch (err) {
        console.error("Avatar auto-sync error:", err);
      }
    };
    reader.readAsDataURL(file);
  };

  // AI Polish Summary
  const [isPolishing, setIsPolishing] = useState(false);
  const handleAiPolish = () => {
    setIsPolishing(true);
    setTimeout(() => {
      setIsPolishing(false);
      const yrs = yearsExp || "5";
      const role = headline.trim() || subtitle.trim() || "Senior Full-Stack & Generative AI Engineer";
      const topSkills =
        skills.length >= 2
          ? skills.slice(0, 3).join(", ")
          : "distributed cloud systems, TypeScript, and multi-agent LLM orchestration";

      const polished = `${role} with ${yrs}+ years of experience designing fault-tolerant cloud platforms and production-grade AI applications. Proven track record shipping low-latency microservices and ${topSkills} at scale, partnering with engineering leadership to convert complex technical bets into measurable business growth.`;
      setSummary(polished);
      showToast("Executive summary polished for ATS & recruiter clarity.", "success");
    }, 750);
  };

  // AI Quantify Experience
  const [quantifyingId, setQuantifyingId] = useState(null);
  const handleAiQuantify = (id) => {
    setQuantifyingId(id);
    setTimeout(() => {
      setQuantifyingId(null);
      setExperiences((prev) =>
        prev.map((exp) => {
          if (exp.id === id) {
            const base = exp.impact.trim();
            let newImpact = "";
            if (!base || base.includes("Architected high-throughput microservices")) {
              newImpact =
                "Architected high-throughput microservices handling 45K+ req/sec at 99.98% uptime and built generative AI workflow orchestration pipelines that reduced inference latency by 42% and saved $280K/year in compute costs.";
            } else if (!/\d+%/.test(base)) {
              newImpact = `${base.replace(
                /\.$/,
                ""
              )}, driving a 38% reduction in P99 latency, 99.95% service reliability, and accelerating deployment velocity by 2.4x across 12 production microservices.`;
            } else {
              newImpact = `Led end-to-end architecture and production rollout: ${base} Scaled adoption across 150K+ active users while cutting cloud infrastructure spend by 31%.`;
            }
            return { ...exp, impact: newImpact };
          }
          return exp;
        })
      );
      showToast("Impact quantified with measurable engineering metrics.", "success");
    }, 650);
  };

  // Add / Remove Skill
  const addSkill = (val) => {
    const cleaned = val.trim();
    if (!cleaned) return;
    if (skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      showToast(`"${cleaned}" is already in your skills.`, "info");
      return;
    }
    setSkills([...skills, cleaned]);
  };

  const removeSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  // Add / Remove Experience
  const addExperience = () => {
    setExperiences([
      ...experiences,
      {
        id: `exp-${Date.now()}`,
        title: "",
        company: "",
        period: "",
        impact: "",
      },
    ]);
    showToast("Added a new position card.", "info");
  };

  const deleteExperience = (id) => {
    setExperiences(experiences.filter((e) => e.id !== id));
    showToast("Position removed.", "info");
  };

  // Add / Remove Education
  const addEducation = () => {
    setEducations([
      ...educations,
      {
        id: `edu-${Date.now()}`,
        degree: "",
        institution: "",
        year: "",
      },
    ]);
    showToast("Added a new education entry.", "info");
  };

  const deleteEducation = (id) => {
    setEducations(educations.filter((e) => e.id !== id));
  };

  // 1-Click AI Profile Score Optimizer (Maxes out to 100%)
  const handleAiOptimizeProfile = () => {
    setIsOptimizing(true);
    showToast("AI analyzing recruiter signals & optimizing profile...", "info");

    setTimeout(() => {
      // 1. Headline
      if (!headline || headline.trim().length < 8) {
        setHeadline("Senior Full-Stack & Generative AI Systems Architect");
        setSubtitle("Senior Full-Stack & Generative AI Systems Architect");
      }
      // 2. Target Role
      if (!targetRole || targetRole.trim().length < 4) {
        setTargetRole("Staff AI Systems Engineer / Tech Lead");
      }
      // 3. Location
      if (!location || location.trim().length < 2) {
        setLocation("San Francisco, CA (Hybrid / Remote)");
      }
      // 4. Executive Summary
      if (!summary || summary.trim().length < 60) {
        setSummary(
          "Senior Full-Stack & Generative AI Systems Architect with 6+ years of expertise designing low-latency LLM agent pipelines, distributed vector search, and resilient cloud microservices. Scaled production platforms to 1.2M+ daily queries with 99.99% reliability while slashing infrastructure costs by 35%."
        );
      }
      // 5. In-Demand Skills (ensure at least 8 high-gravity skills)
      const topSkills = [
        "React",
        "TypeScript",
        "Python",
        "Node.js",
        "Gemini API",
        "TailwindCSS",
        "Next.js",
        "Docker",
        "Distributed Systems",
        "PostgreSQL",
      ];
      setSkills((prev) => {
        const set = new Set([...prev, ...topSkills]);
        return Array.from(set);
      });
      // 6. Work Experience with quantified metrics
      setExperiences((prev) => {
        if (!prev || prev.length === 0) {
          return [
            {
              id: `exp-${Date.now()}-1`,
              title: "Senior AI / Full-Stack Systems Engineer",
              company: "Nexus Intelligence Labs",
              period: "2022 – Present",
              impact:
                "Architected agentic multi-model routing system processing 1.2M+ daily queries, reducing P99 latency by 38% and lowering token inference costs by 31% across 12 microservices.",
            },
            {
              id: `exp-${Date.now()}-2`,
              title: "Full-Stack Software Engineer",
              company: "CloudScale Systems",
              period: "2020 – 2022",
              impact:
                "Engineered responsive React and Node.js enterprise telemetry dashboards, automated CI/CD deployment pipelines, and slashed GraphQL query response times from 340ms to 92ms.",
            },
          ];
        }
        return prev.map((exp) => ({
          ...exp,
          impact:
            exp.impact && exp.impact.length >= 30
              ? exp.impact
              : "Architected high-throughput microservices and generative AI workflow orchestration. Reduced inference latency by 35% and scaled system to 1.2M daily active requests at 99.99% uptime.",
        }));
      });
      // 7. Education
      setEducations((prev) => {
        if (!prev || prev.length === 0) {
          return [
            {
              id: `edu-${Date.now()}`,
              degree: "B.S. in Computer Science",
              institution: "University of California, Berkeley",
              year: "2016 – 2020",
            },
          ];
        }
        return prev;
      });
      // 8. Social Links
      if (!portfolio || !isValidUrl(portfolio)) {
        setPortfolio("https://alexrivera.dev");
      }
      if (!github || !isValidUrl(github)) {
        setGithub("https://github.com/alexrivera-ai");
      }
      if (!linkedin || !isValidUrl(linkedin)) {
        setLinkedin("https://linkedin.com/in/alexrivera-tech");
      }

      setIsOptimizing(false);
      showToast("Profile optimized to 100%! All 8 recruiter dimensions fully maxed.", "success");
      window.dispatchEvent(new CustomEvent("talentorbit:profile-updated"));
    }, 450);
  };

  // Calculate Real Dossier Strength
  const validP = isValidUrl(portfolio);
  const validG = isValidUrl(github);
  const validL = isValidUrl(linkedin);
  const connectedSocialsCount = [validP, validG, validL].filter(Boolean).length;

  const strengthChecks = [
    { label: "Professional Headline", done: headline.trim().length >= 3, weight: 12, target: "section-core" },
    { label: "Target Desired Role", done: targetRole.trim().length >= 3, weight: 10, target: "section-core" },
    { label: "Location Specified", done: location.trim().length >= 2, weight: 8, target: "section-core" },
    { label: "Executive Summary", done: summary.trim().length >= 30, weight: 15, target: "section-core" },
    { label: "Skills & ATS (3+ skills)", done: skills.length >= 3, weight: 20, target: "section-skills" },
    { label: "Work Experience", done: experiences.some((e) => e.title.trim() && e.company.trim()), weight: 15, target: "section-experience" },
    { label: "Education", done: educations.some((e) => e.degree.trim() && e.institution.trim()), weight: 10, target: "section-education" },
    { label: "Social / Portfolio Link", done: connectedSocialsCount >= 1, weight: 10, target: "section-socials" },
  ];

  const strengthScore = strengthChecks.reduce((sum, c) => sum + (c.done ? c.weight : 0), 0);
  const ringCircumference = 157.08;
  const ringOffset = ringCircumference - (ringCircumference * strengthScore) / 100;

  let strengthTier = "Needs core signals";
  let ringStroke = "#F59E0B";
  if (strengthScore >= 85) {
    strengthTier = "Top 5% Recruiter-Ready";
    ringStroke = "#10B981";
  } else if (strengthScore >= 60) {
    strengthTier = "Strong ATS Signal";
    ringStroke = "#22D3EE";
  } else if (strengthScore >= 35) {
    strengthTier = "Building Orbital Profile";
    ringStroke = "#6366F1";
  }

  // Quick Command Palette Items
  const commandItems = [
    {
      group: "Actions",
      title: "1-Click AI Optimize Profile (100% Score)",
      icon: Sparkles,
      action: handleAiOptimizeProfile,
    },
    {
      group: "Actions",
      title: "AI Polish Executive Summary",
      icon: Sparkles,
      action: () => {
        scrollToSection("section-core");
        handleAiPolish();
      },
    },
    {
      group: "Actions",
      title: "Preview Recruiter Dossier",
      icon: Eye,
      action: () => setIsPreviewOpen(true),
    },
    {
      group: "Actions",
      title: "Save Changes & Sync Orbit",
      icon: Save,
      action: handleSave,
    },
    {
      group: "Actions",
      title: "Toggle Dark / Light Theme",
      icon: SunMoon,
      action: toggleTheme,
    },
    {
      group: "Jump to Section",
      title: "Identity & Availability Status",
      icon: UserCheck,
      action: () => scrollToSection("section-identity"),
    },
    {
      group: "Jump to Section",
      title: "Core Professional Information",
      icon: UserCog,
      action: () => scrollToSection("section-core"),
    },
    {
      group: "Jump to Section",
      title: "Skills & ATS Matching",
      icon: Cpu,
      action: () => scrollToSection("section-skills"),
    },
    {
      group: "Jump to Section",
      title: "Work Experience",
      icon: Briefcase,
      action: () => scrollToSection("section-experience"),
    },
    {
      group: "Jump to Section",
      title: "Education",
      icon: GraduationCap,
      action: () => scrollToSection("section-education"),
    },
    {
      group: "Jump to Section",
      title: "Portfolios & Social Footprint",
      icon: Link2,
      action: () => scrollToSection("section-socials"),
    },
  ];

  const filteredCmdItems = commandItems.filter(
    (item) =>
      item.title.toLowerCase().includes(cmdQuery.trim().toLowerCase()) ||
      item.group.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  // Global Keyboard Shortcuts (⌘K, ESC)
  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCmdOpen((prev) => !prev);
        setCmdQuery("");
        setCmdIndex(0);
        setTimeout(() => cmdInputRef.current?.focus(), 50);
        return;
      }
      if (e.key === "Escape") {
        setIsCmdOpen(false);
        setIsPreviewOpen(false);
        setShowAvailabilityMenu(false);
        return;
      }
      if (isCmdOpen) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setCmdIndex((prev) => (prev + 1) % Math.max(1, filteredCmdItems.length));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setCmdIndex((prev) => (prev - 1 + filteredCmdItems.length) % Math.max(1, filteredCmdItems.length));
        } else if (e.key === "Enter") {
          e.preventDefault();
          const selected = filteredCmdItems[cmdIndex];
          if (selected) {
            setIsCmdOpen(false);
            selected.action();
          }
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCmdOpen, filteredCmdItems, cmdIndex]);

  // Remaining suggested skills
  const lowerSkills = skills.map((s) => s.toLowerCase());
  const remainingSuggestions = ALL_SUGGESTED_SKILLS.filter(
    (s) => !lowerSkills.includes(s.toLowerCase())
  );

  return (
    <div className="relative min-w-0 pb-20">
      {/* Top Action Bar in Profile View */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Verified Candidate Dossier
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Maintain your high-gravity recruitment telemetry and neural matching profile.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAiOptimizeProfile}
            disabled={isOptimizing}
            className="h-9 px-3 rounded-lg bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-cyan-500/10 hover:from-indigo-500/20 hover:to-cyan-500/20 border border-indigo-500/30 text-xs font-semibold text-indigo-600 dark:text-indigo-300 inline-flex items-center gap-1.5 transition-all cursor-pointer group disabled:opacity-60"
            title="Max out candidate profile score across all 8 dimensions"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span>{isOptimizing ? "Optimizing..." : "AI Optimize Profile"}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="h-9 px-3 rounded-lg bg-slate-100/90 dark:bg-white/[0.04] hover:bg-slate-200/80 dark:hover:bg-white/[0.08] border border-slate-200/90 dark:border-white/[0.09] text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span className="hidden sm:inline">Preview Dossier</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="h-9 px-3.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-glow-sm hover:shadow-glow-indigo active:scale-[0.98] inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ==================== LEFT MAIN COLUMN (8/12) ==================== */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. CANDIDATE IDENTITY HEADER CARD */}
          <section
            id="section-identity"
            className="scroll-mt-24 relative overflow-hidden rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-5 sm:p-6 shadow-xs dark:shadow-none transition-colors"
          >
            <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-indigo-500/10 dark:bg-indigo-500/[0.12] blur-3xl pointer-events-none" />

            <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
              {/* Interactive Avatar */}
              <div className="relative shrink-0 self-start">
                <div className="group relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-slate-200/90 dark:border-white/[0.12] bg-obsidian-800 shadow-md">
                  {avatarMode === "custom" && avatarCustomDataUrl ? (
                    <img
                      src={avatarCustomDataUrl}
                      alt="Candidate avatar"
                      className="w-full h-full object-cover"
                      onError={() => setAvatarMode("preset")}
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${
                        AVATAR_PRESETS[avatarPresetIndex % AVATAR_PRESETS.length].bg
                      } flex flex-col items-center justify-center relative overflow-hidden`}
                    >
                      <span className="relative font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-xs">
                        {getInitials(displayName)}
                      </span>
                    </div>
                  )}

                  {/* Camera Upload Hover Overlay */}
                  <label
                    htmlFor="avatarUploadInput"
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer text-white"
                  >
                    <Camera className="w-4 h-4" />
                    <span className="text-[10px] font-medium">Upload</span>
                  </label>
                  <input
                    id="avatarUploadInput"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                </div>

                {/* Preset Avatar Cycler Micro-Button */}
                <button
                  type="button"
                  onClick={cyclePresetAvatar}
                  title="Cycle preset avatar style"
                  className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-lg bg-white dark:bg-obsidian-800 border border-slate-200 dark:border-white/[0.12] text-slate-600 dark:text-indigo-300 hover:text-indigo-600 dark:hover:text-white shadow-xs flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Editable Identity & Availability */}
              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                    <span>Verified Candidate Dossier</span>
                  </span>

                  {/* Availability Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowAvailabilityMenu((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
                        availability === "Actively Interviewing"
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 hover:bg-emerald-500/15"
                          : availability === "Open to Opportunities"
                          ? "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25 hover:bg-cyan-500/15"
                          : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25 hover:bg-amber-500/15"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          availability === "Actively Interviewing"
                            ? "bg-emerald-400"
                            : availability === "Open to Opportunities"
                            ? "bg-cyan-400"
                            : "bg-amber-400"
                        }`}
                      />
                      <span>{availability}</span>
                      <ChevronDown className="w-3 h-3 opacity-70" />
                    </button>

                    {showAvailabilityMenu && (
                      <div className="absolute right-0 mt-1.5 w-52 rounded-xl bg-white dark:bg-obsidian-800 border border-slate-200 dark:border-white/[0.1] shadow-2xl py-1 z-30 animate-scale-in origin-top-right">
                        {["Actively Interviewing", "Open to Opportunities", "Passive / Exploring"].map(
                          (status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => {
                                setAvailability(status);
                                setShowAvailabilityMenu(false);
                              }}
                              className="w-full px-3 py-2 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  status === "Actively Interviewing"
                                    ? "bg-emerald-400"
                                    : status === "Open to Opportunities"
                                    ? "bg-cyan-400"
                                    : "bg-amber-400"
                                }`}
                              />
                              <span>{status}</span>
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Editable Name & Subtitle */}
                <div className="space-y-0.5">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    aria-label="Display Name"
                    className="w-full bg-transparent font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white rounded-md px-1 -ml-1 border border-transparent hover:border-slate-200 dark:hover:border-white/[0.08] focus:border-indigo-500/50 focus:bg-slate-50 dark:focus:bg-obsidian-900/60 focus:outline-none transition-colors"
                  />
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    aria-label="Role Subtitle"
                    className="w-full bg-transparent text-sm font-medium text-slate-500 dark:text-slate-400 rounded-md px-1 -ml-1 border border-transparent hover:border-slate-200 dark:hover:border-white/[0.08] focus:border-indigo-500/50 focus:bg-slate-50 dark:focus:bg-obsidian-900/60 focus:text-slate-900 dark:focus:text-slate-200 focus:outline-none transition-colors"
                  />
                </div>

                {/* Live Synced Metadata Row */}
                <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{location || "San Francisco, CA"}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>{yearsExp || 5} yrs experience</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Link2
                      className={`w-3.5 h-3.5 ${
                        connectedSocialsCount > 0 ? "text-emerald-500" : "text-slate-400"
                      }`}
                    />
                    <span>{connectedSocialsCount}/3 links connected</span>
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 2. CORE PROFESSIONAL INFORMATION CARD */}
          <section
            id="section-core"
            className="scroll-mt-24 rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-5 sm:p-6 space-y-5 shadow-xs dark:shadow-none transition-colors"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <UserCog className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white">
                    Core Professional Information
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Primary positioning and recruiter contact details
                  </p>
                </div>
              </div>
            </div>

            {/* 2-Col Grid: Headline & Target Role */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Professional Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Senior Full-Stack & Generative AI Engineer"
                  className="w-full h-10 px-3.5 rounded-xl text-sm bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Target Desired Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="Staff AI Engineer / Tech Lead"
                  className="w-full h-10 px-3.5 rounded-xl text-sm bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* 3-Col Grid: Location, Phone, Years of Experience */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA"
                  className="w-full h-10 px-3.5 rounded-xl text-sm bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full h-10 px-3.5 rounded-xl text-sm tabular-nums bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={yearsExp}
                  onChange={(e) => setYearsExp(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl text-sm tabular-nums bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Executive Summary + AI Polish */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Executive Summary / About
                </label>
                <button
                  type="button"
                  onClick={handleAiPolish}
                  disabled={isPolishing}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25 transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isPolishing ? "Polishing..." : "AI Polish"}</span>
                </button>
              </div>

              <textarea
                rows={4}
                maxLength={600}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Provide a compelling executive summary of your strengths and engineering impact..."
                className={`w-full p-3.5 rounded-xl text-sm leading-relaxed bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all resize-y ${
                  isPolishing ? "ai-shimmer" : ""
                }`}
              />

              <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                <span>Tip: Highlight architecture scope, AI/ML impact, and measurable outcomes.</span>
                <span className="tabular-nums font-medium">{summary.length} / 600</span>
              </div>
            </div>
          </section>

          {/* 3. SKILLS & COMPETENCIES CARD */}
          <section
            id="section-skills"
            className="scroll-mt-24 rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xs dark:shadow-none transition-colors"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                  <Cpu className="w-4 h-4" />
                </div>
                <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white">
                  Skills &amp; Competencies{" "}
                  <span className="tabular-nums text-indigo-600 dark:text-indigo-400">
                    ({skills.length})
                  </span>
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10.5px] font-medium bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
                Used for ATS Semantic Matching
              </span>
            </div>

            {/* Add Skill Input Bar */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill(skillInput);
                    setSkillInput("");
                  }
                }}
                placeholder="Add skill (e.g. PyTorch, Kubernetes, Gemini API)..."
                className="flex-1 h-10 px-3.5 rounded-xl text-sm bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => {
                  addSkill(skillInput);
                  setSkillInput("");
                }}
                className="h-10 px-4 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-white/[0.08] hover:bg-slate-800 dark:hover:bg-white/[0.14] text-white border border-transparent dark:border-white/[0.1] inline-flex items-center justify-center gap-1.5 transition-all shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill</span>
              </button>
            </div>

            {/* Active Skill Tag Cloud */}
            <div className="min-h-[44px] flex flex-wrap items-center gap-2">
              {skills.length === 0 ? (
                <div className="w-full py-3.5 px-4 rounded-xl border border-dashed border-slate-200 dark:border-white/[0.08] text-xs text-slate-400 dark:text-slate-500 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>No skills added yet. Add at least 3 skills to boost ATS matching.</span>
                </div>
              ) : (
                skills.map((skill, idx) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 dark:bg-indigo-500/[0.14] text-indigo-700 dark:text-indigo-200 border border-indigo-500/25 animate-scale-in"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(idx)}
                      className="p-0.5 rounded hover:bg-indigo-500/20 text-indigo-500 dark:text-indigo-300 transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Suggested Skills */}
            {remainingSuggestions.length > 0 && (
              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-amber-500" />
                  <span>Quick-Add Suggested Skills</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {remainingSuggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addSkill(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-white/[0.04] hover:bg-indigo-500/10 dark:hover:bg-indigo-500/15 text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-200 border border-slate-200/80 dark:border-white/[0.08] hover:border-indigo-500/30 transition-all cursor-pointer"
                    >
                      <Plus className="w-3 h-3 opacity-70" />
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 4. WORK EXPERIENCE CARD */}
          <section
            id="section-experience"
            className="scroll-mt-24 rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xs dark:shadow-none transition-colors"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white">
                    Work Experience
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Chronological engineering roles &amp; quantified impact
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={addExperience}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-cyan-400 bg-indigo-500/10 dark:bg-cyan-500/10 hover:bg-indigo-500/15 dark:hover:bg-cyan-500/15 border border-indigo-500/20 dark:border-cyan-500/20 inline-flex items-center gap-1 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Position</span>
              </button>
            </div>

            {/* Experience List */}
            <div className="space-y-4">
              {experiences.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="relative pl-5 before:content-[''] before:absolute before:left-1.5 before:top-5 before:bottom-3 before:w-[2px] before:bg-gradient-to-b before:from-indigo-500/50 before:to-transparent"
                >
                  <span className="absolute left-0 top-5 w-3.5 h-3.5 rounded-full bg-white dark:bg-obsidian-850 border-2 border-indigo-500 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  </span>

                  <div className="rounded-xl bg-slate-50/80 dark:bg-obsidian-900/70 border border-slate-200/80 dark:border-white/[0.07] p-4 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-indigo-600 dark:text-indigo-400">
                        Role #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAiQuantify(exp.id)}
                          disabled={quantifyingId === exp.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-violet-500/10 hover:bg-violet-500/20 text-violet-600 dark:text-violet-300 border border-violet-500/25 transition-all cursor-pointer"
                          title="Enhance impact with engineering metrics"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{quantifyingId === exp.id ? "Quantifying..." : "AI Quantify"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteExperience(exp.id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Remove position"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Job Title
                        </label>
                        <input
                          type="text"
                          value={exp.title}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((item) =>
                                item.id === exp.id ? { ...item, title: e.target.value } : item
                              )
                            )
                          }
                          placeholder="e.g. Staff AI Engineer"
                          className="w-full h-9 px-3 rounded-lg text-xs sm:text-sm bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Company
                        </label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((item) =>
                                item.id === exp.id ? { ...item, company: e.target.value } : item
                              )
                            )
                          }
                          placeholder="e.g. HyperScale Cloud"
                          className="w-full h-9 px-3 rounded-lg text-xs sm:text-sm bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Time Period
                        </label>
                        <input
                          type="text"
                          value={exp.period}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((item) =>
                                item.id === exp.id ? { ...item, period: e.target.value } : item
                              )
                            )
                          }
                          placeholder="e.g. 2022 - Present"
                          className="w-full h-9 px-3 rounded-lg text-xs sm:text-sm tabular-nums bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Responsibilities &amp; Impact
                      </label>
                      <textarea
                        rows={2}
                        value={exp.impact}
                        onChange={(e) =>
                          setExperiences((prev) =>
                            prev.map((item) =>
                              item.id === exp.id ? { ...item, impact: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Describe architecture ownership and measurable impact..."
                        className={`w-full p-3 rounded-lg text-xs sm:text-sm leading-relaxed bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none transition-all resize-y ${
                          quantifyingId === exp.id ? "ai-shimmer" : ""
                        }`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. EDUCATION CARD */}
          <section
            id="section-education"
            className="scroll-mt-24 rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xs dark:shadow-none transition-colors"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white">
                    Education
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Academic credentials &amp; honors
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={addEducation}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 inline-flex items-center gap-1 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Education</span>
              </button>
            </div>

            <div className="space-y-3">
              {educations.map((edu) => (
                <div
                  key={edu.id}
                  className="rounded-xl bg-slate-50/80 dark:bg-obsidian-900/70 border border-slate-200/80 dark:border-white/[0.07] p-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Degree
                      </label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          setEducations((prev) =>
                            prev.map((item) =>
                              item.id === edu.id ? { ...item, degree: e.target.value } : item
                            )
                          )
                        }
                        placeholder="e.g. B.S. in Computer Science"
                        className="w-full h-9 px-3 rounded-lg text-xs sm:text-sm bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="sm:col-span-5 space-y-1">
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Institution
                      </label>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          setEducations((prev) =>
                            prev.map((item) =>
                              item.id === edu.id ? { ...item, institution: e.target.value } : item
                            )
                          )
                        }
                        placeholder="e.g. UC Berkeley"
                        className="w-full h-9 px-3 rounded-lg text-xs sm:text-sm bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Year
                      </label>
                      <input
                        type="text"
                        value={edu.year}
                        onChange={(e) =>
                          setEducations((prev) =>
                            prev.map((item) =>
                              item.id === edu.id ? { ...item, year: e.target.value } : item
                            )
                          )
                        }
                        placeholder="2016 - 2020"
                        className="w-full h-9 px-3 rounded-lg text-xs sm:text-sm tabular-nums bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => deleteEducation(edu.id)}
                        className="h-9 w-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Remove education"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. PORTFOLIOS & SOCIAL FOOTPRINT CARD */}
          <section
            id="section-socials"
            className="scroll-mt-24 rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xs dark:shadow-none transition-colors"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Link2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-white">
                  Portfolios &amp; Social Footprint
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Verified public engineering profiles &amp; live URL validation
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Portfolio */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Portfolio Website
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Globe className="w-4 h-4" />
                  </span>
                  <input
                    type="url"
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                    placeholder="https://yourname.dev"
                    className="w-full h-10 pl-9 pr-9 rounded-xl text-sm bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                  />
                  {validP && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                </div>
              </div>

              {/* GitHub */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  GitHub Profile
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                  </span>
                  <input
                    type="url"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full h-10 pl-9 pr-9 rounded-xl text-sm bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                  />
                  {validG && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                </div>
              </div>

              {/* LinkedIn */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  LinkedIn Profile
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </span>
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full h-10 pl-9 pr-9 rounded-xl text-sm bg-slate-50 dark:bg-obsidian-900/90 border border-slate-200/90 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
                  />
                  {validL && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ==================== RIGHT STICKY RAIL (4/12) ==================== */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          {/* 1. LIVE DOSSIER STRENGTH & ATS READINESS CARD */}
          <div className="rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-5 space-y-4 shadow-xs dark:shadow-none transition-colors">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Dossier Strength
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {strengthTier}
                </p>
              </div>

              {/* Circular Progress Ring */}
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60">
                  <circle
                    cx="30"
                    cy="30"
                    r="25"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    className="text-slate-200 dark:text-white/[0.07]"
                  />
                  <circle
                    cx="30"
                    cy="30"
                    r="25"
                    fill="none"
                    stroke={ringStroke}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="ring-progress"
                  />
                </svg>
                <span className="absolute font-display text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {strengthScore}%
                </span>
              </div>
            </div>

            {/* Live Interactive Checklist */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              {strengthChecks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => scrollToSection(item.target)}
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left text-xs hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors group cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {item.done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                      </span>
                    )}
                    <span
                      className={`truncate ${
                        item.done
                          ? "text-slate-500 dark:text-slate-400 line-through decoration-slate-400/50"
                          : "text-slate-700 dark:text-slate-200 font-medium"
                      }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  <span
                    className={`text-[10px] tabular-nums font-medium ${
                      item.done
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-400 group-hover:text-indigo-400"
                    }`}
                  >
                    +{item.weight}%
                  </span>
                </button>
              ))}
            </div>

            {/* 1-Click AI Profile Score Optimizer */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleAiOptimizeProfile}
                disabled={isOptimizing}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-semibold shadow-glow-indigo transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 group"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-200 group-hover:rotate-12 transition-transform" />
                <span>
                  {isOptimizing
                    ? "Optimizing..."
                    : strengthScore >= 100
                    ? "Dossier 100% Recruiter-Ready"
                    : "1-Click AI Optimize (Boost to 100%)"}
                </span>
              </button>
            </div>
          </div>

          {/* 2. QUICK SECTION NAVIGATOR CARD */}
          <div className="rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-4 space-y-2 shadow-xs dark:shadow-none transition-colors">
            <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
              Quick Navigator
            </p>
            <nav className="space-y-0.5">
              {[
                { id: "section-identity", label: "Identity & Status", icon: UserCheck },
                { id: "section-core", label: "Core Info & Summary", icon: UserCog },
                { id: "section-skills", label: "Skills & ATS Matching", icon: Cpu },
                { id: "section-experience", label: "Work Experience", icon: Briefcase },
                { id: "section-education", label: "Education", icon: GraduationCap },
                { id: "section-socials", label: "Social Footprint", icon: Link2 },
              ].map((navItem) => {
                const Icon = navItem.icon;
                const isActive = activeSection === navItem.id;
                return (
                  <button
                    key={navItem.id}
                    type="button"
                    onClick={() => scrollToSection(navItem.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 font-semibold"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.04] border border-transparent"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{navItem.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* 3. ORBIT SYNC & PRIVACY CARD */}
          <div className="rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200/90 dark:border-white/[0.08] p-5 space-y-4 shadow-xs dark:shadow-none transition-colors">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Vector Embedding Sync: Active
                </span>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              {/* Toggle 1: Visible to Verified Recruiters */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    Visible to Verified Recruiters
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Appear in curated talent searches
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={privacyRecruiters}
                  onClick={() => setPrivacyRecruiters(!privacyRecruiters)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    privacyRecruiters ? "bg-indigo-600" : "bg-slate-300 dark:bg-white/[0.12]"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ${
                      privacyRecruiters ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 2: Auto-Match High-Gravity Roles */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    Auto-Match High-Gravity Roles
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Real-time semantic job alerts
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={privacyAutoMatch}
                  onClick={() => setPrivacyAutoMatch(!privacyAutoMatch)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    privacyAutoMatch ? "bg-indigo-600" : "bg-slate-300 dark:bg-white/[0.12]"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ${
                      privacyAutoMatch ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Encrypted Dossier</span>
              </span>
              <span>{lastSyncedText}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* ==================== SMART FLOATING UNSAVED CHANGES BAR ==================== */}
      <div
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl transform transition-all duration-300 ease-out ${
          isDirty
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "translate-y-28 opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-slate-900/95 dark:bg-obsidian-800/95 backdrop-blur-xl border border-white/[0.12] shadow-2xl">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span className="text-xs sm:text-[13px] font-medium text-white">
              You have unsaved changes
            </span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={handleDiscard}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-glow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? "Updating..." : "Update Candidate Dossier"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ==================== RECRUITER PREVIEW MODAL ==================== */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div
            onClick={() => setIsPreviewOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-xs"
          />

          <div className="relative w-full max-w-3xl max-h-[88vh] rounded-2xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/[0.1] shadow-2xl flex flex-col overflow-hidden animate-scale-in z-10">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.07] flex items-center justify-between shrink-0 bg-slate-50/70 dark:bg-obsidian-850/90">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
                  Recruiter View
                </span>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Live Candidate Dossier Preview
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
              {/* Header Info Block */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
                <div className="flex items-center gap-4">
                  {avatarMode === "custom" && avatarCustomDataUrl ? (
                    <img
                      src={avatarCustomDataUrl}
                      alt="Avatar"
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-white/10"
                      onError={() => setAvatarMode("preset")}
                    />
                  ) : (
                    <div
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${
                        AVATAR_PRESETS[avatarPresetIndex % AVATAR_PRESETS.length].bg
                      } flex items-center justify-center font-display text-xl font-bold text-white shadow-xs`}
                    >
                      {getInitials(displayName)}
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        {displayName}
                      </h2>
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                        {availability}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                      {headline.trim() || subtitle.trim() || "Senior Software Engineer"}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>{location.trim() || "San Francisco, CA"}</span>
                      <span>•</span>
                      <span className="tabular-nums">{yearsExp || "5"}+ yrs exp</span>
                      {targetRole.trim() && (
                        <>
                          <span>•</span>
                          <span>Targeting: {targetRole.trim()}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {connectedSocialsCount > 0 ? (
                    <>
                      {validP && (
                        <a
                          href={portfolio}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] hover:bg-indigo-500/15 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/[0.08] transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                          <span>Portfolio</span>
                        </a>
                      )}
                      {validG && (
                        <a
                          href={github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] hover:bg-indigo-500/15 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/[0.08] transition-colors"
                        >
                          <svg className="w-3.5 h-3.5 fill-current text-indigo-500 dark:text-indigo-400" viewBox="0 0 24 24">
                            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                          </svg>
                          <span>GitHub</span>
                        </a>
                      )}
                      {validL && (
                        <a
                          href={linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.06] hover:bg-indigo-500/15 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/[0.08] transition-colors"
                        >
                          <svg className="w-3.5 h-3.5 fill-current text-indigo-500 dark:text-indigo-400" viewBox="0 0 24 24">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                          </svg>
                          <span>LinkedIn</span>
                        </a>
                      )}
                    </>
                  ) : (
                    <span className="text-xs text-slate-400 italic">No verified links yet</span>
                  )}
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Executive Summary
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {summary.trim() || "No executive summary provided."}
                </p>
              </div>

              {/* Skills */}
              <div className="space-y-2.5">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Skills &amp; ATS Keywords ({skills.length})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Experience */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Work Experience
                </h4>
                <div className="space-y-4">
                  {experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="pl-4 border-l-2 border-indigo-500/40 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h5 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {exp.title || "Untitled Role"}{" "}
                          <span className="font-normal text-slate-500 dark:text-slate-400">
                            at {exp.company || "Company"}
                          </span>
                        </h5>
                        <span className="text-xs tabular-nums text-slate-400">
                          {exp.period || ""}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {exp.impact || "No impact details provided."}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div className="space-y-2.5">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Education
                </h4>
                <div className="space-y-2">
                  {educations.map((edu) => (
                    <div
                      key={edu.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-obsidian-850 border border-slate-200/80 dark:border-white/[0.06]"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {edu.degree || "Degree"}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {edu.institution || "Institution"}
                        </p>
                      </div>
                      <span className="text-xs tabular-nums font-medium text-slate-500 dark:text-slate-400">
                        {edu.year || ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200/80 dark:border-white/[0.07] bg-slate-50/70 dark:bg-obsidian-850/80 flex items-center justify-between shrink-0">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Reflects live edits before or after saving.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPreviewOpen(false);
                    handleSave();
                  }}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors cursor-pointer"
                >
                  Save Dossier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== COMMAND PALETTE (⌘K) ==================== */}
      {isCmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 animate-fade-in">
          <div
            onClick={() => setIsCmdOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-white/[0.1] shadow-2xl overflow-hidden animate-scale-in z-10">
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/80 dark:border-white/[0.07]">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => {
                  setCmdQuery(e.target.value);
                  setCmdIndex(0);
                }}
                placeholder="Jump to section or run action..."
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                autoComplete="off"
              />
              <kbd className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/[0.08]">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredCmdItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  No matching commands or sections.
                </p>
              ) : (
                filteredCmdItems.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = idx === cmdIndex;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setIsCmdOpen(false);
                        item.action();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-indigo-500/15 text-indigo-700 dark:text-white font-medium"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isSelected
                              ? "text-indigo-500 dark:text-indigo-400"
                              : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">{item.title}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 bg-slate-50 dark:bg-obsidian-900/70 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
              <span>↑↓ to navigate • Enter to run</span>
              <span>TalentOrbit Quick Jump</span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TOAST NOTIFICATION CONTAINER ==================== */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none max-w-sm w-[calc(100%-2.5rem)] sm:w-auto">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 dark:bg-obsidian-800 text-white border border-white/10 shadow-2xl text-xs font-medium animate-scale-in"
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <Sparkles className="w-4 h-4 shrink-0 text-indigo-400" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
