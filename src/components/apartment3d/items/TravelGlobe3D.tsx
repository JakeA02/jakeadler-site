"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { FlashCreases, FlashOutline, FlashToonMaterial } from "../flashStyle";

/** Crisp Flash-vector equirectangular world map CanvasTexture for the spinning globe */
function useFlashGlobeTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Bright Webkinz ocean turquoise
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, 0, 512, 256);

    // Subtle latitude/longitude grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    for (let y = 32; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    for (let x = 0; x < 512; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }

    // Crisp cartoon green continents with dark ink borders!
    const drawContinent = (pts: Array<[number, number]>) => {
      ctx.fillStyle = "#4ade80";
      ctx.strokeStyle = "#166534";
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    // North America
    drawContinent([
      [58, 44], [128, 36], [156, 62], [140, 102], [114, 120], [92, 108], [68, 86],
    ]);
    // South America (prominent!)
    drawContinent([
      [126, 128], [164, 134], [182, 162], [160, 206], [136, 224], [124, 186], [116, 150],
    ]);
    // Europe
    drawContinent([
      [234, 48], [292, 42], [308, 72], [286, 94], [244, 92], [228, 72],
    ]);
    // Africa
    drawContinent([
      [236, 104], [298, 102], [318, 138], [298, 198], [268, 212], [248, 168], [226, 134],
    ]);
    // Asia
    drawContinent([
      [314, 44], [430, 46], [448, 88], [412, 128], [364, 130], [326, 108], [308, 76],
    ]);
    // Australia
    drawContinent([
      [400, 166], [454, 168], [462, 200], [422, 210], [396, 190],
    ]);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function usePassportTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(0, 0, 128, 160);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 108, 140);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PASSPORT", 64, 42);
    ctx.beginPath();
    ctx.arc(64, 94, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(40, 94);
    ctx.lineTo(88, 94);
    ctx.moveTo(64, 70);
    ctx.lineTo(64, 118);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/**
 * Webkinz-Flash 3D Mid-Century Oak Side Table + Large Spinning Brass-Meridian Globe + Passport.
 */
export function TravelGlobe3D() {
  const sphereRef = useRef<THREE.Mesh | null>(null);
  const globeTex = useFlashGlobeTexture();
  const passportTex = usePassportTexture();

  // Semicircular golden brass meridian ring wrapping the tilted globe
  const meridianGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const r = 0.56;
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI / 2 + (i / 24) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.032, 10, false);
  }, []);

  useFrame((_, delta) => {
    if (sphereRef.current) {
      sphereRef.current.rotation.y += delta * 0.35;
    }
  });

  const oakLight = "#eab671";
  const oakMid = "#c98b46";
  const oakDark = "#9a612a";
  const brass = "#f5b82e";

  return (
    <group>
      {/* Flat Graphic Shadow */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.82, 24]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* === CLEAN MID-CENTURY OAK SIDE TABLE === */}
      {/* 4 Tapered Oak Legs */}
      {[
        [-0.46, 0.44, -0.46],
        [0.46, 0.44, -0.46],
        [-0.46, 0.44, 0.46],
        [0.46, 0.44, 0.46],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.052, 0.038, 0.88, 12]} />
          <FlashToonMaterial color={oakDark} />
          <FlashOutline thickness={0.018} />
        </mesh>
      ))}

      {/* Lower Open Shelf */}
      <RoundedBox args={[0.98, 0.08, 0.98]} radius={0.018} smoothness={2} position={[0, 0.28, 0]} castShadow receiveShadow>
        <FlashToonMaterial color={oakMid} />
        <FlashOutline thickness={0.018} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* Navy Passport Book Resting Neatly on Lower Shelf */}
      <group position={[0.14, 0.345, 0.16]} rotation={[0, -0.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.045, 0.36]} />
          <FlashToonMaterial color="#1e3a8a" />
          <FlashCreases threshold={20} />
        </mesh>
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.26, 0.34]} />
          <meshBasicMaterial map={passportTex} />
        </mesh>
      </group>

      {/* Crisp Oak Tabletop */}
      <RoundedBox args={[1.18, 0.1, 1.18]} radius={0.025} smoothness={2} position={[0, 0.92, 0]} castShadow receiveShadow>
        <FlashToonMaterial color={oakLight} />
        <FlashOutline thickness={0.022} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* === LARGE PROMINENT BRASS-MERIDIAN GLOBE === */}
      <group position={[0, 0.97, 0]}>
        {/* Turned Wooden + Brass Pedestal Base */}
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.29, 0.08, 22]} />
          <FlashToonMaterial color={oakDark} />
          <FlashOutline thickness={0.018} />
        </mesh>
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.1, 0.14, 18]} />
          <FlashToonMaterial color={brass} />
          <FlashOutline thickness={0.016} />
        </mesh>

        {/* Tilted Earth Sphere + Golden Brass Meridian Arc */}
        <group position={[0, 0.72, 0]} rotation={[0, 0.4, -0.38]}>
          {/* Brass Axis Rod */}
          <mesh castShadow>
            <cylinderGeometry args={[0.024, 0.024, 1.15, 12]} />
            <FlashToonMaterial color={brass} />
            <FlashOutline thickness={0.012} />
          </mesh>

          {/* Semicircular Brass Meridian Arc */}
          <mesh geometry={meridianGeo} castShadow>
            <FlashToonMaterial color={brass} />
            <FlashOutline thickness={0.018} />
          </mesh>

          {/* Slowly Rotating Crisp Flash World Globe! */}
          <mesh ref={sphereRef} castShadow>
            <sphereGeometry args={[0.48, 28, 24]} />
            <FlashToonMaterial map={globeTex} color="#ffffff" />
            <FlashOutline thickness={0.024} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
