"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { RotateCw, Sparkles } from "lucide-react";

export type CameraAnglePreset = "hero" | "front" | "camera" | "side";

interface Smartphone3DModelProps {
  brand: string;
  model: string;
  colorHex: string;
  colorName: string;
  fallbackImage: string;
  anglePreset?: CameraAnglePreset;
  autoRotate?: boolean;
  onSelectFinishHint?: string;
}

function createScreenCanvasTexture(
  brand: string,
  model: string,
  colorName: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Rich dark OLED gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, 512, 1024);
    grad.addColorStop(0, "#050914");
    grad.addColorStop(0.45, "#0B1D48");
    grad.addColorStop(0.78, "#1E3A8A");
    grad.addColorStop(1, "#070B14");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 1024);

    // Subtle glowing radial aura tinted by device accent
    const aura = ctx.createRadialGradient(256, 380, 20, 256, 380, 320);
    aura.addColorStop(0, `${accentHex}55`);
    aura.addColorStop(0.55, "#3B82F622");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 512, 1024);

    // Dynamic island / punch-hole pill
    ctx.fillStyle = "#020617";
    ctx.beginPath();
    ctx.roundRect(196, 28, 120, 30, 15);
    ctx.fill();

    // Status bar details
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "bold 20px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("9:41", 40, 50);
    ctx.textAlign = "right";
    ctx.fillText("5G  100%", 472, 50);

    // Giant Lockscreen Time
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.font = "800 112px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("10:09", 256, 225);

    ctx.fillStyle = "rgba(226,232,240,0.85)";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText("Sri Mobiles · Jagtial", 256, 266);

    // Glassmorphic spec pill on screen
    ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(44, 670, 424, 210, 32);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FBBF24";
    ctx.font = "bold 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(brand.toUpperCase(), 256, 725);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 30px system-ui, -apple-system, sans-serif";
    const truncatedModel = model.length > 22 ? `${model.slice(0, 21)}…` : model;
    ctx.fillText(truncatedModel, 256, 772);

    ctx.fillStyle = "#93C5FD";
    ctx.font = "600 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(`${colorName} · 120Hz OLED`, 256, 816);

    ctx.fillStyle = "#34D399";
    ctx.font = "bold 18px system-ui, -apple-system, sans-serif";
    ctx.fillText("₹0 Down Payment EMI Available*", 256, 855);

    // Home indicator bar
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.roundRect(176, 986, 160, 8, 4);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

const ANGLE_TARGETS: Record<CameraAnglePreset, { x: number; y: number }> = {
  hero: { x: 0.14, y: -0.52 },
  front: { x: 0.04, y: 0.0 },
  camera: { x: 0.18, y: Math.PI - 0.35 },
  side: { x: 0.06, y: -Math.PI / 2.2 },
};

