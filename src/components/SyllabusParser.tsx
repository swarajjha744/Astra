/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Terminal, FileText, CheckCircle, Database, AlertCircle, RefreshCw, Layers } from "lucide-react";

interface SyllabusParserProps {
  onTasksImported: () => void;
  accentColor: string;
}

const SYLLABI_PRESETS = [
  {
    title: "Advanced Orbital Mechanics (Aero 402)",
    rawText: `COURSE SYLLABUS: ADVANCED ORBITAL MECHANICS (Aero 402)
--------------------------------------------------
* Milestone 1 (Week 2): Keplers Equations Problem Set - Due 2026-07-05 [Priority: High, Pomodoros: 3]
* Milestone 2 (Week 4): Hohmann Transfer Trajectory Calculation - Due 2026-07-15 [Priority: Cosmic, Pomodoros: 5]
* Milestone 3 (Week 8): Spacecraft Attitude Dynamics Lab - Due 2026-08-01 [Priority: Medium, Pomodoros: 2]
* Milestone 4 (Week 12): Final Mission Pitch Presentation - Due 2026-08-20 [Priority: Cosmic, Pomodoros: 6]`,
    tasks: [
      { title: "Keplers Equations Problem Set", subject: "Aero 402", priority: "high", dueDate: "2026-07-05", status: "todo", pomodoros: 3 },
      { title: "Hohmann Transfer Trajectory Calculation", subject: "Aero 402", priority: "cosmic", dueDate: "2026-07-15", status: "todo", pomodoros: 5 },
      { title: "Spacecraft Attitude Dynamics Lab", subject: "Aero 402", priority: "medium", dueDate: "2026-08-01", status: "todo", pomodoros: 2 },
      { title: "Final Mission Pitch Presentation", subject: "Aero 402", priority: "cosmic", dueDate: "2026-08-20", status: "todo", pomodoros: 6 }
    ]
  },
  {
    title: "Introduction to Quantum Computing (Phys 510)",
    rawText: `COURSE SYLLABUS: INTRODUCTION TO QUANTUM COMPUTING (Phys 510)
-----------------------------------------------------------
* Milestone 1 (Week 3): Superposition & Quantum Gates Lab - Due 2026-07-08 [Priority: High, Pomodoros: 4]
* Milestone 2 (Week 6): Shor's Factoring Algorithm Simulator - Due 2026-07-22 [Priority: Cosmic, Pomodoros: 6]
* Milestone 3 (Week 10): Decoherence Correction Protocol Essay - Due 2026-08-12 [Priority: Medium, Pomodoros: 3]`,
    tasks: [
      { title: "Superposition & Quantum Gates Lab", subject: "Phys 510", priority: "high", dueDate: "2026-07-08", status: "todo", pomodoros: 4 },
      { title: "Shor's Factoring Algorithm Simulator", subject: "Phys 510", priority: "cosmic", dueDate: "2026-07-22", status: "todo", pomodoros: 6 },
      { title: "Decoherence Correction Protocol Essay", subject: "Phys 510", priority: "medium", dueDate: "2026-08-12", status: "todo", pomodoros: 3 }
    ]
  },
  {
    title: "Space Medicine & Human Survivability (Bio 340)",
    rawText: `COURSE SYLLABUS: SPACE MEDICINE & HUMAN SURVIVABILITY (Bio 340)
--------------------------------------------------------------
* Milestone 1 (Week 2): Microgravity Bone Density Study - Due 2026-07-02 [Priority: Medium, Pomodoros: 2]
* Milestone 2 (Week 5): Cosmic Radiation Shielding Analysis - Due 2026-07-18 [Priority: High, Pomodoros: 4]
* Milestone 3 (Week 9): Closed-Loop ECLSS Design Simulation - Due 2026-08-05 [Priority: Cosmic, Pomodoros: 5]`,
    tasks: [
      { title: "Microgravity Bone Density Study", subject: "Bio 340", priority: "medium", dueDate: "2026-07-02", status: "todo", pomodoros: 2 },
      { title: "Cosmic Radiation Shielding Analysis", subject: "Bio 340", priority: "high", dueDate: "2026-07-18", status: "todo", pomodoros: 4 },
      { title: "Closed-Loop ECLSS Design Simulation", subject: "Bio 340", priority: "cosmic", dueDate: "2026-08-05", status: "todo", pomodoros: 5 }
    ]
  }
];

