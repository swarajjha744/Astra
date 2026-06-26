/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Task, StudyRoom, ChatMessage } from "../types";
import { playSpaceGong } from "../utils/audio";
import { exportTasksToICS } from "../utils/ics";
import {
  Plus,
  Check,
  Trash2,
  Calendar,
  Clock,
  Users,
  Bell,
  Share2,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  MessageSquare,
  Sparkles,
  ArrowLeft,
  CheckSquare,
  AlertTriangle,
  Send
} from "lucide-react";

// Initial tasks for onboarding
const INITIAL_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Quantum Physics Problem Set 4",
    subject: "Physics",
    priority: "cosmic",
    dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0], // tomorrow
    status: "in_progress",
    pomodoros: 3
  },
  {
    id: "task-2",
    title: "Aero-Data Automation Systems Essay",
    subject: "Aerospace Eng",
    priority: "high",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    status: "todo",
    pomodoros: 5
  },
  {
    id: "task-3",
    title: "Space-Habitation Material Lab Report",
    subject: "Materials",
    priority: "medium",
    dueDate: new Date(Date.now() - 86400000).toISOString().split("T")[0], // yesterday
    status: "todo",
    pomodoros: 2
  }
];

const STUDY_CHAMBERS: StudyRoom[] = [
  {
    id: "room-1",
    name: "Quantum Mechanics Core",
    topic: "Wave-particle duality and Schrödinger equations",
    membersOnline: 4,
    activeUsers: ["Aria_Vela", "Leo_Orbit", "Sofia_Aeon", "Nova_Mars"]
  },
  {
    id: "room-2",
    name: "Aero-Automation Sync",
    topic: "Auto-telemetry streams and orbital automation",
    membersOnline: 3,
    activeUsers: ["Zeno_Apex", "Vela_Flow", "Aether_Pilot"]
  },
  {
    id: "room-3",
    name: "Cosmology & Deep Space",
    topic: "Dark energy indices and galactic expansion",
    membersOnline: 2,
    activeUsers: ["Galaxia_S", "Horizon_Line"]
  }
];

const CHAT_SIMULATION_RESPONSES = [
  "Just completed my reading summary! Feels great to check that off.",
  "Starting a 25-minute deep focus sprint. Let's sync clocks!",
  "Is anyone else working on the orbital mechanics problem? Equation 4 is kicking my butt.",
  "Make sure to stand up and stretch during the break!",
  "Astra's task dashboard is keepin me so organized today, wow.",
  "I'm updating my tasks. Synchronizing with the group!",
  "Phew, that was a solid study interval. Let's get a glass of water."
];

