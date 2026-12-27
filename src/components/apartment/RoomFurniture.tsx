"use client";

import React from "react";
import { motion } from "motion/react";
import { ROOM_ITEM_MAP, type RoomItemId } from "@/content/apartment";
import { INK, iso, isoQuad, pts } from "./iso";
import { InteractiveItem, IsoBox } from "./IsoPrimitives";

type SharedItemProps = {
  hoveredId: RoomItemId | null;
  selectedId: RoomItemId | null;
  discovered: Set<RoomItemId>;
  isNight: boolean;
  onHover: (id: RoomItemId | null) => void;
  onSelect: (id: RoomItemId) => void;
};

function useItemBindings(id: RoomItemId, props: SharedItemProps) {
  const meta = ROOM_ITEM_MAP[id];
  return {
    id,
    label: meta.title,
    badge: meta.badge,
    accent: meta.accent,
    anchor: meta.anchor,
    isHovered: props.hoveredId === id,
    isSelected: props.selectedId === id,
    isDiscovered: props.discovered.has(id),
    onHoverChange: (h: boolean) => props.onHover(h ? id : props.hoveredId === id ? null : props.hoveredId),
    onSelect: () => props.onSelect(id),
  };
}

/** 1. Tall Wooden Bookshelf — Favorite Books (Back-left corner) */
export function BookshelfItem(props: SharedItemProps) {
  const bind = useItemBindings("bookshelf", props);
  const bookColors = [
    ["#ef5350", "#ffa726", "#29b6f6", "#66bb6a", "#ab47bc"],
    ["#42a5f5", "#ffca28", "#ec407a", "#26a69a", "#8d6e63"],
    ["#ff7043", "#5c6bc0", "#26c6da", "#9ccc65", "#f06292"],
  ];

  return (
    <InteractiveItem {...bind}>
      <IsoBox x={0.15} y={0.45} z={0} dx={1.3} dy={1.85} dz={4.2} top="#b36c3e" left="#874d28" right="#9e5c32" highlightTop />
      <polygon
        points={isoQuad([1.46, 0.62, 0.3], [1.46, 2.13, 0.3], [1.46, 2.13, 3.92], [1.46, 0.62, 3.92])}
        fill="#59331d"
        stroke={INK}
        strokeWidth={2}
      />

      {[0.45, 1.55, 2.65].map((sz, rowIdx) => (
        <g key={sz}>
          <polygon
            points={isoQuad([1.15, 0.6, sz], [1.48, 0.6, sz], [1.48, 2.15, sz], [1.15, 2.15, sz])}
            fill="#c9804d"
            stroke={INK}
            strokeWidth={1.8}
          />
          {bookColors[rowIdx].map((color, bi) => {
            const by = 0.68 + bi * 0.27;
            const bh = 0.68 + ((bi + rowIdx) % 3) * 0.1;
            return (
              <IsoBox
                key={bi}
                x={1.15}
                y={by}
                z={sz + 0.04}
                dx={0.34}
                dy={0.21}
                dz={bh}
                top={color}
                left={color}
                right={color}
                strokeWidth={1.6}
              />
            );
          })}
        </g>
      ))}

      {/* Cute Potted Plant Sitting on Top of Bookshelf */}
      <g transform={`translate(${iso(0.8, 1.35, 4.25).x}, ${iso(0.8, 1.35, 4.25).y})`}>
        <polygon points="-14,-4 14,-4 10,12 -10,12" fill="#e07a5f" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <ellipse cx={0} cy={-4} rx={14} ry={5} fill="#f29b7e" stroke={INK} strokeWidth={2} />
        <motion.g
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "0px -4px" }}
        >
          <path d="M 0,-4 C -18,-18 -24,-28 -10,-30 C -2,-30 0,-18 0,-4 Z" fill="#43aa8b" stroke={INK} strokeWidth={2.2} />
          <path d="M 0,-4 C 18,-16 24,-28 10,-32 C 2,-32 0,-18 0,-4 Z" fill="#52b788" stroke={INK} strokeWidth={2.2} />
          <path d="M 0,-4 C -8,-24 0,-40 8,-26 C 10,-16 4,-10 0,-4 Z" fill="#74c69d" stroke={INK} strokeWidth={2.2} />
        </motion.g>
      </g>
    </InteractiveItem>
  );
}

