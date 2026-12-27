"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import {
  FLASH_INK,
  FlashCreases,
  FlashOutline,
  FlashToonMaterial,
  ToonLimb,
} from "./flashStyle";

/**
 * Crisp 2007 Flash-vector cartoon face CanvasTexture for Jake:
 * flat fair skin, sharp dark eyes with crisp white shines, straight brown brows,
 * minimal vector nose mark, and a clean light smirk (zero mushy airbrushing!).
 */
function useFlashFaceTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Flat crisp fair/white skin
    ctx.fillStyle = "#fde0c8";
    ctx.fillRect(0, 0, 512, 512);

    // Flat Flash-style crisp oval cheek tints (clean vector shapes, not blurry gradients)
    ctx.fillStyle = "rgba(242, 148, 138, 0.28)";
    ctx.beginPath();
    ctx.ellipse(178, 286, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(334, 286, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clean straight brown eyebrows
    ctx.strokeStyle = "#473020";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(176, 208);
    ctx.lineTo(232, 205);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(280, 205);
    ctx.lineTo(336, 208);
    ctx.stroke();

    // Bold Flash cartoon eyes with sharp white highlight dots
    const drawEye = (cx: number, cy: number) => {
      ctx.fillStyle = FLASH_INK;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13, 15.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx - 4.5, cy - 5.5, 4.8, 0, Math.PI * 2);
      ctx.fill();
    };
    drawEye(206, 245);
    drawEye(306, 245);

    // Subtle crisp 2D Flash vector nose line
    ctx.strokeStyle = "#d9a282";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(256, 258);
    ctx.quadraticCurveTo(264, 274, 253, 280);
    ctx.stroke();

    // Light relaxed smirk (slightly higher on the right corner!)
    ctx.strokeStyle = FLASH_INK;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(222, 316);
    ctx.quadraticCurveTo(260, 330, 298, 306);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/** Crisp Flash wood plank CanvasTexture for the cutaway floor */
function useFlashFloorTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const planks = 8;
    const h = 512 / planks;
    const tones = ["#f0be74", "#eab465", "#f3c57e", "#e5ad5c"];
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = tones[i % tones.length];
      ctx.fillRect(0, i * h, 512, h);
      ctx.fillStyle = "#a66c32";
      ctx.fillRect(0, i * h, 512, 3);
      const seamX = ((i * 173 + 90) % 420) + 45;
      ctx.fillRect(seamX, i * h, 3, h);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/** Crisp Flash cartoon musical note sprite */
function makeFlashNoteTexture(symbol: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.font = "900 84px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 15;
  ctx.strokeStyle = FLASH_INK;
  ctx.strokeText(symbol, 64, 68);
  ctx.fillStyle = color;
  ctx.fillText(symbol, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function FlashMusicNotes({ position }: { position: [number, number, number] }) {
  const spriteRefs = useRef<Array<THREE.Sprite | null>>([]);
  const notes = useMemo(
    () => [
      { tex: makeFlashNoteTexture("♪", "#6366f1"), offset: 0, dx: -0.22, dz: 0.14 },
      { tex: makeFlashNoteTexture("♫", "#ec4899"), offset: 0.33, dx: 0.18, dz: -0.1 },
      { tex: makeFlashNoteTexture("♪", "#0ea5a4"), offset: 0.66, dx: -0.05, dz: 0.22 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    notes.forEach((n, idx) => {
      const sp = spriteRefs.current[idx];
      if (!sp) return;
      const cycle = ((t * 0.42 + n.offset) % 1 + 1) % 1;
      sp.position.x = n.dx * cycle + Math.sin(cycle * Math.PI * 2) * 0.07;
      sp.position.y = cycle * 1.05;
      sp.position.z = n.dz * cycle;
      const s = Math.sin(cycle * Math.PI);
      sp.scale.setScalar(0.18 + s * 0.2);
      sp.material.opacity = Math.min(1, s * 1.6);
    });
  });

  return (
    <group position={position}>
      {notes.map((n, idx) => (
        <sprite
          key={idx}
          ref={(el) => {
            spriteRefs.current[idx] = el;
          }}
        >
          <spriteMaterial map={n.tex} transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

/**
 * Flash-Vector 3D Jake laying flat on his back on the couch:
 * - Crisp cel-shaded toon surfaces + bold dark-ink Flash outlines
 * - Tailored non-bubbly proportions (solid sage tee + solid charcoal pants + white socks)
 * - Seamlessly connected Shoulder -> Sleeve -> Elbow -> Forearm -> Hands on chest
 * - Headphones built via explicit 3D CatmullRomCurve3 over the CROWN (-X), 100% clear of eyes!
 */
function FlashJake3D() {
  const headGroupRef = useRef<THREE.Group | null>(null);
  const faceTexture = useFlashFaceTexture();

  // Explicit 3D spline arch from Left Ear (-Z) -> OVER Top Crown (-X) -> Right Ear (+Z)
  // Guaranteed to stay at y ≈ 0 (completely behind his forehead & eyes at y = +0.22!)
  const headbandGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.01, -0.01, -0.255),
      new THREE.Vector3(-0.15, 0.0, -0.235),
      new THREE.Vector3(-0.275, 0.015, -0.13),
      new THREE.Vector3(-0.305, 0.02, 0),
      new THREE.Vector3(-0.275, 0.015, 0.13),
      new THREE.Vector3(-0.15, 0.0, 0.235),
      new THREE.Vector3(0.01, -0.01, 0.255),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.032, 12, false);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (headGroupRef.current) {
      headGroupRef.current.rotation.z = -0.36 + Math.sin(t * 4.2) * 0.06;
    }
  });

  const skin = "#fde0c8";
  const hair = "#4a3222";
  const shirt = "#4d7c66"; // Solid clean sage-green tee (high contrast against skin arms!)
  const pants = "#303a4f"; // Solid slate charcoal pants
  const socks = "#f8fafc";
  const hpPrimary = "#5b52f5";
  const hpPad = "#261f47";

  return (
    <group position={[0.04, 0.65, 0.14]}>
      {/* === LEGS (Crisp Tapered Solid Charcoal Pants, Connected to Hips) === */}
      <ToonLimb from={[0.14, 0.07, -0.12]} to={[0.94, 0.06, -0.12]} rStart={0.105} rEnd={0.078} color={pants} outline={0.02} />
      <ToonLimb from={[0.14, 0.07, 0.12]} to={[0.94, 0.06, 0.12]} rStart={0.105} rEnd={0.078} color={pants} outline={0.02} />

      {/* Crisp Stylized Solid White Socks (Tailored angled wedges, not round balloons) */}
      {[-0.12, 0.12].map((z) => (
        <RoundedBox
          key={z}
          args={[0.12, 0.24, 0.13]}
          radius={0.03}
          smoothness={2}
          position={[1.0, 0.12, z]}
          rotation={[0, 0, -0.16]}
          castShadow
        >
          <FlashToonMaterial color={socks} />
          <FlashOutline thickness={0.018} />
        </RoundedBox>
      ))}

      {/* Crisp Hips / Waistband (Solid Charcoal Pants) */}
      <RoundedBox args={[0.26, 0.2, 0.44]} radius={0.035} smoothness={2} position={[0.12, 0.08, 0]} castShadow>
        <FlashToonMaterial color={pants} />
        <FlashOutline thickness={0.02} />
      </RoundedBox>

      {/* === TORSO (Tailored Crisp Solid Sage-Green T-Shirt, Non-Bubbly!) === */}
      <RoundedBox args={[0.66, 0.22, 0.48]} radius={0.04} smoothness={2} position={[-0.26, 0.09, 0]} castShadow receiveShadow>
        <FlashToonMaterial color={shirt} />
        <FlashOutline thickness={0.022} />
      </RoundedBox>

      {/* === SEAMLESSLY CONNECTED LEFT ARM (Shoulder -> Sleeve -> Elbow -> Forearm -> Hand on Chest) === */}
      <ToonLimb
        from={[-0.45, 0.1, -0.22]}
        to={[-0.36, 0.08, -0.3]}
        rStart={0.092}
        rEnd={0.084}
        color={shirt}
        outline={0.018}
      />
      <ToonLimb
        from={[-0.36, 0.08, -0.3]}
        to={[-0.2, 0.07, -0.31]}
        rStart={0.066}
        rEnd={0.06}
        color={skin}
        capStart={false}
        outline={0.018}
      />
      <ToonLimb
        from={[-0.2, 0.07, -0.31]}
        to={[-0.24, 0.22, -0.05]}
        rStart={0.06}
        rEnd={0.052}
        color={skin}
        outline={0.018}
      />
      {/* Crisp Stylized Left Hand Resting Flat on Chest */}
      <RoundedBox args={[0.095, 0.048, 0.11]} radius={0.016} smoothness={2} position={[-0.25, 0.225, 0.02]} castShadow>
        <FlashToonMaterial color={skin} />
        <FlashOutline thickness={0.016} />
      </RoundedBox>

      {/* === SEAMLESSLY CONNECTED RIGHT ARM (Shoulder -> Sleeve -> Elbow -> Forearm -> Hand on Chest) === */}
      <ToonLimb
        from={[-0.45, 0.1, 0.22]}
        to={[-0.36, 0.08, 0.3]}
        rStart={0.092}
        rEnd={0.084}
        color={shirt}
        outline={0.018}
      />
      <ToonLimb
        from={[-0.36, 0.08, 0.3]}
        to={[-0.18, 0.07, 0.31]}
        rStart={0.066}
        rEnd={0.06}
        color={skin}
        capStart={false}
        outline={0.018}
      />
      <ToonLimb
        from={[-0.18, 0.07, 0.31]}
        to={[-0.14, 0.225, 0.05]}
        rStart={0.06}
        rEnd={0.052}
        color={skin}
        outline={0.018}
      />
      {/* Crisp Stylized Right Hand Resting Flat on Chest */}
      <RoundedBox args={[0.095, 0.048, 0.11]} radius={0.016} smoothness={2} position={[-0.14, 0.23, -0.02]} castShadow>
        <FlashToonMaterial color={skin} />
        <FlashOutline thickness={0.016} />
      </RoundedBox>

      {/* === NECK (Connects Torso Straight to Head Base) === */}
      <ToonLimb
        from={[-0.56, 0.1, 0]}
        to={[-0.72, 0.16, 0]}
        rStart={0.08}
        rEnd={0.074}
        color={skin}
        capStart={false}
        capEnd={false}
        outline={0.018}
      />

      {/* === HEAD RESTING ON PILLOW (Crisp Flash Face + Straight Brown Hair + Properly Seated Headphones) === */}
      <group ref={headGroupRef} position={[-0.84, 0.25, 0]} rotation={[0, 0, -0.36]}>
        {/* Main Cartoon Head (Face at +Y, Crown at -X, Chin at +X, Ears at +/-Z) */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <sphereGeometry args={[0.235, 28, 28]} />
          <FlashToonMaterial map={faceTexture} color="#ffffff" />
          <FlashOutline thickness={0.022} />
        </mesh>

        {/* === CRISP STRAIGHT BROWN HAIR (No Bubbles — Sleek Flash Silhouette!) === */}
        {/* Smooth Back & Crown Hair Shell */}
        <mesh position={[-0.025, -0.02, 0]} rotation={[0, 0, Math.PI / 2 + 0.36]} castShadow>
          <sphereGeometry args={[0.246, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <FlashToonMaterial color={hair} />
          <FlashOutline thickness={0.02} />
        </mesh>
        {/* Clean Straight Side-Swept Fringe Across Forehead (Crisp Beveled Plane) */}
        <RoundedBox
          args={[0.11, 0.042, 0.32]}
          radius={0.012}
          smoothness={2}
          position={[-0.145, 0.185, 0.0]}
          rotation={[0, 0.05, 0.62]}
          castShadow
        >
          <FlashToonMaterial color={hair} />
          <FlashOutline thickness={0.017} />
        </RoundedBox>
        {/* Neat Straight Sideburns */}
        {[-0.215, 0.215].map((z) => (
          <RoundedBox
            key={z}
            args={[0.11, 0.075, 0.036]}
            radius={0.008}
            smoothness={2}
            position={[-0.065, 0.055, z]}
            castShadow
          >
            <FlashToonMaterial color={hair} />
            <FlashOutline thickness={0.015} />
          </RoundedBox>
        ))}

        {/* === OVER-EAR HEADPHONES (Explicit 3D Crown Arch — 100% Clear of Eyes & Face!) === */}
        <mesh geometry={headbandGeometry} castShadow>
          <FlashToonMaterial color={hpPrimary} />
          <FlashOutline thickness={0.018} />
        </mesh>

        {/* Left & Right Glossy Over-Ear Cups sitting right over ears (z = +/-0.245, y = -0.01) */}
        {[-1, 1].map((side) => (
          <group key={side} position={[0.01, -0.01, side * 0.245]}>
            {/* Ear Pad */}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.095, 0.095, 0.045, 20]} />
              <FlashToonMaterial color={hpPad} />
              <FlashOutline thickness={0.018} />
            </mesh>
            {/* Outer Glossy Cup */}
            <mesh position={[0, 0, side * 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.082, 0.082, 0.042, 20]} />
              <FlashToonMaterial color={hpPrimary} />
              <FlashOutline thickness={0.018} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Crisp Flash Cartoon Floating Music Notes */}
      <FlashMusicNotes position={[-0.86, 0.54, 0]} />
    </group>
  );
}

/**
 * Tailored, Crisp 2D-Flash-Vector Styled Navy Couch on Layered Rug.
 * Uses tight architectural bevels (radius 0.03), hard Flash outlines, and crisp internal crease lines
 * instead of puffy rounded clay bubbles.
 */
function FlashNavyCouch3D() {
  const sofaBase = "#203563";
  const sofaCushion = "#2e4b8a";
  const sofaBack = "#395ca3";
  const woodLeg = "#8c532b";

  return (
    <group>
      {/* Crisp Layered Flash Area Rug */}
      <mesh position={[0, 0.015, 0.2]} receiveShadow>
        <boxGeometry args={[4.4, 0.03, 3.05]} />
        <FlashToonMaterial color="#259aa8" />
        <FlashCreases threshold={15} />
      </mesh>
      <mesh position={[0, 0.022, 0.2]} receiveShadow>
        <boxGeometry args={[3.92, 0.03, 2.58]} />
        <FlashToonMaterial color="#fff5e1" />
        <FlashCreases threshold={15} />
      </mesh>
      <mesh position={[0, 0.029, 0.2]} receiveShadow>
        <boxGeometry args={[3.28, 0.03, 1.96]} />
        <FlashToonMaterial color="#eb6b47" />
        <FlashCreases threshold={15} />
      </mesh>

      {/* Graphic Flat Club-Penguin-Style Drop Shadow Directly Under Couch */}
      <mesh position={[0, 0.048, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.16, 1.38]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.22} depthWrite={false} />
      </mesh>

      {/* Four Crisp Tapered Oak Legs */}
      {[
        [-1.32, 0.12, -0.45],
        [1.32, 0.12, -0.45],
        [-1.32, 0.12, 0.52],
        [1.32, 0.12, 0.52],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.06, 0.042, 0.24, 12]} />
          <FlashToonMaterial color={woodLeg} />
          <FlashOutline thickness={0.02} />
        </mesh>
      ))}

      {/* Tailored Crisp Sofa Base Frame */}
      <RoundedBox args={[3.0, 0.26, 1.24]} radius={0.025} smoothness={2} position={[0, 0.34, 0.04]} castShadow receiveShadow>
        <FlashToonMaterial color={sofaBase} />
        <FlashOutline thickness={0.024} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* Crisp Backrest Frame */}
      <RoundedBox args={[3.0, 1.02, 0.26]} radius={0.028} smoothness={2} position={[0, 0.91, -0.47]} castShadow receiveShadow>
        <FlashToonMaterial color={sofaBase} />
        <FlashOutline thickness={0.024} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* 3 Tailored Seat Cushions (Crisp modern corners, NOT marshmallows!) */}
      {[-0.84, 0, 0.84].map((x) => (
        <RoundedBox
          key={x}
          args={[0.82, 0.2, 0.96]}
          radius={0.032}
          smoothness={2}
          position={[x, 0.55, 0.14]}
          castShadow
          receiveShadow
        >
          <FlashToonMaterial color={sofaCushion} />
          <FlashOutline thickness={0.02} />
          <FlashCreases threshold={28} />
        </RoundedBox>
      ))}

      {/* 3 Crisp Back Cushions */}
      {[-0.84, 0, 0.84].map((x) => (
        <RoundedBox
          key={x}
          args={[0.8, 0.64, 0.22]}
          radius={0.032}
          smoothness={2}
          position={[x, 0.97, -0.26]}
          rotation={[-0.08, 0, 0]}
          castShadow
          receiveShadow
        >
          <FlashToonMaterial color={sofaBack} />
          <FlashOutline thickness={0.02} />
          <FlashCreases threshold={28} />
        </RoundedBox>
      ))}

      {/* Crisp Tailored Left & Right Armrests */}
      {[-1.38, 1.38].map((x) => (
        <RoundedBox
          key={x}
          args={[0.26, 0.58, 1.24]}
          radius={0.028}
          smoothness={2}
          position={[x, 0.72, 0.04]}
          castShadow
          receiveShadow
        >
          <FlashToonMaterial color={sofaCushion} />
          <FlashOutline thickness={0.024} />
          <FlashCreases threshold={25} />
        </RoundedBox>
      ))}

      {/* Crisp Angled Mustard Throw Pillow Under Jake's Head */}
      <RoundedBox
        args={[0.46, 0.16, 0.52]}
        radius={0.045}
        smoothness={2}
        position={[-0.96, 0.74, 0.14]}
        rotation={[0, 0, -0.34]}
        castShadow
        receiveShadow
      >
        <FlashToonMaterial color="#fbbf24" />
        <FlashOutline thickness={0.022} />
      </RoundedBox>
    </group>
  );
}

function FlashFloorSlab() {
  const floorTex = useFlashFloorTexture();
  return (
    <mesh position={[0, -0.15, 0.1]} receiveShadow>
      <boxGeometry args={[6.4, 0.3, 5.2]} />
      <FlashToonMaterial map={floorTex} color="#ffffff" />
      <FlashCreases threshold={20} />
    </mesh>
  );
}

export function FlashCouchTest() {
  return (
    <div
      className="relative flex h-[100dvh] w-full flex-col overflow-hidden"
      style={{
        background: "radial-gradient(circle at 50% 25%, #e2f5ff 0%, #b5e3fc 58%, #8ccdf7 100%)",
      }}
    >
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4">
        <div
          className="pointer-events-auto rounded-full border-[2.5px] border-[#231c33] bg-white/95 px-4 py-1.5 text-xs font-bold text-[#231c33] shadow-[0_4px_0_#231c33]"
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          R3F 2D-Flash-Vector Style Test — Jake on Couch (Drag to orbit · Scroll to zoom)
        </div>
      </header>

      <Canvas
        shadows
        dpr={[1, 2]}
        orthographic
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
        camera={{ position: [8.5, 7.5, 8.5], zoom: 118, near: 0.1, far: 100 }}
      >
        {/* Crisp high-key cartoon lighting so Toon bands pop cleanly! */}
        <ambientLight intensity={0.95} color="#ffffff" />
        <directionalLight
          position={[7, 13, 8]}
          intensity={1.65}
          color="#fffaf0"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0005}
        />

        <FlashFloorSlab />
        <FlashNavyCouch3D />
        <FlashJake3D />

        <OrbitControls
          makeDefault
          target={[0, 0.62, 0.1]}
          enablePan={false}
          minZoom={70}
          maxZoom={220}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.25}
        />
      </Canvas>
    </div>
  );
}
