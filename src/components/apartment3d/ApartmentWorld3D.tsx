"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, OrthographicCamera, useTexture } from "@react-three/drei";
import { AnimatePresence, motion } from "motion/react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ROOM_ITEM_MAP, ROOM_ITEMS, starterBookshelf, type RoomItemId } from "@/content/apartment";
import { projects } from "@/content/site";
import { ClassicResumeView } from "@/components/apartment/ClassicResumeView";
import { ItemPreviewModal } from "@/components/apartment/ItemPreviewModal";
import {
  playDiscoverChime,
  playDjangoChirp,
  playHoverPip,
  playLightSwitch,
  playPopClick,
} from "@/components/apartment/sound";
import { ApartmentLoadingCurtain } from "./ApartmentLoadingCurtain";
import { ApartmentRoomShell3D } from "./ApartmentRoomShell3D";
import { CouchAndJake3D } from "./items/CouchAndJake3D";
import { Django3D } from "./items/Django3D";
import { BarCart3D, Bookshelf3D, LaptopTable3D, WritingDesk3D } from "./items/FurnitureItems3D";
import { RobotArm3D } from "./items/RobotArm3D";
import { TravelGlobe3D } from "./items/TravelGlobe3D";
import { ALL_SHRINE_SRCS, ApartmentDoor3D, StorybookPoster3D, UvaPennant3D } from "./items/WallItems3D";
import {
  GALLERY_WALL_SRCS,
  PhotoGalleryWall3D,
  type GalleryPhotoSpec,
} from "./items/PhotoGalleryWall3D";

// Priority 1: immediately preload ONLY the 16 lightweight textures visible in the 3D apartment
// (~309KB total). Modal assets (book covers, project screenshots, full-res lightbox photos)
// stay completely off the critical path and warm up silently after the room materializes.
const LOADING_STEPS = [
  { label: "Unlocking Jake's NYC Apartment…", progress: 28 },
  { label: "Hanging wall photos & bookshelves…", progress: 64 },
  { label: "Waking up Django…", progress: 92 },
] as const;

const LOADING_STEP_MS = 680;
const PRIORITY_WALL_TEXTURES = [...ALL_SHRINE_SRCS, ...GALLERY_WALL_SRCS];
for (const src of PRIORITY_WALL_TEXTURES) {
  useTexture.preload(src);
}

/**
 * Mounted inside the same <Suspense> boundary as all textured 3D wall items.
 * React will not commit this component until every priority wall texture is loaded;
 * it then compiles shaders and waits 2 rendered frames before revealing the room so
 * the user NEVER sees a blank blue screen or untextured pop-in walls.
 */
function SceneReadyGate({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  const firedRef = useRef(false);
  const framesRef = useRef(0);

  useEffect(() => {
    try {
      gl.compile(scene, camera);
    } catch {
      // Safe fallback: framesRef will still confirm WebGL rendered
    }
  }, [gl, scene, camera]);

  useFrame(() => {
    if (firedRef.current) return;
    framesRef.current += 1;
    if (framesRef.current >= 2) {
      firedRef.current = true;
      onReady();
    }
  });

  return null;
}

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
        if (e.pointerType !== "mouse") return;
        document.body.style.cursor = "pointer";
        onHover(id);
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
        onSelect(id);
      }}
    >
      {children}
    </group>
  );
}