/** 2. StorybookYou Wall Poster + Floating Miniature Book Display (Back-left brick wall) */
export function StorybookPosterItem(props: SharedItemProps) {
  const bind = useItemBindings("storybookyou", props);
  const frameOuter = isoQuad([0.04, 5.8, 2.65], [0.04, 7.85, 2.65], [0.04, 7.85, 5.5], [0.04, 5.8, 5.5]);
  const frameInner = isoQuad([0.06, 5.98, 2.85], [0.06, 7.67, 2.85], [0.06, 7.67, 5.3], [0.06, 5.98, 5.3]);
  const moonPt = iso(0.08, 6.42, 4.72);
  const lanternPt = iso(0.08, 6.86, 3.85);
  const star1 = iso(0.08, 7.3, 4.92);
  const star2 = iso(0.08, 6.24, 4.15);

  return (
    <InteractiveItem {...bind}>
      <polygon points={frameOuter} fill="#f4b942" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
      <polygon points={frameInner} fill="#2b2d6e" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <polygon
        points={isoQuad([0.07, 5.98, 2.85], [0.07, 7.67, 2.85], [0.07, 7.67, 3.55], [0.07, 5.98, 3.35])}
        fill="#43aa8b"
      />
      <polygon
        points={isoQuad([0.08, 6.45, 3.25], [0.08, 7.28, 3.25], [0.08, 7.28, 3.95], [0.08, 6.45, 3.95])}
        fill="#fff3d1"
        stroke={INK}
        strokeWidth={1.8}
      />
      <circle cx={moonPt.x} cy={moonPt.y} r={8.5} fill="#ffe066" />
      <motion.circle
        cx={lanternPt.x}
        cy={lanternPt.y}
        r={13}
        fill="#ff9f1c"
        opacity={0.45}
        animate={{ scale: [1, 1.25, 1], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <circle cx={lanternPt.x} cy={lanternPt.y} r={6.8} fill="#ffd166" stroke={INK} strokeWidth={1.6} />
      <circle cx={star1.x} cy={star1.y} r={2.6} fill="#ffffff" />
      <circle cx={star2.x} cy={star2.y} r={2.2} fill="#ffe066" />

      {/* Floating Wooden Book Ledge Directly Below Poster */}
      <IsoBox x={0} y={5.85} z={2.05} dx={0.48} dy={1.95} dz={0.18} top="#d99457" left="#a86834" right="#bf7b43" strokeWidth={2.2} />
      {[
        { y: 6.02, color: "#ff7043", spine: "#ffd166" },
        { y: 6.62, color: "#38bdf8", spine: "#ffffff" },
        { y: 7.22, color: "#a855f7", spine: "#fde047" },
      ].map((b, i) => (
        <IsoBox
          key={i}
          x={0.08}
          y={b.y}
          z={2.23}
          dx={0.28}
          dy={0.4}
          dz={0.55}
          top={b.spine}
          left={b.color}
          right={b.color}
          strokeWidth={1.7}
        />
      ))}
    </InteractiveItem>
  );
}

/**
 * 3. Industrial 6-Axis Articulated Robotic Manipulator Arm with Parallel-Jaw Gripper
 *    (Intelligence Factory YC '26) — crisp, unmistakable robotics lab aesthetic!
 */
export function RobotWorkbenchItem(props: SharedItemProps) {
  const bind = useItemBindings("robot", props);
  const armBase = iso(1.55, 4.25, 1.56);
  const ycBadgePt = iso(2.48, 4.7, 0.92);

  return (
    <InteractiveItem {...bind}>
      {/* Industrial Steel Workbench Frame & Legs */}
      <IsoBox x={0.7} y={3.3} z={0} dx={0.22} dy={0.22} dz={1.32} top="#475569" left="#1e293b" right="#334155" strokeWidth={2} />
      <IsoBox x={2.25} y={3.3} z={0} dx={0.22} dy={0.22} dz={1.32} top="#475569" left="#1e293b" right="#334155" strokeWidth={2} />
      <IsoBox x={0.7} y={5.1} z={0} dx={0.22} dy={0.22} dz={1.32} top="#475569" left="#1e293b" right="#334155" strokeWidth={2} />
      <IsoBox x={2.25} y={5.1} z={0} dx={0.22} dy={0.22} dz={1.32} top="#475569" left="#1e293b" right="#334155" strokeWidth={2} />

      {/* Lower Steel Shelf */}
      <IsoBox x={0.78} y={3.38} z={0.35} dx={1.6} dy={1.85} dz={0.13} top="#64748b" left="#334155" right="#475569" strokeWidth={2} />

      {/* Clean Lab Workbench Tabletop */}
      <IsoBox x={0.62} y={3.2} z={1.32} dx={1.96} dy={2.22} dz={0.22} top="#e2e8f0" left="#94a3b8" right="#cbd5e1" highlightTop />

      {/* Dark Matte Optical Breadboard / Mounting Plate */}
      <polygon
        points={isoQuad([0.88, 3.5, 1.55], [2.32, 3.5, 1.55], [2.32, 5.12, 1.55], [0.88, 5.12, 1.55])}
        fill="#1e293b"
        stroke={INK}
        strokeWidth={2}
      />
      {/* Subtle Calibration Grid Accent Lines on Plate */}
      <polyline
        points={pts([iso(1.05, 4.95, 1.56), iso(2.15, 4.95, 1.56), iso(2.15, 3.7, 1.56)])}
        fill="none"
        stroke="#0ea5a4"
        strokeWidth={2}
        opacity={0.7}
      />

      {/* Compact Control Box / Emergency Stop Button on Bench Front */}
      <IsoBox x={1.9} y={3.55} z={1.55} dx={0.42} dy={0.42} dz={0.22} top="#f8fafc" left="#94a3b8" right="#cbd5e1" strokeWidth={1.8} />
      <circle cx={iso(2.12, 3.76, 1.8).x} cy={iso(2.12, 3.76, 1.8).y} r={4.5} fill="#ef4444" stroke={INK} strokeWidth={1.6} />

      {/* === UNMISTAKABLE 6-AXIS ARTICULATED INDUSTRIAL ROBOT ARM WITH PARALLEL-JAW GRIPPER === */}
      <g transform={`translate(${armBase.x}, ${armBase.y})`} strokeLinejoin="round" strokeLinecap="round">
        {/* Bolted Heavy Base Flange */}
        <ellipse cx={0} cy={5} rx={27} ry={13} fill="#334155" stroke={INK} strokeWidth={2.6} />
        <ellipse cx={0} cy={1} rx={24} ry={11} fill="#475569" stroke={INK} strokeWidth={2.2} />
        {/* Mounting Bolt Dots */}
        {[-16, -6, 6, 16].map((bx) => (
          <circle key={bx} cx={bx} cy={4} r={1.8} fill="#cbd5e1" />
        ))}

        {/* Rotating Pedestal Column with Glowing Teal Status Ring */}
        <path d="M -16 0 L -16 -20 L 16 -20 L 16 0 Z" fill="#f8fafc" stroke={INK} strokeWidth={2.6} />
        <ellipse cx={0} cy={-20} rx={16} ry={7.5} fill="#e2e8f0" stroke={INK} strokeWidth={2.4} />
        {/* Glowing Teal Collar Ring */}
        <path d="M -16 -9 Q 0 -3 16 -9" fill="none" stroke="#14b8a6" strokeWidth={4.5} />
        <path d="M -16 -9 Q 0 -3 16 -9" fill="none" stroke={INK} strokeWidth={1.4} />

        {/* Shoulder Turret Bracket + Joint 1 */}
        <path d="M -12 -22 L -14 -40 L 14 -40 L 12 -22 Z" fill="#cbd5e1" stroke={INK} strokeWidth={2.5} />

        {/* === LOWER ARM (Rotates smoothly at Shoulder Joint) === */}
        <motion.g
          transform="translate(0, -38)"
          style={{ transformOrigin: "0px 0px" }}
          animate={{ rotate: [-20, -4, -14, -20] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Flexible Black Conduit Cable Loop Behind Upper Arm */}
          <path d="M -10 -4 C -26 -24, -24 -58, -10 -78" fill="none" stroke="#1e293b" strokeWidth={4.2} />

          {/* Sculpted White/Silver Industrial Upper Arm Segment */}
          <path
            d="M -10 2 L -11 -78 C -11 -84, 11 -84, 11 -78 L 10 2 Z"
            fill="#f8fafc"
            stroke={INK}
            strokeWidth={2.7}
          />
          {/* Shaded Side Contour + Teal Accent Stripe */}
          <path d="M 3 -2 L 4 -76 L 10 -76 L 9 -2 Z" fill="#cbd5e1" />
          <line x1={-3} y1={-18} x2={-3} y2={-62} stroke="#0ea5a4" strokeWidth={3.5} />

          {/* Shoulder Servo Drum Housing */}
          <circle cx={0} cy={0} r={14} fill="#334155" stroke={INK} strokeWidth={2.6} />
          <circle cx={0} cy={0} r={9.5} fill="#0ea5a4" stroke={INK} strokeWidth={2} />
          <circle cx={0} cy={0} r={4.5} fill="#f8fafc" stroke={INK} strokeWidth={1.6} />

          {/* === FOREARM + WRIST + PARALLEL-JAW GRIPPER (Rotates at Elbow Joint) === */}
          <motion.g
            transform="translate(0, -78)"
            style={{ transformOrigin: "0px 0px" }}
            animate={{ rotate: [88, 62, 76, 88] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Tapered White/Silver Industrial Forearm Link */}
            <path
              d="M -8 2 L -6 -68 L 6 -68 L 8 2 Z"
              fill="#f8fafc"
              stroke={INK}
              strokeWidth={2.6}
            />
            <path d="M 2 0 L 1.5 -66 L 6 -66 L 7 0 Z" fill="#cbd5e1" />
            <line x1={-2} y1={-16} x2={-1.5} y2={-52} stroke="#f97316" strokeWidth={3} />

            {/* Elbow Servo Drum Housing */}
            <circle cx={0} cy={0} r={12} fill="#334155" stroke={INK} strokeWidth={2.5} />
            <circle cx={0} cy={0} r={7.5} fill="#f97316" stroke={INK} strokeWidth={1.9} />
            <circle cx={0} cy={0} r={3.5} fill="#f8fafc" stroke={INK} strokeWidth={1.5} />

            {/* === WRIST ACTUATOR + PARALLEL-JAW MECHANICAL GRIPPER === */}
            <motion.g
              transform="translate(0, -68)"
              style={{ transformOrigin: "0px 0px" }}
              animate={{ rotate: [32, 48, 22, 32] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
            >
              {/* Wrist Pitch Joint */}
              <circle cx={0} cy={0} r={8.5} fill="#334155" stroke={INK} strokeWidth={2.4} />
              <circle cx={0} cy={0} r={4} fill="#38bdf8" stroke={INK} strokeWidth={1.4} />

              {/* Wrist Extension Collar */}
              <rect x={-6} y={-19} width={12} height={14} rx={3} fill="#e2e8f0" stroke={INK} strokeWidth={2.2} />

              {/* Parallel-Jaw Gripper Actuator Housing */}
              <rect x={-16} y={-30} width={32} height={12} rx={3} fill="#334155" stroke={INK} strokeWidth={2.4} />
              <rect x={-12} y={-27} width={24} height={5} rx={1.5} fill="#0ea5a4" />
              {/* Actuator Status LED */}
              <motion.circle
                cx={0}
                cy={-24.5}
                r={2}
                fill="#4ade80"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.3, repeat: Infinity }}
              />

              {/* Left Parallel Mechanical Finger (slides cleanly open & closed!) */}
              <motion.g
                animate={{ x: [-4, 3.5, 3.5, -4, -4] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", times: [0, 0.35, 0.55, 0.85, 1] }}
              >
                <path
                  d="M -12 -30 L -15 -43 L -9 -52 L -4 -52 L -8 -42 L -6 -30 Z"
                  fill="#e2e8f0"
                  stroke={INK}
                  strokeWidth={2.2}
                />
                {/* Dark Rubber Grip Pad */}
                <line x1={-6} y1={-49} x2={-7} y2={-42} stroke="#0f172a" strokeWidth={3.2} />
              </motion.g>

              {/* Right Parallel Mechanical Finger (mirrors left finger!) */}
              <motion.g
                animate={{ x: [4, -3.5, -3.5, 4, 4] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", times: [0, 0.35, 0.55, 0.85, 1] }}
              >
                <path
                  d="M 12 -30 L 15 -43 L 9 -52 L 4 -52 L 8 -42 L 6 -30 Z"
                  fill="#e2e8f0"
                  stroke={INK}
                  strokeWidth={2.2}
                />
                {/* Dark Rubber Grip Pad */}
                <line x1={6} y1={-49} x2={7} y2={-42} stroke="#0f172a" strokeWidth={3.2} />
              </motion.g>
            </motion.g>
          </motion.g>
        </motion.g>
      </g>

      {/* Crisp YC Badge on Front Side of Workbench */}
      <g transform={`translate(${ycBadgePt.x}, ${ycBadgePt.y})`}>
        <rect x={-11} y={-10} width={22} height={20} rx={4} fill="#ff6600" stroke={INK} strokeWidth={2} />
        <text
          x={0}
          y={4.5}
          textAnchor="middle"
          fill="#ffffff"
          fontSize={12}
          fontWeight={800}
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          Y
        </text>
      </g>
    </InteractiveItem>
  );
}

/** 4. Writing Desk — "The Adler Times" & Substack (Back-right cream wall) */
export function WritingDeskItem(props: SharedItemProps) {
  const bind = useItemBindings("writing", props);
  const mugPt = iso(2.55, 1.05, 1.65);
  const lampPt = iso(4.15, 0.7, 1.55);

  return (
    <InteractiveItem {...bind}>
      <IsoBox x={2.85} y={1.45} z={0} dx={0.95} dy={0.8} dz={0.85} top="#e07a5f" left="#b85339" right="#cc6449" strokeWidth={2} />
      <IsoBox x={2.9} y={2.1} z={0.85} dx={0.88} dy={0.16} dz={0.95} top="#f29b7e" left="#b85339" right="#cc6449" strokeWidth={2} />

      <IsoBox x={2.15} y={0.25} z={0} dx={0.68} dy={1.25} dz={1.38} top="#9c5c34" left="#6e3e20" right="#824a27" strokeWidth={2.2} />
      <IsoBox x={4.35} y={0.25} z={0} dx={0.22} dy={0.22} dz={1.38} top="#9c5c34" left="#6e3e20" right="#824a27" strokeWidth={2} />
      <IsoBox x={4.35} y={1.32} z={0} dx={0.22} dy={0.22} dz={1.38} top="#9c5c34" left="#6e3e20" right="#824a27" strokeWidth={2} />

      {[0.42, 0.88].map((dz) => {
        const p = iso(2.49, 1.52, dz);
        return <rect key={dz} x={p.x - 6} y={p.y - 2} width={12} height={4} rx={2} fill="#fbbf24" stroke={INK} strokeWidth={1.3} />;
      })}

      <IsoBox x={2.05} y={0.15} z={1.38} dx={2.65} dy={1.52} dz={0.18} top="#c77d47" left="#8a4f26" right="#a66234" highlightTop />

      {/* Classic Club Penguin Times-Style Folded Newspaper Stack */}
      <IsoBox x={3.05} y={0.62} z={1.56} dx={0.92} dy={0.76} dz={0.1} top="#fffdf5" left="#dcd3be" right="#ebe2ce" strokeWidth={1.8} />
      <polygon points={isoQuad([3.16, 0.72, 1.67], [3.86, 0.72, 1.67], [3.86, 0.92, 1.67], [3.16, 0.92, 1.67])} fill="#261E35" />
      <polygon
        points={isoQuad([3.16, 1.0, 1.67], [3.5, 1.0, 1.67], [3.5, 1.28, 1.67], [3.16, 1.28, 1.67])}
        fill="#38bdf8"
        stroke={INK}
        strokeWidth={1}
      />

      <polygon
        points={isoQuad([2.35, 0.4, 1.58], [2.95, 0.4, 1.58], [2.95, 0.88, 1.58], [2.35, 0.88, 1.58])}
        fill="#fff8e7"
        stroke={INK}
        strokeWidth={1.8}
      />

      {/* Steaming Teal Coffee Mug */}
      <g transform={`translate(${mugPt.x}, ${mugPt.y})`}>
        <rect x={-7} y={-9} width={14} height={13} rx={3} fill="#0ea5a4" stroke={INK} strokeWidth={2} />
        <path d="M 7 -6 C 12 -6, 12 1, 7 1" fill="none" stroke={INK} strokeWidth={2.2} />
        <ellipse cx={0} cy={-9} rx={7} ry={3} fill="#5c3a21" stroke={INK} strokeWidth={1.8} />
        <motion.path
          d="M -2 -14 C -5 -20, 2 -23, -1 -29"
          fill="none"
          stroke="#ffffff"
          strokeWidth={2}
          strokeLinecap="round"
          animate={{ y: [0, -6, 0], opacity: [0.25, 0.85, 0.25] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M 3 -15 C 6 -21, 0 -24, 3 -30"
          fill="none"
          stroke="#ffffff"
          strokeWidth={1.8}
          strokeLinecap="round"
          animate={{ y: [0, -7, 0], opacity: [0.2, 0.75, 0.2] }}
          transition={{ duration: 2.5, delay: 0.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </g>

      {/* Green Banker's Lamp */}
      <g transform={`translate(${lampPt.x}, ${lampPt.y})`}>
        <ellipse cx={0} cy={0} rx={11} ry={5.5} fill="#fbbf24" stroke={INK} strokeWidth={2} />
        <line x1={0} y1={-1} x2={0} y2={-26} stroke="#f59e0b" strokeWidth={4} strokeLinecap="round" />
        <line x1={0} y1={-1} x2={0} y2={-26} stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
        <polygon points="-14,-22 14,-22 24,6 -24,6" fill="#fef08a" opacity={props.isNight ? 0.34 : 0.14} pointerEvents="none" />
        <path d="M -16 -22 C -14 -36, 14 -36, 16 -22 Z" fill="#10b981" stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
        <path d="M -10 -27 C -4 -33, 6 -33, 10 -27" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={2} strokeLinecap="round" />
      </g>
    </InteractiveItem>
  );
}

/** 5. Brass & Glass Rolling Bar Cart — Bartending (Back-right wall) */
export function BarCartItem(props: SharedItemProps) {
  const bind = useItemBindings("barcart", props);
  const topOrigin = iso(6.25, 0.85, 1.55);

  return (
    <InteractiveItem {...bind}>
      {[
        [5.55, 0.35],
        [7.0, 0.35],
        [5.55, 1.4],
        [7.0, 1.4],
      ].map(([wx, wy], i) => {
        const p = iso(wx, wy, 0.08);
        return <circle key={i} cx={p.x} cy={p.y} r={5} fill="#334155" stroke={INK} strokeWidth={2} />;
      })}

      <IsoBox x={5.45} y={0.25} z={0.28} dx={1.68} dy={1.22} dz={0.14} top="#bae6fd" left="#eab308" right="#ca8a04" strokeWidth={2.1} />

      {[
        { x: 5.75, y: 0.65, color: "#10b981" },
        { x: 6.18, y: 0.72, color: "#f59e0b" },
      ].map((b, i) => {
        const p = iso(b.x, b.y, 0.44);
        return (
          <g key={i} transform={`translate(${p.x}, ${p.y})`}>
            <rect x={-6} y={-20} width={12} height={20} rx={3} fill={b.color} stroke={INK} strokeWidth={2} />
            <rect x={-3} y={-29} width={6} height={10} rx={1.5} fill={b.color} stroke={INK} strokeWidth={1.8} />
            <rect x={-3} y={-31} width={6} height={3.5} rx={1} fill="#fef3c7" stroke={INK} strokeWidth={1.4} />
          </g>
        );
      })}

      {[
        [5.48, 0.28],
        [7.1, 0.28],
        [5.48, 1.44],
        [7.1, 1.44],
      ].map(([px, py], i) => {
        const p1 = iso(px, py, 0.25);
        const p2 = iso(px, py, 1.72);
        return (
          <g key={i}>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#fbbf24" strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      })}

      <IsoBox x={5.45} y={0.25} z={1.38} dx={1.68} dy={1.22} dz={0.14} top="#e0f2fe" left="#facc15" right="#eab308" highlightTop strokeWidth={2.1} />

      <polyline
        points={pts([iso(5.48, 1.44, 1.72), iso(5.48, 0.28, 1.72), iso(7.1, 0.28, 1.72), iso(7.1, 1.44, 1.72)])}
        fill="none"
        stroke="#fbbf24"
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <g transform={`translate(${topOrigin.x}, ${topOrigin.y})`}>
        <g transform="translate(-24, -4)">
          <rect x={-6.5} y={-24} width={13} height={24} rx={3.5} fill="#e11d48" stroke={INK} strokeWidth={2.1} />
          <rect x={-3} y={-34} width={6} height={11} rx={1.5} fill="#e11d48" stroke={INK} strokeWidth={1.8} />
          <rect x={-4} y={-15} width={8} height={8} rx={1} fill="#fff7ed" />
        </g>
        <g transform="translate(-6, -9)">
          <rect x={-7.5} y={-22} width={15} height={22} rx={3} fill="#d97706" stroke={INK} strokeWidth={2.1} />
          <rect x={-3.2} y={-31} width={6.4} height={10} rx={1.5} fill="#d97706" stroke={INK} strokeWidth={1.8} />
          <rect x={-4.5} y={-14} width={9} height={7} rx={1} fill="#fef9c3" />
        </g>
        <g transform="translate(14, -4)">
          <path d="M -8 0 L -10 -22 L -5 -30 L 5 -30 L 10 -22 L 8 0 Z" fill="#e2e8f0" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
          <rect x={-5} y={-35} width={10} height={6} rx={2} fill="#cbd5e1" stroke={INK} strokeWidth={2} />
          <line x1={-4} y1={-22} x2={-3} y2={-4} stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" />
        </g>
        <g transform="translate(32, 3)">
          <circle cx={6} cy={-16} r={5} fill="#84cc16" stroke={INK} strokeWidth={1.6} />
          <path d="M -8 -16 L 8 -16 C 8 -7, -8 -7, -8 -16 Z" fill="#fde68a" stroke={INK} strokeWidth={2} />
          <line x1={0} y1={-9} x2={0} y2={1} stroke={INK} strokeWidth={2.2} />
          <ellipse cx={0} cy={2} rx={6} ry={2.5} fill="#e2e8f0" stroke={INK} strokeWidth={1.8} />
          <motion.circle
            cx={0}
            cy={-24}
            r={2.5}
            fill="#fef08a"
            animate={{ y: [0, -8, 0], opacity: [0.2, 1, 0.2] }}
            transition={{ duration: 1.9, repeat: Infinity }}
          />
        </g>
      </g>
    </InteractiveItem>
  );
}

/** 6. NYC Apartment Front Door + Brass Intercom (Contact & Resume — Far-right wall) */
export function ApartmentDoorItem(props: SharedItemProps) {
  const bind = useItemBindings("door", props);
  const frameOuter = isoQuad([8.15, 0.03, 0], [10.15, 0.03, 0], [10.15, 0.03, 5.45], [8.15, 0.03, 5.45]);
  const doorSlab = isoQuad([8.35, 0.05, 0.02], [9.95, 0.05, 0.02], [9.95, 0.05, 5.2], [8.35, 0.05, 5.2]);
  const upperPanel = isoQuad([8.6, 0.07, 2.85], [9.7, 0.07, 2.85], [9.7, 0.07, 4.75], [8.6, 0.07, 4.75]);
  const lowerPanel = isoQuad([8.6, 0.07, 0.55], [9.7, 0.07, 0.55], [9.7, 0.07, 2.3], [8.6, 0.07, 2.3]);
  const peephole = iso(9.15, 0.08, 3.9);
  const knob = iso(9.72, 0.1, 2.45);
  const intercom = isoQuad([7.6, 0.05, 2.55], [8.02, 0.05, 2.55], [8.02, 0.05, 3.65], [7.6, 0.05, 3.65]);
  const intercomLed = iso(7.81, 0.07, 3.38);
  const welcomeMat = isoQuad([8.2, 0.25, 0.03], [10.1, 0.25, 0.03], [10.1, 1.35, 0.03], [8.2, 1.35, 0.03]);

  return (
    <InteractiveItem {...bind}>
      <polygon points={frameOuter} fill="#fff8eb" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
      <polygon points={doorSlab} fill="#1f6f78" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <polygon points={upperPanel} fill="#28848e" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <polygon points={lowerPanel} fill="#28848e" stroke={INK} strokeWidth={2} strokeLinejoin="round" />

      <circle cx={peephole.x} cy={peephole.y} r={4.5} fill="#fbbf24" stroke={INK} strokeWidth={1.8} />
      <circle cx={peephole.x} cy={peephole.y} r={1.8} fill="#1e293b" />
      <circle cx={knob.x} cy={knob.y} r={6.5} fill="#fbbf24" stroke={INK} strokeWidth={2.1} />
      <circle cx={knob.x - 1.5} cy={knob.y - 1.5} r={2} fill="#fef3c7" />

      <polygon points={intercom} fill="#f4b942" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <motion.circle
        cx={intercomLed.x}
        cy={intercomLed.y}
        r={3.5}
        fill="#4ade80"
        animate={{ opacity: [1, 0.35, 1] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      />

      <polygon points={welcomeMat} fill="#d99352" stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
      <polygon
        points={isoQuad([8.45, 0.42, 0.04], [9.85, 0.42, 0.04], [9.85, 1.18, 0.04], [8.45, 1.18, 0.04])}
        fill="none"
        stroke="#7c4720"
        strokeWidth={2}
      />
    </InteractiveItem>
  );
}

/** 7. Separate Crisp UVA Pennant Banner on Back-Left Brick Wall (Education) */
export function UvaPennantItem(props: SharedItemProps) {
  const bind = useItemBindings("uva", props);

  // Generous pennant mounted cleanly on back-left brick wall (y: 8.25..10.65, z: 3.45..5.15)
  const pTopLeft = iso(0.05, 8.25, 5.15);
  const pBotLeft = iso(0.05, 8.25, 3.45);
  const pTip = iso(0.05, 10.65, 4.3);
  const pennantPoly = pts([pTopLeft, pBotLeft, pTip]);

  // Orange vertical trim bar along the base edge
  const stripeTop = iso(0.06, 8.46, 5.07);
  const stripeBot = iso(0.06, 8.46, 3.53);

  // Inner white piping inset for extra crisp Flash detail
  const innerPoly = pts([
    iso(0.06, 8.56, 4.95),
    iso(0.06, 8.56, 3.65),
    iso(0.06, 10.35, 4.3),
  ]);

  // Perfectly centered & slightly raised anchor inside the wide body of the pennant!
  // Along the left wall, moving toward +y goes down-left at -26.565 deg from horizontal.
  const textPt = iso(0.08, 9.28, 4.44);

  return (
    <InteractiveItem {...bind}>
      {/* Soft Drop Shadow on Brick Wall */}
      <polygon
        points={pts([
          { x: pTopLeft.x + 3, y: pTopLeft.y + 5 },
          { x: pBotLeft.x + 3, y: pBotLeft.y + 5 },
          { x: pTip.x + 3, y: pTip.y + 5 },
        ])}
        fill="rgba(38, 30, 53, 0.22)"
      />

      {/* Navy Felt Pennant Body */}
      <polygon points={pennantPoly} fill="#232d4b" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />

      {/* Inner Crisp White Trim */}
      <polygon points={innerPoly} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={1.6} strokeLinejoin="round" />

      {/* Signature UVA Orange Base Stripe */}
      <line x1={stripeTop.x} y1={stripeTop.y} x2={stripeBot.x} y2={stripeBot.y} stroke="#f97316" strokeWidth={7} strokeLinecap="round" />

      {/* Cute Gold Thumbtack Pins */}
      <circle cx={pTopLeft.x - 4} cy={pTopLeft.y + 5} r={3} fill="#fbbf24" stroke={INK} strokeWidth={1.5} />
      <circle cx={pBotLeft.x - 4} cy={pBotLeft.y - 5} r={3} fill="#fbbf24" stroke={INK} strokeWidth={1.5} />

      {/* Bold, Super-Legible, Centered "UVA" Lettering Aligned to the Isometric Wall! */}
      <g transform={`translate(${textPt.x}, ${textPt.y}) skewY(-26.565)`}>
        <text
          x={0}
          y={7}
          textAnchor="middle"
          fill="#f97316"
          stroke="#ffffff"
          strokeWidth={3.8}
          paintOrder="stroke fill"
          fontSize={23}
          fontWeight={900}
          letterSpacing="1.5"
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          UVA
        </text>
      </g>
    </InteractiveItem>
  );
}

/** 8. Clean Side Table with Prominent Classic Globe — Travel & Scuba (Front-left corner) */
export function TravelGlobeItem(props: SharedItemProps) {
  const bind = useItemBindings("travel", props);
  const tableCenterTop = iso(1.45, 9.2, 1.38);
  const globeCenter = iso(1.42, 9.18, 2.38);

  return (
    <InteractiveItem {...bind}>
      {/* Soft Floor Shadow Under Side Table */}
      <ellipse cx={iso(1.45, 9.2, 0.04).x} cy={iso(1.45, 9.2, 0.04).y + 4} rx={44} ry={22} fill="rgba(28, 20, 44, 0.2)" />

      {/* Clean Mid-Century Oak Side Table Legs */}
      {[
        [0.85, 8.6],
        [1.95, 8.6],
        [0.85, 9.7],
        [1.95, 9.7],
      ].map(([lx, ly], i) => (
        <IsoBox
          key={i}
          x={lx}
          y={ly}
          z={0}
          dx={0.16}
          dy={0.16}
          dz={1.25}
          top="#b3723d"
          left="#7a4822"
          right="#965b2d"
          strokeWidth={1.9}
        />
      ))}

      {/* Lower Open Shelf with a Small Passport Book */}
      <IsoBox x={0.85} y={8.6} z={0.38} dx={1.24} dy={1.24} dz={0.12} top="#d99a5b" left="#995f2e" right="#b3723d" strokeWidth={2} />
      <IsoBox x={1.22} y={9.05} z={0.5} dx={0.44} dy={0.54} dz={0.08} top="#1d4ed8" left="#1e3a8a" right="#1e40af" strokeWidth={1.6} />

      {/* Clean Square-Rounded Oak Side Tabletop */}
      <IsoBox x={0.72} y={8.48} z={1.25} dx={1.52} dy={1.52} dz={0.16} top="#f0bf7d" left="#b87e40" right="#cf9250" highlightTop strokeWidth={2.3} />

      {/* === LARGE, UNMISTAKABLE CLASSIC BRASS-MERIDIAN GLOBE === */}
      {/* Turned Wooden & Brass Pedestal Base resting cleanly on tabletop */}
      <g transform={`translate(${tableCenterTop.x}, ${tableCenterTop.y + 4})`}>
        <ellipse cx={0} cy={2} rx={19} ry={9} fill="#9a5c32" stroke={INK} strokeWidth={2.4} />
        <ellipse cx={0} cy={-2} rx={14} ry={6.5} fill="#d97706" stroke={INK} strokeWidth={2} />
        <rect x={-4} y={-14} width={8} height={13} rx={2} fill="#f59e0b" stroke={INK} strokeWidth={2} />
      </g>

      {/* Tilted Brass Meridian Arc & Glossy Ocean Globe */}
      <g transform={`translate(${globeCenter.x}, ${globeCenter.y + 6})`} strokeLinejoin="round" strokeLinecap="round">
        {/* Back Tilt Axis Pin */}
        <line x1={12} y1={-32} x2={-12} y2={32} stroke={INK} strokeWidth={6} />
        <line x1={12} y1={-32} x2={-12} y2={32} stroke="#fbbf24" strokeWidth={2.6} />

        {/* Big Bright Ocean Sphere */}
        <circle cx={0} cy={0} r={28} fill="#38bdf8" stroke={INK} strokeWidth={2.8} />
        {/* Soft Lower-Right Ocean Shading Crescent */}
        <path d="M 18 -20 A 28 28 0 0 1 -16 22 A 24 24 0 0 0 18 -20 Z" fill="#0284c7" opacity={0.45} />

        {/* Clear Cartoon Continents (North & South America + Edge of Africa/Europe) */}
        <g fill="#4ade80" stroke="#166534" strokeWidth={1.6}>
          {/* North America */}
          <path d="M -20 -16 C -10 -24, 4 -22, 6 -12 C 4 -6, -4 -3, -8 -2 C -14 -4, -22 -10, -20 -16 Z" />
          {/* South America (Jake's favorite travel region!) */}
          <path d="M -5 0 C 4 -1, 12 6, 9 16 C 6 22, 0 26, -4 23 C -7 17, -9 7, -5 0 Z" />
          {/* Hint of Europe/Africa on right edge */}
          <path d="M 19 -14 C 24 -10, 26 -2, 23 5 C 18 4, 16 -6, 19 -14 Z" />
        </g>

        {/* Crisp Globe Outline Over Continents */}
        <circle cx={0} cy={0} r={28} fill="none" stroke={INK} strokeWidth={2.8} />

        {/* Glossy Flash Specular Highlight */}
        <ellipse cx={-11} cy={-12} rx={7} ry={4} transform="rotate(-32 -11 -12)" fill="rgba(255,255,255,0.65)" />

        {/* Semicircular Golden Brass Meridian Ring Wrapping Around the Globe */}
        <path
          d="M 12 -32 A 34 34 0 0 1 -12 32"
          fill="none"
          stroke={INK}
          strokeWidth={8.5}
          strokeLinecap="round"
        />
        <path
          d="M 12 -32 A 34 34 0 0 1 -12 32"
          fill="none"
          stroke="#fbbf24"
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      </g>
    </InteractiveItem>
  );
}

/** 9. Coding Laptop Lounge Table + Scrolling LED Stock Ticker — Side Projects (Front-right floor) */
export function LaptopLoungeItem(props: SharedItemProps) {
  const bind = useItemBindings("laptop", props);
  const tickerPt = iso(8.85, 5.2, 1.55);

  return (
    <InteractiveItem {...bind}>
      {/* Mid-Century Oak Low Coffee Table Legs (spaced cleanly away from the rug & Django!) */}
      {[
        [7.7, 5.1],
        [9.65, 5.1],
        [7.7, 6.75],
        [9.65, 6.75],
      ].map(([lx, ly], i) => (
        <IsoBox key={i} x={lx} y={ly} z={0} dx={0.18} dy={0.18} dz={0.95} top="#b3723d" left="#7a4822" right="#965b2d" strokeWidth={1.8} />
      ))}

      {/* Spacious Oak Tabletop */}
      <IsoBox x={7.55} y={4.95} z={0.95} dx={2.4} dy={2.05} dz={0.18} top="#ebb978" left="#b87e40" right="#cf9250" highlightTop />

      {/* Open Silver Sticker-Covered Laptop */}
      <IsoBox x={8.1} y={5.52} z={1.14} dx={1.08} dy={0.9} dz={0.07} top="#cbd5e1" left="#64748b" right="#94a3b8" strokeWidth={2} />
      <polygon
        points={isoQuad([8.27, 5.67, 1.22], [9.0, 5.67, 1.22], [9.0, 6.22, 1.22], [8.27, 6.22, 1.22])}
        fill="#475569"
      />
      <polygon
        points={isoQuad([8.1, 5.52, 1.21], [9.18, 5.52, 1.21], [9.18, 5.42, 2.08], [8.1, 5.42, 2.08])}
        fill="#1e293b"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <polygon
        points={isoQuad([8.19, 5.53, 1.3], [9.09, 5.53, 1.3], [9.09, 5.44, 1.98], [8.19, 5.44, 1.98])}
        fill="#0f172a"
      />
      {[1.8, 1.64, 1.48].map((cz, i) => {
        const a = iso(8.29, 5.49, cz);
        const b = iso(8.91 - i * 0.12, 5.49, cz);
        return (
          <motion.line
            key={cz}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={i === 0 ? "#38bdf8" : i === 1 ? "#4ade80" : "#fbbf24"}
            strokeWidth={3.2}
            strokeLinecap="round"
            animate={{ opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 1.8, delay: i * 0.35, repeat: Infinity }}
          />
        );
      })}

      {/* Retro Pixel-Art LED Stock Ticker Display (Nod to All-In Ticker!) */}
      <g transform={`translate(${tickerPt.x + 24}, ${tickerPt.y - 4})`}>
        <rect x={-46} y={-22} width={92} height={24} rx={6} fill="#18181b" stroke={INK} strokeWidth={2.4} />
        <rect x={-41} y={-18} width={82} height={16} rx={3} fill="#09090b" />
        <motion.g animate={{ x: [12, -16, 12] }} transition={{ duration: 5.5, repeat: Infinity, ease: "linear" }}>
          <text x={-32} y={-6.5} fill="#4ade80" fontSize={9.5} fontWeight={800} style={{ fontFamily: "monospace" }}>
            ▲ NGAS +4.2
          </text>
          <text x={32} y={-6.5} fill="#fbbf24" fontSize={9.5} fontWeight={800} style={{ fontFamily: "monospace" }}>
            ★ BUILD
          </text>
        </motion.g>
        <line x1={-16} y1={2} x2={-16} y2={8} stroke={INK} strokeWidth={3} />
        <line x1={16} y1={2} x2={16} y2={8} stroke={INK} strokeWidth={3} />
      </g>
    </InteractiveItem>
  );
}
