"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Outlines, PerspectiveCamera, RoundedBox } from "@react-three/drei";
import {
  FLASH_INK,
  FlashCreases,
  FlashToonMaterial,
  ToonLimb,
} from "./flashStyle";

/**
 * Crisp screen-pixel Flash ink silhouette outline tailored for the 2400x1260 (dpr=2)
 * PerspectiveCamera OpenGraph render (~4px buffer = razor-sharp 2px Flash ink lines!).
 */
function OgOutline({ thickness = 4.2 }: { thickness?: number }) {
  return <Outlines thickness={thickness} color={FLASH_INK} angle={Math.PI} />;
}

/** Exact joint-to-joint 3D limb with crisp perspective-calibrated Flash ink outline */
function OgLimb({
  from,
  to,
  rStart,
  rEnd = rStart,
  color,
  capStart = true,
  capEnd = true,
  outline = 3.8,
}: {
  from: [number, number, number];
  to: [number, number, number];
  rStart: number;
  rEnd?: number;
  color: string;
  capStart?: boolean;
  capEnd?: boolean;
  outline?: number;
}) {
  const { mid, length, quaternion } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const center = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return {
      mid: [center.x, center.y, center.z] as [number, number, number],
      length: len,
      quaternion: quat,
    };
  }, [from, to]);

  return (
    <group>
      <mesh position={mid} quaternion={quaternion} castShadow receiveShadow>
        <cylinderGeometry args={[rEnd, rStart, length, 16]} />
        <FlashToonMaterial color={color} />
        <OgOutline thickness={outline} />
      </mesh>
      {capStart ? (
        <mesh position={from} castShadow>
          <sphereGeometry args={[rStart * 0.99, 14, 14]} />
          <FlashToonMaterial color={color} />
          <OgOutline thickness={outline * 0.9} />
        </mesh>
      ) : null}
      {capEnd ? (
        <mesh position={to} castShadow>
          <sphereGeometry args={[rEnd * 0.99, 14, 14]} />
          <FlashToonMaterial color={color} />
          <OgOutline thickness={outline * 0.9} />
        </mesh>
      ) : null}
    </group>
  );
}

/** Warm honey-oak deck planks matching the apartment floor */
function useRooftopDeckTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#e6a868";
    ctx.fillRect(0, 0, 512, 512);

    const planks = 8;
    const ph = 512 / planks;
    const tones = ["#e6a868", "#dea05f", "#ecb275", "#d99855"];
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = tones[i % tones.length];
      ctx.fillRect(0, i * ph, 512, ph);
      ctx.fillStyle = "#8a5328";
      ctx.fillRect(0, i * ph, 512, 3);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 3);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/** Apartment's exact exposed terracotta brick texture for the rooftop parapet */
function useParapetBrickTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#c96e49";
    ctx.fillRect(0, 0, 512, 256);

    const rows = 8;
    const cols = 10;
    const rh = 256 / rows;
    const cw = 512 / cols;
    const tones = ["#e48a62", "#ea9a75", "#d87a52", "#e0855d"];
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = tones[(r * 5 + c + 12) % tones.length];
        ctx.fillRect(c * cw + offset + 2.5, r * rh + 2.5, cw - 5, rh - 5);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4.5, 1);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/** Luminous Webkinz-Flash NYC golden-afternoon sky backdrop matching the apartment's exact palette */
function useFlashSkyBackdropTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1260;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // 4-stop radiant Webkinz sky matching the apartment backdrop & NYC window
    const grad = ctx.createLinearGradient(0, 0, 0, 1260);
    grad.addColorStop(0.0, "#46b6f6");
    grad.addColorStop(0.32, "#87d6fd");
    grad.addColorStop(0.62, "#ccf0ff");
    grad.addColorStop(0.84, "#ffefc9");
    grad.addColorStop(1.0, "#ffd89e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2400, 1260);

    // Radiant golden cartoon sun positioned cleanly inside the upper-right sky with generous headroom
    const sunX = 1810;
    const sunY = 475;
    const halo = ctx.createRadialGradient(sunX, sunY, 55, sunX, sunY, 640);
    halo.addColorStop(0, "rgba(255, 247, 178, 0.96)");
    halo.addColorStop(0.28, "rgba(255, 234, 152, 0.45)");
    halo.addColorStop(0.62, "rgba(255, 224, 145, 0.14)");
    halo.addColorStop(1, "rgba(255, 224, 145, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 2400, 1260);

    ctx.fillStyle = "#fff5aa";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Puffy Flash-vector clouds with soft sky-blue belly shading
    const drawCloud = (cx: number, cy: number, scale: number, alpha = 0.96) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      const puffs = [
        [-95, 22, 54],
        [-38, -8, 72],
        [44, -2, 66],
        [108, 24, 48],
        [0, 26, 62],
      ];

      ctx.fillStyle = "#d5efff";
      ctx.beginPath();
      puffs.forEach(([px, py, pr]) => {
        ctx.moveTo(px + pr, py + 11);
        ctx.arc(px, py + 11, pr, 0, Math.PI * 2);
      });
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      puffs.forEach(([px, py, pr]) => {
        ctx.moveTo(px + pr, py);
        ctx.arc(px, py, pr, 0, Math.PI * 2);
      });
      ctx.fill();
      ctx.restore();
    };

    drawCloud(520, 420, 1.15, 0.95);
    drawCloud(1020, 340, 0.85, 0.86);
    drawCloud(2140, 360, 1.05, 0.9);
    drawCloud(180, 580, 0.82, 0.72);
    drawCloud(1500, 495, 0.74, 0.7);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/** Sunlit daytime cartoon skyscraper window grid texture */
function useBuildingWindowTexture(baseHex: string, paneHex: string, litHex: string, cols = 5, rows = 16) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 512);

    const padX = 22;
    const padY = 22;
    const cellW = (256 - padX * 2) / cols;
    const cellH = (512 - padY * 2) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = (r * 31 + c * 17) % 13;
        ctx.fillStyle = hash < 3 ? litHex : paneHex;
        ctx.fillRect(
          padX + c * cellW + 4,
          padY + r * cellH + 5,
          cellW - 8,
          cellH - 10
        );
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [baseHex, paneHex, litHex, cols, rows]);
}

function makeNoteTexture(symbol: string, color: string) {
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

/** Iconic Wooden NYC Rooftop Water Tower */
function NycWaterTower({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {[
        [-0.42, 0.6, -0.42],
        [0.42, 0.6, -0.42],
        [-0.42, 0.6, 0.42],
        [0.42, 0.6, 0.42],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.09, 1.25, 0.09]} />
          <FlashToonMaterial color="#3c465e" />
          <OgOutline thickness={2.8} />
        </mesh>
      ))}
      <mesh position={[0, 1.18, 0]}>
        <boxGeometry args={[1.22, 0.14, 1.22]} />
        <FlashToonMaterial color="#3c465e" />
        <OgOutline thickness={2.8} />
      </mesh>
      <mesh position={[0, 1.98, 0]}>
        <cylinderGeometry args={[0.64, 0.68, 1.48, 16]} />
        <FlashToonMaterial color="#bd7b47" />
        <OgOutline thickness={3.4} />
      </mesh>
      {[1.55, 1.95, 2.35].map((hy) => (
        <mesh key={hy} position={[0, hy, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.67, 0.028, 8, 20]} />
          <FlashToonMaterial color="#2a3042" />
        </mesh>
      ))}
      <mesh position={[0, 3.04, 0]}>
        <coneGeometry args={[0.78, 0.68, 16]} />
        <FlashToonMaterial color="#485673" />
        <OgOutline thickness={3.4} />
      </mesh>
    </group>
  );
}

/** Heroic Stepped Art Deco Empire State Building (Full Spire Visible in Sky!) */
function EmpireStateTower({ position }: { position: [number, number, number] }) {
  const winTex = useBuildingWindowTexture("#7299bf", "#b5d8f5", "#fff3be", 6, 18);
  return (
    <group position={position}>
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[3.3, 6.4, 2.5]} />
        <FlashToonMaterial map={winTex} color="#ffffff" />
        <OgOutline thickness={3.2} />
        <FlashCreases threshold={25} />
      </mesh>
      <mesh position={[0, 8.2, 0]}>
        <boxGeometry args={[2.15, 5.2, 1.95]} />
        <FlashToonMaterial map={winTex} color="#ffffff" />
        <OgOutline thickness={3.2} />
        <FlashCreases threshold={25} />
      </mesh>
      <mesh position={[0, 11.65, 0]}>
        <boxGeometry args={[1.45, 1.85, 1.4]} />
        <FlashToonMaterial color="#91b7d9" />
        <OgOutline thickness={3.0} />
        <FlashCreases threshold={25} />
      </mesh>
      <mesh position={[0, 13.0, 0]}>
        <boxGeometry args={[0.88, 1.0, 0.88]} />
        <FlashToonMaterial color="#ffebb3" />
        <OgOutline thickness={2.8} />
      </mesh>
      <mesh position={[0, 14.75, 0]}>
        <cylinderGeometry args={[0.04, 0.22, 2.65, 12]} />
        <FlashToonMaterial color="#f8fafc" />
        <OgOutline thickness={2.6} />
      </mesh>
      <mesh position={[0, 16.15, 0]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial color="#fef08a" />
        <OgOutline thickness={2.4} />
      </mesh>
    </group>
  );
}

