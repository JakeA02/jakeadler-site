"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ROOM_ITEM_MAP, ROOM_ITEMS, type RoomItemId } from "@/content/apartment";
import { ClassicResumeView } from "./ClassicResumeView";
import { CouchJakeItem } from "./CouchJakeItem";
import { DjangoPet } from "./DjangoPet";
import { ItemPreviewModal } from "./ItemPreviewModal";
import {
  ApartmentDoorItem,
  BarCartItem,
  BookshelfItem,
  LaptopLoungeItem,
  RobotWorkbenchItem,
  StorybookPosterItem,
  TravelGlobeItem,
  UvaPennantItem,
  WritingDeskItem,
} from "./RoomFurniture";
import { RoomShell } from "./RoomShell";
import {
  playDiscoverChime,
  playDjangoChirp,
  playHoverPip,
  playLightSwitch,
  playPopClick,
} from "./sound";

type ApartmentWorldProps = {
  classicSlot: React.ReactNode;
};

const DJANGO_QUIPS = [
  "Arf! Welcome! 🦴",
  "Chillin' right here!",
  "*happy tail wag*",
  "NYC's best dog!",
  "Got any treats?",
];

export function ApartmentWorld({ classicSlot }: ApartmentWorldProps) {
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
  const [discovered, setDiscovered] = useState<Set<RoomItemId>>(
    () => new Set(validInitialItem ? [validInitialItem] : [])
  );

  // Stationary chilling Django state (speech & treats!)
  const [djangoSpeech, setDjangoSpeech] = useState<string | null>("Arf! Click around!");
  const [treatCount, setTreatCount] = useState(1);
  const [treatBurstKey, setTreatBurstKey] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(true);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const speechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Center the horizontally pannable room on mobile on initial mount
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    }
    const hideWelcome = setTimeout(() => setDjangoSpeech(null), 3400);
    return () => clearTimeout(hideWelcome);
  }, []);

  const showSpeech = useCallback((msg: string, ms = 2200) => {
    setDjangoSpeech(msg);
    if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
    speechTimerRef.current = setTimeout(() => setDjangoSpeech(null), ms);
  }, []);

  const handleHoverItem = useCallback(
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

  const panMobileToItem = useCallback((id: RoomItemId) => {
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const meta = ROOM_ITEM_MAP[id];
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: maxScroll * meta.panRatio, behavior: "smooth" });
  }, []);

  const handleSelectItem = useCallback(
    (id: RoomItemId) => {
      setShowSwipeHint(false);
      panMobileToItem(id);

      const isNew = !discovered.has(id);
      if (isNew) {
        setDiscovered((prev) => new Set(prev).add(id));
        playDiscoverChime(soundOn);
      } else if (id === "django") {
        playDjangoChirp(soundOn);
      } else {
        playPopClick(soundOn);
      }

      if (id === "django") {
        setTreatBurstKey((k) => k + 1);
        showSpeech(DJANGO_QUIPS[Math.floor(Math.random() * DJANGO_QUIPS.length)]);
      }

      setSelectedId(id);
    },
    [discovered, panMobileToItem, showSpeech, soundOn]
  );

  const handleToggleNight = useCallback(() => {
    setIsNight((prev) => {
      const next = !prev;
      playLightSwitch(soundOn, next);
      showSpeech(next ? "Cozy NYC night!" : "Good morning NYC!", 1800);
      return next;
    });
  }, [showSpeech, soundOn]);

  const handleTossTreat = useCallback(() => {
    setTreatCount((c) => c + 1);
    setTreatBurstKey((k) => k + 1);
    playDjangoChirp(soundOn);
    showSpeech("Yum!! Best human! 🦴", 2200);
  }, [showSpeech, soundOn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (view === "classic") {
    return (
      <ClassicResumeView
        onBackToApartment={() => setView("apartment")}
        classicSlot={classicSlot}
      />
    );
  }

  const sharedFurnitureProps = {
    hoveredId,
    selectedId,
    discovered,
    isNight,
    onHover: handleHoverItem,
    onSelect: handleSelectItem,
  };

  const hoveredMeta = hoveredId ? ROOM_ITEM_MAP[hoveredId] : null;

  return (
    <div
      className="relative flex h-[100dvh] w-full flex-col overflow-hidden select-none transition-colors duration-500"
      style={{
        background: isNight
          ? "radial-gradient(circle at 50% 25%, #2b3569 0%, #171c3b 62%, #0e1126 100%)"
          : "radial-gradient(circle at 50% 22%, #dff4ff 0%, #b4e2fc 55%, #8ecdf7 100%)",
      }}
    >
      {/* Ambient Cartoon Sky Clouds (Day) or Twinkling Stars (Night) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {isNight ? (
          [
            { left: "10%", top: "16%", s: 4 },
            { left: "22%", top: "10%", s: 3 },
            { left: "78%", top: "14%", s: 4 },
            { left: "88%", top: "24%", s: 3 },
            { left: "14%", top: "74%", s: 3 },
            { left: "86%", top: "72%", s: 4 },
          ].map((st, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full bg-[#fff5b8]"
              style={{ left: st.left, top: st.top, width: st.s, height: st.s }}
              animate={{ opacity: [0.25, 1, 0.25], scale: [0.9, 1.35, 0.9] }}
              transition={{ duration: 2.5 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
            />
          ))
        ) : (
          <>
            <div className="absolute -left-10 top-14 h-20 w-52 rounded-full bg-white/45 blur-[1px]" />
            <div className="absolute -right-8 top-24 h-16 w-48 rounded-full bg-white/40 blur-[1px]" />
          </>
        )}
      </div>

      {/* === TOP GLOSSY 2007 FLASH-ERA HUD BAR === */}
      <header className="pointer-events-none relative z-30 flex items-start justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="cp-pill flex items-center gap-2.5 rounded-full border-[2.5px] border-[#261E35] bg-white/95 px-3.5 py-1.5 shadow-[0_4px_0_#261E35]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#261E35] bg-[#fbbf24] text-sm font-extrabold text-[#261E35]">
              J
            </span>
            <div className="leading-tight">
              <p
                className="text-sm font-bold text-[#261E35] sm:text-base"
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
            className="cp-pill flex items-center gap-1.5 rounded-full border-[2.5px] border-[#261E35] bg-[#fef08a] px-3 py-1.5 text-xs font-bold text-[#261E35] shadow-[0_4px_0_#261E35]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
            title="Click items around the apartment to discover everything"
          >
            <span>★</span>
            <span>
              {discovered.size}/{ROOM_ITEMS.length}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleNight}
            aria-label={isNight ? "Switch to Daytime" : "Switch to Nighttime"}
            title={isNight ? "Switch to Day" : "Switch to Night"}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#261E35] bg-white/95 text-base shadow-[0_4px_0_#261E35] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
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
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#261E35] bg-white/95 text-base shadow-[0_4px_0_#261E35] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
          >
            {soundOn ? "🔊" : "🔇"}
          </button>

          <button
            type="button"
            onClick={() => {
              playPopClick(soundOn);
              setView("classic");
            }}
            className="cp-gloss relative cursor-pointer overflow-hidden rounded-full border-[2.5px] border-[#261E35] bg-[#261E35] px-3.5 py-2 text-xs font-bold text-white shadow-[0_4px_0_rgba(38,30,53,0.45)] transition hover:-translate-y-0.5 hover:bg-[#382d4f] active:translate-y-0.5 active:shadow-none sm:px-4 sm:text-sm"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            Resume / Links
          </button>
        </div>
      </header>

      {/* === CENTER INTERACTIVE ISOMETRIC ROOM STAGE === */}
      <div
        ref={scrollRef}
        onScroll={() => {
          if (showSwipeHint) setShowSwipeHint(false);
        }}
        className="no-scrollbar relative z-10 flex flex-1 items-center overflow-x-auto overflow-y-hidden md:justify-center md:overflow-hidden"
      >
        <div className="relative flex h-full min-w-[820px] items-center justify-center px-3 py-1 sm:min-w-[940px] md:w-full md:min-w-0 md:max-w-[1280px] md:px-6">
          <svg
            viewBox="0 0 1600 1000"
            className="h-full max-h-[82dvh] w-full max-w-full overflow-visible"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Jake Adler's interactive isometric New York City apartment"
          >
            {/* 1. Spacious Room Walls, Window, Hardwood Floor & Center Rug */}
            <RoomShell isNight={isNight} onToggleNight={handleToggleNight} />

            {/* 2. Back-Wall Items */}
            <BookshelfItem {...sharedFurnitureProps} />
            <WritingDeskItem {...sharedFurnitureProps} />
            <BarCartItem {...sharedFurnitureProps} />
            <StorybookPosterItem {...sharedFurnitureProps} />
            <UvaPennantItem {...sharedFurnitureProps} />
            <ApartmentDoorItem {...sharedFurnitureProps} />

            {/* 3. Mid-Floor Items (back-to-front isometric layering) */}
            <RobotWorkbenchItem {...sharedFurnitureProps} />
            <CouchJakeItem
              hoveredId={hoveredId}
              selectedId={selectedId}
              discovered={discovered}
              onHover={handleHoverItem}
              onSelect={handleSelectItem}
            />
            <DjangoPet
              isHovered={hoveredId === "django"}
              isSelected={selectedId === "django"}
              isDiscovered={discovered.has("django")}
              speech={djangoSpeech}
              treatBurstKey={treatBurstKey}
              onHoverChange={(h) => handleHoverItem(h ? "django" : hoveredId === "django" ? null : hoveredId)}
              onSelect={() => handleSelectItem("django")}
            />
            <TravelGlobeItem {...sharedFurnitureProps} />
            <LaptopLoungeItem {...sharedFurnitureProps} />

            {/* 4. Floating Flash Hover Tooltip */}
            <AnimatePresence>
              {hoveredMeta && !selectedId ? (
                <motion.g
                  key={hoveredMeta.id}
                  transform={`translate(${hoveredMeta.anchor.x}, ${Math.max(76, hoveredMeta.anchor.y - 54)})`}
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 460, damping: 26 }}
                  pointerEvents="none"
                >
                  <rect
                    x={-112}
                    y={-26}
                    width={224}
                    height={46}
                    rx={16}
                    fill="#ffffff"
                    stroke="#261E35"
                    strokeWidth={2.8}
                  />
                  <rect
                    x={-106}
                    y={-21}
                    width={212}
                    height={8}
                    rx={4}
                    fill={hoveredMeta.accentSoft}
                  />
                  <text
                    x={0}
                    y={-6}
                    textAnchor="middle"
                    fill="#261E35"
                    fontSize={14}
                    fontWeight={700}
                    style={{ fontFamily: "var(--font-display), sans-serif" }}
                  >
                    {hoveredMeta.title}
                  </text>
                  <text
                    x={0}
                    y={11}
                    textAnchor="middle"
                    fill={hoveredMeta.accent}
                    fontSize={11}
                    fontWeight={700}
                  >
                    {hoveredMeta.badge} · Click to inspect
                  </text>
                </motion.g>
              ) : null}
            </AnimatePresence>
          </svg>
        </div>
      </div>

      {/* Mobile Swipe Cue */}
      <AnimatePresence>
        {showSwipeHint ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="pointer-events-none absolute bottom-[86px] left-1/2 z-20 -translate-x-1/2 rounded-full border-2 border-[#261E35] bg-white/95 px-3.5 py-1 text-[11px] font-bold text-[#261E35] shadow-[0_3px_0_#261E35] md:hidden"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            ← Swipe room or tap dock below →
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* === WEBKINZ-STYLE GLOSSY BOTTOM DOCK === */}
      <nav
        aria-label="Apartment quick navigation dock"
        className="relative z-30 flex justify-center px-3 pb-3 pt-1 sm:px-5 sm:pb-4"
      >
        <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-[24px] border-[3px] border-[#261E35] bg-white/92 p-1.5 shadow-[0_6px_0_#261E35,0_14px_26px_rgba(24,18,43,0.22)] backdrop-blur-sm">
          {ROOM_ITEMS.map((item) => {
            const isActive = selectedId === item.id || hoveredId === item.id;
            const isFound = discovered.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => handleHoverItem(item.id)}
                onMouseLeave={() => handleHoverItem(null)}
                onClick={() => handleSelectItem(item.id)}
                className="group relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-2.5 py-2 text-xs font-bold transition-all active:translate-y-0.5"
                style={{
                  fontFamily: "var(--font-display), sans-serif",
                  borderColor: isActive ? "#261E35" : "transparent",
                  backgroundColor: isActive ? item.accentSoft : "transparent",
                  color: "#261E35",
                  boxShadow: isActive ? "0 3px 0 #261E35" : "none",
                }}
              >
                <span
                  className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full border-[1.8px] border-[#261E35]"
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
    </div>
  );
}
