"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { CouchJakeItem } from "@/components/apartment/CouchJakeItem";
import { INK, isoQuad } from "@/components/apartment/iso";
import type { RoomItemId } from "@/content/apartment";

const CouchTestScene = dynamic(
  () => import("@/components/apartment3d/CouchTestScene").then((m) => m.CouchTestScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#bae4fc] text-xs font-bold text-[#261E35]">
        Loading Three.js 3D…
      </div>
    ),
  }
);

type OptionKey = "svg" | "three" | "spline";

function SvgCouchPreview() {
  const [hoveredId, setHoveredId] = useState<RoomItemId | null>(null);
  const rugOuter = isoQuad([3.0, 3.3, 0.02], [7.0, 3.3, 0.02], [7.0, 7.7, 0.02], [3.0, 7.7, 0.02]);
  const rugMid = isoQuad([3.35, 3.65, 0.03], [6.65, 3.65, 0.03], [6.65, 7.35, 0.03], [3.35, 7.35, 0.03]);
  const rugInner = isoQuad([3.85, 4.15, 0.04], [6.15, 4.15, 0.04], [6.15, 6.85, 0.04], [3.85, 6.85, 0.04]);
  const floorTile = isoQuad([2.3, 2.6, 0], [7.7, 2.6, 0], [7.7, 8.3, 0], [2.3, 8.3, 0]);

  return (
    <div
      className="flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: "radial-gradient(circle at 50% 28%, #dff4ff 0%, #b4e2fc 58%, #8ecdf7 100%)",
      }}
    >
      <svg viewBox="515 445 530 340" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
        <polygon points={floorTile} fill="#e8b366" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <polygon points={rugOuter} fill="#2799a8" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <polygon points={rugMid} fill="#fff5e1" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <polygon points={rugInner} fill="#eb6b47" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <CouchJakeItem
          hoveredId={hoveredId}
          selectedId={null}
          discovered={new Set()}
          onHover={setHoveredId}
          onSelect={() => {}}
        />
      </svg>
    </div>
  );
}

const CARDS: Array<{
  key: OptionKey;
  badge: string;
  badgeBg: string;
  title: string;
  subtitle: string;
  pros: string;
  cons: string;
}> = [
  {
    key: "svg",
    badge: "Option 1 · Live 2D",
    badgeBg: "#fef08a",
    title: "2D Flash Vector SVG",
    subtitle: "Hand-coded isometric SVG + Motion",
    pros: "Instant load, tiny bundle, authentic 2007 Flash outline style.",
    cons: "Hardest to make organic humans, dogs & robot arms look natural.",
  },
  {
    key: "three",
    badge: "Option 2 · Live 3D (Drag!)",
    badgeBg: "#bbf7d0",
    title: "React Three Fiber (Code)",
    subtitle: "Three.js primitives + CanvasTexture face",
    pros: "100% in code, orbitable 3D, easy to swap in free CC0 .glb models.",
    cons: "Pure-code shapes look toy/blocky unless paired with external models.",
  },
  {
    key: "spline",
    badge: "Option 3 · Spline MCP",
    badgeBg: "#e0e7ff",
    title: "Spline 3D (via MCP)",
    subtitle: "Sculpted lofts/sweeps + live Spline Editor",
    pros: "Cleanest organic forms, real lighting/AO, editable visually + Spline AI models.",
    cons: "Lives in a Spline scene export (.splinecode) rather than pure JSX.",
  },
];

export function ComparisonView() {
  const [expanded, setExpanded] = useState<OptionKey | null>(null);

  const renderStage = (key: OptionKey, isFull: boolean) => {
    if (key === "svg") return <SvgCouchPreview />;
    if (key === "three") return <CouchTestScene embedded={!isFull} />;
    return (
      <div className="relative h-full w-full bg-[#a8bac7]">
        <Image
          src="/comparison/spline-couch.jpg"
          alt="Spline 3D MCP render of Jake laying on the navy couch"
          fill
          className="object-contain"
          sizes={isFull ? "100vw" : "(max-width: 1024px) 100vw, 33vw"}
          priority
        />
      </div>
    );
  };

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#f4f1ea] text-[#261E35] lg:h-[100dvh] lg:overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#261E35] bg-white px-5 py-3.5">
        <div>
          <h1
            className="text-lg font-bold tracking-tight sm:text-xl"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            Side-by-Side Comparison: Jake on the Couch
          </h1>
          <p className="text-xs text-[#5d556b]">
            Compare all 3 approaches directly — hover Option 1, drag to orbit Option 2, or click Expand on any card.
          </p>
        </div>
        {expanded ? (
          <button
            type="button"
            onClick={() => setExpanded(null)}
            className="cursor-pointer rounded-full border-2 border-[#261E35] bg-[#fef08a] px-4 py-1.5 text-xs font-bold shadow-[0_3px_0_#261E35] transition hover:brightness-105"
          >
            ← Back to 3-Up View
          </button>
        ) : null}
      </header>

      {/* Main Content */}
      {expanded ? (
        <div className="relative flex-1 overflow-hidden">
          {renderStage(expanded, true)}
        </div>
      ) : (
        <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-3 lg:overflow-hidden">
          {CARDS.map((card) => (
            <section
              key={card.key}
              className="flex min-h-[420px] flex-col overflow-hidden rounded-[22px] border-[2.5px] border-[#261E35] bg-white shadow-[0_5px_0_#261E35] lg:min-h-0"
            >
              {/* Card Top Bar */}
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#261E35] px-4 py-2.5">
                <div className="min-w-0">
                  <span
                    className="inline-block rounded-full border border-[#261E35] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: card.badgeBg }}
                  >
                    {card.badge}
                  </span>
                  <h2
                    className="mt-1 truncate text-base font-bold"
                    style={{ fontFamily: "var(--font-display), sans-serif" }}
                  >
                    {card.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setExpanded(card.key)}
                  className="shrink-0 cursor-pointer rounded-full border-2 border-[#261E35] bg-[#f8f5ee] px-3 py-1 text-[11px] font-bold transition hover:bg-[#ede7da]"
                >
                  Expand ⤢
                </button>
              </div>

              {/* Visual Stage */}
              <div className="relative flex-1 overflow-hidden">{renderStage(card.key, false)}</div>

              {/* Concise Tradeoffs Footer */}
              <div className="space-y-1 border-t-2 border-[#261E35] bg-[#fffdf8] px-4 py-3 text-xs leading-relaxed">
                <p className="font-semibold text-[#5a5268]">{card.subtitle}</p>
                <p>
                  <span className="font-bold text-[#15803d]">+ </span>
                  {card.pros}
                </p>
                <p>
                  <span className="font-bold text-[#b45309]">− </span>
                  {card.cons}
                </p>
              </div>
            </section>
          ))}
        </main>
      )}
    </div>
  );
}