/** Chrysler-inspired Art Deco Tower with Gleaming Terraced Crown */
function ChryslerInspiredTower({ position }: { position: [number, number, number] }) {
  const winTex = useBuildingWindowTexture("#678eb5", "#b2d5f2", "#fff0b5", 5, 16);
  return (
    <group position={position}>
      <mesh position={[0, 4.4, 0]}>
        <boxGeometry args={[2.35, 8.8, 2.1]} />
        <FlashToonMaterial map={winTex} color="#ffffff" />
        <OgOutline thickness={3.0} />
        <FlashCreases threshold={25} />
      </mesh>
      {[
        [9.25, 1.75, 0.9],
        [10.05, 1.32, 0.82],
        [10.78, 0.9, 0.76],
        [11.4, 0.54, 0.64],
      ].map(([y, w, h], idx) => (
        <mesh key={idx} position={[0, y, 0]}>
          <boxGeometry args={[w, h, w]} />
          <FlashToonMaterial color="#edf6ff" />
          <OgOutline thickness={2.8} />
        </mesh>
      ))}
      <mesh position={[0, 12.6, 0]}>
        <cylinderGeometry args={[0.03, 0.14, 1.9, 10]} />
        <FlashToonMaterial color="#ffffff" />
        <OgOutline thickness={2.4} />
      </mesh>
    </group>
  );
}

/** Reusable Midtown Skyscraper or Neighboring Brownstone (with Clean Flat Roof Cap!) */
function CityBuilding({
  position,
  size,
  color,
  paneColor = "#a8cde8",
  litColor = "#fff1ba",
  roofColor,
  stepped = false,
  distant = false,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  paneColor?: string;
  litColor?: string;
  roofColor?: string;
  stepped?: boolean;
  distant?: boolean;
}) {
  const winTex = useBuildingWindowTexture(color, paneColor, litColor, 5, 14);
  const [w, h, d] = size;
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        {distant ? (
          <FlashToonMaterial color={color} />
        ) : (
          <FlashToonMaterial map={winTex} color="#ffffff" />
        )}
        <OgOutline thickness={distant ? 2.4 : 3.0} />
        {!distant ? <FlashCreases threshold={25} /> : null}
      </mesh>
      {/* Clean Flat Roof Cap & Parapet Rim so windows NEVER appear on horizontal rooftops! */}
      <mesh position={[0, h + 0.08, 0]}>
        <boxGeometry args={[w + 0.14, 0.18, d + 0.14]} />
        <FlashToonMaterial color={roofColor ?? color} />
        <OgOutline thickness={distant ? 2.2 : 2.8} />
        {!distant ? <FlashCreases threshold={25} /> : null}
      </mesh>
      {stepped ? (
        <mesh position={[0, h + 0.85, 0]}>
          <boxGeometry args={[w * 0.62, 1.45, d * 0.62]} />
          <FlashToonMaterial color={roofColor ?? color} />
          <OgOutline thickness={2.6} />
          {!distant ? <FlashCreases threshold={25} /> : null}
        </mesh>
      ) : null}
    </group>
  );
}

/**
 * Jake Sitting on the Rooftop Parapet Ledge (From Behind):
 * - Right arm draped warmly around Django's shoulders
 * - Left arm tucked naturally forward in his lap (out of view)
 * - Exact apartment look: straight brown hair, indigo headphones + subtle music notes, sage tee, charcoal pants
 */
