"use client";

import React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  education,
  intelligenceFactory,
  ROOM_ITEM_MAP,
  starterBookshelf,
  type RoomItemId,
} from "@/content/apartment";
import { headlineStats, images, personal, projects, site, type Project } from "@/content/site";
import { CopyEmail } from "@/components/CopyEmail";
import { useSpotifyListening } from "@/components/spotify/SpotifyListeningProvider";

type ItemPreviewModalProps = {
  itemId: RoomItemId | null;
  treatCount: number;
  onClose: () => void;
  onTossTreat: () => void;
  onOpenClassic: () => void;
};

export function ItemPreviewModal({
  itemId,
  treatCount,
  onClose,
  onTossTreat,
  onOpenClassic,
}: ItemPreviewModalProps) {
  const meta = itemId ? ROOM_ITEM_MAP[itemId] : null;

  return (
    <AnimatePresence>
      {itemId && meta ? (
        <motion.div
          key="modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18122b]/45 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-[2px] sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            key={itemId}
            role="dialog"
            aria-modal="true"
            aria-labelledby="room-modal-title"
            className={`cp-window relative flex max-h-[72dvh] w-full flex-col overflow-hidden rounded-[24px] border-[3px] border-[#261E35] bg-[#fffdf7] text-[#261E35] select-text shadow-[0_14px_0_rgba(38,30,53,0.18),0_26px_50px_rgba(24,18,43,0.35)] sm:max-h-[84dvh] sm:rounded-[28px] ${
              itemId === "laptop" || itemId === "bookshelf" ? "max-w-2xl" : "max-w-xl"
            }`}
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            {/* Glossy 2007 Flash Dialog Header */}
            <div
              className="relative flex shrink-0 items-center justify-between gap-2.5 border-b-[3px] border-[#261E35] px-4 py-3 text-white sm:gap-3 sm:px-5 sm:py-4"
              style={{
                background: `linear-gradient(180deg, ${meta.accent} 0%, color-mix(in srgb, ${meta.accent} 80%, #1b1429) 100%)`,
              }}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-2 top-1 h-4 rounded-full bg-white/25"
              />
              <div className="relative z-10 min-w-0">
                <span className="inline-block rounded-full border-2 border-[#261E35]/80 bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#261E35] sm:px-2.5 sm:text-[11px]">
                  {meta.badge}
                </span>
                <h2
                  id="room-modal-title"
                  className="mt-0.5 truncate text-xl font-bold tracking-tight drop-shadow-[0_2px_0_rgba(38,30,53,0.45)] sm:mt-1 sm:text-2xl"
                  style={{ fontFamily: "var(--font-display), sans-serif" }}
                >
                  {meta.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close item panel"
                className="relative z-10 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[#261E35] bg-[#fff5eb] text-base font-extrabold text-[#261E35] shadow-[0_3px_0_#261E35] transition hover:bg-[#ffe4cc] active:translate-y-0.5 active:shadow-none sm:h-10 sm:w-10 sm:text-lg"
              >
                ✕
              </button>
            </div>

            {/* Smooth Touch-Scrollable Body (min-h-0 flex-1 ensures reliable scrolling on mobile Safari/Chrome) */}
            <div
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-4 py-4 sm:px-6 sm:py-6"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <p className="text-[13px] font-medium leading-snug text-[#544c63] sm:text-sm">{meta.tagline}</p>

              <div className="mt-4 sm:mt-5">
                {itemId === "music" ? <MusicContent /> : null}
                {itemId === "robot" ? <RobotContent /> : null}
                {itemId === "storybookyou" ? (
                  <StorybookContent onOpenClassic={onOpenClassic} />
                ) : null}
                {itemId === "writing" ? <WritingContent /> : null}
                {itemId === "laptop" ? <LaptopContent /> : null}
                {itemId === "bookshelf" ? <BookshelfContent /> : null}
                {itemId === "django" ? (
                  <DjangoContent treatCount={treatCount} onTossTreat={onTossTreat} />
                ) : null}
                {itemId === "barcart" ? <BarCartContent /> : null}
                {itemId === "travel" ? <TravelContent /> : null}
                {itemId === "uva" ? <UvaContent /> : null}
                {itemId === "door" ? (
                  <DoorContent onOpenClassic={onOpenClassic} />
                ) : null}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function MusicContent() {
  const { data, loading, refreshing } = useSpotifyListening();
  const tracks = data?.tracks ?? [];
  const artist = data?.topArtist;
  const showSkeleton = loading && (!data || data.source === "fallback");

  const artistInner = (
    <div className="flex items-center gap-3">
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-[#261E35] bg-[#e0e7ff]">
        {artist?.imageUrl ? (
          <Image src={artist.imageUrl} alt="" fill className="object-cover" sizes="56px" />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center text-xl ${showSkeleton ? "animate-pulse bg-[#c7d2fe]" : "bg-[#c7d2fe]"}`}
            aria-hidden
          >
            🎤
          </div>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#4f46e5]">Top artist this week</p>
        <p
          className={`truncate text-lg font-bold text-[#261E35] ${showSkeleton ? "animate-pulse text-transparent bg-[#c7d2fe] rounded" : ""}`}
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          {showSkeleton ? "████████" : (artist?.name ?? "—")}
        </p>
        {refreshing ? (
          <p className="text-[11px] font-medium text-[#6366f1]">Syncing with Spotify…</p>
        ) : data?.fetchedAt && data.source === "spotify" ? (
          <p className="text-[11px] text-[#615870]">
            Updated {new Date(data.fetchedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          </p>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl border-2 border-[#261E35] bg-[#eef2ff] px-4 py-3 shadow-[0_3px_0_#261E35]">
        {artist?.spotifyUrl && !showSkeleton ? (
          <a href={artist.spotifyUrl} target="_blank" rel="noopener noreferrer" className="block transition hover:opacity-90">
            {artistInner}
          </a>
        ) : (
          artistInner
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border-[2.5px] border-[#261E35] bg-white shadow-[0_4px_0_#261E35]">
        <div className="flex items-center justify-between border-b-2 border-[#261E35] bg-[#e0e7ff] px-4 py-2.5">
          <span
            className="text-xs font-bold uppercase tracking-wider text-[#312e81]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            What I&apos;m listening to this week
          </span>
          <span className="text-[11px] font-bold text-[#4f46e5]">Top 5</span>
        </div>

        <ol className="divide-y divide-[#ece8f2]">
          {tracks.map((song) => {
            const row = (
              <>
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#261E35] bg-[#6366f1] text-xs font-bold text-white"
                    style={{ fontFamily: "var(--font-display), sans-serif" }}
                  >
                    {song.rank}
                  </span>
                  {song.albumArtUrl ? (
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md border border-[#261E35]/40">
                      <Image src={song.albumArtUrl} alt="" fill className="object-cover" sizes="36px" />
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-bold text-[#261E35] ${showSkeleton ? "animate-pulse rounded bg-[#e8e4f8] text-transparent" : ""}`}
                    >
                      {song.title}
                    </p>
                    <p className={`truncate text-xs text-[#615870] ${showSkeleton ? "animate-pulse" : ""}`}>
                      {showSkeleton ? "···" : song.artist}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs font-semibold text-[#6366f1]">{song.duration}</span>
              </>
            );

            const className =
              "flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-[#f5f3ff]";

            return (
              <li key={song.rank}>
                {song.spotifyUrl && !showSkeleton ? (
                  <a
                    href={song.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={className}
                  >
                    {row}
                  </a>
                ) : (
                  <div className={className}>{row}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function RobotContent() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#261E35] bg-[#d9f7f5] px-4 py-3">
        <div>
          <p className="text-sm font-bold text-[#261E35]">{intelligenceFactory.role}</p>
          <p className="text-xs text-[#3b525c]">
            {intelligenceFactory.company} · {intelligenceFactory.location}
          </p>
        </div>
        <span className="rounded-full border-2 border-[#261E35] bg-white px-3 py-1 text-xs font-bold">
          {intelligenceFactory.period}
        </span>
      </div>
      <ul className="space-y-2.5">
        {intelligenceFactory.highlights.map((h) => (
          <li
            key={h.label}
            className="rounded-2xl border-2 border-[#e7dfd1] bg-white p-3.5 text-sm leading-relaxed text-[#3e374a]"
          >
            <span className="font-bold text-[#261E35]">{h.label}: </span>
            {h.detail}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StorybookContent({ onOpenClassic }: { onOpenClassic: () => void }) {
  const featuredCovers = [
    {
      slug: "diwali",
      template: "/books/diwali/template.webp",
      swap: "/books/diwali/swap.webp",
      title: "Diwali (~$40K)",
    },
    {
      slug: "dino-mac-mission",
      template: "/books/dino-mac-mission/template.webp",
      swap: "/books/dino-mac-mission/swap.webp",
      title: "Mac 'n Cheese",
    },
    {
      slug: "princess-quest",
      template: "/books/princess-quest/template.webp",
      swap: "/books/princess-quest/swap.webp",
      title: "Royal Night",
    },
    {
      slug: "big-hands",
      template: "/books/big-hands/template.webp",
      swap: "/books/big-hands/swap.webp",
      title: "Big Hands",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2.5">
        {headlineStats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border-2 border-[#261E35] bg-[#ffe6dc] px-3 py-3 text-center shadow-[0_3px_0_#261E35]"
          >
            <p
              className="text-xl font-bold text-[#261E35] sm:text-2xl"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              {s.prefix}
              {s.value.toLocaleString()}
              {s.suffix}
            </p>
            <p className="text-[11px] font-semibold text-[#6b463b]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Real StorybookYou Book Covers Strip */}
      <div className="grid grid-cols-4 gap-2">
        {featuredCovers.map((book, i) => (
          <div
            key={book.slug}
            className="overflow-hidden rounded-xl border-2 border-[#261E35] bg-[#f4ead8] shadow-[0_3px_0_#261E35]"
          >
            <div className="relative aspect-square">
              <Image
                src={book.template}
                alt={`${book.title}, blank template`}
                fill
                className="object-cover"
                sizes="120px"
              />
              <Image
                src={book.swap}
                alt={`${book.title}, personalized cover`}
                fill
                className="book-swap book-swap--4s object-cover"
                sizes="120px"
                style={{ ["--i" as string]: i }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="text-sm leading-relaxed text-[#3e374a]">
        Built solo in 14 months (Aug 2025 – Nov 2026): Next.js storefront, Firebase backend, Stripe, print APIs
        (Gelato & Prodigi), and a multimodal Gemini + OpenAI pipeline. The Diwali storybook drove ~$40K in 6 weeks, and an
        internal FastAPI/Cloud Run review tool cut pre-print QA from 10 minutes to 90 seconds.
      </p>

      <button
        type="button"
        onClick={onOpenClassic}
        className="w-full cursor-pointer rounded-2xl border-[2.5px] border-[#261E35] bg-[#e85d35] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_#261E35] transition hover:brightness-105 active:translate-y-0.5 active:shadow-none"
      >
        View full Stripe charts & 6-chapter story in Classic View →
      </button>
    </div>
  );
}

function WritingContent() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-[2.5px] border-[#261E35] bg-[#fbf4e4] p-4 shadow-[0_4px_0_#261E35]">
        <div className="border-y-2 border-[#261E35] py-1.5 text-center">
          <p
            className="text-xl font-bold tracking-wider uppercase text-[#261E35]"
            style={{ fontFamily: "var(--font-serif), serif" }}
          >
            The Adler Times
          </p>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6d6352]">
            NYC Edition · Pinned Essay · {site.substack.pinnedDate}
          </p>
        </div>

        <h3 className="mt-4 font-serif text-2xl font-semibold text-[#261E35]">{site.substack.pinnedTitle}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4f463c]">{site.substack.pinnedDek}</p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={site.substack.pinnedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#261E35] bg-[#2e7d5b] px-4 py-2 text-xs font-bold text-white shadow-[0_3px_0_#261E35] transition hover:brightness-110"
          >
            Read on Substack →
          </a>
          <a
            href={site.substack.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#261E35] bg-white px-4 py-2 text-xs font-bold text-[#261E35] shadow-[0_3px_0_#261E35] transition hover:bg-[#f4efe3]"
          >
            All essays
          </a>
        </div>
      </div>
    </div>
  );
}

const PROJECT_TONE_BG: Record<Project["tone"], string> = {
  accent: "#e85d35",
  sage: "#4d7c66",
  sand: "#e7decb",
  ink: "#231c33",
};

function ProjectPreviewTile({ p }: { p: Project }) {
  const primaryHref = p.live ?? p.video ?? p.href;

  return (
    <a
      href={primaryHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${p.name}`}
      className="group relative block aspect-[16/10] w-full overflow-hidden border-b-2 border-[#261E35]"
      style={{ backgroundColor: PROJECT_TONE_BG[p.tone] }}
    >
      {p.image ? (
        <div className="flex h-full w-full flex-col p-2.5 pb-0">
          <div className="flex h-full w-full flex-col overflow-hidden rounded-t-lg border-2 border-b-0 border-[#261E35] bg-[#1f1b16] shadow-[0_6px_16px_rgba(24,18,43,0.35)] transition-transform duration-300 group-hover:-translate-y-0.5">
            {p.video ? null : (
              <div className="flex h-3.5 shrink-0 items-center gap-1 border-b border-white/10 bg-[#2a2622] px-2" aria-hidden>
                <span className="h-1.5 w-1.5 rounded-full bg-[#f87171]/80" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#fbbf24]/80" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]/80" />
              </div>
            )}
            <div className="relative flex-1 bg-[#1f1b16]">
              <Image
                src={p.image}
                alt={`${p.name} screenshot`}
                fill
                className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                sizes="(max-width: 640px) 100vw, 320px"
              />
              {p.video ? (
                <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#261E35] bg-[#261E35]/85 text-white shadow-[0_3px_0_#261E35] transition group-hover:scale-110 group-hover:bg-[#e85d35]">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current" aria-hidden>
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        /* Illustrated tile for MyJarvis: incoming morning briefing phone call */
        <div className="flex h-full w-full items-end justify-center px-4 pt-3">
          <div className="flex w-36 flex-col items-center rounded-t-[18px] border-2 border-b-0 border-white/20 bg-[#2f2940] px-3 pb-3 pt-3 text-center text-[#fffdf7] shadow-[0_8px_20px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-1">
            <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-white/55">Incoming call</p>
            <div className="relative mt-2 h-8 w-8">
              <span className="call-ring absolute inset-0 rounded-full bg-[#4d7c66]/70" />
              <span className="call-ring absolute inset-0 rounded-full bg-[#4d7c66]/70 [animation-delay:1s]" />
              <span className="relative flex h-full w-full items-center justify-center rounded-full border border-white/20 bg-[#4d7c66] font-serif text-sm font-bold">
                J
              </span>
            </div>
            <p className="mt-1.5 font-serif text-sm font-semibold leading-none">Jarvis</p>
            <p className="mt-1 text-[9px] text-white/65">7:00 AM briefing</p>
            <div className="mt-2 flex gap-4" aria-hidden>
              <span className="h-3.5 w-3.5 rounded-full bg-[#e85d35]" />
              <span className="h-3.5 w-3.5 rounded-full bg-[#22c55e]" />
            </div>
          </div>
        </div>
      )}
    </a>
  );
}

function LaptopContent() {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2">
      {projects.map((p) => (
        <article
          key={p.name}
          className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#261E35] bg-white shadow-[0_4px_0_#261E35]"
        >
          <ProjectPreviewTile p={p} />
          <div className="flex flex-1 flex-col justify-between p-3.5">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#261E35]">{p.name}</h3>
                <span className="shrink-0 rounded-full bg-[#f3efe6] px-2 py-0.5 text-[10px] font-bold text-[#6e667c]">
                  {p.date}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4e465c]">{p.why}</p>
            </div>
            <div className="mt-3 space-y-2.5 border-t border-[#ece6db] pt-2.5">
              <div className="flex flex-wrap gap-1">
                {p.stack.split(" · ").map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#dfd8ca] bg-[#faf7f0] px-2 py-0.5 text-[10px] font-semibold text-[#5b5369]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                {p.live ? (
                  <a
                    href={p.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border-[1.5px] border-[#261E35] bg-[#e0e9ff] px-2.5 py-0.5 text-[11px] text-[#2647b5] transition hover:bg-[#cddcff]"
                  >
                    Live ↗
                  </a>
                ) : null}
                {p.video ? (
                  <a
                    href={p.video}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border-[1.5px] border-[#261E35] bg-[#ffe6dc] px-2.5 py-0.5 text-[11px] text-[#b43c19] transition hover:bg-[#ffd5c4]"
                  >
                    Watch Demo ↗
                  </a>
                ) : null}
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border-[1.5px] border-[#261E35] bg-[#fffdf7] px-2.5 py-0.5 text-[11px] text-[#261E35] transition hover:bg-[#f2ece0]"
                >
                  GitHub ↗
                </a>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function BookshelfContent() {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5">
      {starterBookshelf.map((b) => (
        <div
          key={b.title}
          className="group flex flex-col overflow-hidden rounded-2xl border-2 border-[#261E35] bg-white p-2 shadow-[0_3px_0_#261E35] transition-transform duration-200 hover:-translate-y-0.5 sm:p-2.5 sm:shadow-[0_4px_0_#261E35]"
        >
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border-2 border-[#261E35] bg-[#f4ead8]">
            <Image
              src={b.cover}
              alt={`${b.title} by ${b.author} book cover`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 42vw, 190px"
            />
            {/* Subtle physical book-spine crease highlight */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 via-white/15 to-transparent"
            />
          </div>
          <div className="mt-2 px-0.5 sm:mt-2.5">
            <p className="line-clamp-2 text-xs font-bold leading-snug text-[#261E35]">{b.title}</p>
            <p className="mt-0.5 truncate text-[11px] font-medium text-[#615870]">{b.author}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function DjangoContent({
  treatCount,
  onTossTreat,
}: {
  treatCount: number;
  onTossTreat: () => void;
}) {
  const djangoPhoto = personal.find((p) => p.label === "Dog-lover");
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_1.1fr]">
        {djangoPhoto ? (
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[210px] overflow-hidden rounded-2xl border-[2.5px] border-[#261E35] bg-[#f4ead8] shadow-[0_4px_0_#261E35] sm:max-w-none">
            <Image
              src={djangoPhoto.src}
              alt="Jake and Django"
              fill
              className="object-cover"
              sizes="240px"
            />
          </div>
        ) : null}

        <div className="flex flex-col justify-between space-y-3">
          <div className="space-y-2.5 rounded-2xl border-2 border-[#261E35] bg-[#ffebd8] p-3.5">
            <p
              className="text-xs font-bold uppercase tracking-wider text-[#8c3f14]"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              Webkinz Pet Stats
            </p>
            {[
              { label: "Happiness", pct: 100, color: "#22c55e" },
              { label: "Good Boy", pct: 100, color: "#38bdf8" },
              { label: "Treats Given", pct: Math.min(100, 35 + treatCount * 15), color: "#f59e0b" },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-[11px] font-bold text-[#261E35]">
                  <span>{bar.label}</span>
                  <span>{bar.label === "Treats Given" ? `${treatCount} 🦴` : `${bar.pct}%`}</span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-[#261E35] bg-white">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onTossTreat}
            className="w-full cursor-pointer rounded-2xl border-[2.5px] border-[#261E35] bg-[#fbbf24] px-4 py-3 text-sm font-bold text-[#261E35] shadow-[0_4px_0_#261E35] transition hover:bg-[#fcd34d] active:translate-y-0.5 active:shadow-none"
          >
            🦴 Toss Django a Treat!
          </button>
        </div>
      </div>
    </div>
  );
}

function BarCartContent() {
  const barPhoto = personal.find((p) => p.label === "Bartender");
  return (
    <div className="grid gap-4 sm:grid-cols-[0.95fr_1.15fr] sm:items-center">
      {barPhoto ? (
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[200px] overflow-hidden rounded-2xl border-[2.5px] border-[#261E35] bg-[#f4ead8] shadow-[0_4px_0_#261E35] sm:max-w-none">
          <Image
            src={barPhoto.src}
            alt="Jake bartending"
            fill
            className="object-cover"
            style={{ objectPosition: barPhoto.objectPosition }}
            sizes="240px"
          />
        </div>
      ) : null}
      <div className="space-y-3">
        <h3
          className="text-lg font-bold text-[#261E35] sm:text-xl"
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          Customer-first, learned behind the bar.
        </h3>
        <p className="text-sm leading-relaxed text-[#463f54]">
          Before building AI software and pitching enterprise robotics pilots, bartending taught me how to read a room
          fast, handle chaos calmly, and make every guest feel taken care of.
        </p>
      </div>
    </div>
  );
}

function TravelContent() {
  const travel = personal.find((p) => p.label === "Traveler");
  const scuba = personal.find((p) => p.label === "Scuba");
  return (
    <div className="grid grid-cols-2 gap-3.5">
      {[travel, scuba].filter(Boolean).map((p) =>
        p ? (
          <div key={p.label} className="overflow-hidden rounded-2xl border-2 border-[#261E35] bg-white shadow-[0_3px_0_#261E35]">
            <div className="relative aspect-[4/4.2] bg-[#ece4d3]">
              <Image
                src={p.src}
                alt={p.label}
                fill
                className="object-cover"
                style={p.objectPosition ? { objectPosition: p.objectPosition } : undefined}
                sizes="240px"
              />
            </div>
            <div className="p-3">
              <p className="text-xs font-bold text-[#261E35]">{p.label}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#595169]">{p.caption}</p>
            </div>
          </div>
        ) : null
      )}
    </div>
  );
}

function UvaContent() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-[2.5px] border-[#261E35] bg-[#232d4b] p-5 text-white shadow-[0_5px_0_#f97316]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            className="text-xl font-bold text-[#fb923c]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            {education.school}
          </h3>
          <span className="rounded-full border-2 border-white/25 bg-[#f97316] px-3 py-0.5 text-xs font-bold text-white">
            {education.honors}
          </span>
        </div>
        <p className="mt-1.5 text-sm font-semibold text-white/95">{education.degree}</p>
        <p className="text-xs text-white/70">
          {education.location} · {education.period}
        </p>
      </div>

      <div className="rounded-2xl border-2 border-[#261E35] bg-[#ffedd5] p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9a3412]">Darden Incubator Highlight</p>
        <p className="mt-1 text-sm leading-relaxed text-[#431407]">{education.note}</p>
      </div>

      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border-2 border-[#261E35] bg-[#ece4d3]">
        <Image
          src={images.founder.pitch}
          alt="UVA TomTom pitch night"
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, 520px"
        />
      </div>
    </div>
  );
}

function DoorContent({ onOpenClassic }: { onOpenClassic: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={`mailto:${site.email}`}
          className="rounded-full border-2 border-[#261E35] bg-[#28666e] px-4 py-2 text-xs font-bold text-white shadow-[0_3px_0_#261E35] transition hover:brightness-110"
        >
          {site.email}
        </a>
        <div className="rounded-full bg-[#261E35] text-white">
          <CopyEmail email={site.email} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: "LinkedIn", href: site.linkedin },
          { label: "GitHub", href: site.github },
          { label: "PDF Resume", href: site.resume },
        ].map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border-2 border-[#261E35] bg-white px-3 py-3 text-center text-xs font-bold text-[#261E35] shadow-[0_3px_0_#261E35] transition hover:bg-[#dbf0f2]"
          >
            {link.label} ↗
          </a>
        ))}
      </div>

      <button
        type="button"
        onClick={onOpenClassic}
        className="w-full cursor-pointer rounded-2xl border-2 border-[#261E35] bg-[#fff5e1] px-4 py-3 text-xs font-bold text-[#261E35] shadow-[0_3px_0_#261E35] transition hover:bg-[#fde8c3]"
      >
        Switch to Traditional Resume & Full Portfolio View →
      </button>
    </div>
  );
}
