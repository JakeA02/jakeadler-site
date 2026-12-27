export type RoomItemId =
  | "music"
  | "robot"
  | "storybookyou"
  | "writing"
  | "laptop"
  | "bookshelf"
  | "django"
  | "barcart"
  | "travel"
  | "uva"
  | "door";

export type RoomItemMeta = {
  id: RoomItemId;
  title: string;
  shortLabel: string;
  badge: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  /** SVG viewport coordinates (0..1600, 0..1000) for floating labels & mobile hotspots */
  anchor: { x: number; y: number };
  /** Horizontal center ratio (0..1) used to smoothly pan the room on mobile */
  panRatio: number;
};

export const ROOM_ITEMS: RoomItemMeta[] = [
  {
    id: "music",
    title: "Now Listening",
    shortLabel: "Music",
    badge: "Spotify",
    tagline: "What I'm listening to this week — top 5 tracks and #1 artist, refreshed every 7 days.",
    accent: "#6366f1",
    accentSoft: "#e0e7ff",
    anchor: { x: 740, y: 545 },
    panRatio: 0.46,
  },
  {
    id: "robot",
    title: "Intelligence Factory (YC '26)",
    shortLabel: "Robot",
    badge: "Current Role",
    tagline: "GTM Engineering Intern — robotic manipulation for manufacturing & logistics.",
    accent: "#0ea5a4",
    accentSoft: "#d9f7f5",
    anchor: { x: 645, y: 385 },
    panRatio: 0.39,
  },
  {
    id: "storybookyou",
    title: "StorybookYou",
    shortLabel: "StorybookYou",
    badge: "Founder · $70K+",
    tagline: "Personalized AI children's books — 1,700+ books printed for 1,300+ families.",
    accent: "#e85d35",
    accentSoft: "#ffe6dc",
    anchor: { x: 430, y: 345 },
    panRatio: 0.25,
  },
  {
    id: "writing",
    title: "The Adler Times",
    shortLabel: "Writings",
    badge: "Substack",
    tagline: "Essays on AI, entrepreneurship, and what I think about when I'm not building.",
    accent: "#2e7d5b",
    accentSoft: "#dcf5e8",
    anchor: { x: 925, y: 345 },
    panRatio: 0.58,
  },
  {
    id: "laptop",
    title: "Side Projects",
    shortLabel: "Projects",
    badge: "6 Builds",
    tagline: "Weather-driven gas forecasts, pixel stock tickers, AI callers, and Chrome try-on.",
    accent: "#3b6ef5",
    accentSoft: "#e0e9ff",
    anchor: { x: 945, y: 630 },
    panRatio: 0.62,
  },
  {
    id: "bookshelf",
    title: "Favorite Books",
    shortLabel: "Bookshelf",
    badge: "Reading List",
    tagline: "A curated shelf of books that shaped how I build, sell, and think.",
    accent: "#c97a16",
    accentSoft: "#fff0d6",
    anchor: { x: 765, y: 255 },
    panRatio: 0.48,
  },
  {
    id: "django",
    title: "Django",
    shortLabel: "Django",
    badge: "Good Boy · 100%",
    tagline: "Apartment roommate, chief morale officer, and certified treat enthusiast.",
    accent: "#d96b27",
    accentSoft: "#ffebd8",
    anchor: { x: 760, y: 690 },
    panRatio: 0.48,
  },
  {
    id: "barcart",
    title: "The Bar Cart",
    shortLabel: "Bar Cart",
    badge: "Bartending",
    tagline: "Bartending taught me speed, hospitality, and how to be truly customer-first.",
    accent: "#b5528c",
    accentSoft: "#fce3f2",
    anchor: { x: 1085, y: 420 },
    panRatio: 0.72,
  },
  {
    id: "travel",
    title: "Travel & Scuba",
    shortLabel: "Travel",
    badge: "Offline Life",
    tagline: "South America with limited Spanish, and scuba diving — my favorite activity on Earth.",
    accent: "#1d82c4",
    accentSoft: "#ddf0fc",
    anchor: { x: 385, y: 575 },
    panRatio: 0.22,
  },
  {
    id: "uva",
    title: "University of Virginia",
    shortLabel: "UVA",
    badge: "Echols Scholar",
    tagline: "B.A. in Computer Science (2021–2025) & UVA Darden Incubator $10K Grant.",
    accent: "#f97316",
    accentSoft: "#ffedd5",
    anchor: { x: 315, y: 420 },
    panRatio: 0.16,
  },
  {
    id: "door",
    title: "Say Hello & Resume",
    shortLabel: "Contact",
    badge: "NYC · Open Door",
    tagline: "Drop a note, grab my resume, or find me on GitHub and LinkedIn.",
    accent: "#28666e",
    accentSoft: "#dbf0f2",
    anchor: { x: 1275, y: 420 },
    panRatio: 0.85,
  },
];

