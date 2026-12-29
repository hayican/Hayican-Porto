# PRD: Hayican Modern 3D Software Developer Portfolio

**Version:** 1.0  
**Brand:** Hayican  
**Owner:** Software Developer (Fullstack Web & Mobile / Frontend Developer)  
**Design Spec:** [DESIGN.md](../DESIGN.md) · [Architecture Design Doc](../docs/superpowers/specs/2026-12-29-3d-portfolio-design.md)

---

## 1. Introduction / Overview

Hayican needs a modern 3D software developer portfolio built from scratch in Next.js + React Three Fiber + Blender. The site showcases 6 flagship web and mobile projects while serving as direct, interactive proof of frontend and fullstack engineering craft.

It blends the dark cinematic shader atmosphere of `propagande.studio`, the spatial interactive hero presence of `6g-studio.com` (via a custom Blender `Refractive Liquid-Glass Sculpture` with real-time 4D shader morphing), and the fast dual-mode project exploration (3D Stage + List View) of `phantom.land`.

---

## 2. Goals

- Deliver an unmistakable first impression with a custom Blender-built `Refractive Liquid-Glass Sculpture` 3D hero that morphs smoothly over time (4D) and reacts to pointer movement and scroll.
- Showcase 6 projects with both an interactive 3D WebGL view and a scannable List view so both creative admirers and time-pressed recruiters get immediate value.
- Lock visual consistency strictly to the Hayican brand palette (`#102C40`, `#F7FAFC`, `#CBFF00`) and English-first copy defined in `DESIGN.md`.
- Keep all profile and project content decoupled in typed data files (`src/data/profile.ts`, `src/data/projects.ts`) so text and mockup images can be updated in minutes without touching UI/3D code.
- Maintain smooth 60fps desktop interaction, < 3 MB compressed `.glb` asset budget, and graceful mobile/reduced-motion fallback.

---

## 3. User Stories

### US-001: Project Foundation & Typed Data Scaffolding
**Description:** As the portfolio owner, I want clean typed data files for my profile and 6 projects so that I can plug in my real copy, links, and mockup images later without editing React or Three.js components.

**Acceptance Criteria:**
- [ ] Next.js (App Router, TypeScript, Tailwind CSS) project initializes cleanly with `pnpm` and `.superpowers/` listed in `.gitignore`.
- [ ] `src/data/profile.ts` exports typed `ProfileConfig` pre-filled with `brandName: "Hayican"`, positioning copy, capabilities, stack matrix, placeholder contact/social links, and optional `resumeUrl`.
- [ ] `src/data/projects.ts` exports exactly 6 typed `ProjectItem` entries (`01`–`06`) spanning Web, Mobile, and Fullstack categories, with optional `mockup.cover` and `mockup.gallery`.
- [ ] `pnpm build` and TypeScript typecheck pass with zero errors.

### US-002: Blender `Refractive Liquid-Glass Sculpture` Asset Pipeline
**Description:** As a visitor, I want to see a bespoke, sculptural dark-chrome / liquid-glass 3D centerpiece rather than generic primitive shapes so the portfolio immediately feels studio-grade.

**Acceptance Criteria:**
- [ ] `public/models/liquid-sculpture.glb` is sculpted in Blender with clean, evenly subdivided quad topology and smooth normals so real-time vertex displacement runs without faceting artifacts.
- [ ] Materials & lighting match `DESIGN.md` spec (dark navy chrome / refractive glass `#102C40`, crisp `#F7FAFC` specular reflections, subtle `#CBFF00` edge/caustic rim highlight).
- [ ] Exported with Draco compression; total `.glb` file size is under 2 MB.
- [ ] Loads cleanly in R3F `useGLTF` with zero missing-texture or console errors.

### US-003: Preloader, Persistent HUD Chrome & Smooth Scroll
**Description:** As a visitor, I want a fast, intentional loading transition and minimal edge navigation so the 3D stage stays unobstructed while key actions remain one click away.

**Acceptance Criteria:**
- [ ] Preloader displays a `00`–`100%` counter on `#081621` with `#CBFF00` progress bar while `liquid-sculpture.glb` and fonts load, then reveals the Hero smoothly.
- [ ] Persistent edge HUD includes top-left `HAYICAN` wordmark, top-right `Let's Talk` CTA, and bottom-center floating pill navigation (`Work`, `About`, `Contact`).
- [ ] Lenis smooth scroll runs on desktop and cleanly disables/respects `prefers-reduced-motion`.
- [ ] Typecheck/lint passes.
- [ ] Verify in browser using `ego-browser` skill.

### US-004: Interactive 3D Hero Stage (`/01`)
**Description:** As a visitor landing on Hayican's portfolio, I want the 3D `Refractive Liquid-Glass Sculpture` to breathe organically and react to my cursor and scroll so I immediately feel the engineering craft.

**Acceptance Criteria:**
- [ ] Full-viewport R3F `<Canvas>` renders `liquid-sculpture.glb` with refractive dark-chrome/glass shading, subtle procedural film grain, vignette, and `#102C40` / `#F7FAFC` / `#CBFF00` studio lighting.
- [ ] Surface subtly morphs/breathes over time (4D shader displacement) and tilts/ripples smoothly with damped inertia toward the pointer.
- [ ] Scrolling from `/01` Hero toward `/02` About smoothly scales/recedes and rotates the sculpture while handing off cleanly to the About section.
- [ ] Monumental `HAYICAN` display heading, role subtitle (*Fullstack Web & Mobile · Frontend Specialist*), and `(SCROLL)` indicator remain legible at >= 4.5:1 contrast.
- [ ] Typecheck/lint passes.
- [ ] Verify in browser using `ego-browser` skill.