export default function StudentWorkspace({ onBackToLanding }: { onBackToLanding?: () => void }) {
  // Navigation
  const [activeTab, setActiveTab] = useState<"tasks" | "calendar" | "chambers">("tasks");

  // Core States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [rooms] = useState<StudyRoom[]>(STUDY_CHAMBERS);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  // Task Form State
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("medium");
  const [newDueDate, setNewDueDate] = useState("");
  const [newPomodoros, setNewPomodoros] = useState(1);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Push Notifications State
  const [pushPermission, setPushPermission] = useState<string>("default");
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "info" | "alert" }[]>([]);

  // Pomodoro State
  const [pomoTimeLeft, setPomoTimeLeft] = useState(1500); // 25 minutes
  const [pomoActive, setPomoActive] = useState(false);
  const [pomoMode, setPomoMode] = useState<"study" | "break">("study");
  const pomoTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Load from local storage
  useEffect(() => {
    const loadTasks = () => {
      const savedTasks = localStorage.getItem("astra_tasks");
      if (savedTasks) {
        try {
          setTasks(JSON.parse(savedTasks));
        } catch (e) {
          setTasks(INITIAL_TASKS);
        }
      } else {
        setTasks(INITIAL_TASKS);
        localStorage.setItem("astra_tasks", JSON.stringify(INITIAL_TASKS));
      }
    };

    loadTasks();

    window.addEventListener("astra-tasks-updated", loadTasks);

    if ("Notification" in window) {
      setPushPermission(Notification.permission);
    }

    return () => {
      window.removeEventListener("astra-tasks-updated", loadTasks);
    };
  }, []);

  // Save to local storage
  const saveTasks = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
    localStorage.setItem("astra_tasks", JSON.stringify(updatedTasks));
  };

  // Toast Queue manager
  const addToast = (message: string, type: "info" | "alert" = "info") => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Native push notifications
  const sendPushNotification = (title: string, body: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "/favicon.ico"
      });
    }
  };

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      setPushPermission(permission);
      if (permission === "granted") {
        addToast("OS Notification access authorized!", "info");
        sendPushNotification("Astra Authorized", "Your terminal is fully integrated.");
      } else {
        addToast("OS Notification authorization declined.", "alert");
      }
    } else {
      addToast("Browser does not support desktop notifications.", "alert");
    }
  };

  // Task Handlers
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSubject.trim() || !newDueDate) {
      addToast("Please complete all required fields.", "alert");
      return;
    }

    const newTask: Task = {
      id: "task-" + Date.now(),
      title: newTitle.trim(),
      subject: newSubject.trim(),
      priority: newPriority,
      dueDate: newDueDate,
      status: "todo",
      pomodoros: newPomodoros
    };

    const updated = [...tasks, newTask];
    saveTasks(updated);

    // Reset Form
    setNewTitle("");
    setNewSubject("");
    setNewPriority("medium");
    setNewDueDate("");
    setNewPomodoros(1);

    addToast(`Task "${newTask.title}" initialized successfully!`, "info");

    // Push notification schedule simulation
    if (pushPermission === "granted") {
      sendPushNotification(
        "Milestone Registered",
        `Task due on ${newTask.dueDate} successfully scheduled.`
      );
    }
  };

  const handleToggleStatus = (id: string) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        const nextStatus: Task["status"] =
          t.status === "todo" ? "in_progress" : t.status === "in_progress" ? "completed" : "todo";
        
        // Trigger alert if completed
        if (nextStatus === "completed") {
          addToast(`Task "${t.title}" finalized!`, "info");
          playSpaceGong(); // satisfying chime
        }
        return { ...t, status: nextStatus };
      }
      return t;
    });
    saveTasks(updated);
  };

  const handleDeleteTask = (id: string, name: string) => {
    const updated = tasks.filter((t) => t.id !== id);
    saveTasks(updated);
    addToast(`Purged task: "${name}"`, "info");
  };

  // iCal Export trigger
  const handleExportCalendar = () => {
    if (tasks.length === 0) {
      addToast("No scheduled vectors found to synchronize.", "alert");
      return;
    }
    exportTasksToICS(tasks);
    addToast("iCalendar sync stream exported! Check downloads.", "info");
  };

  // Calendar Logic
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Pomodoro Clock Core
  useEffect(() => {
    if (pomoActive) {
      pomoTimerRef.current = setInterval(() => {
        setPomoTimeLeft((prev) => {
          if (prev <= 1) {
            // Timer Finished!
            playSpaceGong();
            const nextMode = pomoMode === "study" ? "break" : "study";
            const nextTime = nextMode === "study" ? 1500 : 300;
            
            setPomoMode(nextMode);
            setPomoActive(false);

            const heading = nextMode === "study" ? "Study Block Initiated" : "Break Matrix Loaded";
            const desc = nextMode === "study" ? "Time to focus on academic objectives." : "Rest cycle active for 5 minutes.";

            addToast(heading, "info");
            sendPushNotification(heading, desc);

            // Add automated system log to chat if in a room
            if (activeRoomId) {
              setMessages((prevMsg) => [
                ...prevMsg,
                {
                  id: "sys-" + Date.now(),
                  sender: "SYSTEM",
                  text: `🚨 Pomodoro interval transition completed: Now in ${nextMode.toUpperCase()} mode.`,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  isSystem: true
                }
              ]);
            }

            return nextTime;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (pomoTimerRef.current) clearInterval(pomoTimerRef.current);
    }

    return () => {
      if (pomoTimerRef.current) clearInterval(pomoTimerRef.current);
    };
  }, [pomoActive, pomoMode, activeRoomId]);

  const handleTogglePomo = () => {
    setPomoActive(!pomoActive);
    playSpaceGong();
  };

  const handleResetPomo = () => {
    setPomoActive(false);
    setPomoTimeLeft(pomoMode === "study" ? 1500 : 300);
    playSpaceGong();
  };

  // Chat simulation engine
  useEffect(() => {
    if (!activeRoomId) return;

    // Load initial greeting and system message
    const room = rooms.find((r) => r.id === activeRoomId);
    setMessages([
      {
        id: "welcome-1",
        sender: "SYSTEM",
        text: `Connected to Chamber: ${room?.name}. Focus Topic: ${room?.topic}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSystem: true
      },
      {
        id: "welcome-2",
        sender: room?.activeUsers[0] || "Aria_Vela",
        text: `Hey! Welcome to our study orbit. Let's conquer some deadlines together!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    // Setup chat loop to simulate other users checking in
    const chatInterval = setInterval(() => {
      const randomUser = room?.activeUsers[Math.floor(Math.random() * (room?.activeUsers.length || 1))] || "Leo_Orbit";
      const randomText = CHAT_SIMULATION_RESPONSES[Math.floor(Math.random() * CHAT_SIMULATION_RESPONSES.length)];

      setMessages((prev) => [
        ...prev,
        {
          id: "sim-" + Date.now(),
          sender: randomUser,
          text: randomText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      addToast(`${randomUser} shared a message in the chamber.`, "info");
    }, 18000);

    return () => {
      clearInterval(chatInterval);
    };
  }, [activeRoomId]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: "user-" + Date.now(),
      sender: "You (Commander)",
      text: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatInput("");

    // Simulate reply after 1.5s
    setTimeout(() => {
      const responders = ["Aria_Vela", "Leo_Orbit", "Sofia_Aeon"];
      const responder = responders[Math.floor(Math.random() * responders.length)];
      
      setMessages((prev) => [
        ...prev,
        {
          id: "reply-" + Date.now(),
          sender: responder,
          text: `Roger that! Excellent focus. Let's keep charging forward.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1500);
  };

  const formatPomoTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Filtering & Sorting
  const filteredTasks = tasks.filter((task) => {
    if (filterStatus === "all") return true;
    return task.status === filterStatus;
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  // Proactive deadline tracker alerts (e.g., checks on load for overdue or near due)
  useEffect(() => {
    if (tasks.length === 0) return;
    const nowStr = new Date().toISOString().split("T")[0];
    const overdueCount = tasks.filter((t) => t.status !== "completed" && t.dueDate < nowStr).length;
    const dueTodayCount = tasks.filter((t) => t.status !== "completed" && t.dueDate === nowStr).length;

    if (overdueCount > 0) {
      setTimeout(() => {
        addToast(`Attention: You have ${overdueCount} overdue study milestones! Check tasks.`, "alert");
      }, 1500);
    }
    if (dueTodayCount > 0) {
      setTimeout(() => {
        addToast(`Milestone alert: ${dueTodayCount} tasks are due before midnight today!`, "info");
      }, 2500);
    }
  }, [tasks.length]);

  return (
    <div className="relative min-h-screen bg-black text-white/90 font-body select-none">
      {/* Background Starry Ambiance */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(14,165,233,0.08),rgba(0,0,0,0))] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(168,85,247,0.03),rgba(0,0,0,0))] pointer-events-none z-0" />

      {/* Floating Notification Toasts */}
      <div className="fixed top-24 right-6 z-50 flex flex-col gap-3 w-80 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-xl border backdrop-blur-md animate-[slideIn_0.3s_ease-out] ${
              toast.type === "alert"
                ? "bg-rose-950/85 border-rose-500/30 text-rose-200"
                : "bg-slate-950/85 border-sky-500/30 text-sky-200"
            }`}
          >
            {toast.type === "alert" ? (
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
            ) : (
              <Sparkles className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 text-xs leading-normal">
              <span className="font-semibold block uppercase tracking-wider mb-0.5">
                {toast.type === "alert" ? "SYSTEM ALERT" : "TELEMETRY UPDATE"}
              </span>
              {toast.message}
            </div>
          </div>
        ))}
      </div>

      {/* Workspace Wrapper */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col min-h-screen">
        
        {/* Header Console */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
          <div className="flex items-center gap-4">
            {onBackToLanding && (
              <button
                onClick={onBackToLanding}
                className="p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-colors cursor-pointer"
                title="Return to Earth Landing"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  ASTRA WORKSPACE v1.4
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <h1 className="font-heading italic text-3xl md:text-4xl text-white tracking-tight mt-1">
                Student Automation Terminal
              </h1>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-3">
            {/* Notification Permission Toggle */}
            <button
              onClick={requestNotificationPermission}
              className={`px-4 py-2 rounded-full border text-xs font-mono flex items-center gap-2 transition-all cursor-pointer ${
                pushPermission === "granted"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-white/5 hover:bg-white/10 text-white/80 border-white/10"
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              <span>
                {pushPermission === "granted" ? "DESKTOP ALERTS: ACTIVE" : "ENABLE PUSH ALERTS"}
              </span>
            </button>

            {/* iCal Export */}
            <button
              onClick={handleExportCalendar}
              className="px-4 py-2 rounded-full bg-white text-black font-semibold text-xs font-mono flex items-center gap-2 hover:bg-white/90 transition-all cursor-pointer shadow-md"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>SYNC CALENDAR (.ICS)</span>
            </button>
          </div>
        </header>

        {/* Tab Selector Buttons */}
        <div className="flex gap-1.5 p-1 rounded-full bg-white/[0.02] border border-white/5 self-center md:self-start mb-8">
          <button
            onClick={() => setActiveTab("tasks")}
            className={`px-6 py-2 rounded-full text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "tasks" ? "bg-white text-black font-bold shadow-md" : "text-white/60 hover:text-white"
            }`}
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span>TASKS & VECTORS</span>
          </button>
          <button
            onClick={() => setActiveTab("calendar")}
            className={`px-6 py-2 rounded-full text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "calendar" ? "bg-white text-black font-bold shadow-md" : "text-white/60 hover:text-white"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>ORBITAL MATRIX</span>
          </button>
          <button
            onClick={() => setActiveTab("chambers")}
            className={`px-6 py-2 rounded-full text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "chambers" ? "bg-white text-black font-bold shadow-md" : "text-white/60 hover:text-white"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>STUDY CHAMBERS</span>
          </button>
        </div>

        {/* Content Layout */}
        <main className="flex-1 z-10">
          
          {/* TAB 1: TASKS & VECTORS */}
          {activeTab === "tasks" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Task Creation Form Card */}
              <div className="lg:col-span-1">
                <div className="liquid-glass rounded-card p-6 border border-white/5 sticky top-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Sparkles className="h-5 w-5 text-sky-400" />
                    <h3 className="font-heading italic text-2xl text-white">Initialize Vector</h3>
                  </div>

                  <form onSubmit={handleAddTask} className="space-y-4 font-body">
                    <div>
                      <label className="block text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1.5">
                        Assignment / Milestone Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Aerodynamics Lab Report"
                        className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-sm focus:outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1.5">
                        Subject / Domain *
                      </label>
                      <input
                        type="text"
                        required
                        value={newSubject}
                        onChange={(e) => setNewSubject(e.target.value)}
                        placeholder="e.g. Physics, Calculus"
                        className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-sm focus:outline-none focus:border-sky-500/50"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1.5">
                          Priority Star
                        </label>
                        <select
                          value={newPriority}
                          onChange={(e) => setNewPriority(e.target.value as Task["priority"])}
                          className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-sm focus:outline-none focus:border-sky-500/50"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="cosmic">🚀 Cosmic</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1.5">
                          Est. Pomodoros
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={newPomodoros}
                          onChange={(e) => setNewPomodoros(parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-sm focus:outline-none focus:border-sky-500/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1.5">
                        Milestone Deadline *
                      </label>
                      <input
                        type="date"
                        required
                        value={newDueDate}
                        onChange={(e) => setNewDueDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-sm focus:outline-none focus:border-sky-500/50 font-mono"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 mt-4 text-xs font-mono font-semibold tracking-wider rounded-xl bg-white text-black hover:bg-white/90 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-md uppercase"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Deploy Vector</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Task List Section */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Filters */}
                <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-white/[0.01] border border-white/5">
                  <span className="text-xs font-mono text-white/40 tracking-wider uppercase">Filter Vectors:</span>
                  <div className="flex gap-1.5">
                    {["all", "todo", "in_progress", "completed"].map((st) => (
                      <button
                        key={st}
                        onClick={() => setFilterStatus(st)}
                        className={`px-3.5 py-1.5 rounded-full text-[10px] font-mono transition-all cursor-pointer ${
                          filterStatus === st
                            ? "bg-white text-black font-semibold"
                            : "text-white/60 hover:text-white bg-white/5"
                        }`}
                      >
                        {st.replace("_", " ").toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tasks Stack */}
                {filteredTasks.length === 0 ? (
                  <div className="liquid-glass rounded-card p-12 text-center border border-dashed border-white/10">
                    <Check className="h-8 w-8 text-white/20 mx-auto mb-3" />
                    <h4 className="text-white/80 font-heading italic text-2xl mb-1">Orbit Safe</h4>
                    <p className="text-xs font-body font-light text-white/40 max-w-sm mx-auto">
                      All registered vectors completed or no active parameters fit this search filter. Deploy a new task vector to start telemetry tracking.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredTasks.map((task) => {
                      const isOverdue = task.status !== "completed" && task.dueDate < new Date().toISOString().split("T")[0];
                      return (
                        <div
                          key={task.id}
                          className={`liquid-glass rounded-card p-5 border transition-all duration-200 hover:bg-white/[0.01] ${
                            task.status === "completed"
                              ? "border-emerald-500/20 bg-emerald-950/[0.01]"
                              : isOverdue
                              ? "border-rose-500/20 bg-rose-950/[0.02]"
                              : "border-white/5"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3.5">
                              {/* Status Checkbox */}
                              <button
                                onClick={() => handleToggleStatus(task.id)}
                                className={`mt-1 h-5 w-5 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                                  task.status === "completed"
                                    ? "bg-emerald-500 border-emerald-400 text-black"
                                    : "border-white/20 hover:border-sky-400 bg-white/5"
                                }`}
                              >
                                {task.status === "completed" && <Check className="h-3 w-3 stroke-[3]" />}
                              </button>

                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[10px] font-mono bg-white/5 text-white/60 border border-white/5 px-2 py-0.5 rounded-full">
                                    {task.subject}
                                  </span>
                                  {task.priority === "cosmic" && (
                                    <span className="text-[9px] font-mono bg-sky-500/15 text-sky-400 border border-sky-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold animate-pulse">
                                      🚀 COSMIC PRIORITY
                                    </span>
                                  )}
                                  {task.priority === "high" && (
                                    <span className="text-[9px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full uppercase">
                                      HIGH
                                    </span>
                                  )}
                                </div>

                                <h4
                                  className={`text-lg font-body font-medium tracking-tight mt-1.5 ${
                                    task.status === "completed"
                                      ? "text-white/45 line-through decoration-white/20"
                                      : "text-white"
                                  }`}
                                >
                                  {task.title}
                                </h4>

                                <div className="flex items-center gap-4 mt-3 text-xs font-mono text-white/40">
                                  <span className="flex items-center gap-1.5">
                                    <Calendar className="h-3.5 w-3.5" />
                                    <span className={isOverdue ? "text-rose-400 font-bold" : "text-white/60"}>
                                      Due: {task.dueDate} {isOverdue && "(OVERDUE)"}
                                    </span>
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5" />
                                    <span>{task.pomodoros} POMO UNIT(S)</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => handleDeleteTask(task.id, task.title)}
                              className="p-2 rounded-full hover:bg-white/5 text-white/30 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Decommission vector"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: ORBITAL MATRIX (Calendar View) */}
          {activeTab === "calendar" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4 px-2">
                <div>
                  <h3 className="font-heading italic text-3xl text-white">Orbital Calendar Matrix</h3>
                  <p className="text-xs font-body font-light text-white/40 mt-1">
                    Your scheduled task deadlines integrated dynamically across current month.
                  </p>
                </div>
                <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-mono">
                  {monthNames[currentMonth]} {currentYear}
                </div>
              </div>

              {/* Grid Calendar Layout */}
              <div className="liquid-glass rounded-card overflow-hidden border border-white/5 shadow-2xl">
                {/* Days of Week */}
                <div className="grid grid-cols-7 bg-white/[0.02] border-b border-white/5 text-center py-3">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <span key={day} className="text-xs font-mono text-white/55 font-semibold tracking-wider">
                      {day.toUpperCase()}
                    </span>
                  ))}
                </div>

                {/* Calendar Cells */}
                <div className="grid grid-cols-7 auto-rows-[100px] md:auto-rows-[120px] bg-black/40">
                  {/* Pre-month spacers */}
                  {Array.from({ length: firstDayIndex }).map((_, i) => (
                    <div key={`spacer-${i}`} className="border-r border-b border-white/5 opacity-20 bg-white/[0.005]" />
                  ))}

                  {/* Day cells */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const dayNum = i + 1;
                    const cellDateStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, "0")}-${dayNum.toString().padStart(2, "0")}`;
                    
                    // Filter tasks for this day
                    const tasksForDay = tasks.filter((t) => t.dueDate === cellDateStr);
                    const isToday = today.getDate() === dayNum && today.getMonth() === currentMonth;

                    return (
                      <div
                        key={`day-${dayNum}`}
                        className={`p-2 border-r border-b border-white/5 flex flex-col justify-between transition-colors hover:bg-white/[0.01] ${
                          isToday ? "bg-sky-950/20 ring-1 ring-sky-500/20" : ""
                        }`}
                      >
                        <span className={`text-[11px] font-mono ${
                          isToday ? "text-sky-400 font-extrabold" : "text-white/40"
                        }`}>
                          {dayNum} {isToday && "(TODAY)"}
                        </span>

                        <div className="flex-1 overflow-y-auto space-y-1 mt-1.5 scrollbar-thin">
                          {tasksForDay.map((t) => (
                            <div
                              key={t.id}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-body font-medium truncate ${
                                t.status === "completed"
                                  ? "bg-emerald-950/50 text-emerald-300 border border-emerald-500/10"
                                  : t.priority === "cosmic"
                                  ? "bg-sky-500/20 text-sky-200 border border-sky-500/30 font-semibold animate-pulse"
                                  : "bg-slate-900/80 text-white/80 border border-white/5"
                              }`}
                              title={`${t.subject}: ${t.title}`}
                            >
                              • {t.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between p-5 rounded-xl bg-white/[0.01] border border-white/5 gap-4">
                <div className="flex items-center gap-3">
                  <Share2 className="h-5 w-5 text-sky-400 shrink-0" />
                  <span className="text-xs font-body font-light text-white/60 leading-normal max-w-md">
                    Automated calendar sync: Synchronize these dates into Google Calendar by exporting ASTRA tasks to your device standard calendar format.
                  </span>
                </div>
                <button
                  onClick={handleExportCalendar}
                  className="px-5 py-2 rounded-full border border-white/20 text-xs font-mono text-white hover:bg-white hover:text-black transition-all cursor-pointer whitespace-nowrap"
                >
                  EXPORT ACTIVE VECTORS
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: STUDY CHAMBERS (Collaborative Study Rooms) */}
          {activeTab === "chambers" && (
            <div>
              {!activeRoomId ? (
                // Chambers List View
                <div className="space-y-6">
                  <div className="px-2">
                    <h3 className="font-heading italic text-3xl text-white">Active Study Chambers</h3>
                    <p className="text-xs font-body font-light text-white/40 mt-1">
                      Join collaborative synchronized focus nodes with students around the globe.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {rooms.map((room) => (
                      <div
                        key={room.id}
                        className="liquid-glass rounded-card p-6 flex flex-col justify-between min-h-[220px] hover:bg-white/[0.015] transition-all duration-300"
                      >
                        <div>
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-[10px] font-mono text-purple-400 tracking-wider block">
                              ORBIT CAPABLE
                            </span>
                            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" />
                              {room.membersOnline} ONLINE
                            </span>
                          </div>
                          <h4 className="font-heading italic text-2xl text-white tracking-tight">
                            {room.name}
                          </h4>
                          <p className="text-xs font-body font-light text-white/55 leading-relaxed mt-2.5">
                            Focus: {room.topic}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setActiveRoomId(room.id);
                            playSpaceGong();
                          }}
                          className="w-full py-2 mt-6 text-xs font-mono rounded-xl bg-white/5 hover:bg-white text-white hover:text-black border border-white/10 transition-all duration-150 uppercase tracking-wider cursor-pointer"
                        >
                          Connect Orbit
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                // Active Room Interface
                (() => {
                  const currentRoom = rooms.find((r) => r.id === activeRoomId);
                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Left: Pomodoro clock & Members */}
                      <div className="lg:col-span-1 space-y-6">
                        {/* Pomodoro Timer Console */}
                        <div className="liquid-glass rounded-card p-6 border border-white/5 text-center">
                          <span className="text-[10px] font-mono text-white/40 tracking-widest uppercase block mb-2">
                            SYNCHRONIZED FOCUS CLOCK
                          </span>
                          
                          <div className="mb-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider ${
                              pomoMode === "study"
                                ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            }`}>
                              {pomoMode === "study" ? "Deep Focus Orbit" : "Decay / Rest Loop"}
                            </span>
                          </div>

                          <div className="font-heading italic text-6xl md:text-7xl text-white tracking-tight my-4 tabular-nums">
                            {formatPomoTime(pomoTimeLeft)}
                          </div>

                          {/* Control row */}
                          <div className="flex items-center justify-center gap-3 mt-6">
                            <button
                              onClick={handleTogglePomo}
                              className={`p-3 rounded-full transition-all cursor-pointer ${
                                pomoActive
                                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20"
                                  : "bg-white text-black hover:bg-white/90"
                              }`}
                              title={pomoActive ? "Pause clock" : "Initiate sprint"}
                            >
                              {pomoActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                            </button>
                            
                            <button
                              onClick={handleResetPomo}
                              className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all cursor-pointer"
                              title="Reset matrix"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] font-mono text-white/40">
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Telemetry synthesized space chimes enabled</span>
                          </div>
                        </div>

                        {/* Crew / Room Members */}
                        <div className="liquid-glass rounded-card p-6 border border-white/5">
                          <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                            <span className="text-xs font-mono text-white/40 uppercase">ACTIVE CREW</span>
                            <span className="text-xs font-mono text-sky-400 font-bold">
                              {(currentRoom?.membersOnline || 0) + 1} DIRECT
                            </span>
                          </div>
                          <div className="space-y-3 font-body text-sm">
                            <div className="flex items-center gap-2.5">
                              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="font-medium text-white">You (Commander)</span>
                              <span className="text-[10px] font-mono text-white/30 ml-auto bg-white/5 px-2 py-0.5 rounded">
                                ACTIVE
                              </span>
                            </div>
                            {currentRoom?.activeUsers.map((user, idx) => (
                              <div key={user} className="flex items-center gap-2.5 text-white/70">
                                <span className="h-2 w-2 rounded-full bg-emerald-500/80" />
                                <span>{user}</span>
                                <span className="text-[10px] font-mono text-white/30 ml-auto">
                                  {idx === 0 ? "STUDYING" : idx === 1 ? "FOCUSING" : "IDLE"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Back out button */}
                        <button
                          onClick={() => setActiveRoomId(null)}
                          className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer uppercase"
                        >
                          Disconnect Chamber
                        </button>
                      </div>

                      {/* Right: Chamber Chat Feed */}
                      <div className="lg:col-span-2">
                        <div className="liquid-glass rounded-card border border-white/5 flex flex-col h-[520px]">
                          {/* Chat Header */}
                          <div className="p-4 bg-white/[0.01] border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <MessageSquare className="h-4 w-4 text-sky-400" />
                              <div>
                                <h4 className="text-sm font-semibold text-white">{currentRoom?.name} Chat Feed</h4>
                                <span className="text-[10px] font-mono text-white/40">Telemetry synchronization terminal</span>
                              </div>
                            </div>
                          </div>

                          {/* Chat messages stream */}
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                            {messages.map((msg) => {
                              if (msg.isSystem) {
                                return (
                                  <div
                                    key={msg.id}
                                    className="p-3 rounded-lg bg-white/[0.01] border border-white/5 text-center text-[11px] font-mono text-white/50"
                                  >
                                    {msg.text}
                                  </div>
                                );
                              }

                              const isMe = msg.sender.includes("You");

                              return (
                                <div
                                  key={msg.id}
                                  className={`flex flex-col max-w-[85%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
                                >
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <span className="text-[11px] font-mono text-white/40">{msg.sender}</span>
                                    <span className="text-[9px] font-mono text-white/20">{msg.timestamp}</span>
                                  </div>
                                  <div className={`p-3 rounded-2xl text-xs font-body leading-relaxed ${
                                    isMe
                                      ? "bg-white text-black rounded-tr-none font-medium"
                                      : "bg-white/[0.03] text-white/90 border border-white/5 rounded-tl-none"
                                  }`}>
                                    {msg.text}
                                  </div>
                                </div>
                              );
                            })}
                            <div ref={chatEndRef} />
                          </div>

                          {/* Chat Input Console */}
                          <form onSubmit={handleSendChat} className="p-4 bg-black/60 border-t border-white/5 flex gap-3">
                            <input
                              type="text"
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              placeholder="Message study crew..."
                              className="flex-1 px-4 py-2.5 rounded-xl bg-black/80 border border-white/10 text-white text-xs focus:outline-none focus:border-sky-500/50"
                            />
                            <button
                              type="submit"
                              className="p-2.5 rounded-xl bg-white text-black hover:bg-white/95 transition-all cursor-pointer shrink-0"
                            >
                              <Send className="h-4 w-4" />
                            </button>
                          </form>
                        </div>
                      </div>

                    </div>
                  );
                })()
              )}
            </div>
          )}

        </main>

        {/* Footer Console */}
        <footer className="mt-16 pt-6 border-t border-white/5 text-center text-xs font-mono text-white/20 pb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>Astra Security Protocol Active • Terminal Inbound Ready</span>
          <span>© 2026 Astra Workspace. All rights reserved.</span>
        </footer>

      </div>
    </div>
  );
}
