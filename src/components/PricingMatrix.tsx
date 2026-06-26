/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from "react";
import { Check, Info } from "lucide-react";

// The single multi-dimensional configuration source
const BASE_RATES = {
  voyager: 12,    // Voyager basic tier USD Base rate
  enterprise: 28, // Enterprise tier USD Base rate
  commander: 68   // Commander power-user tier USD Base rate
};

const CURRENCY_CONFIG = {
  USD: { symbol: "$", rate: 1.0, label: "USD" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR" },
  INR: { symbol: "₹", rate: 83.5, label: "INR" }
};

const ANNUAL_DISCOUNT_MULTIPLIER = 0.8; // 20% flat discount

export default function PricingMatrix() {
  // Use non-reactive refs to store active settings and avoid triggering React re-renders
  const activeCurrencyRef = useRef<"USD" | "EUR" | "INR">("USD");
  const activeCycleRef = useRef<"monthly" | "annual">("annual");

  const updatePricingDOM = () => {
    const currency = activeCurrencyRef.current;
    const cycle = activeCycleRef.current;
    const currencyInfo = CURRENCY_CONFIG[currency];

    // 1. Direct DOM mutation of the pricing tags
    const tiers = ["voyager", "enterprise", "commander"] as const;
    tiers.forEach((tier) => {
      const baseUSD = BASE_RATES[tier];
      const fxRate = currencyInfo.rate;
      const discount = cycle === "annual" ? ANNUAL_DISCOUNT_MULTIPLIER : 1.0;
      
      // Calculate full rate at runtime from the multi-dimensional configuration
      const finalPrice = Math.round(baseUSD * fxRate * discount);

      const symbolNode = document.getElementById(`price-sym-${tier}`);
      const valNode = document.getElementById(`price-val-${tier}`);
      const suffixNode = document.getElementById(`price-suffix-${tier}`);
      const discountBadge = document.getElementById(`discount-badge-${tier}`);

      if (symbolNode) symbolNode.textContent = currencyInfo.symbol;
      if (valNode) valNode.textContent = finalPrice.toLocaleString();
      if (suffixNode) suffixNode.textContent = cycle === "annual" ? " / yr" : " / mo";
      
      if (discountBadge) {
        if (cycle === "annual") {
          discountBadge.style.opacity = "1";
          discountBadge.style.transform = "translateY(0)";
        } else {
          discountBadge.style.opacity = "0";
          discountBadge.style.transform = "translateY(4px)";
        }
      }
    });

    // 2. Direct DOM class swaps on Currency switchers
    const currencies = ["USD", "EUR", "INR"] as const;
    currencies.forEach((curr) => {
      const el = document.getElementById(`btn-curr-${curr}`);
      if (el) {
        if (curr === currency) {
          el.className = "px-4 py-1.5 text-xs font-mono rounded-full bg-white text-black font-semibold shadow-md transition-all duration-150 cursor-pointer";
        } else {
          el.className = "px-4 py-1.5 text-xs font-mono rounded-full text-white/50 hover:text-white/80 hover:bg-white/5 transition-all duration-150 cursor-pointer";
        }
      }
    });

    // 3. Direct DOM class swaps on Cycle switchers
    const monthlyBtn = document.getElementById("btn-cycle-monthly");
    const annualBtn = document.getElementById("btn-cycle-annual");
    if (monthlyBtn && annualBtn) {
      if (cycle === "monthly") {
        monthlyBtn.className = "px-5 py-2 text-xs font-mono rounded-full bg-white text-black font-semibold shadow-md transition-all duration-150 cursor-pointer";
        annualBtn.className = "px-5 py-2 text-xs font-mono rounded-full text-white/50 hover:text-white/80 hover:bg-white/5 transition-all duration-150 cursor-pointer";
      } else {
        monthlyBtn.className = "px-5 py-2 text-xs font-mono rounded-full text-white/50 hover:text-white/80 hover:bg-white/5 transition-all duration-150 cursor-pointer";
        annualBtn.className = "px-5 py-2 text-xs font-mono rounded-full bg-white text-black font-semibold shadow-md transition-all duration-150 cursor-pointer";
      }
    }
  };

  const handleCurrencyChange = (curr: "USD" | "EUR" | "INR") => {
    activeCurrencyRef.current = curr;
    updatePricingDOM();
  };

  const handleCycleChange = (cycle: "monthly" | "annual") => {
    activeCycleRef.current = cycle;
    updatePricingDOM();
  };

  useEffect(() => {
    // Populate the initial state to the DOM immediately on mount
    updatePricingDOM();
  }, []);

  return (
    <div id="pricing-matrix-root" className="w-full max-w-5xl mx-auto py-8">
      {/* Switcher Bar - Fully Custom Styled without State Re-renders */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-12 px-6 py-4 rounded-2xl bg-white/[0.01] border border-white/5 shadow-inner">
        {/* Toggle Billing Cycle */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-white/40 tracking-wider uppercase">Billing Cycle:</span>
          <div className="p-1 rounded-full bg-black/60 border border-white/10 flex items-center gap-1">
            <button
              id="btn-cycle-monthly"
              type="button"
              onClick={() => handleCycleChange("monthly")}
              className="px-5 py-2 text-xs font-mono rounded-full text-white/50 cursor-pointer"
            >
              MONTHLY
            </button>
            <button
              id="btn-cycle-annual"
              type="button"
              onClick={() => handleCycleChange("annual")}
              className="px-5 py-2 text-xs font-mono rounded-full bg-white text-black font-semibold cursor-pointer"
            >
              ANNUAL -20%
            </button>
          </div>
        </div>

        {/* Toggle Currency */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-white/40 tracking-wider uppercase">Region / FX:</span>
          <div className="p-1 rounded-full bg-black/60 border border-white/10 flex items-center gap-1">
            <button
              id="btn-curr-USD"
              type="button"
              onClick={() => handleCurrencyChange("USD")}
              className="px-4 py-1.5 text-xs font-mono rounded-full bg-white text-black font-semibold cursor-pointer"
            >
              USD ($)
            </button>
            <button
              id="btn-curr-EUR"
              type="button"
              onClick={() => handleCurrencyChange("EUR")}
              className="px-4 py-1.5 text-xs font-mono rounded-full text-white/50 cursor-pointer"
            >
              EUR (€)
            </button>
            <button
              id="btn-curr-INR"
              type="button"
              onClick={() => handleCurrencyChange("INR")}
              className="px-4 py-1.5 text-xs font-mono rounded-full text-white/50 cursor-pointer"
            >
              INR (₹)
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4 items-stretch">
        
        {/* Voyager Tier */}
        <div className="liquid-glass rounded-card p-8 flex flex-col justify-between hover:bg-white/[0.015] transition-all duration-300">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-sky-400 uppercase block mb-1">
                  LEVEL 01
                </span>
                <h3 className="font-heading italic text-3xl text-white">Voyager</h3>
              </div>
              <span
                id="discount-badge-voyager"
                className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 transition-all duration-200"
                style={{ transform: "translateY(0)" }}
              >
                SAVE 20%
              </span>
            </div>
            <p className="text-sm font-body font-light text-white/60 mb-6 leading-relaxed">
              Standard autonomous scheduler for individual students seeking orbital task organization.
            </p>
            <div className="flex items-baseline mb-6">
              <span id="price-sym-voyager" className="text-2xl font-body font-light text-white/50 mr-1">$</span>
              <span id="price-val-voyager" className="text-5xl font-heading italic text-white tracking-tight">12</span>
              <span id="price-suffix-voyager" className="text-sm font-body text-white/40 ml-1">/ yr</span>
            </div>
            <ul className="space-y-3.5 mb-8 border-t border-white/5 pt-6">
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-sky-400 shrink-0" />
                <span>50 persistent task vectors</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-sky-400 shrink-0" />
                <span>Interactive calendar matrix</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-sky-400 shrink-0" />
                <span>Standard iCalendar exports</span>
              </li>
            </ul>
          </div>
          <button
            type="button"
            className="w-full py-2.5 text-xs font-mono tracking-wider rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors duration-150 uppercase"
          >
            Launch Orbit
          </button>
        </div>

        {/* Enterprise / Explorer Tier */}
        <div className="liquid-glass rounded-card p-8 flex flex-col justify-between bg-white/[0.015] ring-1 ring-sky-500/20 shadow-xl shadow-sky-500/5 hover:bg-white/[0.025] transition-all duration-300 relative overflow-hidden">
          {/* Subtle Accent Glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-purple-400 uppercase block mb-1">
                  RECOMMENDED
                </span>
                <h3 className="font-heading italic text-3xl text-white">Explorer Pro</h3>
              </div>
              <span
                id="discount-badge-enterprise"
                className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 transition-all duration-200"
              >
                SAVE 20%
              </span>
            </div>
            <p className="text-sm font-body font-light text-white/60 mb-6 leading-relaxed">
              Fully loaded study suite for high-performing students managing study clubs and active exams.
            </p>
            <div className="flex items-baseline mb-6">
              <span id="price-sym-enterprise" className="text-2xl font-body font-light text-white/50 mr-1">$</span>
              <span id="price-val-enterprise" className="text-5xl font-heading italic text-white tracking-tight">28</span>
              <span id="price-suffix-enterprise" className="text-sm font-body text-white/40 ml-1">/ yr</span>
            </div>
            <ul className="space-y-3.5 mb-8 border-t border-white/5 pt-6">
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-purple-400 shrink-0" />
                <span className="font-medium text-white">Unlimited persistent tasks</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-purple-400 shrink-0" />
                <span>Instant telemetry push alerts</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-purple-400 shrink-0" />
                <span>3 concurrent Study Chambers</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-purple-400 shrink-0" />
                <span>Google Calendar auto-sync</span>
              </li>
            </ul>
          </div>
          <button
            type="button"
            className="w-full py-2.5 text-xs font-mono tracking-wider rounded-full bg-white text-black font-semibold hover:bg-white/90 transition-colors duration-150 uppercase shadow-md"
          >
            Claim Pro Spot
          </button>
        </div>

        {/* Commander Tier */}
        <div className="liquid-glass rounded-card p-8 flex flex-col justify-between hover:bg-white/[0.015] transition-all duration-300">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-rose-400 uppercase block mb-1">
                  COMMAND OVERRIDE
                </span>
                <h3 className="font-heading italic text-3xl text-white">Commander</h3>
              </div>
              <span
                id="discount-badge-commander"
                className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 transition-all duration-200"
              >
                SAVE 20%
              </span>
            </div>
            <p className="text-sm font-body font-light text-white/60 mb-6 leading-relaxed">
              The ultimate high-fidelity platform designed for institutional research teams or student bodies.
            </p>
            <div className="flex items-baseline mb-6">
              <span id="price-sym-commander" className="text-2xl font-body font-light text-white/50 mr-1">$</span>
              <span id="price-val-commander" className="text-5xl font-heading italic text-white tracking-tight">68</span>
              <span id="price-suffix-commander" className="text-sm font-body text-white/40 ml-1">/ yr</span>
            </div>
            <ul className="space-y-3.5 mb-8 border-t border-white/5 pt-6">
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-rose-400 shrink-0" />
                <span>Institutional grade automation</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-rose-400 shrink-0" />
                <span>Unlimited concurrent Chambers</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-rose-400 shrink-0" />
                <span>Priority queue push dispatch</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/80 font-body">
                <Check className="h-4 w-4 text-rose-400 shrink-0" />
                <span>Dedicated telemetry support</span>
              </li>
            </ul>
          </div>
          <button
            type="button"
            className="w-full py-2.5 text-xs font-mono tracking-wider rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors duration-150 uppercase"
          >
            Deploy Cluster
          </button>
        </div>

      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-xs font-body font-light text-white/40 px-4 text-center">
        <Info className="h-3.5 w-3.5" />
        <span>Performance Guarantee: Price changes trigger pure DOM text node mutations with zero react-re-renders. Try profiling this card block in React DevTools.</span>
      </div>
    </div>
  );
}
