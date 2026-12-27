"use client";

import React, { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import { FlashCreases, FlashOutline, FlashToonMaterial } from "../flashStyle";

export type GalleryPhotoSpec = {
  id: string;
  /** Full-resolution sRGB WebP for the clickable lightbox */
  src: string;
  /** Lightweight 512px WebP for fast 3D wall rendering */
  wallSrc: string;
  title: string;
  caption: string;
  /** World X/Y center on the back-right cream plaster wall (z = -3.96) */
  x: number;
  y: number;
  /** Inner photo plane width & height matched to the photo's real aspect ratio */
  artW: number;
  artH: number;
  frameColor: string;
  tiltZ: number;
};

export const GALLERY_PHOTOS: GalleryPhotoSpec[] = [
  {
    id: "ilab_pitch_night",
    src: "/photos/framed/ilab_pitch_night-srgb.webp",
    wallSrc: "/photos/framed/ilab_pitch_night-wall.webp",
    title: "UVA Darden i.Lab Pitch Night",
    caption: "Pitching StorybookYou to ~150 attendees at the UVA Rotunda — secured a $10K grant.",
    x: -2.35,
    y: 2.78,
    artW: 0.92,
    artH: 0.87,
    frameColor: "#d89452",
    tiltZ: 0.015,
  },
  {
    id: "tabling_in_central_park",
    src: "/photos/framed/tabling_in_central_park-srgb.webp",
    wallSrc: "/photos/framed/tabling_in_central_park-wall.webp",
    title: "Tabling in Central Park",
    caption: "Finding our earliest StorybookYou customers face-to-face in Central Park.",
    x: -1.1,
    y: 2.7,
    artW: 0.8,
    artH: 1.07,
    frameColor: "#7f4822",
    tiltZ: -0.018,
  },
  {
    id: "me_and_friends",
    src: "/photos/framed/me_and_friends-srgb.webp",
    wallSrc: "/photos/framed/me_and_friends-wall.webp",
    title: "NYC Rooftop Nights",
    caption: "Good friends and the Manhattan skyline right behind us.",
    x: 0.24,
    y: 2.94,
    artW: 1.16,
    artH: 0.74,
    frameColor: "#2a3042",
    tiltZ: 0.012,
  },
  {
    id: "ilab_cohort",
    src: "/photos/framed/ilab_cohort-srgb.webp",
    wallSrc: "/photos/framed/ilab_cohort-wall.webp",
    title: "i.Lab Founder Cohort",
    caption: "Building alongside an unforgettable group of UVA founders.",
    x: 1.5,
    y: 2.72,
    artW: 0.62,
    artH: 1.1,
    frameColor: "#e6aa38",
    tiltZ: -0.015,
  },
];

export const GALLERY_WALL_SRCS = GALLERY_PHOTOS.map((p) => p.wallSrc);

function FramedPhotoMesh({
  photo,
  texture,
  isNight,
  isHovered,
  onHover,
  onSelect,
}: {
  photo: GalleryPhotoSpec;
  texture: THREE.Texture;
  isNight: boolean;
  isHovered: boolean;
  onHover: (photo: GalleryPhotoSpec | null) => void;
  onSelect: (photo: GalleryPhotoSpec) => void;
}) {
  const grpRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    const g = grpRef.current;
    if (!g) return;
    const t = Math.min(1, delta * 12);
    const targetZ = -3.95 + (isHovered ? 0.07 : 0);
    const targetScale = isHovered ? 1.05 : 1;
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, t);
    const s = THREE.MathUtils.lerp(g.scale.x, targetScale, t);
    g.scale.setScalar(s);
  });

  const matW = photo.artW + 0.12;
  const matH = photo.artH + 0.12;
  const frameW = matW + 0.12;
  const frameH = matH + 0.12;

  return (
    <group
      ref={grpRef}
      position={[photo.x, photo.y, -3.95]}
      rotation={[0, 0, photo.tiltZ]}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (e.pointerType !== "mouse") return;
        document.body.style.cursor = "pointer";
        onHover(photo);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        if (e.pointerType !== "mouse") return;
        document.body.style.cursor = "auto";
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        onSelect(photo);
      }}
    >
      {/* Subtle Graphic Wall Shadow */}
      <mesh position={[0.03, -0.04, -0.03]}>
        <planeGeometry args={[frameW + 0.03, frameH + 0.03]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.18} depthWrite={false} />
      </mesh>

      {/* Crisp 3D Beveled Wooden Gallery Frame */}
      <RoundedBox args={[frameW, frameH, 0.08]} radius={0.018} smoothness={2} castShadow receiveShadow>
        <FlashToonMaterial color={photo.frameColor} />
        <FlashOutline thickness={0.018} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* Clean Gallery Mat Board (dims naturally to moonlit slate at night) */}
      <mesh position={[0, 0, 0.043]}>
        <planeGeometry args={[matW, matH]} />
        <meshBasicMaterial color={isNight ? (isHovered ? "#8d96ba" : "#707899") : "#fffdf7"} />
      </mesh>

      {/* Real High-Res Photo Plane (dimmed & cool-tinted at night so it doesn't glow) */}
      <mesh position={[0, 0, 0.049]}>
        <planeGeometry args={[photo.artW, photo.artH]} />
        <meshBasicMaterial
          map={texture}
          color={isNight ? (isHovered ? "#9aa3c7" : "#747da3") : "#ffffff"}
        />
      </mesh>

      {/* Subtle Cool Night-Glass Desaturation Filter at Night */}
      {isNight ? (
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[photo.artW, photo.artH]} />
          <meshBasicMaterial
            color="#1a2142"
            transparent
            opacity={isHovered ? 0.14 : 0.24}
            depthWrite={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function GalleryFramesInner({
  isNight,
  hoveredPhotoId,
  onHoverPhoto,
  onSelectPhoto,
}: {
  isNight: boolean;
  hoveredPhotoId: string | null;
  onHoverPhoto: (photo: GalleryPhotoSpec | null) => void;
  onSelectPhoto: (photo: GalleryPhotoSpec) => void;
}) {
  const loaded = useTexture(GALLERY_WALL_SRCS);
  const textures = useMemo(() => {
    const arr = Array.isArray(loaded) ? loaded : [loaded];
    arr.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
    return arr;
  }, [loaded]);

  return (
    <group>
      {GALLERY_PHOTOS.map((photo, i) => (
        <FramedPhotoMesh
          key={photo.id}
          photo={photo}
          texture={textures[i]}
          isNight={isNight}
          isHovered={hoveredPhotoId === photo.id}
          onHover={onHoverPhoto}
          onSelect={onSelectPhoto}
        />
      ))}
    </group>
  );
}

export function PhotoGalleryWall3D({
  isNight = false,
  useParentSuspense = false,
  hoveredPhotoId,
  onHoverPhoto,
  onSelectPhoto,
}: {
  isNight?: boolean;
  useParentSuspense?: boolean;
  hoveredPhotoId: string | null;
  onHoverPhoto: (photo: GalleryPhotoSpec | null) => void;
  onSelectPhoto: (photo: GalleryPhotoSpec) => void;
}) {
  const inner = (
    <GalleryFramesInner
      isNight={isNight}
      hoveredPhotoId={hoveredPhotoId}
      onHoverPhoto={onHoverPhoto}
      onSelectPhoto={onSelectPhoto}
    />
  );

  return useParentSuspense ? inner : <Suspense fallback={null}>{inner}</Suspense>;
}