### US-005: About & Capabilities Section (`/02`)
**Description:** As a recruiter or client, I want to quickly understand Hayican's engineering strengths and tech stack so I know what kind of work they deliver.

**Acceptance Criteria:**
- [ ] Displays concise, natural English summary covering both solo Fullstack Web & Mobile delivery and team Frontend Developer expertise.
- [ ] Displays structured capability pillars and core tech stack tags from `src/data/profile.ts`.
- [ ] Conditionally renders a `Download Resume` button **only** when `profile.resumeUrl` is non-empty (nice-to-have feature).
- [ ] Typecheck/lint passes.
- [ ] Verify in browser using `ego-browser` skill.

### US-006: 6-Project Showcase with 3D Stage & List View Toggle (`/03`)
**Description:** As a visitor or busy recruiter, I want to browse all 6 projects either as an interactive 3D WebGL gallery or as a fast scannable list so I can explore at my own pace.

**Acceptance Criteria:**
- [ ] Renders all 6 projects from `src/data/projects.ts` with index `01`–`06`.
- [ ] Provides a visible, accessible **3D / List** mode toggle (Phantom-inspired).
- [ ] **3D Stage View (desktop default):** Renders interactive 3D project cards with hover elevation/shader distortion and clickable navigation to each project detail.
- [ ] **List View:** Renders a high-contrast scannable table/list showing index, title, category (`Web` / `Mobile` / `Fullstack`), role, year, and stack tags.
- [ ] Projects without `mockup.cover` automatically display a styled dark architectural placeholder matching `#102C40` / `#F7FAFC` / `#CBFF00`.
- [ ] Typecheck/lint passes.
- [ ] Verify in browser using `ego-browser` skill.

### US-007: Dedicated Project Case Study Pages (`/work/[slug]`)
**Description:** As a client or hiring manager, I want to click any project to read its engineering breakdown and share its direct URL with my team.

**Acceptance Criteria:**
- [ ] Each of the 6 projects resolves at `/work/[slug]` via `generateStaticParams` with custom `generateMetadata` (title, description, OpenGraph).
- [ ] Displays title, category, role, year, summary, engineering challenge, solution highlights, tech stack, mockup gallery (or styled placeholder), and live/repo links (hidden if empty).
- [ ] Includes `Back to Work` and `Next Project` navigation; WebGL canvas remains cleanly managed across route transitions without errors or context loss.
- [ ] Typecheck/lint passes.
- [ ] Verify in browser using `ego-browser` skill.

### US-008: Contact Section (`/04`), Mobile Fallback & Quality Polish
**Description:** As a visitor on desktop or mobile, I want a frictionless way to contact Hayican and a smooth experience even on smaller screens or low-power devices.

**Acceptance Criteria:**
- [ ] `/04` Contact section provides a one-click `Copy Email` button with visual confirmation (`Copied`) plus direct social links from `src/data/profile.ts`.
- [ ] Includes a subtle `Motion / 3D Quality` toggle (or respects `prefers-reduced-motion`) to disable heavy post-processing/scroll parallax when desired.
- [ ] Mobile viewports (`<= 768px`) render cleanly without horizontal overflow, cap canvas DPR (`<= 1.5`), and default Selected Work to an effortless touch-friendly layout.
- [ ] Zero console errors, zero hydration mismatches, and `pnpm build` passes cleanly.
- [ ] Verify desktop and mobile viewports in browser using `ego-browser` skill.

---

## 4. Functional Requirements

- **FR-1:** The application must use Next.js (App Router) with TypeScript and Tailwind CSS.
- **FR-2:** All 3D scenes must load inside a client-only boundary (`ssr: false`) to prevent SSR WebGL errors.
- **FR-3:** The Hero must load `public/models/liquid-sculpture.glb` with Draco decoding and animate continuous 4D shader morphing, pointer reactivity, and scroll-linked transition.
- **FR-4:** All 6 projects must be driven strictly from `src/data/projects.ts` with graceful procedural dark placeholders whenever `mockup.cover` is undefined.
- **FR-5:** Users must be able to toggle between **3D Stage View** and **List View** in the Selected Work section without losing scroll position.
- **FR-6:** Clicking any project must navigate to `/work/[slug]` with statically generated metadata and working back/next navigation.
- **FR-7:** The `Download Resume` button must only render if `profile.resumeUrl` is configured.
- **FR-8:** Clicking `Copy Email` must copy `profile.email` to the clipboard and show a clear confirmation state.
- **FR-9:** The site must degrade gracefully when WebGL is unavailable or `prefers-reduced-motion: reduce` is enabled.

---

## 5. Non-Goals (Out of Scope for v1)

- Headless CMS, database, or authentication.
- Multi-language switcher (English only).
- Web Audio / sound effects engine.
- Video textures (`VideoTexture`) inside 3D project cards.
- Server-side contact form submission / email sending backend (can be added in v1.1).

---

## 6. Design & Technical Considerations

- Strictly follow [DESIGN.md](../DESIGN.md) for all color tokens (`#102C40`, `#F7FAFC`, `#CBFF00`), typography, spacing, HUD chrome, 3D PBR lighting, and anti-slop copy rules.
- Target initial shell JS ~100–150 KB gzipped; lazy-load R3F/Three.js chunk separately.
- Keep `.glb` under 3 MB with Draco compression and 1K–2K baked textures.

---

## 7. Success Metrics

- Full Lighthouse / real-browser check passes with zero console/hydration errors and smooth scroll/hover interaction.
- Visitor can identify Hayican's role, inspect the 3D Hero, scan all 6 projects (in 3D or List mode), open a case study, and copy the contact email in under 30 seconds.
- Owner can swap all 6 project descriptions and mockup images solely by editing `src/data/projects.ts` and dropping files in `public/projects/`.
