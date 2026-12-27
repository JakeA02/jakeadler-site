"use client";

import React, { useRef, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, OrthographicCamera, View } from "@react-three/drei";
import { CouchAndJake3D } from "./items/CouchAndJake3D";
import { Django3D } from "./items/Django3D";
import { RobotArm3D } from "./items/RobotArm3D";
import { TravelGlobe3D } from "./items/TravelGlobe3D";
import { ApartmentDoor3D, StorybookPoster3D, UvaPennant3D } from "./items/WallItems3D";
import { BarCart3D, Bookshelf3D, LaptopTable3D, WritingDesk3D } from "./items/FurnitureItems3D";

type QcItemSpec = {
  id: string;
  num: string;
  title: string;
  badge: string;
  badgeBg: string;
  mapsTo: string;
  bg: string;
  cameraPos: [number, number, number];
  target: [number, number, number];
  zoom: number;
  expandedZoom: number;
  render: () => React.ReactNode;
};

const QC_ITEMS: QcItemSpec[] = [
  {
    id: "couch-jake",
    num: "01",
    title: "Jake on the Couch",
    badge: "Now Listening",
    badgeBg: "#e0e7ff",
    mapsTo: "Center carpet — opens Top 5 Favorite Songs",
    bg: "#c7ebff",
    cameraPos: [7.5, 6.5, 7.5],
    target: [0, 0.58, 0.1],
    zoom: 62,
    expandedZoom: 128,
    render: () => <CouchAndJake3D showRug />,
  },
  {
    id: "django",
    num: "02",
    title: "Django",
    badge: "Pet Companion",
    badgeBg: "#ffebd8",
    mapsTo: "Chilling at Jake's feet — Webkinz Pet Card & treats",
    bg: "#d4f2ff",
    cameraPos: [5.5, 4.2, 5.5],
    target: [0.05, 0.42, 0],
    zoom: 122,
    expandedZoom: 230,
    render: () => <Django3D />,
  },
  {
    id: "robot",
    num: "03",
    title: "xArm 6 Robot + Gripper",
    badge: "Intelligence Factory",
    badgeBg: "#d9f7f5",
    mapsTo: "Under NYC window — YC '26 GTM Engineering role",
    bg: "#d6f0ff",
    cameraPos: [7, 6.2, 7],
    target: [0, 1.32, 0],
    zoom: 68,
    expandedZoom: 135,
    render: () => <RobotArm3D />,
  },
  {
    id: "globe",
    num: "04",
    title: "Side Table & Globe",
    badge: "Travel & Scuba",
    badgeBg: "#ddf0fc",
    mapsTo: "Front-left corner — South America travel & scuba photos",
    bg: "#cfeaff",
    cameraPos: [6, 5.2, 6],
    target: [0, 1.12, 0],
    zoom: 82,
    expandedZoom: 165,
    render: () => <TravelGlobe3D />,
  },
  {
    id: "uva",
    num: "05",
    title: "UVA Pennant",
    badge: "Education",
    badgeBg: "#ffedd5",
    mapsTo: "Back-left brick wall — UVA CS, Echols Scholar, $10K grant",
    bg: "#dbeeff",
    cameraPos: [2.2, 1.6, 6.5],
    target: [0, 1.0, 0],
    zoom: 82,
    expandedZoom: 170,
    render: () => <UvaPennant3D showWallSwatch />,
  },
  {
    id: "storybook",
    num: "06",
    title: "StorybookYou Poster",
    badge: "Founder · $70K+",
    badgeBg: "#ffe6dc",
    mapsTo: "Back-left brick wall — founder story, books & Stripe charts",
    bg: "#d7ecff",
    cameraPos: [2.6, 2.0, 6.8],
    target: [0, 1.12, 0],
    zoom: 76,
    expandedZoom: 155,
    render: () => <StorybookPoster3D showWallSwatch />,
  },
  {
    id: "bookshelf",
    num: "07",
    title: "Bookshelf",
    badge: "Favorite Books",
    badgeBg: "#fff0d6",
    mapsTo: "Back-left corner — curated list of favorite books",
    bg: "#d4edff",
    cameraPos: [6.5, 5.2, 6.5],
    target: [0, 1.32, 0],
    zoom: 74,
    expandedZoom: 148,
    render: () => <Bookshelf3D />,
  },
  {
    id: "writing",
    num: "08",
    title: "Writing Desk",
    badge: "The Adler Times",
    badgeBg: "#dcf5e8",
    mapsTo: "Back-right wall — Substack essays & pinned writing",
    bg: "#d1eeff",
    cameraPos: [6.8, 5.8, 6.8],
    target: [0, 0.78, 0.05],
    zoom: 78,
    expandedZoom: 155,
    render: () => <WritingDesk3D />,
  },
  {
    id: "laptop",
    num: "09",
    title: "Laptop & Stock Ticker",
    badge: "Side Projects",
    badgeBg: "#e0e9ff",
    mapsTo: "Front-right floor — 6 GitHub builds + All-In Ticker nod",
    bg: "#d5eeff",
    cameraPos: [6.5, 5.4, 6.5],
    target: [0, 0.58, 0],
    zoom: 86,
    expandedZoom: 170,
    render: () => <LaptopTable3D />,
  },
  {
    id: "barcart",
    num: "10",
    title: "The Bar Cart",
    badge: "Bartending",
    badgeBg: "#fce3f2",
    mapsTo: "Back-right wall — bartending story & cocktail flair",
    bg: "#d8eeff",
    cameraPos: [6.2, 5.0, 6.2],
    target: [0, 0.72, 0],
    zoom: 94,
    expandedZoom: 185,
    render: () => <BarCart3D />,
  },
  {
    id: "door",
    num: "11",
    title: "NYC Door & Intercom",
    badge: "Contact & Resume",
    badgeBg: "#dbf0f2",
    mapsTo: "Far-right wall — email, LinkedIn, GitHub & Resume PDF",
    bg: "#d3ecff",
    cameraPos: [2.8, 2.2, 7.2],
    target: [0, 1.25, 0],
    zoom: 72,
    expandedZoom: 145,
    render: () => <ApartmentDoor3D showWallSwatch />,
  },
];

