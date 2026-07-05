/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { Camera, Upload, X, RefreshCw, UserCheck, Sparkles, VideoOff } from "lucide-react";

interface FaceScannerProps {
  onFaceScanned: (imageSrc: string) => void;
  currentFace: string | null;
}

export default function FaceScanner({ onFaceScanned, currentFace }: FaceScannerProps) {
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera stream tracks on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 400, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(err => {
          console.error("Error playing video:", err);
        });
      }
    } catch (err: any) {
      console.error("Error accessing webcam:", err);
      setCameraError("Unable to access camera. Please ensure camera permission is granted or upload a photo instead.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      
      if (context) {
        // We want a square crop matching the camera width and height
        const size = Math.min(video.videoWidth, video.videoHeight);
        canvas.width = size;
        canvas.height = size;
        
        // Calculate offset to crop center square
        const sx = (video.videoWidth - size) / 2;
        const sy = (video.videoHeight - size) / 2;
        
        context.drawImage(video, sx, sy, size, size, 0, 0, size, size);
        
        // Convert to base64
        const dataUrl = canvas.toDataURL("image/jpeg");
        onFaceScanned(dataUrl);
        stopCamera();
      }
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onFaceScanned(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetFace = () => {
    onFaceScanned(""); // empty means reset to cyberface
  };

  return (
    <div id="face-input-section" className="glass-panel p-5 rounded-2xl glow-cyan border border-cyan-500/20 relative overflow-hidden transition-all duration-300">
      {/* Absolute futuristic decoration */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-400"></div>
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-400"></div>
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-400"></div>
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-400"></div>
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
          <h3 className="font-mono text-sm tracking-widest text-cyan-300 uppercase font-semibold">Face Scan Ingestion</h3>
        </div>
        {currentFace && (
          <button 
            onClick={handleResetFace}
            className="text-xs font-mono text-gray-400 hover:text-cyan-400 flex items-center gap-1 transition-colors duration-150"
            title="Reset to default cyber face"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Twin
          </button>
        )}
      </div>

      {!isCameraActive ? (
        <div 
          className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center text-center transition-all duration-200 ${
            isDragging 
              ? "border-cyan-400 bg-cyan-950/20" 
              : "border-gray-700/60 hover:border-cyan-500/40 hover:bg-gray-800/10"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {currentFace ? (
            <div className="flex flex-col items-center">
              <div className="relative w-24 h-24 rounded-full p-1 border-2 border-cyan-400/80 shadow-[0_0_15px_rgba(0,240,255,0.3)] bg-gray-900 overflow-hidden mb-3">
                <img 
                  src={currentFace} 
                  alt="Scanned biometric face" 
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-cyan-500/10 pointer-events-none mix-blend-color-dodge"></div>
              </div>
              <p className="text-xs font-mono text-emerald-400 flex items-center gap-1 justify-center mb-1">
                <UserCheck className="w-3.5 h-3.5" /> Biometrics Mapped
              </p>
              <p className="text-[10px] text-gray-400 font-mono mb-4">Twin face successfully generated</p>
            </div>
          ) : (
            <div className="flex flex-col items-center mb-3">
              <div className="w-12 h-12 rounded-full bg-cyan-950/30 flex items-center justify-center border border-cyan-500/10 mb-3">
                <Upload className="w-5 h-5 text-cyan-400" />
              </div>
              <p className="text-sm font-sans font-medium text-gray-300">Drag & drop profile picture here</p>
              <p className="text-xs font-mono text-gray-500 mt-1">PNG, JPG, or WEBP up to 5MB</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 justify-center w-full mt-1">
            <label className="cursor-pointer bg-gray-800/80 hover:bg-cyan-950/40 hover:text-cyan-400 text-gray-300 text-xs font-mono py-2 px-3.5 rounded-lg border border-gray-700 hover:border-cyan-500/30 transition-all duration-150 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              Upload Image
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </label>
            
            <button
              onClick={startCamera}
              className="bg-cyan-500 hover:bg-cyan-400 text-gray-950 text-xs font-mono font-semibold py-2 px-3.5 rounded-lg transition-all duration-150 flex items-center gap-1.5 shadow-[0_0_10px_rgba(0,240,255,0.2)] hover:shadow-[0_0_15px_rgba(0,240,255,0.4)]"
            >
              <Camera className="w-3.5 h-3.5" />
              Scan Face to Generate Twin
            </button>
          </div>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden bg-gray-950 border border-cyan-500/30 aspect-square flex flex-col justify-between p-4">
          {/* Webcam stream view */}
          <video 
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            playsInline
            muted
          />
          
          {/* Cyberpunk Scanner Overlays */}
          <div className="absolute inset-0 pointer-events-none border border-cyan-500/10">
            {/* Corner brackets */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-400"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-cyan-400"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-cyan-400"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-400"></div>
            
            {/* Moving scan bar */}
            <div className="absolute inset-x-0 h-0.5 bg-cyan-400/80 shadow-[0_0_8px_rgba(0,240,255,0.8)] animate-scanline"></div>
            
            {/* Center target circle */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border border-dashed border-cyan-400/40 rounded-full animate-spinner-pulse flex items-center justify-center">
                <div className="w-44 h-44 border border-cyan-400/20 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Close button at top-right */}
          <div className="z-10 flex justify-between items-center w-full">
            <span className="bg-red-950/80 text-red-400 border border-red-500/30 text-[10px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> LIVE STREAM
            </span>
            <button 
              onClick={stopCamera}
              className="bg-gray-900/80 hover:bg-gray-800 text-gray-300 p-1.5 rounded-lg border border-gray-700 transition-colors duration-150"
              title="Close Camera"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Controls at bottom */}
          <div className="z-10 flex gap-2 justify-center w-full">
            <button
              onClick={capturePhoto}
              className="bg-cyan-500 hover:bg-cyan-400 text-gray-950 text-xs font-mono font-bold py-2 px-4 rounded-lg shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all duration-150 uppercase tracking-wider"
            >
              Capture Biometric Frame
            </button>
          </div>
        </div>
      )}

      {cameraError && (
        <div className="mt-3 p-3 bg-red-950/40 border border-red-500/20 rounded-lg flex items-start gap-2 text-red-200">
          <VideoOff className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
          <p className="text-[11px] font-mono leading-normal">{cameraError}</p>
        </div>
      )}

      {/* Offscreen canvas to capture picture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
