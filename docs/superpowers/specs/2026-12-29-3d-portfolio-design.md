# Hayican — Modern 3D Software Developer Portfolio (Design Document)

**Date:** 2026-12-29  
**Brand / Owner:** Hayican (Software Developer — Fullstack Web & Mobile / Frontend Developer)  
**Manager:** Kimi  
**Status:** Ready for Owner Approval  
**Companion Docs:** [DESIGN.md](../../../DESIGN.md) · [PRD](../../../tasks/prd-hayican-3d-portfolio.md)

---

## 1. Intent & Why

Build a modern 3D software developer portfolio for **Hayican** from scratch in `C:\Projects\Portfolio`.

The owner builds **fullstack web and mobile applications** independently and works as a **Frontend Developer** in teams, with **6 flagship projects** ready to showcase.

**Core purpose:**
- Prove engineering and frontend craft directly through the portfolio experience itself.
- Trigger an immediate *"wow"* reaction inspired by top creative-dev studios (`propagande.studio`, `6g-studio.com`, `phantom.land`).
- Convert that impression into hiring/collaboration confidence: *"if their portfolio is this sharp, working with them will be even better."*

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Signature 3D Hero:** Dark deep-navy cinematic atmosphere anchored by a Blender-built `Refractive Liquid-Glass Sculpture` (`.glb`, Draco-compressed) with real-time 4D shader morphing, cursor-reactive ripples, and scroll-driven camera choreography.
- **Dual-Audience Project Showcase:** Present 6 flagship projects with both an **interactive 3D WebGL Stage view** and a **fast scannable List view toggle** (Phantom-inspired), plus dedicated `/work/[slug]` case study pages.
- **Distinctive Brand System (`Hayican`):** Built around the owner's locked palette — Deep Navy `#102C40`, Ice White `#F7FAFC`, and Acid Lime `#CBFF00`.
- **English-First Positioning:** Crisp, natural English copy tailored for global clients and recruiters.
- **Clean Data Scaffolding:** Typed `src/data/profile.ts` and `src/data/projects.ts` with realistic placeholders so real text and mockup images can be dropped in without touching UI/3D code.
- **Fast & Smooth Delivery:** Lightweight initial shell (~100–150 KB gzipped), lazy-loaded WebGL canvas, Draco `.glb` under 2–3 MB, and graceful mobile fallback.

