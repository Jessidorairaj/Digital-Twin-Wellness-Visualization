/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Moon, Flame, Droplet, Monitor, Footprints, Play, Sparkles, BrainCircuit } from "lucide-react";
import { WellnessMetrics, DEMO_SCENARIOS, DemoScenario } from "../types";

interface MetricsPanelProps {
  metrics: WellnessMetrics;
  onChange: (metrics: WellnessMetrics) => void;
  onSelectScenario: (scenario: DemoScenario) => void;
  isPlayingDemo: boolean;
  activeScenarioName: string | null;
}

export default function MetricsPanel({
  metrics,
  onChange,
  onSelectScenario,
  isPlayingDemo,
  activeScenarioName,
}: MetricsPanelProps) {
  const updateMetric = (key: keyof WellnessMetrics, value: number) => {
    if (isPlayingDemo) return; // Lock inputs during active demo simulation play
    onChange({
      ...metrics,
      [key]: value,
    });
  };

  // Helper to color code metric states
  const getSleepStatus = (val: number) => {
    if (val < 5) return { text: "Critical Deficit", color: "text-red-400", bg: "bg-red-500/20", bar: "bg-red-500" };
    if (val < 7) return { text: "Mild Deprivation", color: "text-amber-400", bg: "bg-amber-500/20", bar: "bg-amber-500" };
    return { text: "Regenerative State", color: "text-emerald-400", bg: "bg-emerald-500/20", bar: "bg-emerald-500" };
  };

  const getStressStatus = (val: number) => {
    if (val > 7) return { text: "Critical System Load", color: "text-red-400", bg: "bg-red-500/20", bar: "bg-red-500" };
    if (val > 4) return { text: "Elevated Cortisol", color: "text-amber-400", bg: "bg-amber-500/20", bar: "bg-amber-500" };
    return { text: "Optimal Homeostasis", color: "text-emerald-400", bg: "bg-emerald-500/20", bar: "bg-emerald-500" };
  };

  const getHydrationStatus = (val: number) => {
    if (val < 1.5) return { text: "Dehydrated State", color: "text-red-400", bg: "bg-red-500/20", bar: "bg-red-500" };
    if (val < 2.5) return { text: "Sub-Optimal Density", color: "text-amber-400", bg: "bg-amber-500/20", bar: "bg-amber-500" };
    return { text: "Fully Hydrated", color: "text-emerald-400", bg: "bg-emerald-500/20", bar: "bg-emerald-500" };
  };

  const getScreenTimeStatus = (val: number) => {
    if (val > 8) return { text: "High Neural Strain", color: "text-red-400", bg: "bg-red-500/20", bar: "bg-red-500" };
    if (val > 5) return { text: "Elevated Blue-Light", color: "text-amber-400", bg: "bg-amber-500/20", bar: "bg-amber-500" };
    return { text: "Balanced Screen Load", color: "text-emerald-400", bg: "bg-emerald-500/20", bar: "bg-emerald-500" };
  };

  const getActivityStatus = (val: number) => {
    if (val < 3000) return { text: "Sedentary Danger", color: "text-red-400", bg: "bg-red-500/20", bar: "bg-red-500" };
    if (val < 7500) return { text: "Sub-Active Baseline", color: "text-amber-400", bg: "bg-amber-500/20", bar: "bg-amber-500" };
    return { text: "Cardio-Active State", color: "text-emerald-400", bg: "bg-emerald-500/20", bar: "bg-emerald-500" };
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Simulation Controls Section */}
      <div className="glass-panel p-5 rounded-2xl glow-cyan border border-cyan-500/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-400"></div>
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-400"></div>
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-400"></div>
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-400"></div>

        <div className="flex items-center gap-2 mb-4">
          <BrainCircuit className="w-5 h-5 text-cyan-400" />
          <h3 className="font-mono text-sm tracking-widest text-cyan-300 uppercase font-semibold">Simulated Parameters</h3>
        </div>

        <div className="space-y-5">
          {/* Sleep Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2 text-gray-300 text-xs font-mono">
                <Moon className="w-4 h-4 text-cyan-400" />
                Sleep Duration
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider ${getSleepStatus(metrics.sleep).bg} ${getSleepStatus(metrics.sleep).color}`}>
                {getSleepStatus(metrics.sleep).text}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={metrics.sleep}
                onChange={(e) => updateMetric("sleep", parseFloat(e.target.value))}
                disabled={isPlayingDemo}
                className="flex-grow accent-cyan-400 cursor-pointer h-1 rounded-lg bg-gray-800 disabled:opacity-50"
              />
              <span className="font-mono text-xs text-cyan-300 font-semibold w-14 text-right">
                {metrics.sleep.toFixed(1)} hrs
              </span>
            </div>
          </div>

          {/* Stress Level Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2 text-gray-300 text-xs font-mono">
                <Flame className="w-4 h-4 text-red-400" />
                Stress Level
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider ${getStressStatus(metrics.stress).bg} ${getStressStatus(metrics.stress).color}`}>
                {getStressStatus(metrics.stress).text}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="10"
                step="0.1"
                value={metrics.stress}
                onChange={(e) => updateMetric("stress", parseFloat(e.target.value))}
                disabled={isPlayingDemo}
                className="flex-grow accent-red-400 cursor-pointer h-1 rounded-lg bg-gray-800 disabled:opacity-50"
              />
              <span className="font-mono text-xs text-red-300 font-semibold w-14 text-right">
                {metrics.stress.toFixed(1)} /10
              </span>
            </div>
          </div>

          {/* Hydration Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2 text-gray-300 text-xs font-mono">
                <Droplet className="w-4 h-4 text-blue-400" />
                Hydration Level
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider ${getHydrationStatus(metrics.hydration).bg} ${getHydrationStatus(metrics.hydration).color}`}>
                {getHydrationStatus(metrics.hydration).text}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="4"
                step="0.1"
                value={metrics.hydration}
                onChange={(e) => updateMetric("hydration", parseFloat(e.target.value))}
                disabled={isPlayingDemo}
                className="flex-grow accent-blue-400 cursor-pointer h-1 rounded-lg bg-gray-800 disabled:opacity-50"
              />
              <span className="font-mono text-xs text-blue-300 font-semibold w-14 text-right">
                {metrics.hydration.toFixed(1)} L
              </span>
            </div>
          </div>

          {/* Screen Time Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2 text-gray-300 text-xs font-mono">
                <Monitor className="w-4 h-4 text-indigo-400" />
                Screen Exposure
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider ${getScreenTimeStatus(metrics.screenTime).bg} ${getScreenTimeStatus(metrics.screenTime).color}`}>
                {getScreenTimeStatus(metrics.screenTime).text}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="16"
                step="0.5"
                value={metrics.screenTime}
                onChange={(e) => updateMetric("screenTime", parseFloat(e.target.value))}
                disabled={isPlayingDemo}
                className="flex-grow accent-indigo-400 cursor-pointer h-1 rounded-lg bg-gray-800 disabled:opacity-50"
              />
              <span className="font-mono text-xs text-indigo-300 font-semibold w-14 text-right">
                {metrics.screenTime.toFixed(1)} hrs
              </span>
            </div>
          </div>

          {/* Activity Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2 text-gray-300 text-xs font-mono">
                <Footprints className="w-4 h-4 text-emerald-400" />
                Daily Activity
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider ${getActivityStatus(metrics.activity).bg} ${getActivityStatus(metrics.activity).color}`}>
                {getActivityStatus(metrics.activity).text}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="20000"
                step="500"
                value={metrics.activity}
                onChange={(e) => updateMetric("activity", parseInt(e.target.value))}
                disabled={isPlayingDemo}
                className="flex-grow accent-emerald-400 cursor-pointer h-1 rounded-lg bg-gray-800 disabled:opacity-50"
              />
              <span className="font-mono text-xs text-emerald-300 font-semibold w-14 text-right">
                {(metrics.activity / 1000).toFixed(1)}k steps
              </span>
            </div>
          </div>
        </div>

        {isPlayingDemo && (
          <div className="mt-4 p-2 bg-cyan-950/40 border border-cyan-500/20 text-cyan-300 text-[11px] font-mono text-center rounded-lg animate-pulse flex items-center justify-center gap-1.5">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
            Demo Auto-Play Active: Interpolating Metrics...
          </div>
        )}
      </div>

      {/* Preset Scenarios / Demo Transformations */}
      <div className="glass-panel p-5 rounded-2xl glow-magenta border border-magenta-500/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-magenta-400"></div>
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-magenta-400"></div>
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-magenta-400"></div>
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-magenta-400"></div>

        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-magenta-400 animate-pulse" />
          <h3 className="font-mono text-sm tracking-widest text-magenta-300 uppercase font-semibold">Demo Transformations</h3>
        </div>

        <p className="text-xs text-gray-400 font-sans mb-4 leading-relaxed">
          Select a simulation scenario to auto-play a pre-set digital transformation. Watch how metric combinations warp the 3D face model in real-time.
        </p>

        <div className="grid grid-cols-1 gap-2.5">
          {DEMO_SCENARIOS.map((scenario) => {
            const isActive = activeScenarioName === scenario.name;
            let themeClass = "border-gray-800 hover:border-cyan-500/30 text-gray-300 hover:bg-cyan-950/10";
            let iconColor = "text-cyan-400";
            
            if (isActive) {
              if (scenario.accentColor === "emerald") {
                themeClass = "border-emerald-500/50 bg-emerald-950/20 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.15)]";
                iconColor = "text-emerald-400";
              } else if (scenario.accentColor === "red") {
                themeClass = "border-red-500/50 bg-red-950/20 text-red-200 shadow-[0_0_10px_rgba(239,68,68,0.15)]";
                iconColor = "text-red-400";
              } else if (scenario.accentColor === "blue") {
                themeClass = "border-indigo-500/50 bg-indigo-950/20 text-indigo-200 shadow-[0_0_10px_rgba(99,102,241,0.15)]";
                iconColor = "text-indigo-400";
              } else {
                themeClass = "border-amber-500/50 bg-amber-950/20 text-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.15)]";
                iconColor = "text-amber-400";
              }
            }

            return (
              <button
                key={scenario.name}
                onClick={() => onSelectScenario(scenario)}
                disabled={isPlayingDemo && !isActive}
                className={`p-3 text-left rounded-xl border text-xs font-mono transition-all duration-200 flex items-center justify-between gap-3 disabled:opacity-40 disabled:pointer-events-none ${themeClass}`}
              >
                <div className="flex-grow">
                  <div className="flex items-center gap-1.5 font-bold tracking-wide">
                    {scenario.name}
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping"></span>
                    )}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5 font-sans font-light">
                    {scenario.description}
                  </div>
                </div>
                <div className={`p-1.5 rounded-lg bg-gray-900 border border-gray-700/60 ${iconColor} flex-shrink-0`}>
                  <Play className="w-3.5 h-3.5 fill-current" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
