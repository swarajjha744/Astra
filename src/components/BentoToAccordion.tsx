/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { FeatureItem } from "../types";
import { Clock, Calendar, Users, Bell, ArrowRight, Zap, Target } from "lucide-react";

const FEATURES_DATA: FeatureItem[] = [
  {
    id: 0,
    title: "Quantum Task Engine",
    subtitle: "Autonomous planning",
    description: "A highly resilient state-driven scheduler designed to sequence academic milestones. Categorize tasks by cosmic priority, track study sessions, and preserve progression across refresh boundaries.",
    badge: "Core Engine",
    stats: "2.4 Million Tasks Tracked",
    tags: ["State Persistence", "Priority Alignment", "Pomodoro Clock"]
  },
  {
    id: 1,
    title: "Solar Calendar Sync",
    subtitle: "Fluid time coordination",
    description: "Sync your deadlines with standard iCalendar protocol. Instantly generate and download .ics files to integrate your personal academic schedule into Google Calendar, Apple Calendar, or Outlook.",
    badge: "Zero-Latency",
    stats: "100% Platform Compatible",
    tags: ["iCal Protocol", "Google Calendar Sync", "Zero-Dependency"]
  },
  {
    id: 2,
    title: "Cosmic Study Chambers",
    subtitle: "Real-time sync orbits",
    description: "Establish study groups with classmates. Synchronize a common Pomodoro loop and engage in a high-fidelity collaborative work environment with simulated live peer interactions.",
    badge: "Multiplayer",
    stats: "4,200 Active Chambers",
    tags: ["Shared Clock", "Interactive Feeds", "Study Streaks"]
  },
  {
    id: 3,
    title: "Atmospheric Deadline Alerts",
    subtitle: "Resilient push-alerts",
    description: "Equipped with instant notification telemetry. Grant push alert authorization to receive proactive warnings about critical study milestones and exam deadlines.",
    badge: "Milestone Alerting",
    stats: "< 15ms Push Dispatch",
    tags: ["Push Notifications", "In-App Alerts", "Browser Telemetry"]
  }
];

interface BentoToAccordionProps {
  onSelectFeature?: (id: number) => void;
}

