# Implementation Plan — Hayican Modern 3D Portfolio

**Date:** 2026-12-29  
**Leader / Manager:** Kimi  
**Spec:** [2026-12-29-3d-portfolio-design.md](../specs/2026-12-29-3d-portfolio-design.md)  
**PRD:** [prd-hayican-3d-portfolio.md](../../../tasks/prd-hayican-3d-portfolio.md)  
**Design System:** [DESIGN.md](../../../DESIGN.md)

---

## Team Roster & Strict File Boundaries

| Role | Agent Name | Owned Paths / Scope | Mode |
| --- | --- | --- | --- |
| **Leader / Manager** | Kimi | Planning, Git branch hygiene, task briefs, Phase 3 integration (`src/app/layout.tsx` canvas wiring), final build & delivery | Orchestrator |
| **Foundation & Data Architect** | `foundation-arch` | Root config (`package.json`, `next.config.*`, `tsconfig.json`, `.gitignore`), `src/app/globals.css`, `src/data/profile.ts`, `src/data/projects.ts`, `src/lib/**` | Edit (Phase 1) |
| **3D & Shader Engineer** | `three-shader-dev` | `public/models/**`, `src/components/three/**` (Canvas, `LiquidSculpture` 4D shader, `StudioEnvironment`, `PostEffects`, `ProjectStage3D`, scroll/pointer bridge) | Edit (Phase 2) |
| **UI & Motion Frontend Engineer** | `ui-motion-dev` | `src/components/ui/**`, `src/components/sections/**`, `src/app/page.tsx`, `src/app/work/[slug]/page.tsx`, Lenis/GSAP scroll hook | Edit (Phase 2) |
| **QA, Perf & Security Reviewer** | `qa-security-reviewer` | Full repo inspection + live `ego-browser` verification (desktop + mobile) + `security-audit` & `bughunter` checks | Read-Only (Phase 4) |

---

## Execution Phases & Task Breakdown

### Phase 1 — Foundation & Data Scaffolding (`foundation-arch`)
**Goal:** Runnable Next.js App Router + TypeScript + Tailwind skeleton with locked `DESIGN.md` tokens and typed data modules.
- **Task 1.1:** Initialize Git repo on branch `feat/hayican-3d-portfolio` (never commit directly to `main`), add `.gitignore` including `.superpowers/`, `node_modules/`, `.next/`.
- **Task 1.2:** Scaffold Next.js (App Router, TypeScript, Tailwind CSS) with `pnpm` and install core deps (`three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`, `gsap`, `lenis`, `lucide-react`).
- **Task 1.3:** Configure `next/font/google` (`Syne`, `Plus Jakarta Sans`, `JetBrains Mono`) and write `DESIGN.md` semantic CSS variables (`#102C40`, `#F7FAFC`, `#CBFF00` + ramp) in `src/app/globals.css`.
- **Task 1.4:** Create typed `src/data/profile.ts` (brand `Hayican`, role, capabilities, stack matrix, placeholder contact/socials, optional `resumeUrl`) and `src/data/projects.ts` (6 flagship projects `01`–`06` with `getProjectBySlug`, `getAdjacentProjects`).
- **Gate:** `pnpm tsc --noEmit` & `pnpm build` pass.

### Phase 2 — Parallel Core Build (`three-shader-dev` ∥ `ui-motion-dev`)
*Strict zero-overlap file ownership so both agents run concurrently without conflicts.*

#### Track A: 3D & 4D Shader Pipeline (`three-shader-dev`)
- **Task 2A.1 — Hero Sculpture Asset & 4D Shader:**
  - If Blender MCP (`localhost:9876`) is connected: sculpt smooth-quad organic twisted totem in Blender, export Draco-compressed `public/models/liquid-sculpture.glb` (< 1.5 MB).
  - If Blender MCP is offline: generate a clean procedural high-resolution twisted sculptural geometry in Three.js (same organic-architectural silhouette, zero external dependency, upgradeable to `.glb` drop-in later).
  - Implement real-time 4D simplex/curl-noise vertex breathing, pointer magnetic tilt + ripple, and dark-navy `#102C40` refractive chrome/glass shader with `#F7FAFC` speculars and `#CBFF00` grazing-angle rim caustics.