function FlashStageLights() {
  return (
    <>
      <ambientLight intensity={0.96} color="#ffffff" />
      <directionalLight position={[6, 12, 8]} intensity={1.6} color="#fffaf0" castShadow />
    </>
  );
}

export function QcGridScene() {
  const containerRef = useRef<HTMLDivElement>(null!);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const expandedItem = expandedId ? QC_ITEMS.find((i) => i.id === expandedId) ?? null : null;

  return (
    <div ref={containerRef} className="relative min-h-[100dvh] w-full bg-[#eef5fb] text-[#231c33]">
      {/* Sticky Top QC Bar (z-30 sits cleanly above the shared WebGL canvas) */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b-[2.5px] border-[#231c33] bg-white/95 px-5 py-3.5 backdrop-blur-sm">
        <div>
          <h1
            className="text-lg font-bold tracking-tight sm:text-xl"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            Webkinz-Flash 3D Asset QC Grid (11 Items)
          </h1>
          <p className="text-xs text-[#574f66]">
            Drag any card to orbit 360° · Scroll to zoom · Click <strong className="text-[#231c33]">Expand ⤢</strong> for full-screen inspection before we assemble the NYC apartment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="rounded-full border-2 border-[#231c33] bg-[#fef08a] px-3 py-1 text-xs font-bold shadow-[0_3px_0_#231c33]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            {QC_ITEMS.length} / {QC_ITEMS.length} Ready for QC
          </span>
          {expandedItem ? (
            <button
              type="button"
              onClick={() => setExpandedId(null)}
              className="cursor-pointer rounded-full border-2 border-[#231c33] bg-[#231c33] px-4 py-1.5 text-xs font-bold text-white shadow-[0_3px_0_rgba(35,28,51,0.35)] transition hover:bg-[#382d4f]"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              ← Back to Grid
            </button>
          ) : null}
        </div>
      </header>

      {/* Main Content: Either Expanded Single-Item Inspector or Full 11-Card Grid */}
      {expandedItem ? (
        <main className="relative z-20 flex h-[calc(100dvh-70px)] flex-col p-4">
          <div className="flex flex-1 flex-col overflow-hidden rounded-[26px] border-[3px] border-[#231c33] bg-white shadow-[0_6px_0_#231c33]">
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#231c33] px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="rounded-full border-2 border-[#231c33] bg-[#231c33] px-2.5 py-0.5 text-xs font-bold text-white">
                  {expandedItem.num}
                </span>
                <h2
                  className="text-lg font-bold"
                  style={{ fontFamily: "var(--font-display), sans-serif" }}
                >
                  {expandedItem.title}
                </h2>
                <span
                  className="rounded-full border border-[#231c33] px-2.5 py-0.5 text-[11px] font-bold"
                  style={{ backgroundColor: expandedItem.badgeBg }}
                >
                  {expandedItem.badge}
                </span>
              </div>
              <p className="hidden text-xs font-medium text-[#574f66] sm:block">{expandedItem.mapsTo}</p>
            </div>

            <View className="flex-1 w-full cursor-grab active:cursor-grabbing">
              <color attach="background" args={[expandedItem.bg]} />
              <OrthographicCamera
                makeDefault
                position={expandedItem.cameraPos}
                zoom={expandedItem.expandedZoom}
                near={0.1}
                far={100}
              />
              <FlashStageLights />
              {expandedItem.render()}
              <OrbitControls
                makeDefault
                target={expandedItem.target}
                enablePan={false}
                minZoom={expandedItem.expandedZoom * 0.55}
                maxZoom={expandedItem.expandedZoom * 2.2}
              />
            </View>
          </div>
        </main>
      ) : (
        <main className="relative z-20 mx-auto grid max-w-[1600px] grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {QC_ITEMS.map((item) => (
            <section
              key={item.id}
              className="flex flex-col overflow-hidden rounded-[22px] border-[2.5px] border-[#231c33] bg-white shadow-[0_5px_0_#231c33]"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#231c33] px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-[#231c33] px-2 py-0.5 text-[10px] font-bold text-white">
                      {item.num}
                    </span>
                    <span
                      className="truncate rounded-full border border-[#231c33] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                      style={{ backgroundColor: item.badgeBg }}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h2
                    className="mt-1 truncate text-sm font-bold"
                    style={{ fontFamily: "var(--font-display), sans-serif" }}
                  >
                    {item.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedId(item.id)}
                  className="shrink-0 cursor-pointer rounded-full border-2 border-[#231c33] bg-[#f8f5ee] px-2.5 py-1 text-[11px] font-bold transition hover:bg-[#ede7da]"
                >
                  Expand ⤢
                </button>
              </div>

              {/* Live 3D Orbitable View Stage (rendered by the single shared Canvas below!) */}
              <View className="h-[250px] w-full cursor-grab active:cursor-grabbing">
                <color attach="background" args={[item.bg]} />
                <OrthographicCamera
                  makeDefault
                  position={item.cameraPos}
                  zoom={item.zoom}
                  near={0.1}
                  far={100}
                />
                <FlashStageLights />
                {item.render()}
                <OrbitControls
                  makeDefault
                  target={item.target}
                  enablePan={false}
                  enableZoom={false}
                />
              </View>

              {/* Card Footer */}
              <div className="border-t-2 border-[#231c33] bg-[#fffdf8] px-3.5 py-2 text-[11px] font-medium text-[#544c63]">
                {item.mapsTo}
              </div>
            </section>
          ))}
        </main>
      )}

      {/* ONE Single Shared WebGL Canvas powering all 11 live 3D Views with zero context loss! */}
      <Canvas
        shadows
        dpr={[1, 2]}
        eventSource={containerRef}
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex: 25,
        }}
      >
        <View.Port />
      </Canvas>
    </div>
  );
}