function SeatedJakeFromBehind({ position }: { position: [number, number, number] }) {
  const skin = "#fde0c8";
  const hair = "#4a3222";
  const hairLight = "#5c3f2c";
  const shirt = "#4d7c66";
  const collar = "#3b6250";
  const pants = "#303a4f";
  const hpPrimary = "#5b52f5";
  const hpPad = "#261f47";

  const note1 = useMemo(() => makeNoteTexture("♪", "#6366f1"), []);
  const note2 = useMemo(() => makeNoteTexture("♫", "#ec4899"), []);

  const headbandGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.225, 0.01, 0),
      new THREE.Vector3(-0.21, 0.16, 0),
      new THREE.Vector3(-0.12, 0.275, 0),
      new THREE.Vector3(0, 0.305, 0),
      new THREE.Vector3(0.12, 0.275, 0),
      new THREE.Vector3(0.21, 0.16, 0),
      new THREE.Vector3(0.225, 0.01, 0),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.032, 12, false);
  }, []);

  const headGeo = useMemo(() => {
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -0.245),
      new THREE.Vector2(0.07, -0.232),
      new THREE.Vector2(0.125, -0.198),
      new THREE.Vector2(0.165, -0.135),
      new THREE.Vector2(0.195, -0.045),
      new THREE.Vector2(0.205, 0.055),
      new THREE.Vector2(0.195, 0.14),
      new THREE.Vector2(0.155, 0.205),
      new THREE.Vector2(0.09, 0.242),
      new THREE.Vector2(0.0, 0.256),
    ];
    const geo = new THREE.LatheGeometry(profile, 32);
    geo.scale(0.96, 1.0, 0.94);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const hairBackGeo = useMemo(() => {
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.145, -0.135),
      new THREE.Vector2(0.196, -0.045),
      new THREE.Vector2(0.215, 0.055),
      new THREE.Vector2(0.212, 0.145),
      new THREE.Vector2(0.175, 0.215),
      new THREE.Vector2(0.105, 0.255),
      new THREE.Vector2(0.0, 0.272),
    ];
    const geo = new THREE.LatheGeometry(profile, 32);
    geo.scale(0.98, 1.0, 0.97);
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group position={position} rotation={[0, -0.04, 0]}>
      {/* Seated Hips Resting Comfortably on Parapet Ledge */}
      <RoundedBox args={[0.5, 0.2, 0.34]} radius={0.055} smoothness={2} position={[0, 0.1, 0]} castShadow receiveShadow>
        <FlashToonMaterial color={pants} />
        <OgOutline thickness={4.2} />
      </RoundedBox>

      {/* Legs Extending Forward Over the Ledge Edge (-Z) */}
      {[-0.135, 0.135].map((lx) => (
        <ToonLimb
          key={lx}
          from={[lx, 0.1, -0.1]}
          to={[lx, 0.06, -0.44]}
          rStart={0.1}
          rEnd={0.085}
          color={pants}
          outline={0.015}
        />
      ))}

      {/* Torso (Solid Sage-Green Tee, Relaxed Slight Lean Toward the View) */}
      <group position={[0, 0.2, 0.02]} rotation={[-0.06, 0, 0]}>
        <RoundedBox
          args={[0.54, 0.67, 0.29]}
          radius={0.085}
          smoothness={3}
          position={[0, 0.34, 0]}
          castShadow
          receiveShadow
        >
          <FlashToonMaterial color={shirt} />
          <OgOutline thickness={4.4} />
        </RoundedBox>

        {/* Natural Rounded Shoulders */}
        {[-0.23, 0.23].map((sx) => (
          <mesh key={sx} position={[sx, 0.57, 0]} castShadow>
            <sphereGeometry args={[0.118, 16, 16]} />
            <FlashToonMaterial color={shirt} />
            <OgOutline thickness={3.8} />
          </mesh>
        ))}

        {/* LEFT ARM — Relaxed Down & Forward Into Jake's Lap (Naturally Out of View!) */}
        <OgLimb
          from={[-0.24, 0.56, 0.0]}
          to={[-0.31, 0.39, -0.05]}
          rStart={0.098}
          rEnd={0.084}
          color={shirt}
          outline={3.8}
        />
        <OgLimb
          from={[-0.31, 0.39, -0.05]}
          to={[-0.27, 0.22, -0.19]}
          rStart={0.062}
          rEnd={0.054}
          color={skin}
          capStart={false}
          outline={3.4}
        />
        <OgLimb
          from={[-0.27, 0.22, -0.19]}
          to={[-0.14, 0.14, -0.3]}
          rStart={0.054}
          rEnd={0.048}
          color={skin}
          outline={3.2}
        />

        {/* RIGHT ARM — Draped Warmly Around Django's Shoulders! */}
        <OgLimb
          from={[0.24, 0.56, 0.0]}
          to={[0.37, 0.49, 0.06]}
          rStart={0.098}
          rEnd={0.084}
          color={shirt}
          outline={3.8}
        />
        <OgLimb
          from={[0.37, 0.49, 0.06]}
          to={[0.57, 0.42, 0.16]}
          rStart={0.064}
          rEnd={0.058}
          color={skin}
          capStart={false}
          outline={3.8}
        />
        <OgLimb
          from={[0.57, 0.42, 0.16]}
          to={[0.78, 0.39, 0.15]}
          rStart={0.058}
          rEnd={0.052}
          color={skin}
          outline={3.8}
        />
        {/* Hand Resting Warmly Over Django's Far Shoulder */}
        <RoundedBox
          args={[0.115, 0.075, 0.12]}
          radius={0.025}
          smoothness={2}
          position={[0.84, 0.37, 0.09]}
          rotation={[0.2, -0.3, -0.25]}
          castShadow
        >
          <FlashToonMaterial color={skin} />
          <OgOutline thickness={3.4} />
        </RoundedBox>

        {/* Crew-Neck Collar + Neck */}
        <mesh position={[0, 0.67, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.1, 0.024, 10, 22]} />
          <FlashToonMaterial color={collar} />
          <OgOutline thickness={3.2} />
        </mesh>
        <OgLimb
          from={[0, 0.66, 0]}
          to={[0, 0.84, -0.01]}
          rStart={0.08}
          rEnd={0.074}
          color={skin}
          capStart={false}
          capEnd={false}
          outline={3.6}
        />

        {/* Head Looking Up & Out Across the Manhattan Skyline */}
        <group position={[0, 0.99, -0.01]} rotation={[0.08, -0.05, 0]}>
          <mesh geometry={headGeo} castShadow receiveShadow>
            <FlashToonMaterial color={skin} />
            <OgOutline thickness={4.2} />
          </mesh>

          {/* Subtle Ears Peeking Beneath Headphones */}
          {[-1, 1].map((side) => (
            <RoundedBox
              key={side}
              args={[0.036, 0.082, 0.052]}
              radius={0.014}
              smoothness={2}
              position={[side * 0.195, -0.01, 0.01]}
              castShadow
            >
              <FlashToonMaterial color="#f5cfa9" />
              <OgOutline thickness={3.0} />
            </RoundedBox>
          ))}

          {/* Smooth Layered Straight Brown Hair From Behind */}
          <mesh geometry={hairBackGeo} castShadow>
            <FlashToonMaterial color={hair} />
            <OgOutline thickness={4.2} />
          </mesh>
          <RoundedBox
            args={[0.21, 0.075, 0.14]}
            radius={0.026}
            smoothness={2}
            position={[0.04, 0.212, 0.075]}
            rotation={[0.25, 0.12, -0.14]}
            castShadow
          >
            <FlashToonMaterial color={hairLight} />
            <OgOutline thickness={3.2} />
          </RoundedBox>
          <RoundedBox
            args={[0.19, 0.07, 0.13]}
            radius={0.024}
            smoothness={2}
            position={[-0.07, 0.202, 0.055]}
            rotation={[0.22, -0.14, 0.18]}
            castShadow
          >
            <FlashToonMaterial color={hair} />
            <OgOutline thickness={3.2} />
          </RoundedBox>

          {/* Signature Over-the-Crown Indigo Headphones */}
          <mesh geometry={headbandGeo} castShadow>
            <FlashToonMaterial color={hpPrimary} />
            <OgOutline thickness={3.8} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.216, 0.005, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.095, 0.095, 0.044, 20]} />
                <FlashToonMaterial color={hpPad} />
                <OgOutline thickness={3.6} />
              </mesh>
              <mesh position={[side * 0.028, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.082, 0.082, 0.04, 20]} />
                <FlashToonMaterial color={hpPrimary} />
                <OgOutline thickness={3.6} />
              </mesh>
            </group>
          ))}

          {/* Two Subtle Floating Music Notes Drifting Up Into the Sky */}
          <sprite position={[-0.36, 0.34, -0.02]} scale={[0.21, 0.21, 1]}>
            <spriteMaterial map={note1} transparent depthWrite={false} />
          </sprite>
          <sprite position={[-0.49, 0.56, -0.06]} scale={[0.18, 0.18, 1]}>
            <spriteMaterial map={note2} transparent opacity={0.88} depthWrite={false} />
          </sprite>
        </group>
      </group>
    </group>
  );
}

