"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { FLASH_INK, FlashCreases, FlashOutline, FlashToonMaterial } from "./flashStyle";

/** Honey-oak hardwood plank floor texture tiled across the spacious 10.8x10.8 loft */
function useLoftFloorTexture(isNight: boolean) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const planks = 8;
    const h = 512 / planks;
    const tones = isNight
      ? ["#8b6a4e", "#7e5f46", "#937154", "#765840"]
      : ["#f0be74", "#eab465", "#f4c780", "#e5ad5c"];
    const seam = isNight ? "#4a3529" : "#a86e34";

    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = tones[i % tones.length];
      ctx.fillRect(0, i * h, 512, h);
      ctx.fillStyle = seam;
      ctx.fillRect(0, i * h, 512, 3);
      const seamX = ((i * 173 + 90) % 420) + 45;
      ctx.fillRect(seamX, i * h, 3, h);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.8, 2.8);
    tex.needsUpdate = true;
    return tex;
  }, [isNight]);
}

/** Warm NYC loft exposed terracotta brick texture */
function useLoftBrickTexture(isNight: boolean) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = isNight ? "#5d3b42" : "#e7946e";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 12;
    const cols = 6;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = isNight
      ? ["#6b434b", "#5c3942", "#754b52", "#633e46"]
      : ["#df845c", "#eb9b76", "#d4754f", "#e68f68"];

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = tones[(r * 3 + c + 6) % tones.length];
        ctx.fillRect(c * cw + offset + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.3, 1.4);
    tex.needsUpdate = true;
    return tex;
  }, [isNight]);
}

