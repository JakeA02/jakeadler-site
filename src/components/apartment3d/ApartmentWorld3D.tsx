"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, OrthographicCamera } from "@react-three/drei";
import { AnimatePresence, motion } from "motion/react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ROOM_ITEM_MAP, ROOM_ITEMS, type RoomItemId } from "@/content/apartment";
import { ClassicResumeView } from "@/components/apartment/ClassicResumeView";
import { ItemPreviewModal } from "@/components/apartment/ItemPreviewModal";
import {
  playDiscoverChime,
  playDjangoChirp,
  playHoverPip,
  playLightSwitch,
  playPopClick,
} from "@/components/apartment/sound";
import { ApartmentRoomShell3D } from "./ApartmentRoomShell3D";
import { CouchAndJake3D } from "./items/CouchAndJake3D";
import { Django3D } from "./items/Django3D";
import { BarCart3D, Bookshelf3D, LaptopTable3D, WritingDesk3D } from "./items/FurnitureItems3D";
import { RobotArm3D } from "./items/RobotArm3D";
import { TravelGlobe3D } from "./items/TravelGlobe3D";
import { ApartmentDoor3D, StorybookPoster3D, UvaPennant3D } from "./items/WallItems3D";
import { PhotoGalleryWall3D, type GalleryPhotoSpec } from "./items/PhotoGalleryWall3D";

type InteractiveProp3DProps = {
  id: RoomItemId;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  lift?: number;
  hoveredId: RoomItemId | null;
  selectedId: RoomItemId | null;
  onHover: (id: RoomItemId | null) => void;
  onSelect: (id: RoomItemId) => void;
  children: React.ReactNode;
};

/**
 * Wraps any 3D apartment prop with tactile Webkinz-style hover lift, gentle scale spring,
 * pointer cursor, and click-to-inspect handling.
 */
function InteractiveProp3D({
  id,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  lift = 0.12,
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  children,
}: InteractiveProp3DProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const active = hoveredId === id || selectedId === id;

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = Math.min(1, delta * 12);
    const targetY = position[1] + (active ? lift : 0);
    const targetScale = scale * (active ? 1.032 : 1);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, t);
    const nextS = THREE.MathUtils.lerp(g.scale.x, targetScale, t);
    g.scale.setScalar(nextS);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        onHover(id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
    >
      {children}
    </group>
  );
}

/** Responsive Orthographic Camera that frames the cozy 8.2x8.2 loft cleanly on both desktop and mobile */
function ResponsiveLoftCamera({ resetNonce }: { resetNonce: number }) {
  const { size } = useThree();
  const camRef = useRef<THREE.OrthographicCamera | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const idealZoom = React.useMemo(() => {
    const minDim = Math.min(size.width * 0.94, size.height * 1.12);
    return Math.max(46, Math.min(90, minDim / 11.4));
  }, [size.width, size.height]);

  useEffect(() => {
    const cam = camRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(12.2, 10.4, 12.2);
    cam.zoom = idealZoom;
    cam.updateProjectionMatrix();
    ctrl.target.set(0, 1.0, 0.05);
    ctrl.update();
  }, [idealZoom, resetNonce]);

  return (
    <>
      <OrthographicCamera
        ref={camRef}
        makeDefault
        position={[12.2, 10.4, 12.2]}
        zoom={idealZoom}
        near={0.1}
        far={120}
      />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, 1.0, 0.05]}
        enableDamping
        dampingFactor={0.08}
        enablePan
        panSpeed={0.7}
        minZoom={idealZoom * 0.65}
        maxZoom={idealZoom * 2.2}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.35}
        minAzimuthAngle={-0.12}
        maxAzimuthAngle={Math.PI / 2 + 0.12}
      />
    </>
  );
}

type ApartmentWorld3DProps = {
  classicSlot: React.ReactNode;
};

