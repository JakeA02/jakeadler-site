"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { FLASH_INK, FlashCreases, FlashOutline, FlashToonMaterial } from "../flashStyle";

/**
 * 7. Tall Wooden Bookshelf — Favorite Books + Potted Plant on Top
 */
export function Bookshelf3D() {
  const leafGroupRef = useRef<THREE.Group | null>(null);

  useFrame(({ clock }) => {
    if (leafGroupRef.current) {
      leafGroupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.6) * 0.04;
    }
  });

  const woodMain = "#b56e3e";
  const woodBack = "#6b3e22";
  const woodShelf = "#cc844f";

  const shelfRows: Array<{ y: number; books: Array<{ w: number; h: number; color: string; lean?: number }> }> = [
    {
      y: 0.28,
      books: [
        { w: 0.12, h: 0.42, color: "#ef5350" },
        { w: 0.1, h: 0.36, color: "#ffa726" },
        { w: 0.13, h: 0.44, color: "#29b6f6" },
        { w: 0.11, h: 0.38, color: "#66bb6a" },
        { w: 0.12, h: 0.41, color: "#ab47bc" },
        { w: 0.1, h: 0.35, color: "#ffca28" },
        { w: 0.12, h: 0.4, color: "#ec407a", lean: -0.2 },
      ],
    },
    {
      y: 0.88,
      books: [
        { w: 0.13, h: 0.43, color: "#3b82f6" },
        { w: 0.1, h: 0.37, color: "#f97316" },
        { w: 0.12, h: 0.41, color: "#14b8a6" },
        { w: 0.11, h: 0.44, color: "#e11d48" },
        { w: 0.12, h: 0.36, color: "#84cc16" },
        { w: 0.13, h: 0.4, color: "#6366f1" },
      ],
    },
    {
      y: 1.48,
      books: [
        { w: 0.11, h: 0.39, color: "#fbbf24" },
        { w: 0.13, h: 0.44, color: "#0ea5a4" },
        { w: 0.1, h: 0.35, color: "#ef4444" },
        { w: 0.12, h: 0.42, color: "#8b5cf6" },
        { w: 0.12, h: 0.38, color: "#f472b6" },
        { w: 0.11, h: 0.41, color: "#22c55e", lean: -0.22 },
      ],
    },
  ];

  return (
    <group>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.55, 0.72]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* Bookcase Outer Cabinet (Left/Right Sides, Top, Bottom, Backboard) */}
      <mesh position={[-0.66, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 2.2, 0.56]} />
        <FlashToonMaterial color={woodMain} />
        <FlashOutline thickness={0.02} />
        <FlashCreases threshold={20} />
      </mesh>
      <mesh position={[0.66, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 2.2, 0.56]} />
        <FlashToonMaterial color={woodMain} />
        <FlashOutline thickness={0.02} />
        <FlashCreases threshold={20} />
      </mesh>
      <mesh position={[0, 1.1, -0.24]} receiveShadow>
        <boxGeometry args={[1.28, 2.16, 0.08]} />
        <FlashToonMaterial color={woodBack} />
      </mesh>
      <RoundedBox args={[1.48, 0.1, 0.62]} radius={0.02} smoothness={2} position={[0, 2.22, 0]} castShadow receiveShadow>
        <FlashToonMaterial color={woodShelf} />
        <FlashOutline thickness={0.022} />
        <FlashCreases threshold={25} />
      </RoundedBox>
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.16, 0.58]} />
        <FlashToonMaterial color={woodMain} />
        <FlashCreases threshold={20} />
      </mesh>

      {/* 3 Shelves + Colorful Hardcover Books */}
      {shelfRows.map((row, ri) => {
        let cursorX = -0.52;
        return (
          <group key={ri}>
            <mesh position={[0, row.y - 0.03, 0.02]} receiveShadow>
              <boxGeometry args={[1.24, 0.06, 0.5]} />
              <FlashToonMaterial color={woodShelf} />
              <FlashCreases threshold={20} />
            </mesh>
            {row.books.map((b, bi) => {
              const bx = cursorX + b.w / 2 + (b.lean ? 0.06 : 0);
              cursorX += b.w + 0.025;
              return (
                <RoundedBox
                  key={bi}
                  args={[b.w, b.h, 0.36]}
                  radius={0.012}
                  smoothness={2}
                  position={[bx, row.y + b.h / 2, 0.04]}
                  rotation={[0, 0, b.lean ?? 0]}
                  castShadow
                >
                  <FlashToonMaterial color={b.color} />
                  <FlashOutline thickness={0.014} />
                </RoundedBox>
              );
            })}
          </group>
        );
      })}

      {/* Cute Terracotta Potted Plant on Top */}
      <group position={[0.32, 2.27, 0.02]}>
        <mesh position={[0, 0.13, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.12, 0.26, 14]} />
          <FlashToonMaterial color="#e07a5f" />
          <FlashOutline thickness={0.018} />
        </mesh>
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.18, 0.06, 14]} />
          <FlashToonMaterial color="#f29b7e" />
          <FlashOutline thickness={0.016} />
        </mesh>
        <group ref={leafGroupRef} position={[0, 0.28, 0]}>
          {[
            { rot: [0.35, 0, 0.45], color: "#43aa8b", h: 0.34 },
            { rot: [-0.3, 0, -0.5], color: "#52b788", h: 0.38 },
            { rot: [0.4, 0.8, -0.35], color: "#74c69d", h: 0.32 },
            { rot: [-0.15, -0.7, 0.2], color: "#2d8a6e", h: 0.42 },
          ].map((leaf, i) => (
            <group key={i} rotation={leaf.rot as [number, number, number]}>
              <RoundedBox args={[0.14, leaf.h, 0.035]} radius={0.015} smoothness={2} position={[0, leaf.h / 2, 0]} castShadow>
                <FlashToonMaterial color={leaf.color} />
                <FlashOutline thickness={0.014} />
              </RoundedBox>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

function useNewspaperTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 192;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#fffaf0";
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = FLASH_INK;
    ctx.fillRect(14, 14, 228, 34);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 20px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("THE ADLER TIMES", 128, 37);

    // Mini headline photo box
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(16, 62, 102, 76);
    ctx.strokeStyle = FLASH_INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 62, 102, 76);

    // Cartoon article text bars
    ctx.fillStyle = "#64748b";
    for (let y = 66; y <= 132; y += 14) {
      ctx.fillRect(130, y, 108, 6);
    }
    for (let y = 152; y <= 172; y += 14) {
      ctx.fillRect(16, y, 222, 6);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/**
 * 8. Writing Desk — "The Adler Times" Newspaper, Notebook, Steaming Mug & Green Banker's Lamp
 */
export function WritingDesk3D() {
  const steamRef = useRef<THREE.Group | null>(null);
  const paperTex = useNewspaperTexture();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (steamRef.current) {
      steamRef.current.children.forEach((child, idx) => {
        const u = (t * 0.65 + idx * 0.5) % 1;
        child.position.y = u * 0.32;
        child.position.x = Math.sin(u * Math.PI * 2 + idx) * 0.03;
        const s = Math.sin(u * Math.PI);
        child.scale.setScalar(0.35 + s * 0.75);
      });
    }
  });

  const walnut = "#b8703d";
  const walnutDark = "#7f4822";
  const chairRed = "#e07a5f";
  const brass = "#f5b82e";

  return (
    <group>
      <mesh position={[0, 0.015, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.15, 1.55]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* Left Drawer Pedestal */}
      <RoundedBox args={[0.54, 0.92, 0.96]} radius={0.02} smoothness={2} position={[-0.64, 0.46, -0.05]} castShadow receiveShadow>
        <FlashToonMaterial color={walnutDark} />
        <FlashOutline thickness={0.02} />
        <FlashCreases threshold={25} />
      </RoundedBox>
      {/* Brass Drawer Pulls */}
      {[0.28, 0.56, 0.8].map((y) => (
        <mesh key={y} position={[-0.64, y, 0.45]}>
          <boxGeometry args={[0.2, 0.04, 0.04]} />
          <FlashToonMaterial color={brass} />
          <FlashOutline thickness={0.01} />
        </mesh>
      ))}

      {/* Right Desk Legs */}
      {[-0.44, 0.36].map((z) => (
        <mesh key={z} position={[0.84, 0.46, z]} castShadow>
          <boxGeometry args={[0.1, 0.92, 0.1]} />
          <FlashToonMaterial color={walnutDark} />
          <FlashCreases threshold={20} />
        </mesh>
      ))}

      {/* Walnut Desktop */}
      <RoundedBox args={[2.0, 0.12, 1.12]} radius={0.025} smoothness={2} position={[0, 0.96, -0.05]} castShadow receiveShadow>
        <FlashToonMaterial color={walnut} />
        <FlashOutline thickness={0.022} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* Tucked-in Terracotta Wooden Desk Chair */}
      <group position={[0.22, 0, 0.44]}>
        {[
          [-0.24, 0.26, -0.22],
          [0.24, 0.26, -0.22],
          [-0.24, 0.26, 0.22],
          [0.24, 0.26, 0.22],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <cylinderGeometry args={[0.036, 0.03, 0.52, 10]} />
            <FlashToonMaterial color={walnutDark} />
            <FlashOutline thickness={0.014} />
          </mesh>
        ))}
        <RoundedBox args={[0.62, 0.1, 0.56]} radius={0.025} smoothness={2} position={[0, 0.54, 0]} castShadow>
          <FlashToonMaterial color={chairRed} />
          <FlashOutline thickness={0.018} />
        </RoundedBox>
        <RoundedBox args={[0.6, 0.56, 0.1]} radius={0.025} smoothness={2} position={[0, 0.85, 0.24]} castShadow>
          <FlashToonMaterial color={chairRed} />
          <FlashOutline thickness={0.018} />
        </RoundedBox>
      </group>

      {/* Folded "THE ADLER TIMES" Newspaper Stack */}
      <group position={[0.04, 1.05, 0.04]} rotation={[0, 0.08, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.66, 0.06, 0.5]} />
          <FlashToonMaterial color="#e8dfc8" />
          <FlashCreases threshold={20} />
        </mesh>
        <mesh position={[0, 0.034, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.64, 0.48]} />
          <meshBasicMaterial map={paperTex} />
        </mesh>
      </group>

      {/* Open Lined Writing Notebook */}
      <RoundedBox args={[0.42, 0.04, 0.34]} radius={0.01} smoothness={2} position={[-0.64, 1.04, -0.1]} rotation={[0, -0.14, 0]} castShadow>
        <FlashToonMaterial color="#fff9eb" />
        <FlashOutline thickness={0.014} />
      </RoundedBox>

      {/* Steaming Teal Coffee Mug */}
      <group position={[-0.62, 1.02, 0.26]}>
        <mesh position={[0, 0.1, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.08, 0.2, 16]} />
          <FlashToonMaterial color="#0ea5a4" />
          <FlashOutline thickness={0.015} />
        </mesh>
        <mesh position={[0.09, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.055, 0.016, 8, 16, Math.PI]} />
          <FlashToonMaterial color="#0ea5a4" />
          <FlashOutline thickness={0.01} />
        </mesh>
        <mesh position={[0, 0.198, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.072, 14]} />
          <meshBasicMaterial color="#5c3a21" />
        </mesh>
        <group ref={steamRef} position={[0, 0.24, 0]}>
          <mesh>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.78} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.68} />
          </mesh>
        </group>
      </group>

      {/* Classic Emerald-Green Banker's Lamp */}
      <group position={[0.68, 1.02, -0.26]}>
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.16, 0.06, 18]} />
          <FlashToonMaterial color={brass} />
          <FlashOutline thickness={0.015} />
        </mesh>
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.03, 0.44, 12]} />
          <FlashToonMaterial color={brass} />
          <FlashOutline thickness={0.012} />
        </mesh>
        {/* Emerald Banker's Shade */}
        <RoundedBox args={[0.38, 0.16, 0.22]} radius={0.045} smoothness={2} position={[0, 0.49, 0.04]} rotation={[0.25, 0, 0]} castShadow>
          <FlashToonMaterial color="#10b981" />
          <FlashOutline thickness={0.018} />
        </RoundedBox>
        {/* Warm Glowing Bulb Under Shade */}
        <mesh position={[0, 0.42, 0.04]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
      </group>
    </group>
  );
}

function useLaptopScreenTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 256, 160);
    // Window chrome dots
    ["#ef4444", "#fbbf24", "#22c55e"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(20 + i * 16, 18, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Crisp colored code bars + mini sparkline chart
    const lines = [
      [18, 42, 110, "#38bdf8"],
      [28, 58, 145, "#4ade80"],
      [28, 74, 92, "#fbbf24"],
      [18, 90, 125, "#c084fc"],
      [28, 106, 160, "#38bdf8"],
      [18, 122, 85, "#4ade80"],
    ] as const;
    lines.forEach(([x, y, w, c]) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, 8);
    });

    // Mini green up-trend chart on right
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(182, 126);
    ctx.lineTo(198, 110);
    ctx.lineTo(212, 116);
    ctx.lineTo(230, 82);
    ctx.lineTo(244, 62);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function useLedTickerTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, 512, 96);
    ctx.font = "900 42px monospace";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#4ade80";
    ctx.fillText("▲ NGAS +4.2%", 18, 50);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("★ ALL-IN", 318, 50);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/**
 * 9. Low Oak Coffee Table + Open Silver Laptop + Scrolling Pixel LED Stock Ticker
 */
export function LaptopTable3D() {
  const screenTex = useLaptopScreenTexture();
  const tickerTex = useLedTickerTexture();
  const tickerMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  useFrame((_, delta) => {
    const map = tickerMatRef.current?.map;
    if (map) {
      map.offset.x = (map.offset.x + delta * 0.22) % 1;
    }
  });

  const oakTop = "#ebb978";
  const oakLeg = "#9a5f2e";

  return (
    <group>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.1, 1.5]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* Low Oak Coffee Table Legs */}
      {[
        [-0.8, 0.28, -0.52],
        [0.8, 0.28, -0.52],
        [-0.8, 0.28, 0.52],
        [0.8, 0.28, 0.52],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.055, 0.04, 0.56, 12]} />
          <FlashToonMaterial color={oakLeg} />
          <FlashOutline thickness={0.018} />
        </mesh>
      ))}

      {/* Crisp Oak Coffee Tabletop */}
      <RoundedBox args={[1.95, 0.11, 1.32]} radius={0.025} smoothness={2} position={[0, 0.6, 0]} castShadow receiveShadow>
        <FlashToonMaterial color={oakTop} />
        <FlashOutline thickness={0.022} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* Open Silver Sticker-Covered Laptop */}
      <group position={[-0.22, 0.66, 0.06]} rotation={[0, 0.12, 0]}>
        {/* Laptop Base + Keyboard */}
        <RoundedBox args={[0.84, 0.045, 0.6]} radius={0.012} smoothness={2} position={[0, 0.022, 0]} castShadow>
          <FlashToonMaterial color="#cbd5e1" />
          <FlashOutline thickness={0.016} />
        </RoundedBox>
        <mesh position={[0, 0.048, -0.04]}>
          <boxGeometry args={[0.7, 0.01, 0.3]} />
          <FlashToonMaterial color="#334155" />
        </mesh>
        {/* Upright Open Screen Lid */}
        <group position={[0, 0.04, -0.29]} rotation={[-0.22, 0, 0]}>
          <RoundedBox args={[0.84, 0.56, 0.036]} radius={0.012} smoothness={2} position={[0, 0.28, 0]} castShadow>
            <FlashToonMaterial color="#cbd5e1" />
            <FlashOutline thickness={0.016} />
          </RoundedBox>
          {/* Glowing Code & Chart Screen */}
          <mesh position={[0, 0.28, 0.022]}>
            <planeGeometry args={[0.76, 0.48]} />
            <meshBasicMaterial map={screenTex} />
          </mesh>
          {/* Cute Colorful Stickers on Back of Lid! */}
          <mesh position={[-0.18, 0.34, -0.022]} rotation={[0, Math.PI, 0.15]}>
            <circleGeometry args={[0.075, 16]} />
            <meshBasicMaterial color="#ff6600" />
          </mesh>
          <mesh position={[0.16, 0.22, -0.022]} rotation={[0, Math.PI, -0.2]}>
            <planeGeometry args={[0.14, 0.1]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      </group>

      {/* Retro Black Scrolling Pixel LED Stock Ticker Bar (All-In Ticker Nod!) */}
      <group position={[0.56, 0.78, -0.24]} rotation={[0, -0.24, 0]}>
        <RoundedBox args={[0.78, 0.22, 0.12]} radius={0.02} smoothness={2} castShadow>
          <FlashToonMaterial color="#18181b" />
          <FlashOutline thickness={0.016} />
        </RoundedBox>
        <mesh position={[0, 0, 0.064]}>
          <planeGeometry args={[0.7, 0.15]} />
          <meshBasicMaterial ref={tickerMatRef} map={tickerTex} />
        </mesh>
        {/* Little Feet */}
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, -0.13, 0]}>
            <boxGeometry args={[0.06, 0.06, 0.08]} />
            <FlashToonMaterial color="#334155" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * 10. Rolling Brass & Glass Bar Cart — Bottles, Silver Cocktail Shaker & Coupe Glasses
 */
