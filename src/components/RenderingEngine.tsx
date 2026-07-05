/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Cpu, RefreshCw, Layers, CheckCircle, Flame, Shield, HelpCircle } from "lucide-react";

interface RenderingEngineProps {
  faceImage: string | null;
  onComplete: () => void;
}

export default function RenderingEngine({ faceImage, onComplete }: RenderingEngineProps) {
  const [progress, setProgress] = useState<number>(0);
  const [rotationY, setRotationY] = useState<number>(-90); // starts at -90deg (profile side)
  const [stage, setStage] = useState<string>("INITIATING SCANNER");
  const [isDone, setIsDone] = useState<boolean>(false);

  useEffect(() => {
    const duration = 4500; // 4.5 seconds for full biometric render sequence
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(elapsed / duration, 1);
      
      // Update progress percent
      const currentProgress = Math.floor(pct * 100);
      setProgress(currentProgress);

      // Interpolate rotation from -90 degrees to 0 degrees
      const currentAngle = -90 + (pct * 90);
      setRotationY(currentAngle);

      // Dynamic stages
      if (currentProgress < 20) {
        setStage("INGESTING POINT CLOUD...");
      } else if (currentProgress < 45) {
        setStage("TRIANGULATION MESH ALIGNMENT...");
      } else if (currentProgress < 70) {
        setStage("MAPPING BIOMETRIC TEXTURES...");
      } else if (currentProgress < 90) {
        setStage("RECONSTRUCTING 3D VOLUMETRICS...");
      } else {
        setStage("RAY-TRACING RENDER COMPLETE.");
      }

      if (pct < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsDone(true);
        // Delay completion slightly so user can relish the final render success screen
        setTimeout(() => {
          onComplete();
        }, 1200);
      }
    };

    requestAnimationFrame(animate);
  }, [onComplete]);

  return (
    <div className="glass-panel p-6 md:p-8 rounded-3xl border border-cyan-500/30 flex flex-col items-center justify-center min-h-[500px] relative overflow-hidden bg-cyber-darker/90">
      {/* Decorative scanline */}
      <div className="absolute inset-x-0 top-0 h-[1.5px] bg-cyan-400/80 shadow-[0_0_8px_rgba(0,240,255,0.8)] animate-scanline"></div>
      <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none"></div>

      {/* High-tech corner frames */}
      <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-400"></div>
      <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-cyan-400"></div>
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-cyan-400"></div>
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-400"></div>

      {/* Main 3D viewport container */}
      <div className="relative w-full max-w-sm aspect-square flex items-center justify-center mb-6">
        
        {/* Curved rotation feedback arrows in background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg className="w-80 h-80 text-cyan-500/20 animate-spin" style={{ animationDuration: "25s" }} viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="5 5" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="30 10" />
          </svg>
          
          {/* S-to-F Curved sweep arrow */}
          <svg className="absolute w-72 h-72 text-green-400/50" viewBox="0 0 100 100">
            <path d="M 15 50 A 35 35 0 0 1 50 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" />
            <polygon points="50,11 55,15 50,19" fill="currentColor" />
            <text x="30" y="30" fill="currentColor" fontSize="6" fontFamily="monospace" className="font-bold">
              90° SIDE-TO-FRONT PATH
            </text>
          </svg>
        </div>

        {/* Outer orbital wireframe rotating circle */}
        <div className="absolute w-64 h-64 border border-dashed border-cyan-500/30 rounded-full animate-pulse"></div>

        {/* True 3D Rotating Mesh Stage */}
        <div 
          className="relative w-48 h-48 flex items-center justify-center transition-all duration-75"
          style={{
            perspective: "1000px",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Inner 3D Rotating Model container */}
          <div 
            className="w-full h-full relative flex items-center justify-center"
            style={{
              transform: `rotateY(${rotationY}deg)`,
              transformStyle: "preserve-3d",
              transition: "transform 0.05s linear",
            }}
          >
            {/* Backplane Grid (Behind Face) */}
            <div 
              className="absolute w-40 h-40 border border-cyan-500/10 rounded-full flex items-center justify-center"
              style={{
                transform: "translateZ(-30px)",
                background: "radial-gradient(circle, rgba(0,240,255,0.05) 0%, transparent 70%)"
              }}
            >
              <div className="w-28 h-28 border border-dashed border-cyan-500/15 rounded-full"></div>
            </div>

            {/* Target Face Picture (Mapped 3D Model) */}
            <div 
              className="absolute w-36 h-36 rounded-full border-2 border-cyan-500/40 overflow-hidden bg-gray-950/80 shadow-[0_0_20px_rgba(0,240,255,0.2)]"
              style={{
                transform: "translateZ(0px)",
                backfaceVisibility: "visible",
              }}
            >
              {faceImage ? (
                <img 
                  src={faceImage} 
                  alt="Biometric render" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full bg-cyan-950/20 flex flex-col items-center justify-center text-cyan-400">
                  <Cpu className="w-10 h-10 animate-pulse" />
                  <span className="text-[9px] font-mono mt-1.5 uppercase">HOLOCAGE</span>
                </div>
              )}
              {/* Scanline overlay directly on the image */}
              <div className="absolute inset-0 bg-cyan-500/10 mix-blend-color-dodge"></div>
              <div className="absolute inset-x-0 h-0.5 bg-cyan-400/60 animate-scanline"></div>
            </div>

            {/* Front-Facing Holographic Wireframe Grid Overlay (In Front of Face) */}
            <div 
              className="absolute w-40 h-40 border border-green-500/30 rounded-full flex items-center justify-center pointer-events-none"
              style={{
                transform: "translateZ(25px)",
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full text-green-400/60 opacity-85">
                <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 3" />
                {/* Simulated geometric mesh vertices */}
                <path d="M 15 50 L 85 50 M 50 15 L 50 85" stroke="currentColor" strokeWidth="0.4" />
                <path d="M 25 25 L 75 75 M 25 75 L 75 25" stroke="currentColor" strokeWidth="0.4" strokeDasharray="1 3" />
                <ellipse cx="50" cy="50" rx="35" ry="48" fill="none" stroke="currentColor" strokeWidth="0.6" />
                <ellipse cx="50" cy="50" rx="20" ry="48" fill="none" stroke="currentColor" strokeWidth="0.4" />
                
                {/* Highlighted landmark face nodes */}
                <circle cx="50" cy="35" r="1.5" fill="#39ff14" /> {/* Forehead */}
                <circle cx="50" cy="65" r="1.5" fill="#39ff14" /> {/* Chin */}
                <circle cx="35" cy="50" r="1.2" fill="#39ff14" /> {/* Left cheek */}
                <circle cx="65" cy="50" r="1.2" fill="#39ff14" /> {/* Right cheek */}
                <circle cx="43" cy="46" r="1" fill="#00f0ff" /> {/* Left eye */}
                <circle cx="57" cy="46" r="1" fill="#00f0ff" /> {/* Right eye */}
              </svg>
            </div>

            {/* Lateral Profile Scanner Indicators */}
            <div 
              className="absolute border-l-2 border-dashed border-cyan-400 h-28"
              style={{
                transform: "rotateY(90deg) translateZ(75px)",
                opacity: 0.5,
              }}
            ></div>
          </div>
        </div>

        {/* Live coordinate floating telemetry labels */}
        <div className="absolute bottom-4 left-4 font-mono text-[9px] text-cyan-400/60 bg-gray-950/70 p-2 rounded border border-gray-800">
          <div>CAM_INGESTION_ROT: {rotationY.toFixed(1)}°</div>
          <div>VOL_DENSITY: 99.42%</div>
        </div>
        <div className="absolute top-4 right-4 font-mono text-[9px] text-green-400/60 bg-gray-950/70 p-2 rounded border border-gray-800 text-right">
          <div>FPS: 60.0 // LOP: 468</div>
          <div>MESH_RECON: ACTIVE</div>
        </div>
      </div>

      {/* Progress Readout Controls */}
      <div className="w-full max-w-sm space-y-4">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold animate-pulse">
              {stage}
            </span>
            <span className="text-xs text-gray-400 font-sans block">
              Synthesizing 3D wellness avatar skeleton...
            </span>
          </div>
          <span className="font-mono text-xl text-cyan-300 font-bold">
            {progress}%
          </span>
        </div>

        {/* Tech styled progress bar */}
        <div className="h-2 w-full bg-gray-900 rounded-full p-0.5 border border-cyan-500/20 overflow-hidden relative">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 to-green-400 rounded-full shadow-[0_0_10px_rgba(0,240,255,0.5)] transition-all duration-75"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        {/* Rendering telemetry details */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="p-2.5 bg-gray-900/60 rounded-xl border border-gray-800/80 font-mono text-[10px]">
            <span className="text-gray-500 block">TOPOLOGY MAPPING</span>
            <span className="text-cyan-400 font-semibold uppercase">Decimated Quads</span>
          </div>
          <div className="p-2.5 bg-gray-900/60 rounded-xl border border-gray-800/80 font-mono text-[10px]">
            <span className="text-gray-500 block">RENDER TYPE</span>
            <span className="text-green-400 font-semibold uppercase">Raytraced HDLOP</span>
          </div>
        </div>
      </div>

      {isDone && (
        <div className="absolute inset-0 bg-gray-950/90 flex flex-col items-center justify-center p-6 text-center z-20 backdrop-blur-sm animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-950/50 border border-emerald-500 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] mb-4 animate-bounce">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h4 className="font-mono text-sm tracking-wider text-emerald-400 uppercase font-bold mb-1">
            Biometric Reconstruction Successful
          </h4>
          <p className="text-xs text-gray-400 font-sans max-w-xs">
            Digital Twin synthesized from facial coordinates. Loading visual feedback parameters...
          </p>
        </div>
      )}
    </div>
  );
}
