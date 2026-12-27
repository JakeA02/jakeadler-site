"use client";

import React from "react";
import { motion } from "motion/react";
import { INK, iso, isoBoxFaces, pts } from "./iso";

type IsoBoxProps = {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  top: string;
  /** Down-left face (y = y + dy) */
  left: string;
  /** Down-right face (x = x + dx) */
  right: string;
  stroke?: string;
  strokeWidth?: number;
  highlightTop?: boolean;
};

/**
 * Crisp 2007 Flash-cartoon 3D isometric box with cel-shaded faces and glossy edge ridge.
 */
export function IsoBox({
  x,
  y,
  z,
  dx,
  dy,
  dz,
  top,
  left,
  right,
  stroke = INK,
  strokeWidth = 2.4,
  highlightTop = false,
}: IsoBoxProps) {
  const faces = isoBoxFaces(x, y, z, dx, dy, dz);
  const topHighlight = highlightTop
    ? pts([iso(x, y + dy, z + dz), iso(x, y, z + dz), iso(x + dx, y, z + dz)])
    : null;

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={faces.frontLeft} fill={left} stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points={faces.frontRight} fill={right} stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points={faces.top} fill={top} stroke={stroke} strokeWidth={strokeWidth} />
      {topHighlight ? (
        <polyline
          points={topHighlight}
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth={1.6}
          pointerEvents="none"
        />
      ) : null}
    </g>
  );
}

type InteractiveItemProps = {
  id: string;
  label: string;
  badge: string;
  accent: string;
  anchor: { x: number; y: number };
  isHovered: boolean;
  isSelected: boolean;
  isDiscovered: boolean;
  onHoverChange: (hovered: boolean) => void;
  onSelect: () => void;
  children: React.ReactNode;
};

/**
 * Wraps any isometric apartment item with bouncy Flash spring physics,
 * Webkinz-style glow highlight, keyboard accessibility, and floating hover tag.
 */
export function InteractiveItem({
  id,
  label,
  badge,
  accent,
  anchor,
  isHovered,
  isSelected,
  isDiscovered,
  onHoverChange,
  onSelect,
  children,
}: InteractiveItemProps) {
  const active = isHovered || isSelected;

  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-label={`Inspect ${label}: ${badge}`}
      data-room-item={id}
      className="cursor-pointer outline-none"
      style={{ transformOrigin: `${anchor.x}px ${anchor.y + 40}px` }}
      animate={{
        y: active ? -7 : 0,
        scale: isSelected ? 1.045 : isHovered ? 1.035 : 1,
      }}
      whileTap={{ scale: 0.97, y: -1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      onPointerEnter={() => onHoverChange(true)}
      onPointerLeave={() => onHoverChange(false)}
      onFocus={() => onHoverChange(true)}
      onBlur={() => onHoverChange(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onSelect();
        }
      }}
    >
      {/* Subtle Webkinz/Club Penguin cartoon outline glow when active */}
      <g
        style={{
          filter: active
            ? `drop-shadow(0 0 8px rgba(255, 255, 255, 0.95)) drop-shadow(0 6px 12px ${accent}66)`
            : "drop-shadow(0 4px 5px rgba(28, 22, 40, 0.14))",
          transition: "filter 180ms ease",
        }}
      >
        {children}
      </g>

      {/* Subtle pulsing touch/discovery pin (always easy to spot on mobile & desktop!) */}
      <g transform={`translate(${anchor.x}, ${anchor.y})`} pointerEvents="none">
        {!isDiscovered && !active ? (
          <motion.circle
            r={12}
            fill={accent}
            opacity={0.32}
            animate={{ scale: [1, 1.85, 1], opacity: [0.45, 0, 0.45] }}
            transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
          />
        ) : null}
        <motion.g
          animate={{ scale: active ? 1.15 : 1, y: active ? -4 : 0 }}
          transition={{ type: "spring", stiffness: 450, damping: 20 }}
        >
          <circle
            r={isDiscovered ? 7 : 8.5}
            fill={isDiscovered ? "#ffffff" : accent}
            stroke={INK}
            strokeWidth={2.4}
          />
          {isDiscovered ? (
            <path
              d="M -3.2 0.2 L -0.8 2.6 L 3.4 -2.2"
              fill="none"
              stroke={accent}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <circle r={2.8} fill="#ffffff" />
          )}
        </motion.g>
      </g>
    </motion.g>
  );
}
