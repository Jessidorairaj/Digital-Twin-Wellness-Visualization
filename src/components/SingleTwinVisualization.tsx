/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import { 
  Shield, 
  Sparkles, 
  ShieldAlert, 
  Cpu, 
  Terminal, 
  RotateCw, 
  Activity, 
  Eye, 
  Compass, 
  Grid,
  TrendingUp,
  Sliders,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import { gsap } from "gsap";
import * as THREE from "three";
import { WellnessMetrics } from "../types";

interface SingleTwinVisualizationProps {
  metrics: WellnessMetrics;
  faceImage: string | null;
}

type ViewMode = "point_cloud" | "rotation" | "topology" | "render";

export default function SingleTwinVisualization({ metrics, faceImage }: SingleTwinVisualizationProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("rotation");
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [userRotation, setUserRotation] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isRotatingState, setIsRotatingState] = useState<boolean>(true);

  // Calculate wellness indices
  const homeostaticIndex = useMemo(() => {
    const sleepLoss = (5 - Math.min(5, metrics.sleep)) * 8;
    const stressLoss = (metrics.stress - 3) * 4;
    const hydrationLoss = (1.5 - Math.min(1.5, metrics.hydration)) * 12;
    const score = Math.max(25, 98.4 - sleepLoss - stressLoss - hydrationLoss);
    return Math.min(100, score);
  }, [metrics.sleep, metrics.stress, metrics.hydration]);

  const isCritical = useMemo(() => {
    return metrics.sleep < 5 || metrics.stress > 7 || metrics.hydration < 1.5;
  }, [metrics.sleep, metrics.stress, metrics.hydration]);

  // Hydration deficit ratio
  const hydrationDeficitRatio = useMemo(() => {
    if (metrics.hydration >= 1.5) return 0;
    return Math.max(0, (1.5 - metrics.hydration) / 1.5);
  }, [metrics.hydration]);

  // We save the ThreeJS references so we can update parameters dynamically
  const sceneRef = useRef<THREE.Scene | null>(null);
  const faceGroupRef = useRef<THREE.Group | null>(null);
  const faceMeshRef = useRef<THREE.Mesh | null>(null);
  const wireframeMeshRef = useRef<THREE.Mesh | null>(null);
  const pointCloudRef = useRef<THREE.Points | null>(null);

  // Setup the ThreeJS actual 3D Face rendering scene
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 400;
    const height = 380;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 10);

    // 3. Renderer setup with alpha transparency
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(2, 4, 8);
    scene.add(dirLight);

    // Specular cyber colors lighting
    const cyanLight = new THREE.PointLight(0x00f0ff, 1.8, 15);
    cyanLight.position.set(-4, 2, 3);
    scene.add(cyanLight);

    const magentaLight = new THREE.PointLight(0xf000ff, 1.8, 15);
    magentaLight.position.set(4, -2, 3);
    scene.add(magentaLight);

    // 5. 3D Face Geometry (80x80 high-density grid mesh for ultra-precise 3D face structure)
    const faceGeo = new THREE.PlaneGeometry(4.5, 5.5, 80, 80);
    
    // Displace vertices to form an actual 3D protruding face structure (Nose, cheekbones, eyes, jaw, chin)
    const pos = faceGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);

      // Base 3D cylindrical wrap around the face edges
      let z = -0.5 * Math.pow(x / 2.25, 2) - 0.15 * Math.pow(y / 2.75, 2);

      // Protruding nose bridge & tip
      const noseTip = 0.95 * Math.exp(-Math.pow(x / 0.35, 2) - Math.pow((y + 0.1) / 0.8, 2));
      const noseBridge = 0.55 * Math.exp(-Math.pow(x / 0.18, 2)) * (1.0 - Math.exp(-Math.pow((y - 0.8) / 1.5, 2))) * (y > -1.2 ? 1 : 0);
      z += Math.max(noseTip, noseBridge);

      // Cheekbones protrusion
      const leftCheek = 0.38 * Math.exp(-Math.pow((x + 1.1) / 0.7, 2) - Math.pow((y + 0.3) / 0.9, 2));
      const rightCheek = 0.38 * Math.exp(-Math.pow((x - 1.1) / 0.7, 2) - Math.pow((y + 0.3) / 0.9, 2));
      z += leftCheek + rightCheek;

      // Eyeballs / sockets indentation
      const leftEye = -0.22 * Math.exp(-Math.pow((x + 0.75) / 0.45, 2) - Math.pow((y - 0.7) / 0.35, 2));
      const rightEye = -0.22 * Math.exp(-Math.pow((x - 0.75) / 0.45, 2) - Math.pow((y - 0.7) / 0.35, 2));
      z += leftEye + rightEye;

      // Mouth and Lips structure
      const lips = 0.18 * Math.exp(-Math.pow(x / 0.7, 2) - Math.pow((y + 0.9) / 0.25, 2));
      z += lips;

      // Chin structure
      const chin = 0.32 * Math.exp(-Math.pow(x / 0.6, 2) - Math.pow((y + 1.6) / 0.5, 2));
      z += chin;

      // Deform using wellness parameters
      if (metrics.stress > 5) {
        // High cortisol ripples across face
        const ripple = Math.sin(x * 12 + y * 12) * 0.05 * ((metrics.stress - 5) / 5);
        z += ripple;
      }
      if (metrics.sleep < 5) {
        // Neural micro glitches
        const glitch = (Math.sin(y * 45) * 0.03 + (Math.random() - 0.5) * 0.015) * ((5 - metrics.sleep) / 5);
        z += glitch;
      }
      if (metrics.hydration < 1.5) {
        // Dehydration dry shrinkage
        const dry = Math.cos(y * 22) * 0.02 * ((1.5 - metrics.hydration) / 1.5);
        z += dry;
      }

      pos.setZ(i, z);
    }
    faceGeo.computeVertexNormals();

    // 6. Create texture mapping loader
    const faceGroup = new THREE.Group();
    faceGroupRef.current = faceGroup;
    scene.add(faceGroup);

    // Initial default high-tech procedurally generated cyber grid texture
    const createCyberTexture = () => {
      const size = 512;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Radial cyber background
        const grad = ctx.createRadialGradient(size/2, size/2, 10, size/2, size/2, size*0.7);
        grad.addColorStop(0, "rgba(6, 182, 212, 0.4)");
        grad.addColorStop(0.5, "rgba(124, 58, 237, 0.15)");
        grad.addColorStop(1, "rgba(3, 7, 18, 0.9)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);

        // Cyber grids
        ctx.strokeStyle = "rgba(0, 240, 255, 0.45)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < size; i += 32) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, size);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(size, i);
          ctx.stroke();
        }

        // Radar circle targets
        ctx.strokeStyle = "rgba(240, 0, 255, 0.65)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(size/2, size/2, 120, 0, Math.PI*2);
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
        ctx.beginPath();
        ctx.arc(size/2, size/2, 8, 0, Math.PI*2);
        ctx.fillStyle = "rgba(0, 240, 255, 0.8)";
        ctx.fill();
        ctx.stroke();
      }
      return new THREE.CanvasTexture(canvas);
    };

    let userTexture: THREE.Texture;
    if (faceImage) {
      userTexture = new THREE.TextureLoader().load(faceImage, () => {
        renderer.render(scene, camera);
      });
      userTexture.colorSpace = THREE.SRGBColorSpace;
    } else {
      userTexture = createCyberTexture();
    }

    // 7. Base Textured 3D Face mesh
    const faceMat = new THREE.MeshStandardMaterial({
      map: userTexture,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });

    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    faceMeshRef.current = faceMesh;
    faceGroup.add(faceMesh);

    // 8. Glowing 3D Wireframe overlay (exactly follows the mesh geometry depth)
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    const wireframeMesh = new THREE.Mesh(faceGeo, wireframeMat);
    wireframeMesh.position.z = 0.015; // slightly ahead to prevent clipping z-fighting
    wireframeMeshRef.current = wireframeMesh;
    faceGroup.add(wireframeMesh);

    // 9. Point Cloud Dots overlay for POINT CLOUD mode
    const dotPointsGeo = faceGeo.clone();
    const pointCloudMat = new THREE.PointsMaterial({
      color: 0x22d3ee,
      size: 0.055,
      transparent: true,
      opacity: 0.9,
    });
    const pointCloud = new THREE.Points(dotPointsGeo, pointCloudMat);
    pointCloud.position.z = 0.02;
    pointCloud.visible = false;
    pointCloudRef.current = pointCloud;
    faceGroup.add(pointCloud);

    // 10. Smooth GSAP profile-to-front rotation animation on mount!
    // Rotates the actual 3D face mesh from profile (-90 deg) to front (0 deg)
    faceGroup.rotation.y = -Math.PI / 2;
    faceGroup.rotation.x = -0.05;

    gsap.to(faceGroup.rotation, {
      y: 0,
      duration: 2.8,
      ease: "power4.out",
      onComplete: () => {
        setIsRotatingState(false);
      }
    });

    // 11. Render Animation loop
    let animFrame: number;
    const animate = () => {
      animFrame = requestAnimationFrame(animate);

      // Light rotation/breathing animation
      const time = Date.now() * 0.001;
      cyanLight.position.x = Math.sin(time) * 5;
      magentaLight.position.x = Math.cos(time) * 5;

      // Soft breathing motion if not being dragged
      if (!isRotatingState) {
        faceGroup.rotation.y += (userRotation.y - faceGroup.rotation.y) * 0.1;
        faceGroup.rotation.x += (userRotation.x - faceGroup.rotation.x) * 0.1;
      }

      renderer.render(scene, camera);
    };
    animate();

    // 12. Mouse / Touch Drag control to rotate 3D mesh manually
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      setIsRotatingState(true);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevX;
      const deltaY = e.clientY - prevY;

      faceGroup.rotation.y += deltaX * 0.008;
      faceGroup.rotation.x += deltaY * 0.008;

      // Cap limits so they don't spin head fully upside down
      faceGroup.rotation.x = Math.max(-0.6, Math.min(0.6, faceGroup.rotation.x));
      faceGroup.rotation.y = Math.max(-1.4, Math.min(1.4, faceGroup.rotation.y));

      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onMouseUp = () => {
      isDragging = false;
      setUserRotation({ x: faceGroup.rotation.x, y: faceGroup.rotation.y });
      setIsRotatingState(false);
    };

    // Touch support for mobiles
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        isDragging = true;
        prevX = e.touches[0].clientX;
        prevY = e.touches[0].clientY;
        setIsRotatingState(true);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length === 0) return;
      const deltaX = e.touches[0].clientX - prevX;
      const deltaY = e.touches[0].clientY - prevY;

      faceGroup.rotation.y += deltaX * 0.008;
      faceGroup.rotation.x += deltaY * 0.008;

      faceGroup.rotation.x = Math.max(-0.6, Math.min(0.6, faceGroup.rotation.x));
      faceGroup.rotation.y = Math.max(-1.4, Math.min(1.4, faceGroup.rotation.y));

      prevX = e.touches[0].clientX;
      prevY = e.touches[0].clientY;
    };

    const canvas = canvasRef.current;
    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    canvas.addEventListener("touchstart", onTouchStart);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onMouseUp);

    // Resize observer
    const handleResize = () => {
      if (!containerRef.current || !canvasRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      camera.aspect = newWidth / height;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, height);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animFrame);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      canvas.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onMouseUp);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [faceImage, metrics]);

  // Handle View Mode UI changes
  useEffect(() => {
    if (!faceMeshRef.current || !wireframeMeshRef.current || !pointCloudRef.current) return;

    const faceMesh = faceMeshRef.current;
    const wireMesh = wireframeMeshRef.current;
    const ptCloud = pointCloudRef.current;

    const wireMat = wireMesh.material as THREE.MeshBasicMaterial;

    if (viewMode === "point_cloud") {
      faceMesh.visible = false;
      wireMesh.visible = false;
      ptCloud.visible = true;
    } else if (viewMode === "rotation") {
      faceMesh.visible = true;
      wireMesh.visible = true;
      ptCloud.visible = false;
      wireMat.color.setHex(0x10b981); // Emerald wire
      wireMat.opacity = 0.35;
    } else if (viewMode === "topology") {
      faceMesh.visible = true;
      wireMesh.visible = true;
      ptCloud.visible = false;
      wireMat.color.setHex(0xf59e0b); // Amber dense wire
      wireMat.opacity = 0.78;
    } else if (viewMode === "render") {
      faceMesh.visible = true;
      wireMesh.visible = true;
      ptCloud.visible = false;
      wireMat.color.setHex(0xf000ff); // Magenta glowing wire
      wireMat.opacity = 0.25;
    }
  }, [viewMode]);

  // Re-run the smooth profile-to-front GSAP sweep
  const triggerReconstruction = () => {
    if (!faceGroupRef.current) return;
    setIsRotatingState(true);
    faceGroupRef.current.rotation.y = -Math.PI / 2;
    faceGroupRef.current.rotation.x = -0.05;

    gsap.to(faceGroupRef.current.rotation, {
      y: 0,
      duration: 2.2,
      ease: "power3.out",
      onComplete: () => {
        setIsRotatingState(false);
        setUserRotation({ x: -0.05, y: 0 });
      }
    });
  };

  return (
    <div className={`glass-panel rounded-3xl p-6 border transition-all duration-500 flex flex-col justify-between overflow-hidden relative min-h-[580px] bg-cyber-darker/90 ${
      isCritical ? "border-red-500/20 shadow-[0_0_25px_rgba(239,68,68,0.05)]" : "border-cyan-500/15 shadow-[0_0_25px_rgba(6,182,212,0.05)]"
    }`}>
      {/* Dynamic tech scanline */}
      <div className="absolute inset-x-0 top-0 h-[1.5px] bg-cyan-400/50 shadow-[0_0_10px_rgba(0,240,255,0.5)] animate-scanline"></div>
      <div className="absolute inset-0 tech-grid opacity-20 pointer-events-none"></div>

      {/* High-Tech Framing Brackets */}
      <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-cyan-500/40"></div>
      <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-cyan-500/40"></div>
      <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-cyan-500/40"></div>
      <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-cyan-500/40"></div>

      {/* TOP HEADER CONTROLS */}
      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-800/80 pb-4">
        <div>
          <span className="font-mono text-[9px] tracking-widest text-cyan-400 font-bold uppercase block">
            Holographic Projector Deck // Platform Output
          </span>
          <h2 className="font-mono text-sm uppercase text-white tracking-wider flex items-center gap-1.5 mt-0.5">
            <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: "12s" }} />
            3D Volumetric Face reconstruction
          </h2>
        </div>

        {/* Diagnostic Preset Buttons resembling the 2nd Image's 4 Panels */}
        <div className="flex flex-wrap gap-1 bg-gray-950 p-1 rounded-xl border border-gray-800 font-mono text-[9px]">
          <button
            onClick={() => setViewMode("point_cloud")}
            className={`px-2 py-1 rounded-md font-bold transition-all cursor-pointer ${
              viewMode === "point_cloud" ? "bg-cyan-950 text-cyan-400 border border-cyan-500/30" : "text-gray-500 hover:text-cyan-300"
            }`}
          >
            POINT CLOUD
          </button>
          <button
            onClick={() => setViewMode("rotation")}
            className={`px-2 py-1 rounded-md font-bold transition-all cursor-pointer ${
              viewMode === "rotation" ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30" : "text-gray-500 hover:text-emerald-300"
            }`}
          >
            ROTATE 90°
          </button>
          <button
            onClick={() => setViewMode("topology")}
            className={`px-2 py-1 rounded-md font-bold transition-all cursor-pointer ${
              viewMode === "topology" ? "bg-amber-950 text-amber-400 border border-amber-500/30" : "text-gray-500 hover:text-amber-300"
            }`}
          >
            TOPOLOGY MESH
          </button>
          <button
            onClick={() => setViewMode("render")}
            className={`px-2 py-1 rounded-md font-bold transition-all cursor-pointer ${
              viewMode === "render" ? "bg-magenta-950 text-magenta-400 border border-magenta-500/30" : "text-gray-500 hover:text-magenta-300"
            }`}
          >
            FINAL RENDER
          </button>
        </div>
      </div>

      {/* CENTRAL 3D VIEWPORT CONTAINER */}
      <div ref={containerRef} className="relative z-10 flex-grow flex flex-col items-center justify-center py-6 min-h-[380px] cursor-grab active:cursor-grabbing">
        
        {/* Holographic sweeps & glowing degree circles */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg className="w-80 h-80 text-cyan-500/10 animate-spin" style={{ animationDuration: "35s" }} viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.2" />
            <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="15 5" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="0.3" strokeDasharray="2 6" />
          </svg>

          {/* Green Sweep Arrow from 2nd Image Panel 2 */}
          {viewMode === "rotation" && (
            <svg className="absolute w-72 h-72 text-green-400/40" viewBox="0 0 100 100">
              <path d="M 15 50 A 35 35 0 0 1 50 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" className="animate-pulse" />
              <path d="M 50 85 A 35 35 0 0 1 85 50" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
              <polygon points="50,11 54,15 50,19" fill="currentColor" />
              <polygon points="81,50 85,54 89,50" fill="currentColor" />
              <text x="32" y="28" fill="currentColor" fontSize="5" fontFamily="monospace" className="font-bold uppercase tracking-wider">
                SIDE-TO-FRONT ANIMATION PATH
              </text>
            </svg>
          )}

          {/* Topology mesh rings from Panel 3 */}
          {viewMode === "topology" && (
            <svg className="absolute w-72 h-72 text-amber-500/20" viewBox="0 0 100 100">
              <ellipse cx="50" cy="50" rx="35" ry="46" fill="none" stroke="currentColor" strokeWidth="0.4" />
              <ellipse cx="50" cy="50" rx="20" ry="46" fill="none" stroke="currentColor" strokeWidth="0.4" />
              <path d="M 15 50 L 85 50 M 50 4 L 50 96" stroke="currentColor" strokeWidth="0.3" strokeDasharray="1 3" />
            </svg>
          )}
        </div>

        {/* 3D WebGL Canvas */}
        <canvas ref={canvasRef} className="w-full h-[380px] max-w-[420px] transition-all duration-300" />

        {/* HUD TELEMETRY LABELS (pointing directly to 3D facial areas) */}
        <div className="absolute top-12 left-6 pointer-events-none font-mono text-[9px] text-gray-500 max-w-[120px] space-y-1 bg-gray-950/75 p-1.5 rounded border border-gray-900">
          <div className="text-cyan-400 font-bold uppercase">MACULAR SCAN:</div>
          <div>DEPTH RESOLUTION: 100%</div>
          <div className="text-gray-400">{metrics.screenTime > 8 ? "RETINAL_FATIGUE" : "RETINAL_OK"}</div>
        </div>

        <div className="absolute top-12 right-6 pointer-events-none font-mono text-[9px] text-gray-500 max-w-[120px] text-right space-y-1 bg-gray-950/75 p-1.5 rounded border border-gray-900">
          <div className="text-amber-400 font-bold uppercase">POLY COUNT:</div>
          <div>GRID: 80 x 80</div>
          <div className="text-gray-400">UV_TEXTURE_MAPPED</div>
        </div>

        {/* Central interactive sweep button */}
        <button
          onClick={triggerReconstruction}
          className="mt-4 px-4 py-2 bg-gray-950 border border-gray-800 hover:border-cyan-500/40 text-cyan-400 text-[10px] font-mono font-bold uppercase tracking-wider rounded-xl transition-all duration-200 hover:text-cyan-300 flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.05)]"
        >
          <RotateCw className="w-3.5 h-3.5" />
          RE-RUN BIOMETRIC SWEEP
        </button>

        <div className="mt-2 text-center text-gray-500 font-mono text-[9px] uppercase tracking-widest pointer-events-none animate-pulse">
          ⚡ Left-click and Drag / Touch and Swipe to orbit actual 3D Face Mesh depth ⚡
        </div>

      </div>

      {/* BIOMETRIC INTEGRATION STATS & METRICS OVERVIEW */}
      <div className="relative z-10 border-t border-gray-800/80 pt-4 mt-2">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          
          <div className="p-2.5 bg-gray-950/50 rounded-xl border border-gray-800">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Homeostatic Index</span>
            <span className={`text-sm font-mono font-bold block mt-0.5 ${isCritical ? "text-red-400" : "text-cyan-400"}`}>
              {homeostaticIndex.toFixed(1)}%
            </span>
          </div>

          <div className="p-2.5 bg-gray-950/50 rounded-xl border border-gray-800">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Ocular Macular load</span>
            <span className={`text-sm font-mono font-bold block mt-0.5 ${metrics.screenTime > 8 ? "text-red-400 animate-pulse" : "text-purple-400"}`}>
              {metrics.screenTime > 8 ? "RETINAL_FATIGUE" : "STABLE_BASELINE"}
            </span>
          </div>

          <div className="p-2.5 bg-gray-950/50 rounded-xl border border-gray-800">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Epidermis Hydration</span>
            <span className={`text-sm font-mono font-bold block mt-0.5 ${metrics.hydration < 1.5 ? "text-red-400" : "text-indigo-400"}`}>
              {((metrics.hydration / 4) * 100).toFixed(0)}%
            </span>
          </div>

          <div className="p-2.5 bg-gray-950/50 rounded-xl border border-gray-800">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Mesh density</span>
            <span className="text-sm font-mono font-bold text-amber-400 block mt-0.5">
              1.2M QUADS
            </span>
          </div>

        </div>

        {/* High-tech status bar alerts */}
        {isCritical && (
          <div className="mt-3.5 p-2.5 rounded-xl bg-red-950/25 border border-red-500/20 flex items-center gap-2 text-red-300 font-mono text-[10px] uppercase tracking-wider animate-pulse">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>CRITICAL METRIC CONTOUR ANOMALY DETECTED // BIOME ROTATION IMPEDED</span>
          </div>
        )}
      </div>

    </div>
  );
}