/** Django Sitting Proudly Right Next to Jake Under His Arm, Looking Out at Manhattan */
function SeatedDjangoFromBehind({ position }: { position: [number, number, number] }) {
  const coat = "#b95c2c";
  const coatDark = "#994820";
  const chestWhite = "#fff8ee";
  const muzzle = "#2a2630";
  const collar = "#283044";
  const tagBlue = "#38bdf8";

  const tailGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0.16),
      new THREE.Vector3(0.14, 0.1, 0.26),
      new THREE.Vector3(0.32, 0.18, 0.22),
      new THREE.Vector3(0.41, 0.31, 0.11),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.06, 10, false);
  }, []);

  return (
    <group position={position} rotation={[0, 0.1, 0]}>
      {/* Seated Haunches */}
      <RoundedBox args={[0.42, 0.34, 0.42]} radius={0.13} smoothness={3} position={[0, 0.17, 0.04]} castShadow receiveShadow>
        <FlashToonMaterial color={coat} />
        <OgOutline thickness={4.4} />
      </RoundedBox>

      {/* Upright Angled Torso */}
      <RoundedBox
        args={[0.4, 0.52, 0.35]}
        radius={0.13}
        smoothness={3}
        position={[0, 0.42, -0.04]}
        rotation={[0.22, 0, 0]}
        castShadow
        receiveShadow
      >
        <FlashToonMaterial color={coat} />
        <OgOutline thickness={4.4} />
      </RoundedBox>

      {/* White Chest Patch */}
      <RoundedBox
        args={[0.25, 0.32, 0.14]}
        radius={0.06}
        smoothness={2}
        position={[0, 0.42, -0.19]}
        rotation={[0.22, 0, 0]}
      >
        <FlashToonMaterial color={chestWhite} />
        <OgOutline thickness={3.2} />
      </RoundedBox>

      {/* Tucked Hind Legs */}
      {[-0.19, 0.19].map((hx) => (
        <group key={hx} position={[hx, 0.14, 0.05]}>
          <RoundedBox args={[0.13, 0.24, 0.26]} radius={0.055} smoothness={2} castShadow>
            <FlashToonMaterial color={coatDark} />
            <OgOutline thickness={3.6} />
          </RoundedBox>
          <RoundedBox args={[0.12, 0.08, 0.15]} radius={0.028} smoothness={2} position={[0, -0.1, -0.12]} castShadow>
            <FlashToonMaterial color={chestWhite} />
            <OgOutline thickness={3.0} />
          </RoundedBox>
        </group>
      ))}

      {/* Planted Front Legs */}
      {[-0.13, 0.13].map((fx) => (
        <group key={fx} position={[fx, 0.2, -0.18]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.062, 0.054, 0.36, 12]} />
            <FlashToonMaterial color={coat} />
            <OgOutline thickness={3.4} />
          </mesh>
          <RoundedBox args={[0.12, 0.08, 0.14]} radius={0.028} smoothness={2} position={[0, -0.17, -0.03]} castShadow>
            <FlashToonMaterial color={chestWhite} />
            <OgOutline thickness={3.0} />
          </RoundedBox>
        </group>
      ))}

      {/* Happy Curled Chestnut Tail */}
      <mesh geometry={tailGeo} castShadow>
        <FlashToonMaterial color={coatDark} />
        <OgOutline thickness={3.8} />
      </mesh>

      {/* Dark Collar + Sky-Blue Tag */}
      <mesh position={[0, 0.65, -0.09]} rotation={[Math.PI / 2 + 0.25, 0, 0]} castShadow>
        <torusGeometry args={[0.17, 0.038, 10, 22]} />
        <FlashToonMaterial color={collar} />
        <OgOutline thickness={3.4} />
      </mesh>
      <mesh position={[0.14, 0.6, -0.17]}>
        <sphereGeometry args={[0.032, 10, 10]} />
        <FlashToonMaterial color={tagBlue} />
        <OgOutline thickness={2.6} />
      </mesh>

      {/* Django's Head Turned Slightly Toward Empire State / Skyline */}
      <group position={[0, 0.84, -0.11]} rotation={[0.11, -0.16, 0]}>
        <RoundedBox args={[0.38, 0.36, 0.38]} radius={0.13} smoothness={3} castShadow>
          <FlashToonMaterial color={coat} />
          <OgOutline thickness={4.4} />
        </RoundedBox>

        {/* Signature Charcoal Snout Peeking in Subtle 3/4 Profile */}
        <RoundedBox args={[0.21, 0.16, 0.24]} radius={0.055} smoothness={2} position={[0, -0.04, -0.22]} castShadow>
          <FlashToonMaterial color={muzzle} />
          <OgOutline thickness={3.6} />
        </RoundedBox>

        {/* Authentic Cute Semi-Folded Shepherd Ears (matching Django3D — NOT rabbit ears!) */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 0.16, 0.155, 0.01]}
            rotation={[0.06, 0, -side * 0.42]}
          >
            {/* Ear base angled cleanly outward */}
            <RoundedBox args={[0.095, 0.145, 0.115]} radius={0.03} smoothness={2} position={[0, 0.04, 0]} castShadow>
              <FlashToonMaterial color={coatDark} />
              <OgOutline thickness={3.6} />
            </RoundedBox>
            {/* Cute Flopped Forward Ear Tip */}
            <RoundedBox
              args={[0.088, 0.115, 0.115]}
              radius={0.028}
              smoothness={2}
              position={[side * 0.045, 0.075, -0.065]}
              rotation={[-0.95, 0, -side * 0.48]}
              castShadow
            >
              <FlashToonMaterial color={coatDark} />
              <OgOutline thickness={3.4} />
            </RoundedBox>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Cozy Potted Rooftop Plant + Steaming Mug (Direct Apartment Callbacks!) */
