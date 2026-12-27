"use client";

import React, { Suspense, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox, useTexture } from "@react-three/drei";
import { FLASH_INK, FlashCreases, FlashOutline, FlashToonMaterial } from "../flashStyle";

/** Crisp exposed NYC loft brick swatch texture for wall-mounted QC previews */
function useBrickWallTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#e7946e";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 12;
    const cols = 6;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = ["#df845c", "#ea9a75", "#d3744e", "#e58e67"];

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = tones[(r * 3 + c + 6) % tones.length];
        ctx.fillRect(c * cw + offset + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/** Razor-sharp triangular UVA pennant graphic (bold, perfectly centered & slightly raised!) */
function useUvaPennantTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.clearRect(0, 0, 640, 320);

    // Navy felt triangle
    ctx.fillStyle = "#232d4b";
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.lineTo(628, 160);
    ctx.lineTo(8, 308);
    ctx.closePath();
    ctx.fill();

    // Signature UVA orange left bar
    ctx.fillStyle = "#f97316";
    ctx.fillRect(8, 12, 54, 296);

    // Crisp white inner accent trim
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(74, 34);
    ctx.lineTo(596, 160);
    ctx.lineTo(74, 286);
    ctx.closePath();
    ctx.stroke();

    // Bold, super-clear, centered "UVA" lettering slightly higher in the triangle!
    ctx.font = "900 118px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeText("UVA", 248, 152);
    ctx.fillStyle = "#f97316";
    ctx.fillText("UVA", 248, 152);

    // Crisp outer Flash ink outline
    ctx.strokeStyle = FLASH_INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.lineTo(628, 160);
    ctx.lineTo(8, 308);
    ctx.closePath();
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/**
 * 5. University of Virginia Pennant (Separate from Travel!)
 */
export function UvaPennant3D({ showWallSwatch = true }: { showWallSwatch?: boolean }) {
  const brickTex = useBrickWallTexture();
  const pennantTex = useUvaPennantTexture();

  // Solid 3D beveled pennant triangle backing
  const pennantGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.05, 0.52);
    shape.lineTo(1.05, 0);
    shape.lineTo(-1.05, -0.52);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
  }, []);

  return (
    <group>
      {showWallSwatch ? (
        <mesh position={[0, 1.0, -0.14]} receiveShadow>
          <boxGeometry args={[2.75, 1.95, 0.16]} />
          <FlashToonMaterial map={brickTex} color="#ffffff" />
          <FlashCreases threshold={20} />
        </mesh>
      ) : null}

      <group position={[0.04, 1.02, -0.02]}>
        {/* 3D Felt Pennant Slab */}
        <mesh geometry={pennantGeo} castShadow>
          <FlashToonMaterial color="#232d4b" />
          <FlashOutline thickness={0.02} />
        </mesh>

        {/* Crisp High-Res UVA Graphic Face */}
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[2.16, 1.1]} />
          <meshBasicMaterial map={pennantTex} transparent />
        </mesh>

        {/* Two Cute Brass Thumbtacks */}
        {[-0.4, 0.4].map((y) => (
          <mesh key={y} position={[-0.95, y, 0.088]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.028, 14]} />
            <FlashToonMaterial color="#fbbf24" />
            <FlashOutline thickness={0.01} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** All 12 real StorybookYou book covers (lightweight 256px WebP textures for instant 3D wall load!) */
const SHRINE_ROWS: Array<{
  y: number;
  books: Array<{ slug: string; src: string; spine: string; featured?: boolean }>;
}> = [
  {
    y: 1.54,
    books: [
      { slug: "diwali", src: "/books/shrine/diwali.webp", spine: "#f59e0b", featured: true },
      { slug: "dino-mac-mission", src: "/books/shrine/dino-mac-mission.webp", spine: "#22c55e" },
      { slug: "princess-quest", src: "/books/shrine/princess-quest.webp", spine: "#ec4899" },
      { slug: "big-hands", src: "/books/shrine/big-hands.webp", spine: "#3b82f6" },
    ],
  },
  {
    y: 0.9,
    books: [
      { slug: "love-can-go", src: "/books/shrine/love-can-go.webp", spine: "#f43f5e" },
      { slug: "build-a-road", src: "/books/shrine/build-a-road.webp", spine: "#eab308" },
      { slug: "daytime-stars", src: "/books/shrine/daytime-stars.webp", spine: "#6366f1" },
      { slug: "skeleton-sleepover", src: "/books/shrine/skeleton-sleepover.webp", spine: "#8b5cf6" },
    ],
  },
  {
    y: 0.26,
    books: [
      { slug: "hanukkah", src: "/books/shrine/hanukkah.webp", spine: "#0284c7" },
      { slug: "easter", src: "/books/shrine/easter.webp", spine: "#10b981" },
      { slug: "revolutionary-war", src: "/books/shrine/revolutionary-war.webp", spine: "#b91c1c" },
      { slug: "coloring-pages", src: "/books/shrine/coloring-pages.webp", spine: "#f97316" },
    ],
  },
];

export const ALL_SHRINE_SRCS = SHRINE_ROWS.flatMap((r) => r.books.map((b) => b.src));

function useShrineSignTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#fff8e7";
    ctx.fillRect(0, 0, 512, 112);
    ctx.strokeStyle = "#e85d35";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 96);

    ctx.fillStyle = "#231c33";
    ctx.font = "900 46px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("StorybookYou", 256, 46);

    ctx.fillStyle = "#e85d35";
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillText("1,700+ BOOKS PRINTED · $70K+", 256, 84);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function ShrineBookCovers() {
  const loaded = useTexture(ALL_SHRINE_SRCS);
  const textures = useMemo(() => {
    const arr = Array.isArray(loaded) ? loaded : [loaded];
    arr.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
    return arr;
  }, [loaded]);

  let texIdx = 0;

  return (
    <group>
      {SHRINE_ROWS.map((row, ri) => (
        <group key={ri}>
          {row.books.map((book, bi) => {
            const tex = textures[texIdx++];
            const bx = -0.84 + bi * 0.56;
            const size = 0.46;
            return (
              <group
                key={book.slug}
                position={[bx, row.y + size / 2 + 0.055, 0.1]}
                rotation={[-0.14, 0, 0]}
              >
                {/* Solid 3D Hardcover Picture Book Body */}
                <RoundedBox args={[size, size, 0.055]} radius={0.012} smoothness={2} castShadow receiveShadow>
                  <FlashToonMaterial color={book.featured ? "#f59e0b" : book.spine} />
                  <FlashOutline thickness={0.014} />
                </RoundedBox>
                {/* Crisp Cream Page Block on Right Side */}
                <mesh position={[size / 2 - 0.005, 0, 0]}>
                  <boxGeometry args={[0.015, size - 0.03, 0.04]} />
                  <meshBasicMaterial color="#fff8eb" />
                </mesh>
                {/* Real StorybookYou Template Cover WebP/JPG! */}
                <mesh position={[0, 0, 0.032]}>
                  <planeGeometry args={[size - 0.03, size - 0.03]} />
                  <meshBasicMaterial map={tex} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
}

/**
 * 6. StorybookYou Wall Shrine — 3 Floating Oak Gallery Shelves Holding All 12 Real Book Covers!
 */
export function StorybookPoster3D({
  showWallSwatch = true,
  useParentSuspense = false,
}: {
  showWallSwatch?: boolean;
  useParentSuspense?: boolean;
}) {
  const brickTex = useBrickWallTexture();
  const signTex = useShrineSignTexture();

  return (
    <group>
      {showWallSwatch ? (
        <mesh position={[0, 1.28, -0.14]} receiveShadow>
          <boxGeometry args={[2.75, 2.55, 0.16]} />
          <FlashToonMaterial map={brickTex} color="#ffffff" />
          <FlashCreases threshold={20} />
        </mesh>
      ) : null}

      {/* Wooden Gallery Header Plaque Above Shelves */}
      <group position={[0, 2.26, 0.02]}>
        <RoundedBox args={[1.56, 0.36, 0.07]} radius={0.02} smoothness={2} castShadow>
          <FlashToonMaterial color="#d89452" />
          <FlashOutline thickness={0.018} />
        </RoundedBox>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.44, 0.3]} />
          <meshBasicMaterial map={signTex} />
        </mesh>
      </group>

      {/* 3 Floating Oak Gallery Ledges with Front Retaining Lips */}
      {SHRINE_ROWS.map((row, i) => (
        <group key={i} position={[0, row.y, 0.1]}>
          {/* Main Shelf Plank */}
          <RoundedBox args={[2.36, 0.07, 0.28]} radius={0.014} smoothness={2} castShadow receiveShadow>
            <FlashToonMaterial color="#d89452" />
            <FlashOutline thickness={0.018} />
            <FlashCreases threshold={25} />
          </RoundedBox>
          {/* Cute Front Book-Ledge Lip Rail */}
          <mesh position={[0, 0.045, 0.12]} castShadow>
            <boxGeometry args={[2.36, 0.045, 0.04]} />
            <FlashToonMaterial color="#c47f41" />
            <FlashCreases threshold={20} />
          </mesh>
        </group>
      ))}

      {/* All 12 Real Square Picture Book Covers Loaded from /public/books/shrine */}
      {useParentSuspense ? (
        <ShrineBookCovers />
      ) : (
        <Suspense fallback={null}>
          <ShrineBookCovers />
        </Suspense>
      )}
    </group>
  );
}

/**
 * 11. NYC Apartment Front Door + Gold Brass Intercom Buzzer
 */
export function ApartmentDoor3D({ showWallSwatch = true }: { showWallSwatch?: boolean }) {
  const doorTeal = "#1f6f78";
  const doorPanel = "#298893";
  const brass = "#f5b82e";

  return (
    <group>
      {showWallSwatch ? (
        <mesh position={[0, 1.32, -0.12]} receiveShadow>
          <boxGeometry args={[2.3, 2.65, 0.16]} />
          <FlashToonMaterial color="#fff2d6" />
          <FlashCreases threshold={20} />
        </mesh>
      ) : null}

      {/* Crisp White Wooden Door Frame */}
      <group position={[0.14, 0, -0.02]}>
        {/* Left & Right Jambs + Top Header */}
        <mesh position={[-0.64, 1.18, 0.03]} castShadow>
          <boxGeometry args={[0.12, 2.36, 0.12]} />
          <FlashToonMaterial color="#fffcf5" />
          <FlashCreases threshold={20} />
        </mesh>
        <mesh position={[0.64, 1.18, 0.03]} castShadow>
          <boxGeometry args={[0.12, 2.36, 0.12]} />
          <FlashToonMaterial color="#fffcf5" />
          <FlashCreases threshold={20} />
        </mesh>
        <mesh position={[0, 2.32, 0.03]} castShadow>
          <boxGeometry args={[1.4, 0.12, 0.12]} />
          <FlashToonMaterial color="#fffcf5" />
          <FlashCreases threshold={20} />
        </mesh>

        {/* Glossy Forest-Teal NYC Door Slab */}
        <RoundedBox args={[1.16, 2.24, 0.08]} radius={0.015} smoothness={2} position={[0, 1.13, 0.01]} castShadow receiveShadow>
          <FlashToonMaterial color={doorTeal} />
          <FlashOutline thickness={0.02} />
        </RoundedBox>

        {/* Raised Classic Upper & Lower Molding Panels */}
        <RoundedBox args={[0.84, 0.88, 0.04]} radius={0.012} smoothness={2} position={[0, 1.66, 0.055]} castShadow>
          <FlashToonMaterial color={doorPanel} />
          <FlashCreases threshold={25} />
        </RoundedBox>
        <RoundedBox args={[0.84, 0.78, 0.04]} radius={0.012} smoothness={2} position={[0, 0.62, 0.055]} castShadow>
          <FlashToonMaterial color={doorPanel} />
          <FlashCreases threshold={25} />
        </RoundedBox>

        {/* Brass Peephole */}
        <mesh position={[0, 1.68, 0.085]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.028, 14]} />
          <FlashToonMaterial color={brass} />
          <FlashOutline thickness={0.01} />
        </mesh>
        <mesh position={[0, 1.68, 0.102]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.01, 12]} />
          <meshBasicMaterial color={FLASH_INK} />
        </mesh>

        {/* Brass Doorknob + Backplate */}
        <mesh position={[0.45, 1.08, 0.065]}>
          <boxGeometry args={[0.09, 0.22, 0.025]} />
          <FlashToonMaterial color={brass} />
          <FlashCreases threshold={20} />
        </mesh>
        <mesh position={[0.45, 1.05, 0.115]} castShadow>
          <sphereGeometry args={[0.055, 16, 16]} />
          <FlashToonMaterial color={brass} />
          <FlashOutline thickness={0.014} />
        </mesh>
      </group>

      {/* Classic Brass NYC Apartment Intercom / Buzzer Beside Doorframe */}
      <group position={[-0.78, 1.32, 0.02]}>
        <RoundedBox args={[0.26, 0.46, 0.06]} radius={0.015} smoothness={2} castShadow>
          <FlashToonMaterial color={brass} />
          <FlashOutline thickness={0.016} />
        </RoundedBox>
        {/* Speaker Grille Lines */}
        {[0.12, 0.07, 0.02].map((y) => (
          <mesh key={y} position={[0, y, 0.036]}>
            <boxGeometry args={[0.16, 0.018, 0.01]} />
            <meshBasicMaterial color={FLASH_INK} />
          </mesh>
        ))}
        {/* Buzzer Buttons + Glowing Green LED */}
        <mesh position={[-0.05, -0.1, 0.04]}>
          <boxGeometry args={[0.065, 0.055, 0.02]} />
          <FlashToonMaterial color="#fff8eb" />
        </mesh>
        <mesh position={[0.05, -0.1, 0.04]}>
          <boxGeometry args={[0.065, 0.055, 0.02]} />
          <FlashToonMaterial color="#fff8eb" />
        </mesh>
        <mesh position={[0, 0.175, 0.038]}>
          <sphereGeometry args={[0.024, 12, 12]} />
          <meshBasicMaterial color="#4ade80" />
        </mesh>
      </group>
    </group>
  );
}
