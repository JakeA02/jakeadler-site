"use client";

import React from "react";
import { motion } from "motion/react";
import { INK, iso, isoQuad, ROOM_SIZE, WALL_HEIGHT } from "./iso";

type RoomShellProps = {
  isNight: boolean;
  onToggleNight: () => void;
};

/**
 * Spacious 11x11 NYC Loft Apartment Cutaway in clean 2007 Flash-era vector cartoon style.
 * Includes interactive NYC skyline window (Day/Night switch), exposed brick wall,
 * hardwood plank floor, and cozy woven center rug under Jake's couch.
 */
export function RoomShell({ isNight, onToggleNight }: RoomShellProps) {
  const S = ROOM_SIZE;
  const H = WALL_HEIGHT;

  // Main structural polygons
  const floorPoly = isoQuad([0, 0, 0], [S, 0, 0], [S, S, 0], [0, S, 0]);
  const slabLeftPoly = isoQuad([0, S, 0], [S, S, 0], [S, S, -0.65], [0, S, -0.65]);
  const slabRightPoly = isoQuad([S, 0, 0], [S, S, 0], [S, S, -0.65], [S, 0, -0.65]);

  const leftWallPoly = isoQuad([0, 0, 0], [0, S, 0], [0, S, H], [0, 0, H]);
  const leftWallTopTrim = isoQuad([-0.38, 0, H], [0, 0, H], [0, S, H], [-0.38, S, H]);
  const leftWallEdge = isoQuad([-0.38, S, H], [0, S, H], [0, S, -0.65], [-0.38, S, -0.65]);

  const rightWallPoly = isoQuad([0, 0, 0], [S, 0, 0], [S, 0, H], [0, 0, H]);
  const rightWallTopTrim = isoQuad([0, -0.38, H], [S, -0.38, H], [S, 0, H], [0, 0, H]);
  const rightWallEdge = isoQuad([S, -0.38, H], [S, 0, H], [S, 0, -0.65], [S, -0.38, -0.65]);

  const cornerCap = isoQuad([-0.38, -0.38, H], [0, -0.38, H], [0, 0, H], [-0.38, 0, H]);

  // Baseboards
  const leftBaseboard = isoQuad([0, 0, 0], [0, S, 0], [0, S, 0.45], [0, 0, 0.45]);
  const rightBaseboard = isoQuad([0, 0, 0], [S, 0, 0], [S, 0, 0.45], [0, 0, 0.45]);

  // NYC Window geometry on Back-Left wall (x = 0, y in [2.55..5.45], z in [2.15..5.95])
  const winY1 = 2.55;
  const winY2 = 5.45;
  const winZ1 = 2.15;
  const winZ2 = 5.95;
  const winOuter = isoQuad(
    [0, winY1 - 0.16, winZ1 - 0.16],
    [0, winY2 + 0.16, winZ1 - 0.16],
    [0, winY2 + 0.16, winZ2 + 0.16],
    [0, winY1 - 0.16, winZ2 + 0.16]
  );
  const winGlass = isoQuad([0, winY1, winZ1], [0, winY2, winZ1], [0, winY2, winZ2], [0, winY1, winZ2]);
  const winSillTop = isoQuad(
    [0, winY1 - 0.25, winZ1 - 0.12],
    [0.35, winY1 - 0.25, winZ1 - 0.12],
    [0.35, winY2 + 0.25, winZ1 - 0.12],
    [0, winY2 + 0.25, winZ1 - 0.12]
  );
  const winSillFront = isoQuad(
    [0.35, winY1 - 0.25, winZ1 - 0.12],
    [0.35, winY2 + 0.25, winZ1 - 0.12],
    [0.35, winY2 + 0.25, winZ1 - 0.34],
    [0.35, winY1 - 0.25, winZ1 - 0.34]
  );

  // Stylized NYC exposed brick accent clusters on Left Wall
  const brickClusters: Array<[number, number, number, string]> = [
    [0.8, 5.2, 0.58, "#d97855"],
    [1.45, 5.2, 0.52, "#c86646"],
    [1.1, 4.75, 0.62, "#e08764"],
    [6.1, 6.0, 0.65, "#d87754"],
    [6.85, 6.0, 0.55, "#c66343"],
    [8.7, 5.75, 0.68, "#d87754"],
    [9.5, 5.75, 0.6, "#c66343"],
    [9.1, 5.3, 0.64, "#e38c69"],
    [8.3, 1.8, 0.65, "#d87754"],
    [9.1, 1.8, 0.58, "#c66343"],
    [8.7, 1.35, 0.6, "#e08764"],
    [1.1, 1.5, 0.6, "#d87754"],
    [1.8, 1.5, 0.55, "#c66343"],
  ];

  const planks = Array.from({ length: S }, (_, i) => i + 1);

  // Generous cozy woven center area rug framing the couch + Django (x in [3.0..7.0], y in [3.3..7.7])
  const rugOuter = isoQuad([3.0, 3.3, 0.02], [7.0, 3.3, 0.02], [7.0, 7.7, 0.02], [3.0, 7.7, 0.02]);
  const rugMid = isoQuad([3.35, 3.65, 0.03], [6.65, 3.65, 0.03], [6.65, 7.35, 0.03], [3.35, 7.35, 0.03]);
  const rugInner = isoQuad([3.85, 4.15, 0.04], [6.15, 4.15, 0.04], [6.15, 6.85, 0.04], [3.85, 6.85, 0.04]);

  // Sunbeam / Moonbeam spilling from NYC window onto floor
  const lightBeamPoly = isoQuad(
    [0.05, winY1 + 0.1, 0.03],
    [0.05, winY2 - 0.1, 0.03],
    [5.2, winY2 + 0.4, 0.03],
    [5.2, winY1 + 0.6, 0.03]
  );

  // Wall light switch beside NYC window
  const switchPlate = isoQuad([0, 1.92, 2.35], [0, 2.22, 2.35], [0, 2.22, 2.9], [0, 1.92, 2.9]);
  const switchBtn = iso(0, 2.07, isNight ? 2.56 : 2.68);

  return (
    <g>
      <defs>
        <clipPath id="nyc-window-clip">
          <polygon points={winGlass} />
        </clipPath>

        <linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#48b8f8" />
          <stop offset="65%" stopColor="#9ce0ff" />
          <stop offset="100%" stopColor="#ffecc4" />
        </linearGradient>
        <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121a3a" />
          <stop offset="65%" stopColor="#243163" />
          <stop offset="100%" stopColor="#43477b" />
        </linearGradient>

        <linearGradient id="floor-day" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3c57b" />
          <stop offset="55%" stopColor="#e5ad5e" />
          <stop offset="100%" stopColor="#d69648" />
        </linearGradient>
        <linearGradient id="floor-night" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8d6b4e" />
          <stop offset="55%" stopColor="#755741" />
          <stop offset="100%" stopColor="#5d4435" />
        </linearGradient>

        <linearGradient id="beam-day" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#fff8cc" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#fff8cc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="beam-night" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd97d" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft grounded drop shadow beneath the floating apartment */}
      <ellipse
        cx={800}
        cy={935}
        rx={520}
        ry={58}
        fill={isNight ? "rgba(7, 10, 26, 0.55)" : "rgba(42, 68, 102, 0.16)"}
        style={{ transition: "fill 450ms ease" }}
      />

      {/* Platform Slab Thickness */}
      <polygon
        points={slabLeftPoly}
        fill={isNight ? "#3c334f" : "#9b6b43"}
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
        style={{ transition: "fill 450ms ease" }}
      />
      <polygon
        points={slabRightPoly}
        fill={isNight ? "#2c253d" : "#7c5232"}
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
        style={{ transition: "fill 450ms ease" }}
      />

      {/* Back-Left Exposed Brick Wall */}
      <polygon
        points={leftWallPoly}
        fill={isNight ? "#6f4448" : "#e8946e"}
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
        style={{ transition: "fill 450ms ease" }}
      />
      {brickClusters.map(([by, bz, bw, color], idx) => (
        <polygon
          key={idx}
          points={isoQuad([0, by, bz], [0, by + bw, bz], [0, by + bw, bz + 0.3], [0, by, bz + 0.3])}
          fill={isNight ? "#5a353b" : color}
          stroke={isNight ? "#47272d" : "#b85c3f"}
          strokeWidth={1.3}
          strokeLinejoin="round"
          opacity={0.78}
          style={{ transition: "fill 450ms ease" }}
        />
      ))}

      {/* Back-Right Sunlit Cream Plaster Wall */}
      <polygon
        points={rightWallPoly}
        fill={isNight ? "#4b4b6e" : "#fff2d6"}
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
        style={{ transition: "fill 450ms ease" }}
      />
      {[1.1, 3.6, 6.1].map((wx) => (
        <polygon
          key={wx}
          points={isoQuad([wx, 0, 0.75], [wx + 1.8, 0, 0.75], [wx + 1.8, 0, 2.2], [wx, 0, 2.2])}
          fill="none"
          stroke={isNight ? "rgba(255,255,255,0.12)" : "#e9d3ad"}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      ))}

      {/* Wall Cutaway Thickness Caps */}
      <polygon points={leftWallTopTrim} fill={isNight ? "#5d5a7a" : "#ffffff"} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <polygon points={rightWallTopTrim} fill={isNight ? "#535070" : "#f7efe1"} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <polygon points={cornerCap} fill={isNight ? "#666387" : "#ffffff"} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <polygon points={leftWallEdge} fill={isNight ? "#3d3955" : "#d8c7b2"} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <polygon points={rightWallEdge} fill={isNight ? "#312d46" : "#c7b49e"} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />

      {/* Crisp White Baseboards */}
      <polygon points={leftBaseboard} fill={isNight ? "#767194" : "#fffdf7"} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points={rightBaseboard} fill={isNight ? "#676285" : "#f5ebd9"} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />

      {/* === INTERACTIVE NYC SKYLINE WINDOW (Click to toggle Day / Night!) === */}
      <g
        role="button"
        tabIndex={0}
        aria-label={isNight ? "Switch NYC apartment to daytime" : "Switch NYC apartment to nighttime"}
        className="cursor-pointer outline-none"
        onClick={(e) => {
          e.stopPropagation();
          onToggleNight();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleNight();
          }
        }}
      >
        <polygon points={winOuter} fill="#2e3447" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />

        <g clipPath="url(#nyc-window-clip)">
          <polygon points={winGlass} fill={isNight ? "url(#sky-night)" : "url(#sky-day)"} />

          {!isNight ? (
            <g>
              <circle cx={638} cy={276} r={19} fill="#fff394" opacity={0.95} />
              <motion.g animate={{ x: [0, 14, 0] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}>
                <ellipse cx={560} cy={312} rx={24} ry={11} fill="#ffffff" opacity={0.92} />
                <circle cx={552} cy={305} r={11} fill="#ffffff" opacity={0.92} />
                <circle cx={567} cy={307} r={9} fill="#ffffff" opacity={0.92} />
              </motion.g>
              <motion.g animate={{ x: [0, -10, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}>
                <ellipse cx={622} cy={325} rx={18} ry={8} fill="#ffffff" opacity={0.85} />
                <circle cx={618} cy={320} r={8} fill="#ffffff" opacity={0.85} />
              </motion.g>
            </g>
          ) : (
            <g>
              <circle cx={634} cy={282} r={14} fill="#ffe680" />
              <circle cx={640} cy={278} r={12} fill="#18234c" />
              {[
                [542, 315],
                [565, 298],
                [592, 288],
                [610, 316],
                [555, 340],
                [650, 310],
              ].map(([sx, sy], i) => (
                <motion.circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r={2.2}
                  fill="#fff7b2"
                  animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
                  transition={{ duration: 2.2 + i * 0.35, repeat: Infinity, ease: "easeInOut" }}
                />
              ))}
            </g>
          )}

          {/* Cartoon Manhattan Skyline Silhouette */}
          <g fill={isNight ? "#1c2345" : "#6b8fb3"} stroke={INK} strokeWidth={1.6} strokeLinejoin="round">
            <polygon points="505,455 505,368 538,351 538,440" />
            <polygon points="544,445 544,344 553,339 553,326 560,322 560,305 564,303 564,320 571,317 571,330 580,326 580,430" />
            <polygon points="586,430 586,338 616,323 616,415" />
            <polygon points="620,418 620,348 665,326 665,400" />
            <path d="M 636,340 L 636,324 L 649,318 L 649,334 Z" fill={isNight ? "#503932" : "#b5744a"} />
            <polygon points="634,325 642.5,312 651,319" fill={isNight ? "#3c2a24" : "#8c5332"} />
          </g>

          {isNight ? (
            <g fill="#ffe066" opacity={0.92}>
              {[
                [514, 380],
                [524, 375],
                [514, 396],
                [554, 355],
                [566, 350],
                [554, 372],
                [566, 367],
                [594, 352],
                [604, 347],
                [594, 368],
                [630, 358],
                [642, 352],
                [652, 347],
              ].map(([wx, wy], i) => (
                <rect key={i} x={wx} y={wy} width={5.5} height={7} rx={1} />
              ))}
            </g>
          ) : null}

          <polygon points="530,300 555,288 525,445 505,455" fill="rgba(255,255,255,0.18)" />
          <polygon points="585,274 598,268 568,425 556,431" fill="rgba(255,255,255,0.12)" />
        </g>

        {[3.5, 4.48].map((my) => {
          const p1 = iso(0, my, winZ1);
          const p2 = iso(0, my, winZ2);
          return <line key={my} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#2e3447" strokeWidth={4.5} />;
        })}
        {[3.4, 4.65].map((mz) => {
          const p1 = iso(0, winY1, mz);
          const p2 = iso(0, winY2, mz);
          return <line key={mz} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#2e3447" strokeWidth={4.5} />;
        })}

        <polygon points={winGlass} fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <polygon points={winSillFront} fill={isNight ? "#5d4c5c" : "#d8c3a5"} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <polygon points={winSillTop} fill={isNight ? "#766375" : "#fff8eb"} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />

        {/* Wall Light Switch */}
        <polygon points={switchPlate} fill={isNight ? "#c5c3d6" : "#fffdf7"} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <circle cx={switchBtn.x} cy={switchBtn.y} r={3.5} fill={isNight ? "#fbbf24" : "#38bdf8"} stroke={INK} strokeWidth={1.6} />
      </g>

      {/* === SPACIOUS HONEY-OAK HARDWOOD FLOOR === */}
      <polygon
        points={floorPoly}
        fill={isNight ? "url(#floor-night)" : "url(#floor-day)"}
        stroke={INK}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />

      <g pointerEvents="none" opacity={isNight ? 0.25 : 0.34}>
        {planks.slice(0, -1).map((p) => {
          const a = iso(0, p, 0);
          const b = iso(S, p, 0);
          return (
            <line
              key={p}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={isNight ? "#2a1f2d" : "#9c632b"}
              strokeWidth={1.5}
            />
          );
        })}
        {[
          [3, 1],
          [7, 2],
          [2, 3],
          [8, 4],
          [4, 5],
          [9, 6],
          [3, 7],
          [7, 8],
          [5, 9],
          [2, 10],
        ].map(([px, py], i) => {
          const a = iso(px, py - 1, 0);
          const b = iso(px, py, 0);
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={isNight ? "#2a1f2d" : "#9c632b"}
              strokeWidth={1.3}
            />
          );
        })}
      </g>

      {/* Sunbeam / Moonlight */}
      <polygon
        points={lightBeamPoly}
        fill={isNight ? "url(#beam-night)" : "url(#beam-day)"}
        pointerEvents="none"
        style={{ transition: "fill 450ms ease" }}
      />

      {/* Cozy Woven Center Area Rug (Couch + Django sit right on top!) */}
      <g pointerEvents="none" strokeLinejoin="round">
        <polygon
          points={rugOuter}
          fill={isNight ? "#1f5a66" : "#2799a8"}
          stroke={INK}
          strokeWidth={2.5}
          style={{ transition: "fill 450ms ease" }}
        />
        <polygon
          points={rugMid}
          fill={isNight ? "#a89882" : "#fff5e1"}
          stroke={INK}
          strokeWidth={2}
          style={{ transition: "fill 450ms ease" }}
        />
        <polygon
          points={rugInner}
          fill={isNight ? "#8f4534" : "#eb6b47"}
          stroke={INK}
          strokeWidth={2}
          style={{ transition: "fill 450ms ease" }}
        />
      </g>

      {/* Nighttime Warm Lamp Halos */}
      {isNight ? (
        <g pointerEvents="none">
          <ellipse cx={910} cy={475} rx={155} ry={95} fill="url(#lamp-glow)" />
          <ellipse cx={945} cy={720} rx={125} ry={75} fill="url(#lamp-glow)" opacity={0.7} />
        </g>
      ) : null}
    </g>
  );
}