function RooftopCornerAccents() {
  return (
    <group>
      {/* Potted Terracotta Plant on Left Parapet Corner */}
      <group position={[-2.18, 1.14, 0.02]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.145, 0.36, 14]} />
          <FlashToonMaterial color="#d86842" />
          <OgOutline thickness={3.8} />
        </mesh>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.225, 0.215, 0.07, 14]} />
          <FlashToonMaterial color="#e0744e" />
          <OgOutline thickness={3.6} />
        </mesh>
        {[
          [0, 0.56, 0, 0.2],
          [-0.14, 0.48, 0.06, 0.14],
          [0.14, 0.5, -0.04, 0.15],
          [0.03, 0.72, -0.02, 0.13],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <dodecahedronGeometry args={[r, 1]} />
            <FlashToonMaterial color={i % 2 === 0 ? "#2e8b57" : "#44a86e"} />
            <OgOutline thickness={3.4} />
          </mesh>
        ))}
      </group>

      {/* Cozy Teal Coffee Mug Sitting on the Ledge Beside Jake */}
      <group position={[-1.24, 1.14, 0.1]}>
        <mesh position={[0, 0.11, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.078, 0.22, 14]} />
          <FlashToonMaterial color="#0ea5a4" />
          <OgOutline thickness={3.4} />
        </mesh>
        <mesh position={[-0.09, 0.11, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <torusGeometry args={[0.055, 0.018, 8, 16]} />
          <FlashToonMaterial color="#0ea5a4" />
          <OgOutline thickness={2.6} />
        </mesh>
      </group>
    </group>
  );
}

