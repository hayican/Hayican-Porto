export type SocialLink = {
  label: string;
  href: string;
};

export type Capability = {
  title: string;
  description: string;
  highlights: string[];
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
  email: string;
  socials: SocialLink[];
  resumeUrl?: string;
};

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
  stack: [
    {
      category: "Frontend",
      items: [
        "TypeScript",
        "React",
        "Next.js",
        "Tailwind CSS",
        "Three.js",
        "React Three Fiber",
        "GSAP",
      ],
    },
    {
      category: "Mobile",
      items: ["React Native", "Expo", "TypeScript", "React Navigation"],
    },
    {
      category: "Backend",
      items: ["Node.js", "PostgreSQL", "Prisma", "REST", "Auth.js"],
    },
    {
      category: "Tooling",
      items: ["Git", "Docker", "Playwright", "Vitest", "CI/CD"],
    },
  ],
  // Placeholder contact details — replace with real handles before launch.
  email: "hello@hayican.dev",
  socials: [
    { label: "GitHub", href: "https://github.com/hayican" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/hayican" },
    { label: "X", href: "https://x.com/hayican" },
  ],
  resumeUrl: "",
};
