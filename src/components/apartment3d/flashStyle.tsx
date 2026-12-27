"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { Edges, Outlines } from "@react-three/drei";

/** Classic 2007 Adobe Flash / Club Penguin deep ink outline color */
export const FLASH_INK = "#231c33";

/**
 * Shared 3-band crisp cel-shading gradient map (NearestFilter = razor-sharp Flash color steps,
 * zero mushy 3D bubble gradients!).
 */
let cachedGradientMap: THREE.DataTexture | null = null;

export function getFlashGradientMap(): THREE.DataTexture {
  if (!cachedGradientMap) {
    // 3 sharp bands: crisp shadow (172), clean midtone (228), bright lit flat (255)
    const data = new Uint8Array([
      172, 172, 172, 255,
      228, 228, 228, 255,
      255, 255, 255, 255,
    ]);
    const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    cachedGradientMap = tex;
  }
  return cachedGradientMap;
}

type FlashMaterialProps = {
  color?: string;
  map?: THREE.Texture | null;
  transparent?: boolean;
  opacity?: number;
};

/** Flat cel-shaded 2D-Flash-vector material for Three.js meshes */
export function FlashToonMaterial({
  color = "#ffffff",
  map = null,
  transparent = false,
  opacity = 1,
}: FlashMaterialProps) {
  const gradientMap = useMemo(() => getFlashGradientMap(), []);
  return (
    <meshToonMaterial
      color={color}
      map={map}
      gradientMap={gradientMap}
      transparent={transparent}
      opacity={opacity}
    />
  );
}

/**
 * Crisp dark-ink Flash silhouette outline.
 * Uses world-space thickness (default ~0.022 units) — in an Orthographic camera,
 * world-space thickness maps cleanly to uniform 2px Flash ink lines!
 */
export function FlashOutline({ thickness = 0.022 }: { thickness?: number }) {
  return <Outlines thickness={thickness} color={FLASH_INK} angle={Math.PI} />;
}

/** Crisp internal hard-edge Flash crease lines for architectural/furniture forms */
export function FlashCreases({ threshold = 22 }: { threshold?: number }) {
  return <Edges threshold={threshold} color={FLASH_INK} lineWidth={1.3} />;
}

type ToonLimbProps = {
  from: [number, number, number];
  to: [number, number, number];
  rStart: number;
  rEnd?: number;
  color: string;
  capStart?: boolean;
  capEnd?: boolean;
  outline?: number;
};

/**
 * Exact joint-to-joint 3D limb segment.
 * Computes midpoint + quaternion directly from [from -> to] so shoulders, elbows,
 * wrists, and hands ALWAYS stay 100% seamlessly connected with zero gaps or disfigurement.
 */
export function ToonLimb({
  from,
  to,
  rStart,
  rEnd = rStart,
  color,
  capStart = true,
  capEnd = true,
  outline = 0.018,
}: ToonLimbProps) {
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
        <cylinderGeometry args={[rEnd, rStart, length, 14]} />
        <FlashToonMaterial color={color} />
        <FlashOutline thickness={outline} />
      </mesh>
      {capStart ? (
        <mesh position={from} castShadow>
          <sphereGeometry args={[rStart * 0.99, 12, 12]} />
          <FlashToonMaterial color={color} />
          <FlashOutline thickness={outline * 0.85} />
        </mesh>
      ) : null}
      {capEnd ? (
        <mesh position={to} castShadow>
          <sphereGeometry args={[rEnd * 0.99, 12, 12]} />
          <FlashToonMaterial color={color} />
          <FlashOutline thickness={outline * 0.85} />
        </mesh>
      ) : null}
    </group>
  );
}