export function ApartmentWorld3D({ classicSlot }: ApartmentWorld3DProps) {
  const searchParams = useSearchParams();
  const initialViewParam = searchParams.get("view");
  const initialItemParam = searchParams.get("item") as RoomItemId | null;
  const validInitialItem =
    initialItemParam && initialItemParam in ROOM_ITEM_MAP ? initialItemParam : null;

  const [view, setView] = useState<"apartment" | "classic">(
    initialViewParam === "classic" || initialViewParam === "resume" ? "classic" : "apartment"
  );
  const [isNight, setIsNight] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [hoveredId, setHoveredId] = useState<RoomItemId | null>(null);
  const [selectedId, setSelectedId] = useState<RoomItemId | null>(validInitialItem);
  const [hoveredPhoto, setHoveredPhoto] = useState<GalleryPhotoSpec | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhotoSpec | null>(null);
  const [discovered, setDiscovered] = useState<Set<RoomItemId>>(
    () => new Set(validInitialItem ? [validInitialItem] : [])
  );
  const [treatCount, setTreatCount] = useState(1);
  const [resetNonce, setResetNonce] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const handleHover = useCallback(
    (id: RoomItemId | null) => {
      setHoveredId((prev) => {
        if (id && id !== prev) {
          playHoverPip(soundOn);
        }
        return id;
      });
    },
    [soundOn]
  );

  const handleSelect = useCallback(
    (id: RoomItemId) => {
      const isNew = !discovered.has(id);
      if (isNew) {
        setDiscovered((prev) => new Set(prev).add(id));
        playDiscoverChime(soundOn);
      } else if (id === "django") {
        playDjangoChirp(soundOn);
      } else {
        playPopClick(soundOn);
      }
      setSelectedId(id);
    },
    [discovered, soundOn]
  );

  const handleToggleNight = useCallback(() => {
    setIsNight((prev) => {
      const next = !prev;
      playLightSwitch(soundOn, next);
      flashToast(next ? "🌙 Cozy NYC Night Mode" : "☀️ Sunny NYC Day Mode");
      return next;
    });
  }, [flashToast, soundOn]);

  const handleTossTreat = useCallback(() => {
    setTreatCount((c) => c + 1);
    playDjangoChirp(soundOn);
    flashToast("🦴 Django loved that treat!");
  }, [flashToast, soundOn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedId(null);
        setSelectedPhoto(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Reset pointer cursor if switching to classic view while hovering a 3D mesh
  useEffect(() => {
    if (view === "classic") {
      document.body.style.cursor = "auto";
    }
  }, [view]);

  if (view === "classic") {
    return (
      <ClassicResumeView
        onBackToApartment={() => setView("apartment")}
        classicSlot={classicSlot}
      />
    );
  }

  const hoveredMeta = hoveredId ? ROOM_ITEM_MAP[hoveredId] : null;

  return (
    <div
      className="relative flex h-[100dvh] w-full flex-col overflow-hidden select-none transition-colors duration-500"
      style={{
        background: isNight
          ? "radial-gradient(circle at 50% 24%, #2c356b 0%, #171c3c 62%, #0e1128 100%)"
          : "radial-gradient(circle at 50% 24%, #e2f5ff 0%, #b5e3fc 56%, #8ecdf7 100%)",
      }}
    >
      {/* === TOP GLOSSY WEBKINZ-FLASH HUD BAR === */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
        {/* Top-Left Nameplate + Stamp Counter */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2.5 rounded-full border-[2.5px] border-[#231c33] bg-white/95 px-3.5 py-1.5 shadow-[0_4px_0_#231c33]">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#231c33] bg-[#fbbf24] text-sm font-extrabold text-[#231c33]"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              J
            </span>
            <div className="leading-tight">
              <p
                className="text-sm font-bold text-[#231c33] sm:text-base"
                style={{ fontFamily: "var(--font-display), sans-serif" }}
              >
                Jake&apos;s NYC Apartment
              </p>
              <p className="hidden text-[11px] font-semibold text-[#5b536b] sm:block">
                GTM Eng @ Intelligence Factory (YC &apos;26) · Ex-Founder
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 rounded-full border-[2.5px] border-[#231c33] bg-[#fef08a] px-3 py-1.5 text-xs font-bold text-[#231c33] shadow-[0_4px_0_#231c33]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
            title="Click items around the apartment to discover everything"
          >
            <span>★</span>
            <span>
              {discovered.size}/{ROOM_ITEMS.length}
            </span>
          </div>
        </div>

        {/* Top-Right Controls + Traditional Resume Escape Hatch */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playHoverPip(soundOn);
              setResetNonce((n) => n + 1);
            }}
            aria-label="Reset camera view"
            title="Reset Camera"
            className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#231c33] bg-white/95 text-base font-bold text-[#231c33] shadow-[0_4px_0_#231c33] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none sm:flex"
          >
            ⟲
          </button>

          <button
            type="button"
            onClick={handleToggleNight}
            aria-label={isNight ? "Switch to Daytime" : "Switch to Nighttime"}
            title={isNight ? "Switch to Day" : "Switch to Night"}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#231c33] bg-white/95 text-base shadow-[0_4px_0_#231c33] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
          >
            {isNight ? "☀️" : "🌙"}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              if (next) playPopClick(true);
            }}
            aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
            title={soundOn ? "Sound On" : "Sound Off"}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#231c33] bg-white/95 text-base shadow-[0_4px_0_#231c33] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
          >
            {soundOn ? "🔊" : "🔇"}
          </button>

          <button
            type="button"
            onClick={() => {
              playPopClick(soundOn);
              setView("classic");
            }}
            className="cp-gloss relative cursor-pointer overflow-hidden rounded-full border-[2.5px] border-[#231c33] bg-[#231c33] px-3.5 py-2 text-xs font-bold text-white shadow-[0_4px_0_rgba(35,28,51,0.45)] transition hover:-translate-y-0.5 hover:bg-[#382d4f] active:translate-y-0.5 active:shadow-none sm:px-4 sm:text-sm"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            Resume / Links
          </button>
        </div>
      </header>

      {/* === FLOATING FLASH HOVER / STATUS PILL (Top-Center) === */}
      <div className="pointer-events-none fixed inset-x-0 top-[68px] z-30 flex justify-center px-4 sm:top-[72px]">
        <AnimatePresence mode="wait">
          {hoveredMeta && !selectedId && !selectedPhoto ? (
            <motion.div
              key={hoveredMeta.id}
              initial={{ opacity: 0, y: -8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 460, damping: 28 }}
              className="flex items-center gap-2.5 rounded-full border-[2.5px] border-[#231c33] bg-white/95 px-4 py-1.5 shadow-[0_4px_0_#231c33]"
            >
              <span
                className="h-3 w-3 rounded-full border-2 border-[#231c33]"
                style={{ backgroundColor: hoveredMeta.accent }}
              />
              <span
                className="text-sm font-bold text-[#231c33]"
                style={{ fontFamily: "var(--font-display), sans-serif" }}
              >
                {hoveredMeta.title}
              </span>
              <span
                className="rounded-full border border-[#231c33] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#231c33]"
                style={{ backgroundColor: hoveredMeta.accentSoft }}
              >
                {hoveredMeta.badge}
              </span>
              <span className="hidden text-[11px] font-semibold text-[#615870] sm:inline">
                Click to inspect
              </span>
            </motion.div>
          ) : hoveredPhoto && !selectedId && !selectedPhoto ? (
            <motion.div
              key={hoveredPhoto.id}
              initial={{ opacity: 0, y: -8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 460, damping: 28 }}
              className="flex items-center gap-2.5 rounded-full border-[2.5px] border-[#231c33] bg-white/95 px-4 py-1.5 shadow-[0_4px_0_#231c33]"
            >
              <span className="h-3 w-3 rounded-full border-2 border-[#231c33] bg-[#d89452]" />
              <span
                className="text-sm font-bold text-[#231c33]"
                style={{ fontFamily: "var(--font-display), sans-serif" }}
              >
                {hoveredPhoto.title}
              </span>
              <span className="rounded-full border border-[#231c33] bg-[#fff0d6] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#231c33]">
                Framed Photo
              </span>
              <span className="hidden text-[11px] font-semibold text-[#615870] sm:inline">
                Click to view
              </span>
            </motion.div>
          ) : toastMsg ? (
            <motion.div
              key={toastMsg}
              initial={{ opacity: 0, y: -8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              className="rounded-full border-[2.5px] border-[#231c33] bg-[#fef08a] px-4 py-1.5 text-xs font-bold text-[#231c33] shadow-[0_4px_0_#231c33]"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              {toastMsg}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* === FULL-VIEWPORT 3D WEBKINZ-FLASH NYC APARTMENT CANVAS === */}
      <div className="relative flex-1 w-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
          onPointerMissed={() => setHoveredId(null)}
        >
          <ResponsiveLoftCamera resetNonce={resetNonce} />

          {/* Crisp Day / Night Cartoon Lighting */}
          <ambientLight
            intensity={isNight ? 0.52 : 0.96}
            color={isNight ? "#8aa4ff" : "#ffffff"}
          />
          <directionalLight
            position={[9, 16, 11]}
            intensity={isNight ? 0.55 : 1.55}
            color={isNight ? "#a5c4ff" : "#fffaf0"}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-left={-9}
            shadow-camera-right={9}
            shadow-camera-top={9}
            shadow-camera-bottom={-9}
            shadow-bias={-0.0005}
          />

          {/* Cozy Nighttime Accent Pools (Desk Banker's Lamp + Laptop Screen + Shrine) */}
          {isNight ? (
            <>
              <pointLight position={[-0.95, 1.8, -3.3]} intensity={2.4} distance={5.2} color="#ffd873" />
              <pointLight position={[0.15, 1.35, 1.3]} intensity={1.5} distance={4.2} color="#67e8f9" />
              <pointLight position={[-3.2, 2.3, 1.2]} intensity={1.1} distance={4.2} color="#ffbe55" />
            </>
          ) : null}

          {/* === COZY 8.0x8.0 NYC APARTMENT SHELL + INTERACTIVE WINDOW === */}
          <ApartmentRoomShell3D isNight={isNight} onToggleNight={handleToggleNight} />

          {/* === FRAMED PHOTO GALLERY ON THE BACK-RIGHT CREAM WALL === */}
          <PhotoGalleryWall3D
            isNight={isNight}
            hoveredPhotoId={hoveredPhoto?.id ?? null}
            onHoverPhoto={(photo) => {
              if (photo && photo.id !== hoveredPhoto?.id) {
                playHoverPip(soundOn);
              }
              setHoveredPhoto(photo);
            }}
            onSelectPhoto={(photo) => {
              playPopClick(soundOn);
              setSelectedPhoto(photo);
            }}
          />

          {/* === 1. CENTERPIECE: JAKE ON THE PLUSH NAVY COUCH + WOVEN RUG === */}
          <InteractiveProp3D
            id="music"
            position={[0.25, 0, -0.35]}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <CouchAndJake3D showRug isNight={isNight} />
          </InteractiveProp3D>

          {/* === 9. LAPTOP COFFEE TABLE & PIXEL LED STOCK TICKER (Directly in Front of Couch!) === */}
          <InteractiveProp3D
            id="laptop"
            position={[0.15, 0.04, 1.32]}
            scale={0.86}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <LaptopTable3D />
          </InteractiveProp3D>

          {/* === 2. DJANGO AUTONOMOUSLY ROAMING THE APARTMENT & PERIODICALLY LAYING DOWN === */}
          <Django3D
            roam
            isActive={hoveredId === "django" || selectedId === "django"}
            onHover={(h) => handleHover(h ? "django" : hoveredId === "django" ? null : hoveredId)}
            onSelect={() => handleSelect("django")}
          />

          {/* === 3. xArm 6 ROBOT + GRIPPER WORKBENCH (Under NYC Window) === */}
          <InteractiveProp3D
            id="robot"
            position={[-3.15, 0, -1.0]}
            rotation={[0, Math.PI / 2, 0]}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <RobotArm3D />
          </InteractiveProp3D>

          {/* === 4. SIDE TABLE & SPINNING GLOBE (Front-Left Corner) === */}
          <InteractiveProp3D
            id="travel"
            position={[-3.12, 0, 3.05]}
            rotation={[0, Math.PI / 4, 0]}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <TravelGlobe3D />
          </InteractiveProp3D>

          {/* === 5. SEPARATE UVA PENNANT ON BACK-LEFT BRICK WALL === */}
          <InteractiveProp3D
            id="uva"
            position={[-3.92, 2.25, 3.08]}
            rotation={[0, Math.PI / 2, 0]}
            scale={0.85}
            lift={0.07}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <UvaPennant3D showWallSwatch={false} />
          </InteractiveProp3D>

          {/* === 6. STORYBOOKYOU REAL-BOOK WALL SHRINE (12 Real Covers on 3 Floating Shelves!) === */}
          <InteractiveProp3D
            id="storybookyou"
            position={[-3.92, 1.15, 1.2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={0.92}
            lift={0.06}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <StorybookPoster3D showWallSwatch={false} />
          </InteractiveProp3D>

          {/* === 7. TALL WOODEN BOOKSHELF (Back-Left Corner) === */}
          <InteractiveProp3D
            id="bookshelf"
            position={[-3.62, 0, -3.05]}
            rotation={[0, Math.PI / 2, 0]}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <Bookshelf3D />
          </InteractiveProp3D>

          {/* === 8. WRITING DESK — "THE ADLER TIMES" (Back-Right Wall) === */}
          <InteractiveProp3D
            id="writing"
            position={[-1.55, 0, -3.35]}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <WritingDesk3D />
          </InteractiveProp3D>

          {/* === 10. ROLLING BRASS & GLASS BAR CART (Back-Right Wall) === */}
          <InteractiveProp3D
            id="barcart"
            position={[0.52, 0, -3.42]}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <BarCart3D />
          </InteractiveProp3D>

          {/* === 11. NYC APARTMENT FRONT DOOR & BRASS INTERCOM (Far-Right Wall) === */}
          <InteractiveProp3D
            id="door"
            position={[2.78, 0, -3.92]}
            lift={0.05}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={handleHover}
            onSelect={handleSelect}
          >
            <ApartmentDoor3D showWallSwatch={false} />
          </InteractiveProp3D>
        </Canvas>
      </div>

      {/* === WEBKINZ-STYLE GLOSSY BOTTOM DOCK (Real Navigation for Desktop & Mobile!) === */}
      <nav
        aria-label="Apartment quick navigation dock"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-3 pt-1 sm:px-5 sm:pb-4"
      >
        <div className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-[24px] border-[3px] border-[#231c33] bg-white/94 p-1.5 shadow-[0_6px_0_#231c33,0_14px_26px_rgba(24,18,43,0.22)] backdrop-blur-sm">
          {ROOM_ITEMS.map((item) => {
            const isActive = selectedId === item.id || hoveredId === item.id;
            const isFound = discovered.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => handleHover(item.id)}
                onMouseLeave={() => handleHover(null)}
                onClick={() => handleSelect(item.id)}
                className="group relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-2.5 py-2 text-xs font-bold transition-all active:translate-y-0.5"
                style={{
                  fontFamily: "var(--font-display), sans-serif",
                  borderColor: isActive ? "#231c33" : "transparent",
                  backgroundColor: isActive ? item.accentSoft : "transparent",
                  color: "#231c33",
                  boxShadow: isActive ? "0 3px 0 #231c33" : "none",
                }}
              >
                <span
                  className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full border-[1.8px] border-[#231c33]"
                  style={{ backgroundColor: item.accent }}
                />
                <span>{item.shortLabel}</span>
                {isFound ? (
                  <span className="text-[10px] font-extrabold text-[#16a34a]" aria-label="discovered">
                    ✓
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      {/* === ITEM DETAIL MODAL / MOBILE BOTTOM SHEET === */}
      <ItemPreviewModal
        itemId={selectedId}
        treatCount={treatCount}
        onClose={() => setSelectedId(null)}
        onTossTreat={handleTossTreat}
        onOpenClassic={() => {
          setSelectedId(null);
          setView("classic");
        }}
      />

      {/* === FRAMED GALLERY PHOTO LIGHTBOX === */}
      <AnimatePresence>
        {selectedPhoto ? (
          <motion.div
            key="photo-lightbox"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#18122b]/55 p-4 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selectedPhoto.title}
              className="relative flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-[26px] border-[3px] border-[#231c33] bg-[#fffdf7] text-[#231c33] shadow-[0_14px_0_rgba(35,28,51,0.22),0_26px_50px_rgba(24,18,43,0.4)]"
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b-[2.5px] border-[#231c33] bg-[#d89452] px-5 py-3.5 text-white">
                <h2
                  className="truncate text-xl font-bold drop-shadow-[0_2px_0_rgba(35,28,51,0.45)]"
                  style={{ fontFamily: "var(--font-display), sans-serif" }}
                >
                  {selectedPhoto.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  aria-label="Close photo"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#231c33] bg-[#fff5eb] text-base font-extrabold text-[#231c33] shadow-[0_3px_0_#231c33]"
                >
                  ✕
                </button>
              </div>
              <div className="p-4 sm:p-5">
                <div className="relative mx-auto max-h-[60dvh] w-full overflow-hidden rounded-2xl border-2 border-[#231c33] bg-[#f4ead8]">
                  <Image
                    src={selectedPhoto.src}
                    alt={selectedPhoto.title}
                    width={960}
                    height={960}
                    className="max-h-[60dvh] w-full object-contain"
                  />
                </div>
                <p className="mt-3 text-center text-sm font-medium text-[#544c63]">
                  {selectedPhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