/** Crisp Webkinz-Flash cartoon Manhattan skyline texture (Day & Night!) */
function useNycSkylineTexture(isNight: boolean) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    if (!isNight) {
      // Bright daytime 3-band Flash sky
      ctx.fillStyle = "#52c0fa";
      ctx.fillRect(0, 0, 512, 220);
      ctx.fillStyle = "#96deff";
      ctx.fillRect(0, 220, 512, 160);
      ctx.fillStyle = "#ffefc8";
      ctx.fillRect(0, 380, 512, 132);

      // Cheerful cartoon sun
      ctx.fillStyle = "#fff18a";
      ctx.beginPath();
      ctx.arc(410, 100, 44, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy Flash clouds
      const drawCloud = (cx: number, cy: number, s: number) => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx, cy, 28 * s, 0, Math.PI * 2);
        ctx.arc(cx - 26 * s, cy + 8 * s, 20 * s, 0, Math.PI * 2);
        ctx.arc(cx + 28 * s, cy + 8 * s, 22 * s, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud(130, 118, 1.15);
      drawCloud(295, 165, 0.85);
    } else {
      // Cozy NYC night sky
      ctx.fillStyle = "#121a3c";
      ctx.fillRect(0, 0, 512, 260);
      ctx.fillStyle = "#222e62";
      ctx.fillRect(0, 260, 512, 150);
      ctx.fillStyle = "#3a4072";
      ctx.fillRect(0, 410, 512, 102);

      // Glowing crescent moon
      ctx.fillStyle = "#ffe57f";
      ctx.beginPath();
      ctx.arc(405, 102, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#121a3c";
      ctx.beginPath();
      ctx.arc(420, 92, 30, 0, Math.PI * 2);
      ctx.fill();

      // Crisp stars
      ctx.fillStyle = "#fff6b0";
      [
        [78, 84, 5], [160, 62, 6], [248, 108, 4], [312, 74, 5], [116, 165, 4], [202, 150, 5],
      ].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Manhattan Skyline Silhouette (Empire State Building + Midtown + Classic NYC Water Tower!)
    ctx.fillStyle = isNight ? "#1a2142" : "#6c91b8";
    ctx.strokeStyle = FLASH_INK;
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";

    const drawBldg = (x: number, y: number, w: number, h: number) => {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
    };

    drawBldg(24, 300, 96, 220);
    // Empire State Building stepped spire
    ctx.beginPath();
    ctx.moveTo(140, 520);
    ctx.lineTo(140, 260);
    ctx.lineTo(164, 260);
    ctx.lineTo(164, 218);
    ctx.lineTo(182, 218);
    ctx.lineTo(182, 168);
    ctx.lineTo(190, 130);
    ctx.lineTo(198, 168);
    ctx.lineTo(198, 218);
    ctx.lineTo(216, 218);
    ctx.lineTo(216, 260);
    ctx.lineTo(240, 260);
    ctx.lineTo(240, 520);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawBldg(262, 272, 102, 248);
    drawBldg(382, 320, 108, 200);

    // Classic NYC Wooden Water Tower on right roof!
    ctx.fillStyle = isNight ? "#593d35" : "#b5744a";
    ctx.fillRect(416, 268, 38, 36);
    ctx.strokeRect(416, 268, 38, 36);
    ctx.beginPath();
    ctx.moveTo(410, 268);
    ctx.lineTo(435, 244);
    ctx.lineTo(460, 268);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lit yellow Manhattan windows at night!
    if (isNight) {
      ctx.fillStyle = "#ffe066";
      const wins = [
        [44, 326], [76, 326], [44, 360], [76, 360], [44, 394],
        [164, 286], [196, 286], [164, 320], [196, 320], [164, 354], [196, 354],
        [284, 298], [322, 298], [284, 332], [322, 332], [284, 366],
        [404, 348], [444, 348], [404, 384], [444, 384],
      ];
      wins.forEach(([wx, wy]) => ctx.fillRect(wx, wy, 18, 20));
    }

    // Crisp Flash diagonal glass reflection bars
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(120, 0);
    ctx.lineTo(0, 320);
    ctx.lineTo(0, 210);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [isNight]);
}

type ApartmentRoomShell3DProps = {
  isNight: boolean;
  onToggleNight: () => void;
};

/**
 * Cozy 8.2 x 8.2 NYC Loft Apartment Cutaway in crisp Webkinz-Flash 3D style:
 * Exposed brick back-left wall + Interactive NYC Skyline Window (click for Day/Night!)
 * + Sunlit cream plaster back-right wall + Honey-oak hardwood plank floor.
 */
export function ApartmentRoomShell3D({ isNight, onToggleNight }: ApartmentRoomShell3DProps) {
  const floorTex = useLoftFloorTexture(isNight);
  const brickTex = useLoftBrickTexture(isNight);
  const skyTex = useNycSkylineTexture(isNight);

  const S = 8.0;
  const half = S / 2; // 4.0
  const wallH = 4.1;
  const wallT = 0.26;

  const plasterColor = isNight ? "#515175" : "#fff2d6";
  const trimColor = isNight ? "#767194" : "#fffdf7";

  return (
    <group>
      {/* === COZY HONEY-OAK HARDWOOD CUTAWAY FLOOR === */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <boxGeometry args={[S, 0.36, S]} />
        <FlashToonMaterial map={floorTex} color="#ffffff" />
        <FlashCreases threshold={20} />
      </mesh>

      {/* === BACK-LEFT EXPOSED BRICK WALL (x = -half) === */}
      <mesh position={[-half - wallT / 2, wallH / 2 - 0.18, -wallT / 2]} receiveShadow>
        <boxGeometry args={[wallT, wallH + 0.36, S + wallT]} />
        <FlashToonMaterial map={brickTex} color="#ffffff" />
        <FlashCreases threshold={20} />
      </mesh>
      {/* White Top Wall Cap + Baseboard */}
      <mesh position={[-half - wallT / 2, wallH + 0.04, -wallT / 2]}>
        <boxGeometry args={[wallT + 0.04, 0.08, S + wallT + 0.04]} />
        <FlashToonMaterial color={trimColor} />
        <FlashCreases threshold={20} />
      </mesh>
      <mesh position={[-half + 0.03, 0.14, 0]}>
        <boxGeometry args={[0.06, 0.28, S]} />
        <FlashToonMaterial color={trimColor} />
        <FlashCreases threshold={20} />
      </mesh>

      {/* === BACK-RIGHT SUNLIT CREAM PLASTER WALL (z = -half) === */}
      <mesh position={[0, wallH / 2 - 0.18, -half - wallT / 2]} receiveShadow>
        <boxGeometry args={[S, wallH + 0.36, wallT]} />
        <FlashToonMaterial color={plasterColor} />
        <FlashCreases threshold={20} />
      </mesh>
      {/* White Top Wall Cap + Baseboard */}
      <mesh position={[0, wallH + 0.04, -half - wallT / 2]}>
        <boxGeometry args={[S + 0.04, 0.08, wallT + 0.04]} />
        <FlashToonMaterial color={trimColor} />
        <FlashCreases threshold={20} />
      </mesh>
      <mesh position={[0, 0.14, -half + 0.03]}>
        <boxGeometry args={[S, 0.28, 0.06]} />
        <FlashToonMaterial color={trimColor} />
        <FlashCreases threshold={20} />
      </mesh>

      {/* Subtle NYC Wainscoting Accent Frames on Cream Plaster Wall */}
      {[-2.4, 0.1, 2.5].map((wx) => (
        <mesh key={wx} position={[wx, 0.96, -half + 0.018]}>
          <boxGeometry args={[1.65, 1.0, 0.02]} />
          <FlashToonMaterial color={isNight ? "#474769" : "#f7e6c4"} />
          <FlashCreases threshold={20} />
        </mesh>
      ))}

      {/* === INTERACTIVE NYC SKYLINE WINDOW ON BACK-LEFT BRICK WALL (Click for Day / Night!) === */}
      <group
        position={[-half + 0.06, 2.68, -1.05]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          onToggleNight();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType !== "mouse") return;
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          if (e.pointerType !== "mouse") return;
          document.body.style.cursor = "auto";
        }}
      >
        {/* Industrial Matte-Charcoal Outer Frame */}
        <RoundedBox args={[2.0, 2.22, 0.14]} radius={0.025} smoothness={2} castShadow>
          <FlashToonMaterial color="#2a3042" />
          <FlashOutline thickness={0.022} />
          <FlashCreases threshold={25} />
        </RoundedBox>

        {/* Skyline Glass Canvas */}
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[1.78, 2.0]} />
          <meshBasicMaterial map={skyTex} />
        </mesh>

        {/* Crisp 3D Industrial Steel Window Mullions */}
        {[-0.58, 0.58].map((mx) => (
          <mesh key={mx} position={[mx, 0, 0.095]}>
            <boxGeometry args={[0.06, 2.02, 0.04]} />
            <FlashToonMaterial color="#2a3042" />
          </mesh>
        ))}
        {[-0.33, 0.33].map((my) => (
          <mesh key={my} position={[0, my, 0.095]}>
            <boxGeometry args={[1.82, 0.06, 0.04]} />
            <FlashToonMaterial color="#2a3042" />
          </mesh>
        ))}

        {/* Wooden Window Sill */}
        <RoundedBox args={[2.16, 0.1, 0.26]} radius={0.018} smoothness={2} position={[0, -1.14, 0.08]} castShadow>
          <FlashToonMaterial color={trimColor} />
          <FlashOutline thickness={0.018} />
        </RoundedBox>

        {/* Cute Wall Light Switch Right Beside Window */}
        <group position={[1.22, -0.52, 0.01]}>
          <RoundedBox args={[0.19, 0.32, 0.05]} radius={0.014} smoothness={2} castShadow>
            <FlashToonMaterial color={trimColor} />
            <FlashOutline thickness={0.014} />
          </RoundedBox>
          <mesh position={[0, isNight ? -0.04 : 0.04, 0.04]}>
            <boxGeometry args={[0.06, 0.085, 0.04]} />
            <FlashToonMaterial color={isNight ? "#fbbf24" : "#38bdf8"} />
          </mesh>
        </group>
      </group>

      {/* Soft Graphic Sunbeam (Day) or Moonlight (Night) Spilling Across Oak Floor */}
      <mesh position={[-2.1, 0.012, -0.85]} rotation={[-Math.PI / 2, 0, -0.18]}>
        <planeGeometry args={[3.4, 1.9]} />
        <meshBasicMaterial
          color={isNight ? "#93c5fd" : "#fff7c2"}
          transparent
          opacity={isNight ? 0.14 : 0.28}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