- **Task 2A.2 — Lighting, Post-Processing & Scroll Bridge:**
  - Build dark studio `<Environment>` lightformers (`#F7FAFC` softboxes, `#102C40` fill, `#CBFF00` narrow rim strip).
  - Add subtle procedural film grain, vignette, and thresholded bloom (disabled automatically when Reduced Motion / mobile fallback is active).
  - Expose a lightweight shared store/ref (`src/components/three/sceneState.ts`) for `scrollProgress`, `activeSection`, `workViewMode ("3d" | "list")`, `hoveredProjectIndex`, and `reducedMotion`.
- **Task 2A.3 — 3D Project Stage (`ProjectStage3D`):**
  - Interactive WebGL gallery for the 6 projects (curved/tilted dark cards in 3D space with hover shader distortion, `#CBFF00` active highlight, procedural canvas texture fallback when `mockup.cover` is undefined, and click-to-navigate `/work/[slug]`).

#### Track B: UI, Sections, Routing & Motion (`ui-motion-dev`)
- **Task 2B.1 — Preloader, Persistent HUD & Smooth Scroll:**
  - `Preloader` (`00–100%` counter on `#061119` with `#CBFF00` progress bar).
  - `TopHud` (top-left `HAYICAN` wordmark + top-right `Let's Talk` CTA) and `BottomNav` (Phantom-style frosted pill `Work / About / Contact` + `Motion` toggle).
  - `SmoothScrollProvider` using Lenis + GSAP ScrollTrigger (auto-disabled under `prefers-reduced-motion`).
- **Task 2B.2 — Main Page Sections (`src/app/page.tsx`):**
  - `/01` Hero overlay: monumental `HAYICAN` display typography, concise English subtitle (`Fullstack Web & Mobile · Frontend Specialist`), `(SCROLL)` cue.
  - `/02` About & Capabilities: concise engineering statement, Frontend + Fullstack capability pillars, stack matrix, config-gated `Download Resume` button (renders only if `profile.resumeUrl` is set).
  - `/03` Selected Work: **3D / List** mode toggle pill, high-contrast List View (`01–06`, title, category, role, year, stack, hover preview), and `ProceduralMockupCard` fallback component.
  - `/04` Contact & Footer: one-click `Copy Email` with `Copied` feedback + social links + clean closing line.
- **Task 2B.3 — Case Study Routes (`src/app/work/[slug]/page.tsx`):**
  - Static generation via `generateStaticParams` + per-project `generateMetadata` (title, description, OpenGraph).
  - Engineering breakdown layout (overview, role, challenge, solution, stack, mockup gallery/placeholder, optional live/repo links, `Back to Work` + `Next Project`).

### Phase 3 — Integration & Build Verification (Leader Kimi)
- **Task 3.1:** Wire client-only `SceneCanvas` (`dynamic(..., { ssr: false })`) into `src/app/layout.tsx` so WebGL persists smoothly across `/` and `/work/[slug]`.
- **Task 3.2:** Sync scroll progress, section visibility, and `3D / List` toggle between UI components and `sceneState.ts`.
- **Task 3.3:** Run `pnpm tsc --noEmit`, `pnpm lint`, and `pnpm build` — fix any integration or hydration issues.

### Phase 4 — QA, Browser Verification & Security Review (`qa-security-reviewer`, Read-Only)
- **Task 4.1:** Start local production server (`pnpm start`) and verify all user stories (`US-001`–`US-008`) in `ego-browser` on both Desktop (`1440×900`) and Mobile (`390×844`):
  - Zero console errors, zero React hydration mismatches, zero horizontal overflow.
  - Verify Hero 3D rendering, pointer interaction, scroll transition, `3D / List` toggle, `/work/[slug]` navigation, `Copy Email`, and `Reduced Motion` toggle.
- **Task 4.2:** Run read-only security & code quality audit (headers/links `rel="noopener noreferrer"`, no unsafe HTML injection, clean dependency hygiene, `DESIGN.md` palette compliance).
- **Task 4.3:** Leader Kimi deduplicates findings, applies one focused fix pass if any Critical/Important issue exists, re-runs build + verification, and delivers final report.