export default function BentoToAccordion({ onSelectFeature }: BentoToAccordionProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const getIcon = (id: number, sizeClass = "h-5 w-5") => {
    switch (id) {
      case 0: return <Clock className={sizeClass} />;
      case 1: return <Calendar className={sizeClass} />;
      case 2: return <Users className={sizeClass} />;
      case 3: return <Bell className={sizeClass} />;
      default: return <Zap className={sizeClass} />;
    }
  };

  const handleInteraction = (id: number) => {
    setActiveIndex(id);
    if (onSelectFeature) {
      onSelectFeature(id);
    }
  };

  return (
    <div className="w-full">
      {/* Mobile Accordion View */}
      <div className="block md:hidden space-y-4">
        {FEATURES_DATA.map((item) => {
          const isOpen = activeIndex === item.id;
          return (
            <div
              key={item.id}
              className={`liquid-glass rounded-card overflow-hidden transition-all duration-300 ${
                isOpen ? "bg-white/[0.03] shadow-lg shadow-black/20" : "bg-white/[0.005]"
              }`}
            >
              <button
                type="button"
                onClick={() => handleInteraction(item.id)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-square transition-all duration-300 ${
                    isOpen ? "bg-white text-black" : "bg-white/5 text-white"
                  }`}>
                    {getIcon(item.id)}
                  </div>
                  <div>
                    <span className="text-xs font-mono tracking-wider uppercase text-white/40 block">
                      {item.subtitle}
                    </span>
                    <h4 className="font-heading italic text-2xl text-white tracking-tight">
                      {item.title}
                    </h4>
                  </div>
                </div>
                <div className={`transition-transform duration-300 ${isOpen ? "rotate-90 text-white" : "text-white/30"}`}>
                  <ArrowRight className="h-5 w-5" />
                </div>
              </button>

              {/* Accordion Content Panel (Pure CSS smooth grid transition) */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-6 pb-6 pt-2 space-y-4 border-t border-white/5">
                    <p className="text-sm font-body font-light text-white/80 leading-relaxed">
                      {item.description}
                    </p>
                    {item.stats && (
                      <div className="flex items-center gap-2 text-xs font-mono text-white/60">
                        <Target className="h-4 w-4 text-white/40" />
                        <span>Telemetry: {item.stats}</span>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 text-white/80 border border-white/5"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Bento Grid View */}
      <div className="hidden md:grid grid-cols-3 gap-6 auto-rows-[220px]">
        {/* Node 0: Spans 2 cols, 1 row (Task Engine) */}
        <div
          onMouseEnter={() => handleInteraction(0)}
          className={`liquid-glass rounded-card p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer col-span-2 ${
            activeIndex === 0
              ? "bg-white/[0.03] scale-[1.01] shadow-xl shadow-black/40"
              : "bg-white/[0.005] hover:bg-white/[0.015]"
          }`}
        >
          <div className="flex items-start justify-between">
            <div className={`p-3 rounded-square transition-all duration-300 ${
              activeIndex === 0 ? "bg-white text-black" : "bg-white/5 text-white"
            }`}>
              {getIcon(0, "h-6 w-6")}
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-white/5 text-white/80 border border-white/5">
              {FEATURES_DATA[0].badge}
            </span>
          </div>
          <div>
            <span className="text-xs font-mono tracking-wider uppercase text-white/40 block">
              {FEATURES_DATA[0].subtitle}
            </span>
            <h4 className="font-heading italic text-3xl text-white tracking-tight mt-1">
              {FEATURES_DATA[0].title}
            </h4>
            <p className="text-sm font-body font-light text-white/70 leading-snug mt-2 max-w-xl">
              {FEATURES_DATA[0].description}
            </p>
          </div>
        </div>

        {/* Node 1: Spans 1 col, 2 rows (Calendar Sync) */}
        <div
          onMouseEnter={() => handleInteraction(1)}
          className={`liquid-glass rounded-card p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer col-span-1 row-span-2 ${
            activeIndex === 1
              ? "bg-white/[0.03] scale-[1.01] shadow-xl shadow-black/40"
              : "bg-white/[0.005] hover:bg-white/[0.015]"
          }`}
        >
          <div className="flex items-start justify-between">
            <div className={`p-3 rounded-square transition-all duration-300 ${
              activeIndex === 1 ? "bg-white text-black" : "bg-white/5 text-white"
            }`}>
              {getIcon(1, "h-6 w-6")}
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-white/5 text-white/80 border border-white/5">
              {FEATURES_DATA[1].badge}
            </span>
          </div>
          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono tracking-wider uppercase text-white/40 block">
                {FEATURES_DATA[1].subtitle}
              </span>
              <h4 className="font-heading italic text-3xl text-white tracking-tight mt-1">
                {FEATURES_DATA[1].title}
              </h4>
            </div>
            <p className="text-sm font-body font-light text-white/70 leading-relaxed">
              {FEATURES_DATA[1].description}
            </p>
            <div className="pt-2 border-t border-white/5">
              <span className="text-[11px] font-mono text-white/40 block">INTEGRATION FEEDS</span>
              <span className="text-xs text-white/85 font-medium block mt-1">{FEATURES_DATA[1].stats}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {FEATURES_DATA[1].tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 text-white/80 border border-white/5"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Node 2: Spans 1 col, 1 row (Study Chambers) */}
        <div
          onMouseEnter={() => handleInteraction(2)}
          className={`liquid-glass rounded-card p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer col-span-1 ${
            activeIndex === 2
              ? "bg-white/[0.03] scale-[1.01] shadow-xl shadow-black/40"
              : "bg-white/[0.005] hover:bg-white/[0.015]"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className={`p-2.5 rounded-square transition-all duration-300 ${
              activeIndex === 2 ? "bg-white text-black" : "bg-white/5 text-white"
            }`}>
              {getIcon(2)}
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 text-white/80 border border-white/5">
              {FEATURES_DATA[2].badge}
            </span>
          </div>
          <div>
            <h4 className="font-heading italic text-2xl text-white tracking-tight">
              {FEATURES_DATA[2].title}
            </h4>
            <p className="text-xs font-body font-light text-white/60 leading-snug mt-1.5 line-clamp-3">
              {FEATURES_DATA[2].description}
            </p>
          </div>
        </div>

        {/* Node 3: Spans 1 col, 1 row (Deadline Alerts) */}
        <div
          onMouseEnter={() => handleInteraction(3)}
          className={`liquid-glass rounded-card p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer col-span-1 ${
            activeIndex === 3
              ? "bg-white/[0.03] scale-[1.01] shadow-xl shadow-black/40"
              : "bg-white/[0.005] hover:bg-white/[0.015]"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className={`p-2.5 rounded-square transition-all duration-300 ${
              activeIndex === 3 ? "bg-white text-black" : "bg-white/5 text-white"
            }`}>
              {getIcon(3)}
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 text-white/80 border border-white/5">
              {FEATURES_DATA[3].badge}
            </span>
          </div>
          <div>
            <h4 className="font-heading italic text-2xl text-white tracking-tight">
              {FEATURES_DATA[3].title}
            </h4>
            <p className="text-xs font-body font-light text-white/60 leading-snug mt-1.5 line-clamp-3">
              {FEATURES_DATA[3].description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