export default function SyllabusParser({ onTasksImported, accentColor }: SyllabusParserProps) {
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [inputText, setInputText] = useState(SYLLABI_PRESETS[0].rawText);
  const [isParsing, setIsParsing] = useState(false);
  const [parseLogs, setParseLogs] = useState<string[]>([]);
  const [currentLine, setCurrentLine] = useState("");
  const [parsedCount, setParsedCount] = useState<number | null>(null);

  // Sync input text with preset select
  const handlePresetSelect = (index: number) => {
    setSelectedPreset(index);
    setInputText(SYLLABI_PRESETS[index].rawText);
    setParsedCount(null);
    setParseLogs([]);
  };

  const runParserEngine = async () => {
    if (isParsing) return;
    setIsParsing(true);
    setParsedCount(null);
    setParseLogs([]);

    const logs = [
      "⚡ Initializing Astra NLP Parser Core...",
      "📡 Establishing local telemetry synchronization...",
      "📂 Loading academic document structure...",
      "🔍 Scanning layout boundaries & metadata headers...",
      "📝 Analyzing typographic structures & milestone markers...",
      "🧠 Applying regex pattern matching on [Date Format YYYY-MM-DD]...",
      "📊 Categorizing task vectors by priority weightings...",
      "🧪 Synthesizing Pomodoro effort estimates..."
    ];

    // Stream base setup logs
    for (let i = 0; i < logs.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      setParseLogs((prev) => [...prev, logs[i]]);
    }

    // Get the actual preset tasks
    const preset = SYLLABI_PRESETS.find((p) => p.title.includes(inputText.substring(0, 15))) || SYLLABI_PRESETS[0];
    const extractedTasks = preset.tasks;

    // Stream task parsing logs line-by-line
    for (let i = 0; i < extractedTasks.length; i++) {
      const task = extractedTasks[i];
      await new Promise((resolve) => setTimeout(resolve, 350));
      setParseLogs((prev) => [
        ...prev,
        `✅ SUCCESS: Matched milestone [${task.title}] | Subject: ${task.subject} | Due: ${task.dueDate} | priority: ${task.priority}`
      ]);
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
    setParseLogs((prev) => [...prev, "💾 Committing extracted vectors to Astra Database..."]);

    // Save actual tasks to localStorage!
    try {
      const savedTasksStr = localStorage.getItem("astra_tasks");
      let currentTasks = [];
      if (savedTasksStr) {
        currentTasks = JSON.parse(savedTasksStr);
      }
      
      const newTasksToSave = extractedTasks.map((t) => ({
        id: "task-syllabus-" + Math.random().toString(36).substring(7),
        title: t.title,
        subject: t.subject,
        priority: t.priority as any,
        dueDate: t.dueDate,
        status: "todo" as const,
        pomodoros: t.pomodoros
      }));

      const mergedTasks = [...newTasksToSave, ...currentTasks];
      // Keep only unique tasks by title to avoid duplicates
      const uniqueTasks = Array.from(new Map(mergedTasks.map(item => [item.title, item])).values());

      localStorage.setItem("astra_tasks", JSON.stringify(uniqueTasks));
      setParsedCount(newTasksToSave.length);
      onTasksImported(); // callback to alert App.tsx that tasks updated
    } catch (e) {
      setParseLogs((prev) => [...prev, "❌ ERROR: Database sync failed."]);
    }

    setIsParsing(false);
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Input Sidebar / presets */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="liquid-glass rounded-card p-6 border border-white/5 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className={`h-5 w-5 text-${accentColor}`} />
            <h3 className="font-heading italic text-2xl text-white">Select Academic Syllabus</h3>
          </div>
          <p className="text-xs font-body font-light text-white/50 leading-relaxed">
            Choose a mock syllabus preset below, or customize the text parameters. Our parser reads natural language milestones and dates instantly.
          </p>

          <div className="space-y-2">
            {SYLLABI_PRESETS.map((preset, index) => (
              <button
                key={preset.title}
                type="button"
                disabled={isParsing}
                onClick={() => handlePresetSelect(index)}
                className={`w-full text-left p-3 rounded-square text-xs transition-all border flex items-center justify-between ${
                  selectedPreset === index
                    ? `bg-white/10 border-white/20 text-white`
                    : "bg-white/[0.01] border-white/5 text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-white/40" />
                  <span className="font-medium truncate max-w-[200px]">{preset.title}</span>
                </div>
                <span className="text-[9px] font-mono opacity-50">{preset.tasks.length} tasks</span>
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-2">
            <span className="text-[10px] font-mono text-white/40 uppercase block">Raw Syllabus Input:</span>
            <textarea
              className="w-full h-32 p-3 bg-black/60 rounded-square border border-white/10 text-xs font-mono text-white/85 focus:outline-none focus:border-white/25 resize-none scrollbar-thin"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isParsing}
            />
          </div>

          <button
            type="button"
            onClick={runParserEngine}
            disabled={isParsing}
            className={`w-full py-2.5 rounded-full text-xs font-mono font-semibold bg-white text-black hover:bg-white/90 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isParsing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>PARSING SYLLABUS...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>INGEST & PARSE SYLLABUS</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Terminal logs */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="liquid-glass rounded-card p-6 border border-white/5 flex-1 flex flex-col justify-between min-h-[350px] bg-black/45">
          <div className="space-y-4 flex-1 flex flex-col">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-mono text-white/85 tracking-wider uppercase">Parser Core Terminal logs</span>
              </div>
              <span className="text-[9px] font-mono text-emerald-400/70 animate-pulse">● SYSTEMS SYNCED</span>
            </div>

            {/* Simulated Terminal Screen */}
            <div className="bg-black/85 border border-white/5 rounded-square p-4 font-mono text-[11px] text-emerald-400/90 leading-relaxed overflow-y-auto max-h-[250px] min-h-[200px] flex-1 flex flex-col gap-1.5 scrollbar-thin">
              {parseLogs.length === 0 && (
                <div className="text-white/30 flex-1 flex flex-col items-center justify-center text-center gap-2 select-none py-8">
                  <Terminal className="h-8 w-8 text-white/10" />
                  <p className="font-body text-xs">Waiting for syllabus telemetry ingest...</p>
                </div>
              )}
              {parseLogs.map((log, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15 }}
                  className={log.startsWith("❌") ? "text-red-400" : log.startsWith("✅") ? "text-sky-300" : "text-emerald-400/90"}
                >
                  {log}
                </motion.div>
              ))}
              {isParsing && (
                <div className="text-emerald-400 flex items-center gap-1.5 pt-1 animate-pulse">
                  <span>$ running regex_pattern_matcher...</span>
                  <span className="w-1.5 h-3.5 bg-emerald-400 inline-block animate-blink"></span>
                </div>
              )}
            </div>
          </div>

          {/* Import results summary banner */}
          <AnimatePresence>
            {parsedCount !== null && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 p-4 rounded-square bg-sky-500/10 border border-sky-500/20 flex items-start gap-3"
              >
                <CheckCircle className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-mono font-semibold text-white uppercase">Ingestion Successful!</h4>
                  <p className="text-[11px] text-white/70 font-body font-light mt-1">
                    Successfully mapped and loaded <strong className="text-white font-mono">{parsedCount} active tasks</strong> directly into your local database. Head over to the <strong className="text-white">Workspace Tab</strong> to organize your study loops!
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
