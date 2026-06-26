/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function playSpaceGong() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    // Fundamental deep resonant tone (A3)
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(220, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 1.8);
    
    // Shimmer harmonic (E4)
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(329.63, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(164.81, ctx.currentTime + 1.4);
    
    gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.0); // smooth bell decay
    
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc1.start();
    osc2.start();
    
    osc1.stop(ctx.currentTime + 2.0);
    osc2.stop(ctx.currentTime + 2.0);
  } catch (err) {
    console.log("AudioContext playback was blocked or failed to initialize:", err);
  }
}
