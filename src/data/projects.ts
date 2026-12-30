export type ProjectCategory = "Web" | "Mobile" | "Fullstack";

export type ProjectMockup = {
  cover?: string;
  gallery?: string[];
};

export type ProjectLinks = {
  live?: string;
  repo?: string;
};

export type ProjectItem = {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  role: string;
  year: number;
  summary: string;
  challenge: string;
  solution: string[];
  stack: string[];
  mockup: ProjectMockup;
  links: ProjectLinks;
};

export type AdjacentProjects = {
  previous: ProjectItem | null;
  next: ProjectItem | null;
};

export const projects: ProjectItem[] = [
  {
    id: "01",
    slug: "laporpak",
    title: "LaporPAK!",
    category: "Fullstack",
    role: "Frontend & Interactive Map",
    year: 2026,
    summary:
      "Two-way public infrastructure reporting and civic audit platform for Surabaya-Sidoarjo, combining live WebRTC field capture, GPS geofencing, and interactive Leaflet risk mapping.",
    challenge:
      "Conventional civic reporting channels suffered from unverified gallery uploads, opaque agency handoffs, and one-way ticket closures. The platform needed anti-spoofing field verification, real-time spatial visibility, and citizen-backed closure validation.",
    solution: [
      "Built the citizen web interface, custom mascots, and interactive Leaflet infrastructure risk map covering Surabaya-Sidoarjo with live status filters and ticket popups.",
      "Integrated live WebRTC camera capture with GPS geofencing (<=50m) and client-side NSFW screening via TensorFlow.js before submission.",
      "Connected eight municipal agency workspaces with locked SLA timers, two-way citizen re-validation, and a SHA-256 cryptographic audit chain.",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "Leaflet", "Express.js", "Prisma", "Supabase"],
    mockup: {
      cover: "/projects/laporpak.png",
      gallery: ["/projects/laporpak-map.png"],
    },
    links: {
      live: "https://laporpak-techcomfest2027.vercel.app",
      repo: "https://github.com/hayican/laporpak-techcomfest2027",
    },
  },
  {
    id: "02",
    slug: "xpact",
    title: "XPact",
    category: "Fullstack",
    role: "Fullstack Developer",
    year: 2026,
    summary:
      "Gamified quest platform connecting vocational students (SMK) with local SMEs (UMKM) to complete real-world design, web, and video briefs while earning XP and verified portfolios.",
    challenge:
      "Vocational students lacked structured real-world client briefs, while local SMEs struggled to afford digital assets. The platform needed role-separated workflows for students and SMEs, reliable submission tracking, and motivating XP progression.",
    solution: [
      "Built the Next.js App Router frontend and backend API with role-based JWT authentication (jose + bcryptjs) for student and UMKM accounts.",
      "Modeled quests, submissions, reviews, and XP leaderboards in Prisma ORM so approved deliverables automatically convert into student portfolio entries.",
      "Added interactive XP simulation, live demo workspaces, and real-time quest notifications powered by Pusher and Framer Motion.",
    ],
    stack: ["Next.js", "TypeScript", "Prisma", "Tailwind CSS", "Framer Motion", "Pusher", "JWT"],
    mockup: {
      cover: "/projects/xpact.png",
      gallery: ["/projects/xpact-workspace.png"],
    },
    links: {
      live: "https://fictpactcup-fsociety.vercel.app",
      repo: "https://github.com/hayican/FICTPACTCUP-Fsociety",
    },
  },
  {
    id: "03",
    slug: "runway-courier",
    title: "Runway Courier",
    category: "Mobile",
    role: "Mobile Developer",
    year: 2025,
    summary:
      "Cross-platform driver app for a local courier company, handling route assignments, live status updates, and proof of delivery.",
    challenge:
      "Drivers worked in areas with unreliable mobile data, and dispatchers needed accurate order status in real time. The app had to keep working offline without battery-heavy background tracking.",
    solution: [
      "Built an offline-first sync queue in Expo and TypeScript that flushes status changes when connectivity returns.",
      "Batched location updates and ingested them server-side to keep dispatch maps fresh without draining batteries.",
      "Added camera-based proof of delivery, signature capture, and per-stop push notifications.",
    ],
    stack: ["React Native", "Expo", "TypeScript", "SQLite", "TanStack Query", "Push Notifications"],
    mockup: {},
    links: {},
  },
  {
    id: "04",
    slug: "ledgerly",
    title: "Ledgerly",
    category: "Fullstack",
    role: "Fullstack Developer",
    year: 2024,
    summary:
      "Invoicing and payment tracking for freelance studios, with branded invoices, recurring billing, and reconciliation reports.",
    challenge:
      "Freelancers juggled invoices across spreadsheets and payment tools, which made late payments hard to spot. The product needed reliable billing logic and clear reporting without accounting jargon.",
    solution: [
      "Integrated subscription billing and one-time invoices with idempotent webhook handling.",
      "Modeled clients, invoices, and payment events so totals and aging reports stayed consistent.",
      "Built a responsive dashboard with monthly revenue trends and automatic payment reminders.",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Stripe", "Redis", "Tailwind CSS"],
    mockup: {},
    links: {},
  },
  {
    id: "05",
    slug: "fieldnote",
    title: "Fieldnote",
    category: "Mobile",
    role: "Mobile Developer",
    year: 2024,
    summary:
      "Offline-first site inspection app for property managers, replacing paper checklists with structured reports and photo evidence.",
    challenge:
      "Inspectors worked in basements and new builds with no connectivity, then retyped notes back at the office. The app needed dependable offline storage and clean report export.",
    solution: [
      "Designed local-first data storage with conflict-aware sync between mobile devices and the web dashboard.",
      "Built configurable inspection templates with photo attachments, severity flags, and conditional sections.",
      "Generated shareable PDF reports from completed inspections without a server round trip.",
    ],
    stack: ["React Native", "Expo", "TypeScript", "WatermelonDB", "PDFKit"],
    mockup: {},
    links: {},
  },
  {
    id: "06",
    slug: "forma-design-system",
    title: "Forma Design System",
    category: "Web",
    role: "Frontend Engineer",
    year: 2024,
    summary:
      "Documented React component library and design token pipeline shared across four product teams.",
    challenge:
      "Four product teams maintained separate button, form, and table implementations, which produced inconsistent accessibility and duplicated maintenance. The system had to be adoptable incrementally.",
    solution: [
      "Defined semantic design tokens and shipped accessible React components with keyboard and screen-reader behavior built in.",
      "Created a documentation site with live examples, API tables, and copy-ready code snippets.",
      "Set up automated visual regression testing and released versioned packages through CI.",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "Radix UI", "Storybook", "Playwright"],
    mockup: {},
    links: {},
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((project) => project.slug === slug);
}

// Wraps around, so the last project points back to the first.
export function getAdjacentProjects(slug: string): AdjacentProjects {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: projects[(index - 1 + projects.length) % projects.length],
    next: projects[(index + 1) % projects.length],
  };
}
