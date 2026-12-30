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
      cover: "/projects/laporpak.webp",
      gallery: ["/projects/laporpak-map.webp"],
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
      cover: "/projects/xpact.webp",
      gallery: ["/projects/xpact-workspace.webp"],
    },
    links: {
      live: "https://fictpactcup-fsociety.vercel.app",
      repo: "https://github.com/hayican/FICTPACTCUP-Fsociety",
    },
  },
  {
    id: "03",
    slug: "tanisync",
    title: "TaniSync",
    category: "Mobile",
    role: "Mobile Developer",
    year: 2026,
    summary:
      "Smart urban farming mobile assistant built with React Native and Expo for MAGE 12, featuring weather-aware care reminders, Gemini AI plant diagnostics (TaniBot), and a hyperlocal community feed.",
    challenge:
      "Urban growers struggled to maintain watering schedules across changing weather and diagnose plant issues early. The app needed an approachable Neoclay mobile interface, dependable local reminders, and real-time AI guidance without overwhelming beginners.",
    solution: [
      "Built the cross-platform Expo Router app using the TaniSync Neoclay design system with plant tracking, harvest predictions, and streak gamification.",
      "Integrated TaniBot powered by Gemini AI alongside local weather context and scheduled Expo Notifications for daily watering reminders.",
      "Added a geolocation-based urban farming feed for sharing harvest surplus plus JWT-authenticated API sync via Axios and Google Sign-In.",
    ],
    stack: ["React Native", "Expo", "TypeScript", "Expo Router", "Gemini AI", "Axios"],
    mockup: {
      cover: "/projects/tanisync.webp",
      gallery: ["/projects/tanisync-screens.webp"],
    },
    links: {
      repo: "https://github.com/hayican/mage12-mobile",
    },
  },
  {
    id: "04",
    slug: "orienaweb",
    title: "OrienaWeb",
    category: "Web",
    role: "Frontend Developer",
    year: 2026,
    summary:
      "Artisan bakery and cookies e-catalog with an interactive Taste Matcher quiz, animated menu showcase, WhatsApp bulk ordering, and a Supabase-backed CMS dashboard.",
    challenge:
      "Traditional bakery catalogs felt static and made it hard for gift buyers to pick assortments quickly. The brand needed a warm editorial storefront with playful product discovery and secure inventory management.",
    solution: [
      "Built the responsive React, Vite, and Tailwind CSS storefront with Framer Motion transitions, category filtering, and an interactive Taste Matcher quiz.",
      "Connected Supabase PostgreSQL, Auth, and Cloud Storage with Row Level Security (RLS) for real-time product CRUD and automated image uploads.",
      "Added best-seller highlights, customer review carousels, and direct WhatsApp ordering for hampers and bulk orders.",
    ],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "Supabase", "Zustand"],
    mockup: {
      cover: "/projects/oriena.webp",
      gallery: ["/projects/oriena-catalog.webp"],
    },
    links: {
      live: "https://oriena-web.vercel.app",
      repo: "https://github.com/hayican/ISCI-OrienaWeb",
    },
  },
  {
    id: "05",
    slug: "kopilur",
    title: "Kopilur",
    category: "Web",
    role: "Frontend & 3D Developer",
    year: 2026,
    summary:
      "Interactive 3D Nusantara coffee brand showcase and digital storefront built for ITC 9.0, featuring a 5-act GSAP + Lenis scroll story, lazy-loaded Three.js Draco coffee cups, customizable menu ordering, and WhatsApp checkout.",
    challenge:
      "Local coffee MSMEs rarely get flagship interactive web experiences without heavy load times or fragile mobile WebGL. The site needed smooth 3D product storytelling, automatic 2D WebP fallbacks, and trustworthy client-side cart calculation with zero backend dependency.",
    solution: [
      "Choreographed a 5-act landing experience with GSAP ScrollTrigger, Lenis smooth scroll, and a 3D-synced preloader highlighting six Draco-compressed Three.js signature coffee cups.",
      "Built the 14-item interactive catalog (/menu and /menu/:slug) with live filtering, sorting, and drink customization for cup size, serving temperature, ice, and sugar levels.",
      "Engineered a localStorage cart that recalculates prices strictly from canonical menu data with validated checkout forms and URL-safe WhatsApp order message previews.",
    ],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Three.js", "GSAP", "Lenis"],
    mockup: {
      cover: "/projects/kopilur.webp",
      gallery: ["/projects/kopilur-menu.webp"],
    },
    links: {
      repo: "https://github.com/hayican/kopilur",
    },
  },
  {
    id: "06",
    slug: "pasnote",
    title: "PasNote",
    category: "Mobile",
    role: "Mobile Developer",
    year: 2026,
    summary:
      "Mobile point-of-sale and order note application for Danish Cake Bakery built with React Native and Expo, featuring Bluetooth thermal receipt printing, PDF sharing, stock tracking, and Owner/Admin role workspaces.",
    challenge:
      "Bakery cashiers relied on handwritten paper slips, causing slow checkout queues, stock discrepancies, and delayed daily revenue recaps. The app needed fast mobile order entry, reliable Bluetooth 58mm thermal printing, and strict role separation between cashiers and owners.",
    solution: [
      "Built the cross-platform Expo Router mobile app with dedicated Admin (cashier) and Owner flows covering product catalog, order notes, stock updates, history, and daily sales reports.",
      "Integrated Bluetooth thermal receipt printing (58mm ESC/POS with QR/image support) alongside PDF export and instant receipt sharing via Expo Print and Sharing.",
      "Implemented persistent 7-day session handling with AsyncStorage and Axios API integration so staff stay signed in across busy shifts.",
    ],
    stack: ["React Native", "Expo", "TypeScript", "Expo Router", "Bluetooth Thermal Printer", "Axios"],
    mockup: {
      cover: "/projects/pasnote.webp",
      gallery: ["/projects/pasnote-screens.webp"],
    },
    links: {
      repo: "https://github.com/hayican/PasNote",
    },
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