export function Smartphone3DModel({
  brand,
  model,
  colorHex,
  colorName,
  fallbackImage,
  anglePreset = "hero",
  autoRotate = true,
}: Smartphone3DModelProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const targetRotRef = useRef<{ x: number; y: number }>({
    x: ANGLE_TARGETS[anglePreset].x,
    y: ANGLE_TARGETS[anglePreset].y,
  });
  const autoRotateRef = useRef(autoRotate);
  const isDraggingRef = useRef(false);

  // Sync props to animation refs without tearing down WebGL context
  useEffect(() => {
    targetRotRef.current = { ...ANGLE_TARGETS[anglePreset] };
  }, [anglePreset]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const timer = window.setTimeout(() => setWebglFailed(true), 0);
      return () => window.clearTimeout(timer);
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 400;

    // Cap DPR at 1.8 for silky 60fps on mobile GPUs without thermal throttling
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "pan-y";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.1);

    // Studio three-point lighting for realistic titanium/glass reflections
    const ambient = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(3.5, 5, 4.5);
    scene.add(keyLight);

    const rimBlue = new THREE.DirectionalLight(0x60a5fa, 1.8);
    rimBlue.position.set(-4.5, 2.5, -3.5);
    scene.add(rimBlue);

    const warmFill = new THREE.DirectionalLight(0xfbbf24, 1.1);
    warmFill.position.set(3, -3.5, -2.5);
    scene.add(warmFill);

    const phoneGroup = new THREE.Group();
    scene.add(phoneGroup);

    // Outer frame dimensions
    const phoneW = 1.56;
    const phoneH = 3.22;
    const phoneDepth = 0.14;

    const frameShape = createRoundedRectShape(phoneW, phoneH, 0.2);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: phoneDepth,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 16,
    });
    frameGeo.center();

    const parsedColor = new THREE.Color(colorHex || "#1D4ED8");
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: parsedColor,
      metalness: 0.85,
      roughness: 0.24,
      clearcoat: 0.7,
      clearcoatRoughness: 0.18,
    });

    const chassisMesh = new THREE.Mesh(frameGeo, frameMat);
    phoneGroup.add(chassisMesh);

    // Matte frosted back glass panel
    const backShape = createRoundedRectShape(phoneW - 0.08, phoneH - 0.08, 0.17);
    const backGeo = new THREE.ShapeGeometry(backShape, 16);
    const backMat = new THREE.MeshPhysicalMaterial({
      color: parsedColor.clone().lerp(new THREE.Color("#0f172a"), 0.22),
      metalness: 0.25,
      roughness: 0.35,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.z = -(phoneDepth / 2 + 0.026);
    backMesh.rotation.y = Math.PI;
    phoneGroup.add(backMesh);

    // Front OLED Display
    const screenShape = createRoundedRectShape(phoneW - 0.1, phoneH - 0.1, 0.16);
    const screenGeo = new THREE.ShapeGeometry(screenShape, 16);
    // Normalize UVs cleanly onto [0,1] for CanvasTexture
    const pos = screenGeo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + (phoneW - 0.1) / 2) / (phoneW - 0.1);
      uvs[i * 2 + 1] = (pos.getY(i) + (phoneH - 0.1) / 2) / (phoneH - 0.1);
    }
    screenGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    const screenTexture = createScreenCanvasTexture(
      brand,
      model,
      colorName,
      colorHex || "#3B82F6"
    );

    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTexture,
      roughness: 0.12,
      metalness: 0.08,
      emissive: new THREE.Color("#0B1D48"),
      emissiveIntensity: 0.28,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = phoneDepth / 2 + 0.027;
    phoneGroup.add(screenMesh);

    // Rear Camera Module tailored by Brand Silhouette
    const lowerBrand = brand.toLowerCase();
    const cameraGroup = new THREE.Group();
    cameraGroup.position.z = -(phoneDepth / 2 + 0.04);
    phoneGroup.add(cameraGroup);

    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0x111827,
      metalness: 0.9,
      roughness: 0.15,
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x091326,
      metalness: 0.4,
      roughness: 0.05,
      clearcoat: 1,
    });

    const addCameraLens = (x: number, y: number, r: number) => {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 28), ringMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(x, y, -0.02);
      cameraGroup.add(bezel);

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.68, r * 0.68, 0.055, 24), lensGlassMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(x, y, -0.024);
      cameraGroup.add(glass);
    };

    if (lowerBrand === "oneplus" || lowerBrand === "vivo" || lowerBrand === "xiaomi") {
      // Circular flagship camera island (Hasselblad / ZEISS / Leica silhouette)
      const island = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.48, 0.05, 40),
        new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.25 })
      );
      island.rotation.x = Math.PI / 2;
      island.position.set(0, 0.85, 0);
      cameraGroup.add(island);
      addCameraLens(-0.18, 0.98, 0.13);
      addCameraLens(0.18, 0.98, 0.13);
      addCameraLens(0, 0.69, 0.14);
    } else if (lowerBrand === "nothing") {
      // Signature Nothing Glyph LED rings + dual pill
      const glyphMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.31, 48), glyphMat);
      ring.rotation.y = Math.PI;
      ring.position.set(0, 0.15, 0.01);
      cameraGroup.add(ring);

      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.42), glyphMat);
      bar.rotation.y = Math.PI;
      bar.position.set(0, -0.75, 0.01);
      cameraGroup.add(bar);

      addCameraLens(0.32, 1.05, 0.13);
      addCameraLens(0.32, 0.72, 0.13);
    } else if (lowerBrand === "samsung") {
      // Galaxy S25 Ultra vertical floating lens rings
      addCameraLens(0.36, 1.1, 0.135);
      addCameraLens(0.36, 0.76, 0.135);
      addCameraLens(0.36, 0.42, 0.135);
      addCameraLens(0.06, 0.93, 0.09);
    } else {
      // Apple iPhone Pro squircle plateau + triple-lens triangle
      const plateauShape = createRoundedRectShape(0.76, 0.78, 0.14);
      const plateauGeo = new THREE.ExtrudeGeometry(plateauShape, {
        depth: 0.035,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      });
      const plateau = new THREE.Mesh(plateauGeo, frameMat);
      plateau.position.set(0.28, 0.95, -0.02);
      cameraGroup.add(plateau);

      addCameraLens(0.45, 1.12, 0.135);
      addCameraLens(0.45, 0.78, 0.135);
      addCameraLens(0.12, 0.95, 0.135);
    }

    // Side metallic buttons
    const btnGeo = new THREE.BoxGeometry(0.03, 0.28, 0.05);
    const powerBtn = new THREE.Mesh(btnGeo, frameMat);
    powerBtn.position.set(phoneW / 2 + 0.022, 0.3, 0);
    phoneGroup.add(powerBtn);

    const volUp = new THREE.Mesh(btnGeo, frameMat);
    volUp.position.set(-(phoneW / 2 + 0.022), 0.45, 0);
    phoneGroup.add(volUp);

    // Interactive pointer drag orbit (touch + mouse)
    let startX = 0;
    let startY = 0;

    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      startX = e.clientX;
      startY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = e.clientX;
      startY = e.clientY;
      targetRotRef.current.y += dx * 0.011;
      targetRotRef.current.x = Math.max(-0.55, Math.min(0.55, targetRotRef.current.x + dy * 0.008));
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // Initial rotation
    phoneGroup.rotation.set(targetRotRef.current.x, targetRotRef.current.y, 0);

    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (autoRotateRef.current && !isDraggingRef.current) {
        targetRotRef.current.y += 0.0045;
      }

      // Smooth damped interpolation
      phoneGroup.rotation.x += (targetRotRef.current.x - phoneGroup.rotation.x) * 0.08;
      phoneGroup.rotation.y += (targetRotRef.current.y - phoneGroup.rotation.y) * 0.08;
      phoneGroup.position.y = Math.sin(t * 1.6) * 0.045;

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", handleResize);

      frameGeo.dispose();
      frameMat.dispose();
      backGeo.dispose();
      backMat.dispose();
      screenGeo.dispose();
      screenMat.dispose();
      screenTexture.dispose();
      ringMat.dispose();
      lensGlassMat.dispose();
      btnGeo.dispose();
      renderer?.dispose();
    };
  }, [brand, model, colorHex, colorName]);

  if (webglFailed) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center p-6">
        <div className="relative w-52 h-64 sm:w-64 sm:h-80 drop-shadow-2xl">
          <Image
            src={fallbackImage}
            alt={`${brand} ${model}`}
            fill
            sizes="260px"
            className="object-contain"
          />
        </div>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          HD Showroom Preview
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full select-none">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D view of ${brand} ${model} in ${colorName}`}
      />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-slate-200 whitespace-nowrap">
        <RotateCw className="w-3 h-3 text-amber-300" />
        Drag left / right to rotate 360°
      </div>
    </div>
  );
}
