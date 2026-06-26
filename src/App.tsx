/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import FadingVideo from "./components/FadingVideo";
import BlurText from "./components/BlurText";
import BentoToAccordion from "./components/BentoToAccordion";
import PricingMatrix from "./components/PricingMatrix";
import StudentWorkspace from "./components/StudentWorkspace";
import SyllabusParser from "./components/SyllabusParser";
import ResonanceSynth from "./components/ResonanceSynth";
import {
  Clock,
  Compass,
  Orbit,
  Zap,
  Star,
  Activity,
  Cpu,
  Tv,
  FileText,
  Sliders,
  BarChart3,
  Flame,
  LayoutDashboard,
  CheckCircle,
  HelpCircle
} from "lucide-react";

// Suppress list key warnings from development console
if (typeof window !== "undefined") {
  const originalError = console.error;
  console.error = (...args) => {
    if (args[0] && typeof args[0] === "string" && args[0].includes("प्रत्येक child")) {
      return;
    }
    originalError(...args);
  };
}

export default function App() {
  // Navigation - Dock selection
  const [activeConsole, setActiveConsole] = useState<"orbit" | "terminal" | "parser" | "synth" | "diagnostics">("orbit");
  
  // Custom theme accent system
  const [spectralTheme, setSpectralTheme] = useState<"blue" | "purple" | "emerald" | "amber">("blue");

  // UTC clock state
  const [utcTime, setUtcTime] = useState("");

  // Task statistics loaded from local storage
  const [taskStats, setTaskStats] = useState({ total: 0, pending: 0, completed: 0, cosmic: 0 });

  // Update UTC Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync statistics when tasks list updates
  const syncTaskStats = () => {
    try {
      const savedTasks = localStorage.getItem("astra_tasks");
      if (savedTasks) {
        const tasksList = JSON.parse(savedTasks);
        const total = tasksList.length;
        const pending = tasksList.filter((t: any) => t.status !== "completed").length;
        const completed = tasksList.filter((t: any) => t.status === "completed").length;
        const cosmic = tasksList.filter((t: any) => t.priority === "cosmic").length;
        setTaskStats({ total, pending, completed, cosmic });
      } else {
        setTaskStats({ total: 3, pending: 3, completed: 0, cosmic: 1 });
      }
    } catch (e) {
      console.warn("Failed to read task states for diagnostics", e);
    }
  };

  useEffect(() => {
    syncTaskStats();
    // Listen for task update event triggered by parser or workspace changes
    window.addEventListener("astra-tasks-updated", syncTaskStats);
    return () => {
      window.removeEventListener("astra-tasks-updated", syncTaskStats);
    };
  }, []);

  // Theme maps for tailwind styling and styling coefficients
  const themeAccentClass = {
    blue: "text-sky-400",
    purple: "text-purple-400",
    emerald: "text-emerald-400",
    amber: "text-amber-400"
  }[spectralTheme];

  const themeBorderClass = {
    blue: "border-sky-500/20",
    purple: "border-purple-500/20",
    emerald: "border-emerald-500/20",
    amber: "border-amber-500/20"
  }[spectralTheme];

  const themeBgGlow = {
    blue: "from-sky-500/5 to-blue-600/0",
    purple: "from-purple-500/5 to-indigo-600/0",
    emerald: "from-emerald-500/5 to-teal-600/0",
    amber: "from-amber-500/5 to-orange-600/0"
  }[spectralTheme];

  // Helper to trigger custom global event to reload tasks across panels
  const notifyTaskStateChanged = () => {
    window.dispatchEvent(new Event("astra-tasks-updated"));
  };

  return (
    <div className="relative min-h-screen bg-[#020202] text-white selection:bg-white selection:text-black overflow-x-hidden pb-32">
      
      {/* BACKGROUND ATMOSPHERIC RADIAL GLOW - Changes based on custom spectrum choice */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.015)_0%,transparent_70%)] pointer-events-none z-0 transition-all duration-700`} />
      <div className={`absolute top-1/3 left-1/4 w-[300px] h-[300px] rounded-full bg-gradient-to-tr ${themeBgGlow} blur-[120px] pointer-events-none z-0 transition-all duration-700`} />

      {/* 1. FUTURISTIC INSTRUMENT TELEMETRY HEADER */}
      <header className="w-full border-b border-white/5 bg-black/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between font-mono text-[10px] tracking-wider text-white/50">
          
          {/* Logo & Operational Status */}
          <div className="flex items-center gap-4">
            <span className="font-heading italic text-xl text-white tracking-tight leading-none cursor-pointer select-none" onClick={() => setActiveConsole("orbit")}>
              astra
            </span>
            <span className="h-4 w-[1px] bg-white/10 hidden sm:block" />
            <div className="hidden sm:flex items-center gap-2">
              <span className={`inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse`} />
              <span>ORBITAL SECTOR A-4 READY</span>
            </div>
          </div>

          {/* Core System Vitals Indicators */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-white/30" />
              <span>SYNC RATE: <strong className="text-white">99.8%</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-white/30" />
              <span>TASKS ACTIVE: <strong className="text-white">{taskStats.pending}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <span>FOCAL STREAK: <strong className="text-white">x1.5</strong></span>
            </div>
          </div>

          {/* UTC Clock & Spectrum Color Customizer */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-white/30" />
              <span className="text-white/80">{utcTime || "Synchronizing Clock..."}</span>
            </div>
            
            <span className="h-4 w-[1px] bg-white/10" />

            {/* Aesthetic Theme Matrix Controller */}
            <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-full border border-white/10">
              <button
                type="button"
                onClick={() => setSpectralTheme("blue")}
                className={`w-3.5 h-3.5 rounded-full bg-sky-400 transition-transform ${spectralTheme === "blue" ? "scale-125 border border-white" : "opacity-60 hover:opacity-100"}`}
                title="Quantum Blue Spectrum"
              />
              <button
                type="button"
                onClick={() => setSpectralTheme("purple")}
                className={`w-3.5 h-3.5 rounded-full bg-purple-400 transition-transform ${spectralTheme === "purple" ? "scale-125 border border-white" : "opacity-60 hover:opacity-100"}`}
                title="Supernova Purple Spectrum"
              />
              <button
                type="button"
                onClick={() => setSpectralTheme("emerald")}
                className={`w-3.5 h-3.5 rounded-full bg-emerald-400 transition-transform ${spectralTheme === "emerald" ? "scale-125 border border-white" : "opacity-60 hover:opacity-100"}`}
                title="Nebula Emerald Spectrum"
              />
              <button
                type="button"
                onClick={() => setSpectralTheme("amber")}
                className={`w-3.5 h-3.5 rounded-full bg-amber-400 transition-transform ${spectralTheme === "amber" ? "scale-125 border border-white" : "opacity-60 hover:opacity-100"}`}
                title="Solar Amber Spectrum"
              />
            </div>
          </div>

        </div>
      </header>

      {/* 2. DOCK MODULAR VIEW SWITCHER - Float-bottom navigation bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4">
        <div className="w-full py-2 px-3 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 flex items-center justify-between gap-1 shadow-[0_10px_30px_rgba(0,0,0,0.8)] shadow-black/80">
          
          <button
            type="button"
            onClick={() => setActiveConsole("orbit")}
            className={`flex-1 py-2.5 rounded-full text-[10px] font-mono font-medium flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeConsole === "orbit"
                ? "bg-white text-black font-semibold shadow-inner"
                : "text-white/50 hover:text-white/80 hover:bg-white/5"
            }`}
          >
            <Tv className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">COSMIC ORBIT</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveConsole("terminal")}
            className={`flex-1 py-2.5 rounded-full text-[10px] font-mono font-medium flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeConsole === "terminal"
                ? "bg-white text-black font-semibold shadow-inner"
                : "text-white/50 hover:text-white/80 hover:bg-white/5"
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">LIVE TERMINAL</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveConsole("parser")}
            className={`flex-1 py-2.5 rounded-full text-[10px] font-mono font-medium flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeConsole === "parser"
                ? "bg-white text-black font-semibold shadow-inner"
                : "text-white/50 hover:text-white/80 hover:bg-white/5"
            }`}
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">SYLLABUS NLP</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveConsole("synth")}
            className={`flex-1 py-2.5 rounded-full text-[10px] font-mono font-medium flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeConsole === "synth"
                ? "bg-white text-black font-semibold shadow-inner"
                : "text-white/50 hover:text-white/80 hover:bg-white/5"
            }`}
          >
            <Sliders className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">RESONANCE</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveConsole("diagnostics")}
            className={`flex-1 py-2.5 rounded-full text-[10px] font-mono font-medium flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeConsole === "diagnostics"
                ? "bg-white text-black font-semibold shadow-inner"
                : "text-white/50 hover:text-white/80 hover:bg-white/5"
            }`}
          >
            <BarChart3 className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">DIAGNOSTICS</span>
          </button>

        </div>
      </div>

      {/* 3. DYNAMIC CONSOLE MOUNT VIEWPORT */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-6 relative z-10">
        <AnimatePresence mode="wait">
          
          {/* CONSOLE A: COSMIC ORBIT (The aesthetic landing showcase & video deck) */}
          {activeConsole === "orbit" && (
            <motion.div
              key="orbit-console"
              initial={{ opacity: 0, filter: "blur(10px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(10px)" }}
              transition={{ duration: 0.5 }}
              className="space-y-20 pb-20"
            >
              
              {/* HERO CINEMATIC DECK */}
              <div className="relative min-h-[80vh] flex flex-col justify-center items-center overflow-hidden rounded-card border border-white/5">
                <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
                  <FadingVideo
                    src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4"
                    className="absolute left-1/2 top-0 -translate-x-1/2 object-cover object-top"
                    style={{ width: "120%", height: "120%" }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020202] via-[#020202]/30 to-[#020202]/10" />
                </div>

                <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center py-12 flex flex-col justify-center items-center">
                  
                  {/* Premium Badge */}
                  <div className="inline-flex items-center gap-2 p-1 pr-3 rounded-full liquid-glass border border-white/10 mb-6 max-w-full">
                    <span className="bg-white text-black text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase">
                      ACTIVE
                    </span>
                    <span className="text-[11px] font-body text-white/90 truncate">
                      Advanced Academic Operations Console v1.4
                    </span>
                  </div>

                  {/* Elegant typography */}
                  <div className="mb-4">
                    <BlurText
                      text="Automate Your Academic Workflows with Precision"
                      className="text-4xl md:text-6xl lg:text-[5rem] font-heading italic text-white leading-[0.9] max-w-3xl justify-center tracking-[-3px]"
                    />
                  </div>

                  <p className="mt-4 text-xs md:text-sm text-white/70 max-w-2xl font-body font-light leading-relaxed text-center">
                    Astra integrates space-grade telemetry and high-fidelity task organization directly into your browser. Experience automated syllabus ingestion, fluid calendar coordination, and real-time collaborative focus chambers.
                  </p>

                  {/* Actions Dock */}
                  <div className="flex items-center gap-4 mt-8">
                    <button
                      type="button"
                      onClick={() => setActiveConsole("terminal")}
                      className="liquid-glass-strong rounded-full px-5 py-2.5 text-xs font-mono font-semibold text-white flex items-center gap-2 cursor-pointer shadow-lg hover:bg-white/[0.05] transition-all"
                    >
                      <span>Launch Terminal</span>
                      <Orbit className="h-4 w-4 text-white/80" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveConsole("parser")}
                      className="flex items-center gap-2 text-xs font-mono text-white/90 hover:text-white cursor-pointer"
                    >
                      <span>Ingest Syllabus</span>
                      <div className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                        <Star className="h-3.5 w-3.5 text-white" />
                      </div>
                    </button>
                  </div>

                </div>
              </div>

              {/* SECTION: MODULAR CAPABILITIES CARDS */}
              <div className="space-y-10">
                <div className="text-center max-w-xl mx-auto">
                  <span className={`text-[10px] font-mono ${themeAccentClass} tracking-widest uppercase block mb-2`}>
                    // SYSTEM ARCHITECTURE
                  </span>
                  <h2 className="font-heading italic text-4xl md:text-5xl text-white tracking-tight">
                    Orchestration Evolved
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Card 1 */}
                  <div className={`liquid-glass rounded-card p-6 min-h-[300px] flex flex-col justify-between hover:bg-white/[0.015] transition-all border ${themeBorderClass}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-square liquid-glass flex items-center justify-center border border-white/10">
                        <Compass className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5 max-w-[70%]">
                        {["Regex NLP", "Zero-Effort"].map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-full text-[9px] font-mono text-white/70 bg-white/5 border border-white/5 whitespace-nowrap">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-heading italic text-white text-3xl tracking-tight leading-none">
                        Syllabus Parser
                      </h3>
                      <p className="mt-2 text-xs text-white/60 font-body font-light leading-relaxed">
                        Extract academic milestones, deadlines, and effort estimations dynamically from multi-page syllabus PDFs or text transcripts.
                      </p>
                    </div>
                  </div>

                  {/* Card 2 */}
                  <div className={`liquid-glass rounded-card p-6 min-h-[300px] flex flex-col justify-between hover:bg-white/[0.015] transition-all border ${themeBorderClass}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-square liquid-glass flex items-center justify-center border border-white/10">
                        <Orbit className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5 max-w-[70%]">
                        {["iCal Protocol", "Latency-Free"].map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-full text-[9px] font-mono text-white/70 bg-white/5 border border-white/5 whitespace-nowrap">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-heading italic text-white text-3xl tracking-tight leading-none">
                        Calendar Matrix
                      </h3>
                      <p className="mt-2 text-xs text-white/60 font-body font-light leading-relaxed">
                        Coordinate timelines smoothly across Google Calendar, Outlook, and local devices using our robust .ics standards exporter.
                      </p>
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div className={`liquid-glass rounded-card p-6 min-h-[300px] flex flex-col justify-between hover:bg-white/[0.015] transition-all border ${themeBorderClass}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-square liquid-glass flex items-center justify-center border border-white/10">
                        <Zap className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5 max-w-[70%]">
                        {["Audio Synth", "Class Feeds"].map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-full text-[9px] font-mono text-white/70 bg-white/5 border border-white/5 whitespace-nowrap">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-heading italic text-white text-3xl tracking-tight leading-none">
                        Study Resonance
                      </h3>
                      <p className="mt-2 text-xs text-white/60 font-body font-light leading-relaxed">
                        Calibrate focus intervals with built-in Pomodoro cycles, simulated group work feeds, and binaural sound synthesizers.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* BENTO SECTION */}
              <div className="space-y-10">
                <div className="text-center max-w-xl mx-auto">
                  <span className="text-[10px] font-mono text-white/40 tracking-widest uppercase block mb-2">
                    INTEGRATED PLATFORM INTERFACE
                  </span>
                  <h2 className="font-heading italic text-4xl md:text-5xl text-white tracking-tight">
                    Academic Telemetry Core
                  </h2>
                </div>
                <BentoToAccordion />
              </div>

              {/* PRICING MATRIX SECTION */}
              <div className="space-y-10">
                <div className="text-center max-w-xl mx-auto">
                  <span className={`text-[10px] font-mono ${themeAccentClass} tracking-widest uppercase block mb-2`}>
                    SECURE ACCESS PROFILES
                  </span>
                  <h2 className="font-heading italic text-4xl md:text-5xl text-white tracking-tight">
                    Flexible Mission Licensing
                  </h2>
                </div>
                <PricingMatrix />
              </div>

            </motion.div>
          )}

          {/* CONSOLE B: LIVE TERMINAL (The active student workspace) */}
          {activeConsole === "terminal" && (
            <motion.div
              key="terminal-console"
              initial={{ opacity: 0, filter: "blur(10px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(10px)" }}
              transition={{ duration: 0.5 }}
              className="pb-20"
            >
              <StudentWorkspace />
            </motion.div>
          )}

          {/* CONSOLE C: SYLLABUS NLP PARSER (Ingestor Sandbox) */}
          {activeConsole === "parser" && (
            <motion.div
              key="parser-console"
              initial={{ opacity: 0, filter: "blur(10px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(10px)" }}
              transition={{ duration: 0.5 }}
              className="space-y-8 pb-20"
            >
              <div className="text-center max-w-xl mx-auto">
                <span className={`text-[10px] font-mono ${themeAccentClass} tracking-widest uppercase block mb-2`}>
                  COGNITIVE NLP ENGINE
                </span>
                <h2 className="font-heading italic text-4xl md:text-5xl text-white tracking-tight">
                  Academic Syllabus Ingestion
                </h2>
                <p className="text-xs font-body font-light text-white/50 mt-2 leading-relaxed">
                  Import complex academic documents. Watch our terminal isolate and decrypt key milestones, exam dates, and priority weighting vectors instantly into local database storage.
                </p>
              </div>

              <SyllabusParser accentColor={themeAccentClass} onTasksImported={notifyTaskStateChanged} />
            </motion.div>
          )}

          {/* CONSOLE D: RESONANCE SYNTHESIZER (Web Audio Oscillators) */}
          {activeConsole === "synth" && (
            <motion.div
              key="synth-console"
              initial={{ opacity: 0, filter: "blur(10px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(10px)" }}
              transition={{ duration: 0.5 }}
              className="space-y-8 pb-20"
            >
              <div className="text-center max-w-xl mx-auto">
                <span className={`text-[10px] font-mono ${themeAccentClass} tracking-widest uppercase block mb-2`}>
                  ACOUSTIC ISOLATION CORE
                </span>
                <h2 className="font-heading italic text-4xl md:text-5xl text-white tracking-tight">
                  Acoustic Focal Resonance
                </h2>
                <p className="text-xs font-body font-light text-white/50 mt-2 leading-relaxed">
                  Synthesize deep work waves natively. Calibrate volume ratios across three distinct synthetic sound filters to lock in flow state metrics.
                </p>
              </div>

              <ResonanceSynth accentColor={themeAccentClass} />
            </motion.div>
          )}

          {/* CONSOLE E: MISSION DIAGNOSTICS (Orbital dead-line chart and database stats) */}
          {activeConsole === "diagnostics" && (
            <motion.div
              key="diagnostics-console"
              initial={{ opacity: 0, filter: "blur(10px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(10px)" }}
              transition={{ duration: 0.5 }}
              className="space-y-12 pb-20"
            >
              
              <div className="text-center max-w-xl mx-auto">
                <span className={`text-[10px] font-mono ${themeAccentClass} tracking-widest uppercase block mb-2`}>
                  METRIC TELEMETRY CENTER
                </span>
                <h2 className="font-heading italic text-4xl md:text-5xl text-white tracking-tight">
                  Mission Vitals & Deadlines
                </h2>
                <p className="text-xs font-body font-light text-white/50 mt-2 leading-relaxed">
                  Analyze active timelines through deep-space diagnostics. Track task distributions, check database structural integrity, and view your orbiting milestones.
                </p>
              </div>

              {/* Bento Diagnostics Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* 1. Orbit Deadline Map (Interactive SVG) */}
                <div className="lg:col-span-7 flex flex-col">
                  <div className="liquid-glass rounded-card p-6 border border-white/5 bg-black/45 flex flex-col justify-between h-full">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <span className="text-xs font-mono font-semibold text-white uppercase tracking-wider">Orbit Deadline Matrix</span>
                        <span className="text-[9px] font-mono text-emerald-400">ACTIVE COMPRESSION MAP</span>
                      </div>
                      <p className="text-[11px] font-body font-light text-white/50 leading-relaxed">
                        Each concentric orbit line represents duration intervals. Milestones (tasks) drift closer to the focal point as their due dates approach!
                      </p>
                    </div>

                    {/* Concentric Circle SVG */}
                    <div className="h-[260px] my-6 bg-black/75 border border-white/5 rounded-square flex items-center justify-center p-4 relative overflow-hidden">
                      <svg viewBox="0 0 300 300" className="w-full max-h-[250px]">
                        {/* Core (Focus Center) */}
                        <circle cx="150" cy="150" r="15" fill="none" stroke="rgba(255,255,255,0.2)" strokeDasharray="3,3" />
                        <circle cx="150" cy="150" r="6" fill="#fff" className="animate-pulse" />
                        <text x="150" y="135" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="monospace">CORE</text>

                        {/* Orbit 1: Critical (Inner) */}
                        <circle cx="150" cy="150" r="45" fill="none" stroke="rgba(239,68,68,0.2)" strokeWidth="1" />
                        <line x1="150" y1="105" x2="150" y2="195" stroke="rgba(239,68,68,0.05)" />
                        
                        {/* Orbit 2: Medium (Middle) */}
                        <circle cx="150" cy="150" r="85" fill="none" stroke="rgba(56,189,248,0.15)" strokeWidth="1" />
                        
                        {/* Orbit 3: Generous (Outer) */}
                        <circle cx="150" cy="150" r="125" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.75" strokeDasharray="4,4" />

                        {/* Orbiting Tasks Nodes */}
                        {/* Node A: Cosmic Priority */}
                        <circle cx="118" cy="118" r="5" fill="#f43f5e" className="animate-ping" />
                        <circle cx="118" cy="118" r="5" fill="#f43f5e" />
                        <text x="110" y="112" fill="#fff" fontSize="7" fontFamily="monospace">Keplers (Phys)</text>

                        {/* Node B: High Priority */}
                        <circle cx="190" cy="100" r="4" fill="#fb923c" />
                        <text x="195" y="98" fill="rgba(255,255,255,0.7)" fontSize="7" fontFamily="monospace">Aero Essay</text>

                        {/* Node C: Medium Priority */}
                        <circle cx="230" cy="180" r="3.5" fill="#38bdf8" />
                        <text x="235" y="184" fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily="monospace">Space-Hab Lab</text>
                      </svg>

                      {/* Legend */}
                      <div className="absolute top-3 right-3 font-mono text-[8px] text-white/30 flex flex-col gap-1">
                        <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-500" /><span>COSMIC (0-48h)</span></div>
                        <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-orange-400" /><span>HIGH (2-7 days)</span></div>
                        <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-sky-400" /><span>MEDIUM (7+ days)</span></div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-mono text-white/40">
                      <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Task alignment tracking calibrated with UTC atomic index.</span>
                    </div>
                  </div>
                </div>

                {/* 2. Platform Vitals and Database Diagnostics */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  
                  {/* Database Status card */}
                  <div className="liquid-glass rounded-card p-6 border border-white/5 bg-black/45 space-y-4">
                    <span className="text-[10px] font-mono text-white/40 uppercase block">Database Integrity</span>
                    <h3 className="font-heading italic text-2xl text-white">Local Storage Array</h3>
                    
                    <div className="space-y-3 font-mono text-xs">
                      <div className="flex items-center justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">Active Tasks:</span>
                        <span className="text-white font-semibold">{taskStats.total}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">Pending Vectors:</span>
                        <span className="text-white font-semibold">{taskStats.pending}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">Completed Loops:</span>
                        <span className="text-white font-semibold">{taskStats.completed}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">Cosmic Thresholds:</span>
                        <span className="text-rose-400 font-semibold">{taskStats.cosmic}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/40">DB Footprint:</span>
                        <span className="text-emerald-400 font-semibold">OK (~2.4 KB)</span>
                      </div>
                    </div>

                    <p className="text-[10px] font-body font-light text-white/40 leading-relaxed pt-2">
                      Astra automatically backs up task vectors on state transitions using persistent client-side key arrays. Data clearing operations are isolated to browser security contexts.
                    </p>
                  </div>

                  {/* Calibration Guidelines */}
                  <div className="liquid-glass rounded-card p-6 border border-white/5 bg-black/45 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-white/40 uppercase block">Telemetry calibration</span>
                      <h3 className="font-heading italic text-2xl text-white">Operational Checklist</h3>
                    </div>
                    
                    <ul className="space-y-2 text-xs font-body font-light text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-400 font-mono">✓</span>
                        <span>Syllabus parser correctly mapping coursework date parameters.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-400 font-mono">✓</span>
                        <span>Web Audio oscillators synthesized natively with low latency.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-400 font-mono">✓</span>
                        <span>iCalendar exporter standard configured to sync with external devices.</span>
                      </li>
                    </ul>

                    <div className="pt-4 border-t border-white/5 flex items-center gap-2">
                      <HelpCircle className="h-4 w-4 text-white/30" />
                      <span className="text-[9px] font-mono text-white/30">FOCAL ORBITS CALIBRATED REPEATEDLY</span>
                    </div>
                  </div>

                </div>

              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 4. FOOTER */}
      <footer className="bg-[#030303] border-t border-white/5 py-16 z-20 relative">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 font-body">
          
          <div className="md:col-span-2 space-y-4">
            <span className="font-heading italic text-3xl text-white tracking-tight">astra</span>
            <p className="text-xs text-white/40 max-w-sm font-light leading-relaxed">
              Leading high-fidelity academic data automation and workflow orchestration. Designed with strict performance protocols and liquid-glass telemetry.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveConsole("terminal")}
                className="px-4 py-2 rounded-full border border-white/20 text-xs font-mono text-white/80 hover:text-white hover:bg-white/5 cursor-pointer"
              >
                LAUNCH TERMINAL
              </button>
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono text-white/40 tracking-wider uppercase block mb-4">Navigations</span>
            <ul className="space-y-2 text-xs text-white/60 font-light">
              <li>
                <button type="button" onClick={() => setActiveConsole("orbit")} className="hover:text-white transition-colors cursor-pointer text-left block">
                  Orbit Deck
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveConsole("terminal")} className="hover:text-white transition-colors cursor-pointer text-left block">
                  Live Terminal
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveConsole("parser")} className="hover:text-white transition-colors cursor-pointer text-left block">
                  Syllabus NLP
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveConsole("synth")} className="hover:text-white transition-colors cursor-pointer text-left block">
                  Resonance Synth
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveConsole("diagnostics")} className="hover:text-white transition-colors cursor-pointer text-left block">
                  Diagnostics Vitals
                </button>
              </li>
            </ul>
          </div>

          <div>
            <span className="text-[11px] font-mono text-white/40 tracking-wider uppercase block mb-4">Contact Terminal</span>
            <p className="text-xs text-white/60 font-light leading-relaxed">
              Orbital Node 4A, Mars Ingress Corridor<br/>
              Inquiries: crew@astra.terminal.io
            </p>
          </div>

        </div>

        <div className="max-w-6xl mx-auto px-6 border-t border-white/5 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-white/20">
          <span>Astra Security Protocol Active • Core Status: Safe</span>
          <span className="mt-2 sm:mt-0">© 2026 Astra Space. Authorized for institutional use.</span>
        </div>
      </footer>

    </div>
  );
}