/** Graceful High Cafe String Lights Draped Purely Across Upper Corners (Clear of Spires!) */
function RooftopStringLights() {
  const leftStrand = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.5, 3.85, 0.5),
      new THREE.Vector3(-2.35, 3.55, 0.42),
      new THREE.Vector3(-1.35, 3.82, 0.48),
    ]);
    return {
      wireGeo: new THREE.TubeGeometry(curve, 24, 0.013, 6, false),
      bulbs: curve.getPoints(5).slice(1, -1),
    };
  }, []);

  const rightStrand = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.85, 3.88, 0.5),
      new THREE.Vector3(2.65, 3.56, 0.42),
      new THREE.Vector3(3.55, 3.85, 0.5),
    ]);
    return {
      wireGeo: new THREE.TubeGeometry(curve, 24, 0.013, 6, false),
      bulbs: curve.getPoints(5).slice(1, -1),
    };
  }, []);

  return (
    <group>
      {[leftStrand, rightStrand].map((s, si) => (
        <group key={si}>
          <mesh geometry={s.wireGeo}>
            <meshBasicMaterial color={FLASH_INK} />
          </mesh>
          {s.bulbs.map((p, i) => (
            <mesh key={i} position={[p.x, p.y - 0.055, p.z]}>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshBasicMaterial color="#fef08a" />
              <OgOutline thickness={2.6} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Waits until all <Outlines> meshes have mounted and painted several frames, then triggers capture */
function CaptureNotifier({ onReady }: { onReady?: (canvas: HTMLCanvasElement) => void }) {
  const { gl } = useThree();
  const firedRef = useRef(false);
  const framesRef = useRef(0);

  useFrame(() => {
    if (!onReady || firedRef.current) return;
    framesRef.current += 1;
    if (framesRef.current >= 10) {
      firedRef.current = true;
      onReady(gl.domElement);
    }
  });

  return null;
}

function RooftopSceneContents({
  onCanvasReady,
}: {
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}) {
  const deckTex = useRooftopDeckTexture();
  const brickTex = useParapetBrickTexture();
  const skyTex = useFlashSkyBackdropTexture();

  return (
    <>
      <PerspectiveCamera
        makeDefault
        position={[-0.08, 2.15, 4.72]}
        rotation={[-0.04, -0.02, 0]}
        fov={37}
        near={0.1}
        far={120}
      />

      {/* Warm Golden-Afternoon Webkinz Lighting */}
      <ambientLight intensity={0.94} color="#fff7eb" />
      <directionalLight
        position={[8, 13, 10]}
        intensity={1.45}
        color="#fff6e0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
      />
      {/* Warm Golden Rim Light from the NYC Sun */}
      <directionalLight position={[10, 8, -14]} intensity={0.78} color="#ffd98a" />

      {/* Luminous Webkinz-Flash Sky + Sun + Puffy Clouds Backdrop */}
      <mesh position={[0.4, 9.2, -54]}>
        <planeGeometry args={[96, 50]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* === FOREGROUND NYC ROOFTOP DECK & TERRACOTTA BRICK PARAPET === */}
      <mesh position={[0, 0, 2.2]} receiveShadow>
        <boxGeometry args={[16, 0.16, 4.6]} />
        <FlashToonMaterial map={deckTex} color="#ffffff" />
      </mesh>

      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[16, 1.04, 0.62]} />
        <FlashToonMaterial map={brickTex} color="#ffffff" />
        <FlashCreases threshold={25} />
      </mesh>

      <RoundedBox
        args={[16.2, 0.14, 0.74]}
        radius={0.024}
        smoothness={2}
        position={[0, 1.08, 0]}
        castShadow
        receiveShadow
      >
        <FlashToonMaterial color="#fff5e1" />
        <OgOutline thickness={3.8} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* Potted Plant & Teal Coffee Mug on Left Ledge */}
      <RooftopCornerAccents />

      {/* High Corner Cafe String Lights (completely clear of the skyline spires!) */}
      <RooftopStringLights />

      {/* === HERO DUO: JAKE WITH ARM AROUND DJANGO, WATCHING MANHATTAN === */}
      <SeatedJakeFromBehind position={[-0.4, 1.15, 0.04]} />
      <SeatedDjangoFromBehind position={[0.27, 1.15, 0.08]} />

      {/* === MID-GROUND NEIGHBORING BROWNSTONE ROOFTOPS & ICONIC NYC WATER TOWERS === */}
      <group position={[0, -6.2, -12.0]}>
        <CityBuilding
          position={[-9.2, 0, 1.0]}
          size={[5.0, 5.8, 4.2]}
          color="#cc7754"
          paneColor="#7a4430"
          litColor="#ffefc2"
          roofColor="#a85a3d"
        />
        <CityBuilding
          position={[-4.0, 0, -0.5]}
          size={[4.4, 5.1, 3.8]}
          color="#be6d4d"
          paneColor="#73402d"
          litColor="#ffe7b0"
          roofColor="#9d5338"
        />
        <CityBuilding
          position={[5.8, 0, 0.4]}
          size={[4.8, 5.5, 4.0]}
          color="#c97656"
          paneColor="#7a4430"
          litColor="#ffefc2"
          roofColor="#a6593c"
        />
        <CityBuilding
          position={[10.8, 0, 1.2]}
          size={[5.0, 6.2, 4.0]}
          color="#b5654a"
          paneColor="#6b3b2a"
          litColor="#ffe7b0"
          roofColor="#964e36"
        />

        {/* Two Classic Wooden NYC Rooftop Water Towers */}
        <NycWaterTower position={[-4.6, 5.2, -0.3]} scale={0.78} />
        <NycWaterTower position={[5.6, 5.6, 0.3]} scale={0.82} />
      </group>

      {/* === HEROIC LAYERED 3D MANHATTAN SKYLINE (Full Spires Breathing in the Sky!) === */}
      <group position={[0, -7.2, -26.5]}>
        {/* Centerpiece Empire State Building Soaring Cleanly Right of Center */}
        <EmpireStateTower position={[2.25, 0, -1.2]} />

        {/* Chrysler-Inspired Art Deco Spire on Left-Center */}
        <ChryslerInspiredTower position={[-5.3, 0, -2.2]} />

        {/* Near Midtown Skyscrapers (Warm Sunlit Daytime Glass Palette) */}
        <CityBuilding position={[-13.2, 0, 0.5]} size={[3.6, 9.6, 3.0]} color="#5f84ab" stepped />
        <CityBuilding position={[-9.2, 0, -0.6]} size={[3.1, 11.2, 2.8]} color="#6f96bd" />
        <CityBuilding position={[-2.1, 0, -1.0]} size={[2.7, 9.0, 2.5]} color="#648bb3" stepped />
        <CityBuilding position={[6.0, 0, -0.6]} size={[3.0, 10.6, 2.8]} color="#6b92b8" stepped />
        <CityBuilding position={[9.8, 0, 0.4]} size={[3.5, 11.8, 3.0]} color="#5a7fa6" />
        <CityBuilding position={[13.8, 0, 1.0]} size={[3.8, 9.4, 3.0]} color="#7097bd" stepped />
      </group>

      {/* Far Atmospheric Skyline Silhouette Layer for Painterly Depth */}
      <group position={[0, -7.4, -39]}>
        <CityBuilding position={[-17.2, 0, 0]} size={[4.2, 11.4, 3.0]} color="#94bce3" distant />
        <CityBuilding position={[-11.8, 0, 0]} size={[3.8, 13.0, 3.0]} color="#a3c8ec" distant stepped />
        <CityBuilding position={[-7.4, 0, 0]} size={[3.4, 10.8, 2.8]} color="#8eb7de" distant />
        <CityBuilding position={[-2.8, 0, 0]} size={[3.6, 12.2, 2.8]} color="#9fc6ea" distant />
        <CityBuilding position={[4.5, 0, 0]} size={[3.4, 12.6, 2.8]} color="#98c1e6" distant stepped />
        <CityBuilding position={[9.0, 0, 0]} size={[4.0, 13.4, 3.0]} color="#91b9e0" distant />
        <CityBuilding position={[15.0, 0, 0]} size={[4.4, 11.8, 3.0]} color="#9fc6ea" distant />
      </group>

      <CaptureNotifier onReady={onCanvasReady} />
    </>
  );
}

export function OgRooftopScene({
  onCanvasReady,
}: {
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}) {
  return (
    <div className="relative h-[630px] w-[1200px] overflow-hidden bg-[#8ecdf7]">
      <Canvas
        shadows
        dpr={2}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.NoToneMapping,
        }}
      >
        <RooftopSceneContents onCanvasReady={onCanvasReady} />
      </Canvas>
    </div>
  );
}