### Non-Goals (Out of Scope for v1)
- No CMS, admin panel, or database (static typed data modules are sufficient for 6 projects).
- No multi-language / i18n switcher (English only).
- No Web Audio / sound engine in v1 *(Kimi's call — avoids autoplay friction and asset bloat)*.
- No video textures on 3D project cards in v1 *(Kimi's call — image-first protects 60fps across all 6 cards)*.
- No blog or writing section.

### Nice-to-Have (Config-Gated)
- **Download CV / Resume button:** Only rendered in About/Contact when `profile.resumeUrl` is populated in `src/data/profile.ts`. Zero empty/broken button if omitted.

### Anti-Goals (Failure even if it technically works)
- Sluggish initial load, >5 MB uncompressed `.glb`, or sub-30fps scroll stutter.
- Generic AI portfolio tropes (purple gradients, bouncing badges, stock primitives, inflated buzzword copy).
- Hiding core developer info or making the 6 projects hard to scan for busy recruiters.

---

## 3. Constraints

- **Workspace:** Greenfield at `C:\Projects\Portfolio` (`.superpowers/` added to `.gitignore`).
- **Verified Local Runtime:** Node `v24.14.0`, `pnpm 10.28.2`, `npm 11.19.1`, `git 2.50.1`.
- **3D Asset Budget:** `public/models/liquid-sculpture.glb` sculpted in Blender with clean quad topology for smooth vertex displacement, Draco-compressed, **< 1.5–2 MB total** (no heavy 4K texture sets required since reflections & morphing are driven by environment map + shaders).
- **SSR & WebGL Safety:** R3F `<Canvas>` mounted in a client-only boundary (`dynamic(..., { ssr: false })`) inside the persistent root layout so navigating to `/work/[slug]` does not destroy/re-initialize the WebGL context.
- **Mobile & Reduced Motion:** Cap DPR (`dpr={[1, 1.5]}`), disable heavy post-processing on small/touch viewports, respect `prefers-reduced-motion`, and default mobile project browsing cleanly without WebGL jank.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| --- | --- | --- | --- |
| **Option 1: Next.js (App Router) + React Three Fiber (R3F) + Drei + Lenis/GSAP + Blender `.glb`** | Next.js + TypeScript + Tailwind for UI/SEO/routing; R3F + Drei + Postprocessing for `liquid-sculpture.glb` (with real-time refractive/morphing shader) & 3D project stage; Lenis + GSAP ScrollTrigger for smooth scroll & Hero transition. | ~100–170 KB gzipped extra JS over vanilla Three.js (mostly React + R3F); needs `ssr: false` WebGL boundary. Best SEO/OpenGraph for recruiter links, cleanest UI/case-study DX, and directly demonstrates Next.js/React fluency. | **Selected (Owner's pick)** |
| **Option 2: Vite + React + R3F (Static SPA)** | Same React + R3F stack without Next.js/SSR. | Simpler static deploy, zero SSR boundary, but weaker per-project SEO/OG previews and no server route support. | Rejected |
| **Option 3: Vite + Vanilla TS + Raw Three.js + GLSL** | Raw Three.js without React wrapper (closest to `6g-studio.com`). | Smallest JS bundle, maximum low-level control, but much slower to build/maintain interactive UI, case studies, and responsive states. | Rejected |

---

## 5. Architecture & Key Decisions

### Owner-Decided
- **Brand:** `Hayican` (monumental Hero display + top-left wordmark).
- **Color Palette:** Deep Navy `#102C40`, Ice White `#F7FAFC`, Acid Lime `#CBFF00` (full semantic token ramp in [DESIGN.md](../../../DESIGN.md)).
- **Visual Direction:** Hybrid Dark Cinematic + Interactive Gallery (`propagande.studio` × `phantom.land`) + spatial hero centerpiece (`6g-studio.com` feel).
- **Hero Centerpiece:** `Refractive Dark-Chrome / Liquid Glass Sculpture` (Blender base `.glb` + real-time 4D morphing & refraction shader in Three.js).
- **Language:** English.
- **Content Setup:** Scaffold `src/data/profile.ts` and `src/data/projects.ts` (6 projects) with clean typed placeholders; mockups swapped later.
- **CV / Resume:** Nice-to-have (config-gated).

### Kimi's Engineering Calls (Flagged for Owner Review)
1. **Project Detail Routing (`/work/[slug]` with Persistent Canvas):** Dedicated routes statically generated via `generateStaticParams` + per-project `generateMetadata` (OpenGraph/SEO) while keeping the WebGL `<Canvas>` persistent in the root layout so transitions stay seamless.
2. **Deployment Target (Standard Vercel-Ready Next.js):** Standard Next.js App Router (no `output: 'export'` lock-in) so `next/image`, dynamic OG, and future contact API routes work out of the box.
3. **Image-First Mockups in v1:** 3D Stage cards and Detail views use static images (`.webp`/`.png`/`.jpg`) with procedural dark architectural fallback placeholders when `cover` is empty — no `VideoTexture` overhead in v1.
4. **No Web Audio in v1:** Skip sound effects to keep UX frictionless and bundle lean; provide a subtle `Reduce Motion / Performance` toggle instead.

---

## 6. Page Flow & Data Contracts

1. **Preloader (`00–100%`):** Deep navy `#081621` screen with `#F7FAFC` counter + `#CBFF00` progress hair-line while `liquid-sculpture.glb` and fonts load.
2. **`/01` Hero:** Full-viewport `Refractive Liquid-Glass Sculpture` (dark navy chrome & refractive smoked glass `#102C40` reflecting crisp `#F7FAFC` highlights and `#CBFF00` electric rim caustics, organically morphing with time and pointer proximity), monumental `HAYICAN` display type, concise role line (*Fullstack Web & Mobile · Frontend Specialist*), `(SCROLL)` cue.
3. **`/02` About & Capabilities:** Concise developer positioning, capabilities split (Frontend Craft / Fullstack Web & Mobile), stack matrix, optional config-gated Resume button.
4. **`/03` Selected Work (`01–06`):**
   - **3D Stage View (default on desktop):** Interactive WebGL showcase of the 6 projects with hover shader distortion and smooth scroll/drag navigation.
   - **List View (toggleable, Phantom-style):** High-contrast scannable table (`01–06`, title, `Web / Mobile / Fullstack`, role, year, stack) with instant preview.
   - **Case Study (`/work/[slug]`):** Full engineering breakdown (overview, role, challenge, solution, stack, live/repo links, mockup gallery).
5. **`/04` Contact / Footer:** One-click email copy, direct social links, `Let's Talk` CTA, clean closing line.

### Data Contracts (`src/data/profile.ts` & `src/data/projects.ts`)
- `ProfileConfig`: `brandName ("Hayican")`, `headline`, `subheadline`, `about`, `capabilities`, `stack`, `email`, `socials`, `resumeUrl?` (optional nice-to-have).
- `ProjectItem` (6 entries): `id ("01".."06")`, `slug`, `title`, `category ("Web" | "Mobile" | "Fullstack")`, `role`, `year`, `summary`, `challenge`, `solution`, `stack[]`, `mockup: { cover?: string; gallery?: string[] }`, `links: { live?: string; repo?: string }`.

---

## 7. Left to the Builder

- Exact Next.js + Tailwind v4/v3 + ESLint/TypeScript config.
- Exact GLSL shader math for film grain, hover distortion, and rim lighting.
- Exact Blender organic sculpture topology for `liquid-sculpture.glb` (clean smooth-shaded quads suitable for real-time vertex displacement, staying < 2 MB Draco-compressed).
- Exact Lenis + GSAP ScrollTrigger damping curves and component folder structure under `src/`.