export function BarCart3D() {
  const gold = "#f5b82e";
  const glass = "#bae6fd";

  return (
    <group>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.65, 1.05]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* 4 Caster Wheels */}
      {[
        [-0.64, 0.08, -0.36],
        [0.64, 0.08, -0.36],
        [-0.64, 0.08, 0.36],
        [0.64, 0.08, 0.36],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 0.045, 14]} />
          <FlashToonMaterial color="#272d3d" />
          <FlashOutline thickness={0.014} />
        </mesh>
      ))}

      {/* 4 Gold Vertical Frame Posts + Top Push Handle */}
      {[
        [-0.64, 0.64, -0.36],
        [0.64, 0.64, -0.36],
        [-0.64, 0.64, 0.36],
        [0.64, 0.64, 0.36],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 1.08, 12]} />
          <FlashToonMaterial color={gold} />
          <FlashOutline thickness={0.014} />
        </mesh>
      ))}

      {/* Lower & Upper Frosted Sky-Glass Shelves with Gold Trim */}
      {[0.26, 0.94].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <RoundedBox args={[1.38, 0.06, 0.82]} radius={0.016} smoothness={2} castShadow receiveShadow>
            <FlashToonMaterial color={gold} />
            <FlashOutline thickness={0.018} />
          </RoundedBox>
          <mesh position={[0, 0.032, 0]} receiveShadow>
            <boxGeometry args={[1.28, 0.015, 0.72]} />
            <FlashToonMaterial color={glass} />
          </mesh>
        </group>
      ))}

      {/* Gold Guardrail Bars Around Top Tier */}
      <mesh position={[0, 1.14, -0.36]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 1.28, 10]} />
        <FlashToonMaterial color={gold} />
        <FlashOutline thickness={0.012} />
      </mesh>
      {[-0.64, 0.64].map((x) => (
        <mesh key={x} position={[x, 1.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.72, 10]} />
          <FlashToonMaterial color={gold} />
          <FlashOutline thickness={0.012} />
        </mesh>
      ))}

      {/* Lower Tier Bottles (Emerald Gin & Golden Liqueur) */}
      {[
        { x: -0.32, z: -0.05, color: "#10b981", h: 0.34 },
        { x: -0.06, z: 0.08, color: "#f59e0b", h: 0.32 },
      ].map((b, i) => (
        <group key={i} position={[b.x, 0.3, b.z]}>
          <mesh position={[0, b.h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.078, b.h, 14]} />
            <FlashToonMaterial color={b.color} />
            <FlashOutline thickness={0.014} />
          </mesh>
          <mesh position={[0, b.h + 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.04, 0.14, 12]} />
            <FlashToonMaterial color={b.color} />
            <FlashOutline thickness={0.012} />
          </mesh>
          <mesh position={[0, b.h + 0.14, 0]}>
            <cylinderGeometry args={[0.034, 0.034, 0.04, 12]} />
            <FlashToonMaterial color="#fef3c7" />
          </mesh>
        </group>
      ))}

      {/* Upper Tier Hero Props: Ruby Aperitif, Amber Whiskey, Silver Cocktail Shaker & 2 Coupe Glasses! */}
      {/* Ruby Bottle */}
      <group position={[-0.42, 0.98, -0.1]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.078, 0.082, 0.36, 14]} />
          <FlashToonMaterial color="#e11d48" />
          <FlashOutline thickness={0.015} />
        </mesh>
        <mesh position={[0, 0.19, 0.081]}>
          <planeGeometry args={[0.1, 0.14]} />
          <meshBasicMaterial color="#fff7ed" />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.042, 0.14, 12]} />
          <FlashToonMaterial color="#e11d48" />
          <FlashOutline thickness={0.012} />
        </mesh>
      </group>

      {/* Amber Whiskey Bottle */}
      <group position={[-0.16, 0.98, -0.14]}>
        <RoundedBox args={[0.17, 0.3, 0.13]} radius={0.025} smoothness={2} position={[0, 0.15, 0]} castShadow>
          <FlashToonMaterial color="#d97706" />
          <FlashOutline thickness={0.015} />
        </RoundedBox>
        <mesh position={[0, 0.15, 0.068]}>
          <planeGeometry args={[0.11, 0.12]} />
          <meshBasicMaterial color="#fef9c3" />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.038, 0.12, 12]} />
          <FlashToonMaterial color="#d97706" />
          <FlashOutline thickness={0.012} />
        </mesh>
      </group>

      {/* Gleaming Silver Cocktail Shaker */}
      <group position={[0.14, 0.98, -0.02]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.072, 0.32, 18]} />
          <FlashToonMaterial color="#e2e8f0" />
          <FlashOutline thickness={0.016} />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.095, 0.1, 18]} />
          <FlashToonMaterial color="#cbd5e1" />
          <FlashOutline thickness={0.015} />
        </mesh>
        <mesh position={[0, 0.43, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.055, 0.07, 16]} />
          <FlashToonMaterial color="#f8fafc" />
          <FlashOutline thickness={0.014} />
        </mesh>
      </group>

      {/* Two Coupe Cocktail Glasses with Green Lime Wheels! */}
      {[
        [0.42, 0.14],
        [0.44, -0.16],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.98, z]}>
          <mesh position={[0, 0.012, 0]}>
            <cylinderGeometry args={[0.07, 0.075, 0.024, 14]} />
            <FlashToonMaterial color="#e0f2fe" />
            <FlashOutline thickness={0.01} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.18, 10]} />
            <FlashToonMaterial color="#e0f2fe" />
          </mesh>
          <mesh position={[0, 0.23, 0]} castShadow>
            <cylinderGeometry args={[0.105, 0.04, 0.09, 16]} />
            <FlashToonMaterial color={i === 0 ? "#fde68a" : "#fda4af"} />
            <FlashOutline thickness={0.013} />
          </mesh>
          {/* Little Lime Wheel Garnish */}
          <mesh position={[0.085, 0.27, 0]} rotation={[0, 0, 0.4]}>
            <cylinderGeometry args={[0.045, 0.045, 0.016, 12]} />
            <FlashToonMaterial color="#84cc16" />
            <FlashOutline thickness={0.009} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