/** Responsive Orthographic Camera that frames the entire 8.0x8.0 loft cleanly on both desktop and narrow mobile screens */
function ResponsiveLoftCamera({
  resetNonce,
  controlsEnabled,
}: {
  resetNonce: number;
  controlsEnabled: boolean;
}) {
  const { size } = useThree();
  const camRef = useRef<THREE.OrthographicCamera | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const isNarrow = size.width < 640;

  const idealZoom = React.useMemo(() => {
    const minDim = Math.min(size.width * 0.94, size.height * 1.08);
    // Floor at 29 so the full 11.3-unit isometric diagonal fits cleanly on 360px–390px phone screens
    return Math.max(29, Math.min(90, minDim / 11.2));
  }, [size.width, size.height]);

  useEffect(() => {
    const cam = camRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(12.2, 10.4, 12.2);
    cam.zoom = idealZoom;
    cam.updateProjectionMatrix();
    ctrl.target.set(0, isNarrow ? 0.85 : 1.0, 0.05);
    ctrl.update();
  }, [idealZoom, isNarrow, resetNonce]);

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
        enabled={controlsEnabled}
        target={[0, isNarrow ? 0.85 : 1.0, 0.05]}
        enableDamping
        dampingFactor={0.08}
        enablePan
        panSpeed={0.7}
        minZoom={idealZoom * 0.72}
        maxZoom={idealZoom * 2.6}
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

  // Mobile GPU tuning + guaranteed zero-blank-screen materializing curtain state
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [sceneReady, setSceneReady] = useState(
    () => initialViewParam === "classic" || initialViewParam === "resume"
  );
  const [loadingStep, setLoadingStep] = useState(0);
  const [stepsFinished, setStepsFinished] = useState(
    () => initialViewParam === "classic" || initialViewParam === "resume"
  );
  const [curtainMounted, setCurtainMounted] = useState(
    () => !(initialViewParam === "classic" || initialViewParam === "resume")
  );

  // Ready to materialize only once BOTH the 3D apartment has painted AND the paced loading captions finish
  const isMaterialized = sceneReady && stepsFinished;

  useEffect(() => {
    const onResize = () => setIsCompactViewport(window.innerWidth < 768);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Advance loading subtitle on a steady, readable cadence regardless of Wi-Fi speed
  useEffect(() => {
    if (!curtainMounted || view === "classic") return;
    const timers: number[] = [];
    for (let i = 1; i < LOADING_STEPS.length; i++) {
      timers.push(window.setTimeout(() => setLoadingStep(i), i * LOADING_STEP_MS));
    }
    timers.push(
      window.setTimeout(() => setStepsFinished(true), LOADING_STEPS.length * LOADING_STEP_MS)
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [curtainMounted, view]);

  const hasMaterializedRef = useRef(false);

  const handleSceneReady = useCallback(() => {
    hasMaterializedRef.current = true;
    setSceneReady(true);
  }, []);

  // Failsafe so the loading curtain can never trap a user even if a browser throttles WebGL
  useEffect(() => {
    if (sceneReady || view === "classic") return;
    const failsafe = window.setTimeout(() => setSceneReady(true), 7000);
    return () => window.clearTimeout(failsafe);
  }, [sceneReady, view]);

  // Unmount curtain cleanly after its 500ms fade/materialize transition completes
  useEffect(() => {
    if (!isMaterialized || !curtainMounted) return;
    const t = window.setTimeout(() => setCurtainMounted(false), 540);
    return () => window.clearTimeout(t);
  }, [isMaterialized, curtainMounted]);

  // Priority 2 (non-blocking): once the apartment is materialized & interactive, gently warm
  // the browser cache for modal-only images (book covers & project screenshots) in the background
  useEffect(() => {
    if (!isMaterialized || view === "classic") return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;

    const timer = window.setTimeout(() => {
      const warmUrls = [
        ...starterBookshelf.map((b) => b.cover),
        ...projects.map((p) => p.image).filter((src): src is string => Boolean(src)),
      ];
      const runWarmup = () => {
        warmUrls.forEach((url) => {
          const img = new window.Image();
          img.decoding = "async";
          img.src = url;
        });
      };
      if ("requestIdleCallback" in window) {
        (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(
          runWarmup
        );
      } else {
        runWarmup();
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [isMaterialized, view]);

  const currentStep = LOADING_STEPS[Math.min(loadingStep, LOADING_STEPS.length - 1)];
  const loadingProgress = isMaterialized ? 100 : currentStep.progress;
  const loadingStatusLabel = isMaterialized ? "Welcome in!" : currentStep.label;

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
      setHoveredId(null);
      setHoveredPhoto(null);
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
        onBackToApartment={() => {
          if (!hasMaterializedRef.current) {
            setSceneReady(false);
            setLoadingStep(0);
            setStepsFinished(false);
            setCurtainMounted(true);
          }
          setView("apartment");
        }}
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
      {/* === TOP GLOSSY WEBKINZ-FLASH HUD BAR (Single-Row Compact on Mobile) === */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-1.5 px-2.5 pt-[max(0.65rem,env(safe-area-inset-top))] sm:items-start sm:gap-2 sm:px-5 sm:pt-4">
        {/* Top-Left Nameplate + Stamp Counter */}
        <div className="pointer-events-auto flex min-w-0 items-center gap-1.5 sm:flex-wrap sm:gap-2">
          <div className="flex min-w-0 items-center gap-2 rounded-full border-[2.5px] border-[#231c33] bg-white/95 px-2.5 py-1 shadow-[0_3px_0_#231c33] sm:gap-2.5 sm:px-3.5 sm:py-1.5 sm:shadow-[0_4px_0_#231c33]">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#231c33] bg-[#fbbf24] text-xs font-extrabold text-[#231c33] sm:h-7 sm:w-7 sm:text-sm"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              J
            </span>
            <div className="min-w-0 leading-tight">
              <p
                className="truncate text-xs font-bold text-[#231c33] sm:text-base"
                style={{ fontFamily: "var(--font-display), sans-serif" }}
              >
                <span className="sm:hidden">Jake&apos;s Loft</span>
                <span className="hidden sm:inline">Jake&apos;s NYC Apartment</span>
              </p>
              <p className="hidden text-[11px] font-semibold text-[#5b536b] sm:block">
                GTM Eng @ Intelligence Factory (YC &apos;26) · Ex-Founder
              </p>
            </div>
          </div>

          <div
            className="flex shrink-0 items-center gap-1 rounded-full border-[2.5px] border-[#231c33] bg-[#fef08a] px-2 py-1 text-[11px] font-bold text-[#231c33] shadow-[0_3px_0_#231c33] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs sm:shadow-[0_4px_0_#231c33]"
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
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              playHoverPip(soundOn);
              setResetNonce((n) => n + 1);
            }}
            aria-label="Reset camera view"
            title="Reset Camera"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#231c33] bg-white/95 text-sm font-bold text-[#231c33] shadow-[0_3px_0_#231c33] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none sm:h-10 sm:w-10 sm:text-base sm:shadow-[0_4px_0_#231c33]"
          >
            ⟲
          </button>

          <button
            type="button"
            onClick={handleToggleNight}
            aria-label={isNight ? "Switch to Daytime" : "Switch to Nighttime"}
            title={isNight ? "Switch to Day" : "Switch to Night"}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#231c33] bg-white/95 text-sm shadow-[0_3px_0_#231c33] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none sm:h-10 sm:w-10 sm:text-base sm:shadow-[0_4px_0_#231c33]"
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
            className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#231c33] bg-white/95 text-sm shadow-[0_3px_0_#231c33] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none sm:flex sm:h-10 sm:w-10 sm:text-base sm:shadow-[0_4px_0_#231c33]"
          >
            {soundOn ? "🔊" : "🔇"}
          </button>

          <button
            type="button"
            onClick={() => {
              playPopClick(soundOn);
              setView("classic");
            }}
            className="cp-gloss relative cursor-pointer overflow-hidden rounded-full border-[2.5px] border-[#231c33] bg-[#231c33] px-3 py-1.5 text-xs font-bold text-white shadow-[0_3px_0_rgba(35,28,51,0.45)] transition hover:-translate-y-0.5 hover:bg-[#382d4f] active:translate-y-0.5 active:shadow-none sm:px-4 sm:py-2 sm:text-sm sm:shadow-[0_4px_0_rgba(35,28,51,0.45)]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            <span className="sm:hidden">Resume</span>
            <span className="hidden sm:inline">Resume / Links</span>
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
      <div
        className={`relative flex-1 w-full touch-none transition-all duration-500 ease-out ${
          isMaterialized ? "scale-100 opacity-100" : "scale-[0.985] opacity-0"
        }`}
      >
        <Canvas
          shadows
          dpr={isCompactViewport ? [1, 1.5] : [1, 2]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.NoToneMapping,
          }}
          onPointerMissed={() => {
            setHoveredId(null);
            setHoveredPhoto(null);
          }}
        >
          <ResponsiveLoftCamera
            resetNonce={resetNonce}
            controlsEnabled={!selectedId && !selectedPhoto}
          />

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
            shadow-mapSize-width={isCompactViewport ? 1024 : 2048}
            shadow-mapSize-height={isCompactViewport ? 1024 : 2048}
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

          {/* === PRIORITY TEXTURED WALL ITEMS + FIRST-FRAME READINESS GATE === */}
          <Suspense fallback={null}>
            {/* FRAMED PHOTO GALLERY ON THE BACK-RIGHT CREAM WALL */}
            <PhotoGalleryWall3D
              isNight={isNight}
              useParentSuspense
              hoveredPhotoId={hoveredPhoto?.id ?? null}
              onHoverPhoto={(photo) => {
                if (photo && photo.id !== hoveredPhoto?.id) {
                  playHoverPip(soundOn);
                }
                setHoveredPhoto(photo);
              }}
              onSelectPhoto={(photo) => {
                playPopClick(soundOn);
                setHoveredId(null);
                setHoveredPhoto(null);
                setSelectedPhoto(photo);
              }}
            />

            {/* STORYBOOKYOU REAL-BOOK WALL SHRINE (12 Lightweight 256px Covers on 3 Shelves!) */}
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
              <StorybookPoster3D showWallSwatch={false} useParentSuspense />
            </InteractiveProp3D>

            {/* Fires ONLY after all 16 priority wall textures load and WebGL paints 2 frames */}
            <SceneReadyGate onReady={handleSceneReady} />
          </Suspense>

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
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center px-2.5 pb-[max(0.7rem,env(safe-area-inset-bottom))] pt-1 sm:px-5 sm:pb-4"
      >
        <div className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto touch-pan-x rounded-[22px] border-[3px] border-[#231c33] bg-white/94 p-1.5 shadow-[0_5px_0_#231c33,0_14px_26px_rgba(24,18,43,0.22)] backdrop-blur-sm sm:rounded-[24px] sm:shadow-[0_6px_0_#231c33,0_14px_26px_rgba(24,18,43,0.22)]">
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
                className="group relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-2.5 py-1.5 text-xs font-bold transition-all active:translate-y-0.5 sm:py-2"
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

      {/* === MATERIALIZING LOADING CURTAIN (Stays on top until all visible 3D textures + WebGL paint!) === */}
      {curtainMounted ? (
        <ApartmentLoadingCurtain
          progress={loadingProgress}
          statusLabel={loadingStatusLabel}
          exiting={isMaterialized}
        />
      ) : null}

      {/* === ITEM DETAIL MODAL / FLOATING POPUP === */}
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#18122b]/55 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-[2px] sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selectedPhoto.title}
              className="relative flex max-h-[76dvh] w-full max-w-xl flex-col overflow-hidden rounded-[24px] border-[3px] border-[#231c33] bg-[#fffdf7] text-[#231c33] select-text shadow-[0_14px_0_rgba(35,28,51,0.22),0_26px_50px_rgba(24,18,43,0.4)] sm:max-h-[88dvh] sm:rounded-[26px]"
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b-[2.5px] border-[#231c33] bg-[#d89452] px-4 py-3 text-white sm:px-5 sm:py-3.5">
                <h2
                  className="truncate text-lg font-bold drop-shadow-[0_2px_0_rgba(35,28,51,0.45)] sm:text-xl"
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
              <div
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-5"
                style={{ WebkitOverflowScrolling: "touch" }}
              >
                <div className="relative mx-auto max-h-[50dvh] w-full overflow-hidden rounded-2xl border-2 border-[#231c33] bg-[#f4ead8] sm:max-h-[60dvh]">
                  <Image
                    src={selectedPhoto.src}
                    alt={selectedPhoto.title}
                    width={960}
                    height={960}
                    className="max-h-[50dvh] w-full object-contain sm:max-h-[60dvh]"
                  />
                </div>
                <p className="mt-3 text-center text-xs font-medium text-[#544c63] sm:text-sm">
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
