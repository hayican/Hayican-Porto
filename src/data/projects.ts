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
    slug: "atlas-inventory",
    title: "Atlas Inventory",
    category: "Fullstack",
    role: "Fullstack Developer",
    year: 2026,
    summary:
      "Multi-tenant inventory and order management for small distributors, replacing spreadsheet workflows with one shared operational system.",
    challenge:
      "Distributors tracked stock across spreadsheets and chat threads, so counts drifted and orders were duplicated. The system needed strict tenant isolation, atomic stock movements, and a UI operators could learn in one shift.",
    solution: [
      "Modeled tenants, warehouses, and stock movements in PostgreSQL with tenant-scoped queries and transactional writes.",
      "Built a Next.js operations dashboard with typed server actions, optimistic updates, and server-side pagination.",
      "Added role-based access, barcode scanning for stock adjustments, and CSV import/export for onboarding.",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS", "Auth.js"],
    mockup: {},
    links: {},
  },
  {
    id: "02",
    slug: "kinetik-type-specimen",
    title: "Kinetik Type Specimen",
    category: "Web",
    role: "Frontend Engineer",
    year: 2025,
    summary:
      "Interactive type specimen site for an independent foundry, built around a real-time WebGL glyph viewer.",
    challenge:
      "Static specimen pages could not show how a typeface behaves in motion. The foundry wanted a fast, accessible site where visitors could test weights and inspect letterforms in 3D without leaving the page.",
    solution: [
      "Rendered variable font outlines as a custom WebGL mesh with adjustable weight and optical size controls.",
      "Kept the specimen page static and crawlable, hydrating the 3D viewer only on capable devices.",
      "Implemented keyboard controls, reduced-motion fallbacks, and a license checkout flow.",
    ],
    stack: ["Next.js", "Three.js", "GLSL", "GSAP", "TypeScript", "Tailwind CSS"],
    mockup: {},
    links: {},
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
