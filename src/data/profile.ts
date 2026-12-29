export type SocialLink = {
  label: string;
  href: string;
};

export type Capability = {
  title: string;
  description: string;
  highlights: string[];
};

export type StackItem = {
  id: string;
  name: string;
  category: string;
  focus: string;
};

export type StackGroup = {
  category: string;
  items: string[];
};

export type ProfileConfig = {
  brandName: string;
  headline: string;
  subheadline: string;
  about: string;
  capabilities: Capability[];
  stack: StackGroup[];
  stackItems: StackItem[];
  email: string;
  socials: SocialLink[];
  resumeUrl?: string;
};

export const stackItems: StackItem[] = [
  {
    id: "docker",
    name: "Docker",
    category: "Tooling",
    focus: "Containerized dev environments and reproducible production deployments.",
  },
  {
    id: "laravel",
    name: "Laravel",
    category: "Backend",
    focus: "Structured web backends, auth, queues, and REST APIs.",
  },
  {
    id: "expo",
    name: "Expo",
    category: "Mobile",
    focus: "Cross-platform iOS and Android builds with rapid OTA delivery.",
  },
  {
    id: "svelte",
    name: "Svelte",
    category: "Frontend",
    focus: "Lean reactive interfaces with minimal runtime overhead.",
  },
  {
    id: "node",
    name: "Node.js",
    category: "Backend",
    focus: "Event-driven backend services, tooling, and API layers.",
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "Language",
    focus: "Strict end-to-end type safety across web, mobile, and APIs.",
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "Language",
    focus: "Core browser scripting, DOM choreography, and async flows.",
  },
  {
    id: "html",
    name: "HTML",
    category: "Frontend",
    focus: "Semantic, accessible document structure and SEO foundations.",
  },
  {
    id: "php",
    name: "PHP",
    category: "Backend",
    focus: "Server-side web applications and Laravel ecosystem architecture.",
  },
  {
    id: "css",
    name: "CSS",
    category: "Frontend",
    focus: "Responsive layouts, custom properties, masks, and fluid motion.",
  },
  {
    id: "rust",
    name: "Rust",
    category: "Systems",
    focus: "High-performance systems code, CLI tools, and memory-safe utilities.",
  },
  {
    id: "blade",
    name: "Blade",
    category: "Frontend",
    focus: "Clean server-rendered templates tightly integrated with Laravel.",
  },
  {
    id: "threejs",
    name: "Three.js",
    category: "3D & WebGL",
    focus: "Real-time 3D scenes, GLSL shaders, and interactive WebGL canvases.",
  },
  {
    id: "nextjs",
    name: "Next.js",
    category: "Frontend",
    focus: "Production React apps with App Router, SSG/SSR, and edge performance.",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "Frontend",
    focus: "Utility-first design systems and consistent token-driven styling.",
  },
  {
    id: "mysql",
    name: "MySQL",
    category: "Database",
    focus: "Relational schema design, indexing, and reliable transactional data.",
  },
];

const STACK_CATEGORY_ORDER = [
  "Language",
  "Frontend",
  "Backend",
  "Mobile",
  "3D & WebGL",
  "Database",
  "Systems",
  "Tooling",
];

const groupedStack: StackGroup[] = STACK_CATEGORY_ORDER.map((category) => ({
  category,
  items: stackItems
    .filter((item) => item.category === category)
    .map((item) => item.name),
})).filter((group) => group.items.length > 0);

export const profile: ProfileConfig = {
  brandName: "Hayican",
  headline: "Fullstack Web & Mobile · Frontend Specialist",
  subheadline:
    "I build and ship production web and mobile products end to end — interface systems, motion, APIs, data, and deployment.",
  about:
    "I'm a software developer working across fullstack web and mobile delivery. In a team I focus on frontend architecture — design systems, complex interaction, accessibility, and performance — and I can own the backend, data model, and release pipeline when a project needs end-to-end execution. I care about clear code boundaries and software that holds up under real usage.",
  capabilities: [
    {
      title: "Frontend Craft",
      description:
        "Interface engineering with an emphasis on motion, clarity, and measurable performance.",
      highlights: [
        "Design systems and reusable React component libraries",
        "Interactive WebGL and scroll-driven motion with Three.js and GSAP",
        "Accessibility (WCAG 2.2 AA) and Core Web Vitals tuning",
      ],
    },
    {
      title: "Fullstack Web & Mobile",
      description:
        "End-to-end product delivery, from typed APIs and data models to cross-platform mobile apps.",
      highlights: [
        "Type-safe APIs, authentication, and relational data modeling",
        "Cross-platform mobile apps with React Native and Expo",
        "Automated testing, CI pipelines, and production deployment",
      ],
    },
  ],
  stack: groupedStack,
  stackItems,
  // Placeholder contact details — replace with real handles before launch.
  email: "hello@hayican.dev",
  socials: [
    { label: "GitHub", href: "https://github.com/hayican" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/hayican" },
    { label: "X", href: "https://x.com/hayican" },
  ],
  resumeUrl: "",
};
