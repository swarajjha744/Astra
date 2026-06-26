/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Volume2, VolumeX, Radio, Zap, HelpCircle, Flame, Sun, Wind } from "lucide-react";

interface ResonanceSynthProps {
  accentColor: string;
}

export default function ResonanceSynth({ accentColor }: ResonanceSynthProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volumeDrone, setVolumeDrone] = useState(0.3);
  const [volumePulse, setVolumePulse] = useState(0.2);
  const [volumeNoise, setVolumeNoise] = useState(0.1);

  // Audio nodes persist inside refs to prevent state re-initialization
  const ctxRef = useRef<AudioContext | null>(null);
  
  // Drone Nodes
  const droneOsc1Ref = useRef<OscillatorNode | null>(null);
  const droneOsc2Ref = useRef<OscillatorNode | null>(null);
  const droneGainRef = useRef<GainNode | null>(null);

  // Pulsar Nodes
  const pulseOscRef = useRef<OscillatorNode | null>(null);
  const pulseGainRef = useRef<GainNode | null>(null);
  const pulseLfoRef = useRef<OscillatorNode | null>(null);
  const pulseLfoGainRef = useRef<GainNode | null>(null);

  // White Noise Nodes
  const noiseNodeRef = useRef<AudioWorkletNode | ScriptProcessorNode | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);

  // Master Gain Node
  const masterGainRef = useRef<GainNode | null>(null);

  // SVG Wave State for animation
  const [phase, setPhase] = useState(0);

  // Wave phase animation loop
  useEffect(() => {
    let animId: number;
    const tick = () => {
      setPhase((p) => (p + 0.08) % (Math.PI * 2));
      animId = requestAnimationFrame(tick);
    };
    if (isPlaying) {
      animId = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying]);

  // Handle master play / stop toggle
  const toggleSoundscape = () => {
    if (isPlaying) {
      stopSynthesis();
    } else {
      startSynthesis();
    }
  };

  const startSynthesis = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      const ctx = new AudioContextClass();
      ctxRef.current = ctx;

      // Master Gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.5, ctx.currentTime);
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      // --- 1. Deep Space Drone Engine (55Hz / 110Hz) ---
      const dOsc1 = ctx.createOscillator();
      const dOsc2 = ctx.createOscillator();
      const dGain = ctx.createGain();
      
      dOsc1.type = "sine";
      dOsc1.frequency.setValueAtTime(55, ctx.currentTime); // Deep hum
      
      dOsc2.type = "triangle";
      dOsc2.frequency.setValueAtTime(110, ctx.currentTime); // Warm overtone

      dGain.gain.setValueAtTime(volumeDrone, ctx.currentTime);
      
      dOsc1.connect(dGain);
      dOsc2.connect(dGain);
      dGain.connect(masterGain);

      droneOsc1Ref.current = dOsc1;
      droneOsc2Ref.current = dOsc2;
      droneGainRef.current = dGain;

      // --- 2. Solar Pulsar Engine (Pulsing 150Hz) ---
      const pOsc = ctx.createOscillator();
      const pGain = ctx.createGain();
      const pLfo = ctx.createOscillator();
      const pLfoGain = ctx.createGain();

      pOsc.type = "sine";
      pOsc.frequency.setValueAtTime(150, ctx.currentTime);
      
      pLfo.type = "sine";
      pLfo.frequency.setValueAtTime(0.2, ctx.currentTime); // 0.2Hz modulation speed
      
      pLfoGain.gain.setValueAtTime(0.08, ctx.currentTime); // modulation amplitude

      pGain.gain.setValueAtTime(volumePulse, ctx.currentTime);

      // Connect LFO to modulate oscillator frequency
      pLfo.connect(pLfoGain);
      pLfoGain.connect(pOsc.frequency);

      pOsc.connect(pGain);
      pGain.connect(masterGain);

      pulseOscRef.current = pOsc;
      pulseGainRef.current = pGain;
      pulseLfoRef.current = pLfo;
      pulseLfoGainRef.current = pLfoGain;

      // --- 3. Cosmic White Noise Engine (Procedural buffer) ---
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(volumeNoise * 0.15, ctx.currentTime); // scale down white noise harshness

      whiteNoise.connect(nGain);
      nGain.connect(masterGain);

      whiteNoise.start(0);
      noiseNodeRef.current = whiteNoise as any;
      noiseGainRef.current = nGain;

      // Start oscillators
      dOsc1.start();
      dOsc2.start();
      pOsc.start();
      pLfo.start();

      setIsPlaying(true);
    } catch (e) {
      console.error("Failed to initialize Web Audio Synthesis Core:", e);
    }
  };

  const stopSynthesis = () => {
    try {
      if (droneOsc1Ref.current) droneOsc1Ref.current.stop();
      if (droneOsc2Ref.current) droneOsc2Ref.current.stop();
      if (pulseOscRef.current) pulseOscRef.current.stop();
      if (pulseLfoRef.current) pulseLfoRef.current.stop();
      if (noiseNodeRef.current) {
        try { (noiseNodeRef.current as any).stop(); } catch(err){}
      }
      if (ctxRef.current) ctxRef.current.close();
    } catch (e) {
      console.warn("Errors closing synthesizers:", e);
    }

    droneOsc1Ref.current = null;
    droneOsc2Ref.current = null;
    droneGainRef.current = null;
    pulseOscRef.current = null;
    pulseGainRef.current = null;
    pulseLfoRef.current = null;
    pulseLfoGainRef.current = null;
    noiseNodeRef.current = null;
    noiseGainRef.current = null;
    ctxRef.current = null;

    setIsPlaying(false);
  };

  // Adjust volumes in real-time without stopping the core audio thread
  const handleVolumeChange = (type: "drone" | "pulse" | "noise", val: number) => {
    if (type === "drone") {
      setVolumeDrone(val);
      if (droneGainRef.current && ctxRef.current) {
        droneGainRef.current.gain.setValueAtTime(val, ctxRef.current.currentTime);
      }
    } else if (type === "pulse") {
      setVolumePulse(val);
      if (pulseGainRef.current && ctxRef.current) {
        pulseGainRef.current.gain.setValueAtTime(val, ctxRef.current.currentTime);
      }
    } else if (type === "noise") {
      setVolumeNoise(val);
      if (noiseGainRef.current && ctxRef.current) {
        noiseGainRef.current.gain.setValueAtTime(val * 0.15, ctxRef.current.currentTime);
      }
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup synth on unmount
      if (isPlaying) stopSynthesis();
    };
  }, [isPlaying]);

  // Render reactive wave path
  const renderWavePath = (offset: number, scale: number, frequency: number) => {
    const points = [];
    const width = 500;
    const height = 120;
    const activeWeight = (volumeDrone + volumePulse + volumeNoise * 0.5) * (isPlaying ? 1.0 : 0.05);

    for (let x = 0; x <= width; x += 10) {
      const y =
        height / 2 +
        Math.sin(x * frequency + phase + offset) * 30 * activeWeight * scale +
        Math.cos(x * 0.04 - phase) * 10 * activeWeight * scale;
      points.push(`${x},${y}`);
    }
    return `M ${points.join(" L ")}`;
  };

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
      
      {/* 1. Synths Controllers */}
      <div className="md:col-span-5 flex flex-col gap-4">
        <div className="liquid-glass rounded-card p-6 border border-white/5 space-y-5 flex flex-col justify-between h-full">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className={`h-5 w-5 text-${accentColor}`} />
                <h3 className="font-heading italic text-2xl text-white">Sonic Resonance Synth</h3>
              </div>
              <span className="text-[9px] font-mono opacity-50 uppercase">WEB AUDIO DIRECT</span>
            </div>
            
            <p className="text-xs font-body font-light text-white/50 leading-relaxed">
              Generate pure procedural deep-work frequency loops. No audio files or network requests required—synthesized natively in your browser thread.
            </p>

            {/* Sliders Grid */}
            <div className="space-y-4 pt-2">
              
              {/* Drone Hum */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-white/70">
                    <Flame className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                    <span>Deep Space Drone (55Hz)</span>
                  </div>
                  <span className="text-white/40">{Math.round(volumeDrone * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volumeDrone}
                  onChange={(e) => handleVolumeChange("drone", parseFloat(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                />
              </div>

              {/* Pulsar hum */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-white/70">
                    <Sun className="h-3.5 w-3.5 text-yellow-400 shrink-0" />
                    <span>Solar LFO Pulsar (150Hz)</span>
                  </div>
                  <span className="text-white/40">{Math.round(volumePulse * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volumePulse}
                  onChange={(e) => handleVolumeChange("pulse", parseFloat(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                />
              </div>

              {/* White noise */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-white/70">
                    <Wind className="h-3.5 w-3.5 text-blue-300 shrink-0" />
                    <span>Atmospheric Nebula Noise</span>
                  </div>
                  <span className="text-white/40">{Math.round(volumeNoise * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volumeNoise}
                  onChange={(e) => handleVolumeChange("noise", parseFloat(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                />
              </div>

            </div>
          </div>

          {/* Master Controller */}
          <button
            type="button"
            onClick={toggleSoundscape}
            className={`w-full py-3 mt-4 rounded-full text-xs font-mono font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isPlaying
                ? "bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                : "bg-white text-black hover:bg-white/90 shadow-md"
            }`}
          >
            {isPlaying ? (
              <>
                <VolumeX className="h-4 w-4 animate-pulse" />
                <span>STOP OSCILLATOR ENGINE</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                <span>START FOCUS RESONANCE</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Waveform Visualizer */}
      <div className="md:col-span-7 flex flex-col">
        <div className="liquid-glass rounded-card p-6 border border-white/5 flex-1 flex flex-col justify-between bg-black/45">
          <div className="space-y-4 w-full h-full flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-orange-400" />
                <span className="text-xs font-mono text-white/85 tracking-wider uppercase">Focal Resonance Oscilloscope</span>
              </div>
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full ${
                isPlaying ? "bg-orange-500/10 text-orange-400 border border-orange-500/20" : "bg-white/5 text-white/30 border border-white/5"
              }`}>
                {isPlaying ? "RESONANCE ENGAGED" : "SYNTHS IDLE"}
              </span>
            </div>

            {/* Active Osc Wave Canvas */}
            <div className="flex-1 min-h-[160px] bg-black/80 rounded-square border border-white/5 flex items-center justify-center p-4 relative overflow-hidden">
              <svg viewBox="0 0 500 120" className="w-full h-full">
                {/* Grid Lines */}
                <line x1="0" y1="60" x2="500" y2="60" stroke="rgba(255,255,255,0.05)" strokeDasharray="5,5" />
                <line x1="125" y1="0" x2="125" y2="120" stroke="rgba(255,255,255,0.03)" />
                <line x1="250" y1="0" x2="250" y2="120" stroke="rgba(255,255,255,0.03)" />
                <line x1="375" y1="0" x2="375" y2="120" stroke="rgba(255,255,255,0.03)" />

                {/* Primary Osc Wave */}
                <path
                  d={renderWavePath(0, 1.2, 0.02)}
                  fill="none"
                  stroke={isPlaying ? `rgba(${accentColor === "purple-400" ? "168,85,247" : accentColor === "emerald-400" ? "16,185,129" : accentColor === "amber-400" ? "245,158,11" : "56,189,248"},0.75)` : "rgba(255,255,255,0.08)"}
                  strokeWidth="2"
                  className="transition-all duration-300"
                />

                {/* Harmonic Osc Wave */}
                <path
                  d={renderWavePath(Math.PI / 2, 0.6, 0.035)}
                  fill="none"
                  stroke={isPlaying ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.04)"}
                  strokeWidth="1.5"
                  className="transition-all duration-300"
                />

                {/* Subharmonic Osc Wave */}
                <path
                  d={renderWavePath(Math.PI, 0.3, 0.015)}
                  fill="none"
                  stroke={isPlaying ? `rgba(${accentColor === "purple-400" ? "168,85,247" : accentColor === "emerald-400" ? "16,185,129" : accentColor === "amber-400" ? "245,158,11" : "56,189,248"},0.25)` : "rgba(255,255,255,0.02)"}
                  strokeWidth="1"
                  className="transition-all duration-300"
                />
              </svg>

              {/* Grid calibration numbers */}
              <div className="absolute bottom-2 left-3 font-mono text-[8px] text-white/20 select-none flex gap-4">
                <span>FREQ: HUM-55Hz</span>
                <span>PULSE: MOD-0.2Hz</span>
                <span>SAMPLE: 44.1kHz</span>
              </div>
            </div>

            {/* Diagnostic readout */}
            <div className="flex items-start gap-2 text-[10px] font-mono text-white/40 leading-snug">
              <HelpCircle className="h-4 w-4 text-white/20 shrink-0 mt-0.5" />
              <p>
                Brainwave entrainment research suggests that combining low-frequency sub-100Hz auditory hums (Theta state induction) with quiet white noise significantly isolates sensory focus and suppresses environmental distraction coefficients.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