export const ROOM_ITEM_MAP: Record<RoomItemId, RoomItemMeta> = Object.fromEntries(
  ROOM_ITEMS.map((item) => [item.id, item])
) as Record<RoomItemId, RoomItemMeta>;

export const intelligenceFactory = {
  role: "GTM Engineering Intern",
  company: "Intelligence Factory (YC '26)",
  location: "New York City",
  period: "November 2026 – Present",
  summary: "Robotic manipulation solutions for manufacturing and logistics.",
  highlights: [
    {
      label: "Pilot Sourcing",
      detail:
        "Sourced 2 pilot opportunities in the first 4 weeks (office supply distribution & cold storage); led a solo site visit to assess operations and begin scoping a robotics solution.",
    },
    {
      label: "Enterprise Pilot Support",
      detail:
        "Modeled deployment economics, wrote pilot materials, and helped produce demo videos for active pilots with Fortune 500 and other enterprise companies.",
    },
    {
      label: "Outbound & Events",
      detail:
        "Lead outbound prospecting, CRM, and planning for CES and NRF; launched and run the company's X account.",
    },
    {
      label: "Data Partnerships",
      detail:
        "Built relationships with prospective AI data buyers, including frontier labs, and helped draft and review sales contracts.",
    },
  ],
};

export const education = {
  school: "The University of Virginia",
  honors: "Echols Scholar",
  degree: "B.A. in Computer Science · 3.61 GPA",
  location: "Charlottesville, VA",
  period: "August 2021 – May 2025",
  note: "Pitched ~150 attendees at the UVA Darden Incubator and secured a $10K grant for StorybookYou.",
};

export const resumeSkills = [
  {
    group: "AI",
    items: "OpenAI & Gemini APIs (image generation/edits, batch), multimodal pipelines, prompt engineering, Cursor, Antigravity",
  },
  {
    group: "Engineering",
    items: "Python, TypeScript, JavaScript, React, Next.js, FastAPI, HTML/CSS",
  },
  {
    group: "Cloud & Infra",
    items: "Firebase (Firestore, Functions), Google Cloud Run, Docker, AWS",
  },
  {
    group: "Growth",
    items: "Meta Ads Manager, Google Ads, conversion tracking, email lifecycle",
  },
];

export const starterBookshelf = [
  {
    title: "The Art of Racing in the Rain",
    author: "Garth Stein",
    color: "#e85d35",
    note: "Garth Stein",
    cover: "/images/favorite-books/art-of-racing.webp",
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    color: "#0ea5a4",
    note: "Morgan Housel",
    cover: "/images/favorite-books/psychology-of-money.webp",
  },
  {
    title: "Family Happiness",
    author: "Leo Tolstoy",
    color: "#3b6ef5",
    note: "Leo Tolstoy",
    cover: "/images/favorite-books/family-happiness.webp",
  },
  {
    title: "When Breath Becomes Air",
    author: "Paul Kalanithi",
    color: "#c97a16",
    note: "Paul Kalanithi",
    cover: "/images/favorite-books/when-breath-becomes-air.webp",
  },
  {
    title: "Dune",
    author: "Frank Herbert",
    color: "#6366f1",
    note: "Frank Herbert",
    cover: "/images/favorite-books/dune.webp",
  },
  {
    title: "Elon Musk",
    author: "Walter Isaacson",
    color: "#261E35",
    note: "Walter Isaacson",
    cover: "/images/favorite-books/elon-musk.webp",
  },
  {
    title: "Stories of Your Life and Others",
    author: "Ted Chiang",
    color: "#1d82c4",
    note: "Ted Chiang",
    cover: "/images/favorite-books/stories-of-your-life.webp",
  },
  {
    title: "Careless People",
    author: "Sarah Wynn-Williams",
    color: "#2563eb",
    note: "Sarah Wynn-Williams",
    cover: "/images/favorite-books/careless-people.webp",
  },
  {
    title: "World Without End",
    author: "Ken Follett",
    color: "#9a3412",
    note: "Ken Follett",
    cover: "/images/favorite-books/world-without-end.webp",
  },
  {
    title: "The Situation Room",
    author: "George Stephanopoulos",
    color: "#b91c1c",
    note: "George Stephanopoulos",
    cover: "/images/favorite-books/the-situation-room.webp",
  },
];

/** Starter placeholder list until Jake sends over his Top 5 songs in Part 2. */
export const starterTopSongs = [
  { rank: 1, title: "Song #1 — Your All-Time Repeat", artist: "Add in Part 2", duration: "3:42" },
  { rank: 2, title: "Song #2 — Late-Night Builder Anthem", artist: "Add in Part 2", duration: "4:08" },
  { rank: 3, title: "Song #3 — Walking Through NYC", artist: "Add in Part 2", duration: "3:19" },
  { rank: 4, title: "Song #4 — Road Trip Classic", artist: "Add in Part 2", duration: "3:55" },
  { rank: 5, title: "Song #5 — Deep Focus Track", artist: "Add in Part 2", duration: "4:21" },
];
