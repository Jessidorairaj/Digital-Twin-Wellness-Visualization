/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Heart, 
  Activity, 
  Terminal, 
  Clock, 
  Compass, 
  Info, 
  RefreshCw, 
  Cpu, 
  BookOpen, 
  Play, 
  Sparkles, 
  AlertTriangle,
  Upload,
  Layers
} from "lucide-react";
import { WellnessMetrics, INITIAL_METRICS, DEMO_SCENARIOS, DemoScenario, OPTIMAL_METRICS } from "./types";
import FaceScanner from "./components/FaceScanner";
import MetricsPanel from "./components/MetricsPanel";
import SingleTwinVisualization from "./components/SingleTwinVisualization";
import RenderingEngine from "./components/RenderingEngine";

export default function App() {
  const [metrics, setMetrics] = useState<WellnessMetrics>(INITIAL_METRICS);
  const [faceImage, setFaceImage] = useState<string | null>(null);
  const [appState, setAppState] = useState<"input" | "rendering" | "output">("input");
  
  // Demo states
  const [isPlayingDemo, setIsPlayingDemo] = useState<boolean>(false);
  const [activeScenarioName, setActiveScenarioName] = useState<string | null>("Reset to Balanced");
  
  // Diagnostic Terminal logs state
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "SYS: Digital Twin Mapping Engine initialized.",
    "SYS: Biometric baseline calibrated [Homeostatic Index: 98.4%].",
    "SYS: Ready for face scan and parameter mapping."
  ]);

  // Live clock state
  const [currentTime, setCurrentTime] = useState<string>("");

  const animationRef = useRef<number | null>(null);

  // Update UTC Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Generate real-time logs based on parameters
  useEffect(() => {
    const logs: string[] = [];
    logs.push("SYS: Syncing Twin-B parameters to simulator...");

    if (metrics.sleep < 5) {
      logs.push(`WARN: Sleep deficit (${metrics.sleep.toFixed(1)} hrs). Activating local head vertex noise filter.`);
    } else {
      logs.push("INF: Neural rest patterns within stable parameters.");
    }

    if (metrics.stress > 7) {
      logs.push(`ALERT: System stress critical (${metrics.stress.toFixed(1)}/10). Radiating cortisol thermal aura.`);
    } else if (metrics.stress > 4) {
      logs.push(`INF: Elevated cortisol activity detected (${metrics.stress.toFixed(1)}/10).`);
    } else {
      logs.push("INF: Endocrine stress mapping: Optimal baseline.");
    }

    if (metrics.hydration < 1.5) {
      logs.push(`ALERT: Critical dehydration detected (${metrics.hydration.toFixed(1)}L). Restructuring skin mesh opacity.`);
    } else {
      logs.push("INF: Cytoplasmic cell density: Optimal hydration.");
    }

    if (metrics.screenTime > 8) {
      logs.push(`WARN: Retinal screen exposure over limit (${metrics.screenTime.toFixed(1)} hrs). Outputting ocular glare rays.`);
    } else {
      logs.push("INF: Visual cortex exposure within safe limits.");
    }

    if (metrics.activity < 3000) {
      logs.push("WARN: Sedentary lifestyle state simulated. Metabolism rate slowed.");
    } else {
      logs.push(`INF: Cardiorespiratory stride load calibrated [${metrics.activity} steps/day].`);
    }

    setTerminalLogs((prev) => {
      // Keep only last 8 logs to avoid clutter
      const combined = [...prev, ...logs];
      return combined.slice(combined.length - 8);
    });
  }, [metrics]);

  // Smooth Interpolation Engine (Lerp)
  const animateToMetrics = (targetMetrics: WellnessMetrics, duration: number = 1500) => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
    }
    
    setIsPlayingDemo(true);
    const startMetrics = { ...metrics };
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth EaseInOutQuad formula
      const ease = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      const current: WellnessMetrics = {
        sleep: startMetrics.sleep + (targetMetrics.sleep - startMetrics.sleep) * ease,
        stress: startMetrics.stress + (targetMetrics.stress - startMetrics.stress) * ease,
        hydration: startMetrics.hydration + (targetMetrics.hydration - startMetrics.hydration) * ease,
        screenTime: startMetrics.screenTime + (targetMetrics.screenTime - startMetrics.screenTime) * ease,
        activity: Math.round(startMetrics.activity + (targetMetrics.activity - startMetrics.activity) * ease),
      };

      setMetrics(current);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(step);
      } else {
        setIsPlayingDemo(false);
        animationRef.current = null;
      }
    };

    animationRef.current = requestAnimationFrame(step);
  };

  const handleSelectScenario = (scenario: DemoScenario) => {
    setActiveScenarioName(scenario.name);
    setTerminalLogs((prev) => [...prev, `SYS: Triggering preset scenario: [${scenario.name.toUpperCase()}]`]);
    animateToMetrics(scenario.metrics, 1600);
  };

  // Automated Showcase Tour: cycles healthy -> burnout -> back
  const handleRunFullDemoSuite = () => {
    if (isPlayingDemo) return;
    
    setActiveScenarioName("Full Demonstration Loop");
    setTerminalLogs((prev) => [...prev, "SYS: Initializing full simulation demonstration loop..."]);

    // Phase 1: Go fully optimal (healthy state)
    animateToMetrics(OPTIMAL_METRICS, 1200);

    setTimeout(() => {
      // Phase 2: Glide into extreme stress and burnout
      const burnoutMetrics = DEMO_SCENARIOS[1].metrics; // Severe Burnout
      setTerminalLogs((prev) => [...prev, "SYS: Simulation Phase 2: Applying Extreme Stress and Sleep Deprivation..."]);
      animateToMetrics(burnoutMetrics, 2000);
      
      setTimeout(() => {
        // Phase 3: Transition smoothly back to balanced state
        const balancedMetrics = DEMO_SCENARIOS[0].metrics; // Reset to Balanced
        setTerminalLogs((prev) => [...prev, "SYS: Simulation Phase 3: Commencing Homeostatic Recovery protocol..."]);
        animateToMetrics(balancedMetrics, 1800);
        
        setTimeout(() => {
          setTerminalLogs((prev) => [...prev, "SYS: Automated demo loop completed successfully."]);
          setActiveScenarioName("Reset to Balanced");
        }, 2000);
      }, 4500);
    }, 2800);
  };

  const handleFaceScanned = (imageSrc: string) => {
    if (imageSrc) {
      setFaceImage(imageSrc);
      setTerminalLogs((prev) => [
        ...prev, 
        "SYS: Facial photo ingested.", 
        "SYS: Mapping facial coordinate landmarks...", 
        "SYS: Biometrics successfully overlayed onto digital twin."
      ]);
    } else {
      setFaceImage(null);
      setTerminalLogs((prev) => [...prev, "SYS: Face cleared. Reverting to AI holographic cyberface default."]);
    }
  };

  return (
    <div className="bg-cyber-bg min-h-screen text-gray-100 font-sans relative flex flex-col selection:bg-cyan-500/30 selection:text-cyan-300 overflow-x-hidden">
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none z-0"></div>
      
      {/* Subtle ambient blur bubbles */}
      <div className="absolute top-20 left-10 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none z-0"></div>
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-magenta-500/5 rounded-full blur-3xl pointer-events-none z-0"></div>

      {/* HEADER SECTION */}
      <header className="relative z-10 border-b border-gray-800 bg-cyber-darker/80 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Subtitle */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-400 flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.25)]">
                <Cpu className="w-4 h-4 text-cyan-400 animate-pulse" />
              </div>
              <h1 className="font-mono text-xl tracking-widest text-white uppercase font-bold flex items-center gap-1">
                Digital Twin<span className="text-cyan-400 font-light">: Wellness Visualization</span>
              </h1>
            </div>
            
            {/* Regulatory Disclaimer Badge */}
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="bg-amber-950/40 text-amber-400 border border-amber-500/20 text-[10px] font-mono px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Info className="w-3 h-3 text-amber-400" />
                Educational Wellness Tool • Not a Medical Diagnosis
              </span>
            </div>
          </div>

          {/* Telemetry Clock & Diagnostics Trigger */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* System Status Indicators */}
            <div className="hidden sm:flex items-center gap-4 bg-gray-900/60 px-3.5 py-1.5 rounded-xl border border-gray-800 font-mono text-[11px] text-gray-400">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                <span>CORE: ONLINE</span>
              </div>
              <div className="w-px h-3 bg-gray-800"></div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>{currentTime || "00:00:00 UTC"}</span>
              </div>
            </div>

            {/* Run Full Suite / Play Button */}
            <button
              onClick={handleRunFullDemoSuite}
              disabled={isPlayingDemo}
              className="bg-magenta-500 hover:bg-magenta-400 disabled:opacity-50 disabled:pointer-events-none text-gray-950 text-xs font-mono font-bold py-2.5 px-4 rounded-xl shadow-[0_0_20px_rgba(240,0,255,0.3)] hover:shadow-[0_0_25px_rgba(240,0,255,0.5)] transition-all duration-200 flex items-center gap-2 uppercase tracking-widest"
              title="Launch full automated stress and recovery morph demo"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run Demo Transformation
            </button>
          </div>

        </div>
      </header>

      {/* MAIN INTERFACE */}
      <main className="relative z-10 flex-grow max-w-7xl mx-auto w-full p-6 md:p-8">
        
        {appState === "rendering" ? (
          /* STAGE 2: RENDERING BIOMETRICS SEQUENCE */
          <div className="max-w-xl mx-auto w-full animate-fade-in py-8">
            <RenderingEngine 
              faceImage={faceImage} 
              onComplete={() => {
                setAppState("output");
                setTerminalLogs(prev => [
                  ...prev,
                  "SYS: Biometric 3D mesh reconstruction finalized.",
                  "SYS: Texture overlay mapped successfully.",
                  "SYS: Digital Twin ready for real-time wellness evaluation."
                ]);
              }} 
            />
          </div>
        ) : appState === "input" ? (
          /* STAGE 1: INPUT COMPILATION AND PREPARATION */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
            {/* Left side: Ingestion & Slider Parameters */}
            <div className="lg:col-span-5 flex flex-col gap-5 w-full">
              <FaceScanner 
                onFaceScanned={handleFaceScanned} 
                currentFace={faceImage} 
              />

              <MetricsPanel 
                metrics={metrics} 
                onChange={setMetrics} 
                onSelectScenario={handleSelectScenario}
                isPlayingDemo={isPlayingDemo}
                activeScenarioName={activeScenarioName}
              />

              {/* Central Pulsing Action Submit Trigger */}
              <button
                onClick={() => {
                  setAppState("rendering");
                  setTerminalLogs(prev => [
                    ...prev,
                    "SYS: Initiating biometric rendering engine...",
                    "SYS: Profiling 90-degree to front rotation path...",
                    "SYS: Reconstructing volumetric face contour map..."
                  ]);
                }}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-magenta-500 hover:from-cyan-400 hover:to-magenta-400 text-gray-950 font-mono font-bold uppercase tracking-widest text-xs transition-all duration-200 shadow-[0_0_20px_rgba(0,240,255,0.25)] hover:shadow-[0_0_30px_rgba(240,0,255,0.45)] flex items-center justify-center gap-2 cursor-pointer border border-cyan-400/20"
              >
                <Cpu className="w-4 h-4 text-gray-950 animate-spin" style={{ animationDuration: "3s" }} />
                SUBMIT & COMPILE 3D MODEL
              </button>
            </div>

            {/* Right side: High-Tech Idle Standby Hologram Deck */}
            <div className="lg:col-span-7 flex flex-col gap-6 w-full">
              <div className="glass-panel rounded-3xl p-6 border border-gray-800/80 flex flex-col gap-6 items-center justify-center text-center min-h-[500px] relative overflow-hidden bg-gray-950/40">
                <div className="absolute inset-x-0 top-0 h-[1.5px] bg-cyan-500/10 shadow-[0_0_8px_rgba(0,240,255,0.2)] animate-scanline"></div>
                <div className="absolute inset-0 tech-grid opacity-20 pointer-events-none"></div>
                
                {/* Rotating holographic standby compass ring */}
                <div className="w-24 h-24 rounded-full border border-dashed border-cyan-500/20 flex items-center justify-center animate-spin" style={{ animationDuration: "20s" }}>
                  <div className="w-16 h-16 rounded-full border border-dashed border-cyan-500/35 flex items-center justify-center">
                    <Compass className="w-8 h-8 text-cyan-400 opacity-60 animate-pulse" />
                  </div>
                </div>

                <div className="space-y-2 z-10 max-w-sm">
                  <h3 className="font-mono text-sm tracking-widest text-cyan-400 uppercase font-bold">Holographic Projector standby</h3>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans">
                    Bioprojector system calibrated and waiting for baseline parameters. Adjust lifestyle metrics and upload a facial snapshot on the left, then click <span className="text-cyan-300 font-mono font-semibold">Submit & Compile</span> to synthesize your 3D digital twin.
                  </p>
                </div>

                {/* Cyber HUD circle indicators */}
                <div className="relative w-40 h-40 flex items-center justify-center border border-gray-900 rounded-full bg-gray-950/20">
                  <svg viewBox="0 0 100 100" className="w-24 h-24 text-cyan-500/10 animate-pulse">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" />
                    <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.4" />
                    <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.4" />
                  </svg>
                  <span className="absolute font-mono text-[9px] text-cyan-500/40 uppercase tracking-widest bottom-2">AWAITING baseline</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* STAGE 3: OUTPUT STATE - LIVE SIMULATION REVEAL */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
            {/* Left side: Live controls and reset button */}
            <div className="lg:col-span-5 flex flex-col gap-5 w-full">
              {/* Start over scanning controls */}
              <button
                onClick={() => {
                  setAppState("input");
                  setTerminalLogs(prev => [...prev, "SYS: Resetting biomap configuration. Awaiting new baseline scans."]);
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-gray-950 hover:bg-gray-900 border border-gray-800 text-cyan-400 hover:text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.05)]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                RESET & SCAN NEW FACE
              </button>

              <div className="p-4 bg-gray-900/30 rounded-xl border border-gray-800/80 font-mono text-[10px] text-gray-500 uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span>
                <span>Active Driver // Real-time twin adjustments</span>
              </div>

              <MetricsPanel 
                metrics={metrics} 
                onChange={setMetrics} 
                onSelectScenario={handleSelectScenario}
                isPlayingDemo={isPlayingDemo}
                activeScenarioName={activeScenarioName}
              />
            </div>

            {/* Right side: Finished Single 3D Digital Twin and Logs */}
            <div className="lg:col-span-7 flex flex-col gap-6 w-full">
              {/* Massive Single 3D Visualizer */}
              <SingleTwinVisualization 
                metrics={metrics} 
                faceImage={faceImage} 
              />

              {/* Diagnostic Terminal Console Logs */}
              <div className="glass-panel p-5 rounded-2xl border border-gray-800 font-mono text-xs text-gray-300 relative overflow-hidden bg-gray-950/80">
                <div className="flex justify-between items-center mb-2 text-[10px] text-gray-500 uppercase border-b border-gray-800/40 pb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    Diagnostic Console Logs
                  </span>
                  <span className="text-emerald-400">Buffer: Connected</span>
                </div>
                
                <div className="space-y-1 h-[130px] overflow-y-auto font-mono text-[11px] leading-relaxed select-text text-gray-400">
                  {terminalLogs.map((log, index) => {
                    let colorClass = "text-gray-400";
                    if (log.startsWith("ALERT:") || log.includes("dysfunction")) colorClass = "text-red-400 font-semibold";
                    else if (log.startsWith("WARN:")) colorClass = "text-amber-400";
                    else if (log.startsWith("SYS:")) colorClass = "text-cyan-400";
                    else if (log.startsWith("INF:")) colorClass = "text-gray-500";

                    return (
                      <div key={`log-${index}`} className={`flex gap-1.5 items-start ${colorClass}`}>
                        <span className="text-gray-600 select-none">&gt;</span>
                        <span>{log}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION: EDUCATIONAL MANUAL & SCIENCE GRID (Shown on all steps for rich kiosk educational context) */}
        <div className="mt-8">
          <div className="glass-panel rounded-3xl p-6 md:p-8 border border-gray-800">
            
            {/* Section Header */}
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-lg bg-magenta-950/40 border border-magenta-500/20 flex items-center justify-center">
                <BookOpen className="w-4.5 h-4.5 text-magenta-400" />
              </div>
              <div>
                <h3 className="font-mono text-sm tracking-widest text-magenta-300 uppercase font-bold">Biomapping Science Guide</h3>
                <p className="text-xs text-gray-500 font-sans">Educational resource outlining how lifestyle decisions alter physical homeostasis parameters</p>
              </div>
            </div>

            {/* Bento-style Science Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Sleep */}
              <div className="bg-gray-900/40 p-4 rounded-xl border border-gray-800/60 hover:border-cyan-500/20 transition-all duration-200">
                <div className="text-xs font-mono font-bold text-cyan-400 mb-1.5 uppercase">Sleep Deprivation (<span className="text-white">&lt; 5 Hrs</span>)</div>
                <p className="text-[11px] leading-relaxed text-gray-400 font-sans">
                  Simulates neural degradation. The diagnostic filter applies a localized fractal displacement noise distortion around the facial mesh, illustrating decreased cognitive reflex, mental fog, and micro-delays.
                </p>
              </div>

              {/* Card 2: Stress */}
              <div className="bg-gray-900/40 p-4 rounded-xl border border-gray-800/60 hover:border-red-500/20 transition-all duration-200">
                <div className="text-xs font-mono font-bold text-red-400 mb-1.5 uppercase">Cortisol Thermal Load (<span className="text-white">&gt; 7/10</span>)</div>
                <p className="text-[11px] leading-relaxed text-gray-400 font-sans">
                  Replicates critical physical stress. Triggers an expanding, high-frequency red/magenta radial energy field. The primary model borders shift to high-vibrancy warning states with elevated heart pulse simulations.
                </p>
              </div>

              {/* Card 3: Hydration */}
              <div className="bg-gray-900/40 p-4 rounded-xl border border-gray-800/60 hover:border-indigo-500/20 transition-all duration-200">
                <div className="text-xs font-mono font-bold text-indigo-400 mb-1.5 uppercase">Cellular Dehydration (<span className="text-white">&lt; 1.5L</span>)</div>
                <p className="text-[11px] leading-relaxed text-gray-400 font-sans">
                  Models extracellular fluid attrition. Restructures the digital twin skin mesh to display brittle, jagged crack lines across the facial mesh, followed by overall holographic grayscale signal fading.
                </p>
              </div>

              {/* Card 4: Screen Time */}
              <div className="bg-gray-900/40 p-4 rounded-xl border border-gray-800/60 hover:border-magenta-500/20 transition-all duration-200">
                <div className="text-xs font-mono font-bold text-magenta-400 mb-1.5 uppercase">Macular Laser Strain (<span className="text-white">&gt; 8 Hrs</span>)</div>
                <p className="text-[11px] leading-relaxed text-gray-400 font-sans">
                  Illustrates ocular fatigue from continuous screen glare. Extends high-intensity horizontal blue light laser vectors directly from the eye coordinates of the twin, simulating sensory overload.
                </p>
              </div>

            </div>

            {/* Scientific Disclaimer Footer inside guide */}
            <div className="mt-6 p-4 bg-amber-950/20 border border-amber-500/10 rounded-xl flex items-start gap-3 text-amber-200/90 text-xs leading-relaxed font-sans">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block mb-0.5">Educational Purpose Only</strong>
                This application serves as a simplified, stylized scientific simulator designed to demonstrate biological wellness connections interactively. The visual distortions and feedback are metaphorical, educational projections of lifestyle metrics and do not correspond to clinical measurements or diagnostic tools. Consult medical professionals for clinical evaluations.
              </div>
            </div>

          </div>
        </div>

      </main>

      {/* PAGE FOOTER */}
      <footer className="relative z-10 py-6 text-center border-t border-gray-800/60 text-[10px] font-mono text-gray-500 mt-auto bg-cyber-darker/50">
        <p>DIGITAL TWIN WELLNESS SIMULATOR // BIOMAPPING PLATFORM VERSION 4.2.0-SIM</p>
        <p className="mt-1 text-[9px]">DESIGNED FOR SCIENCE MUSEUM INTERACTIVE KIOSKS • CLOUD NETWORK SECURED</p>
      </footer>
    </div>
  );
}
