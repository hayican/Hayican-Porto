# DESIGN.md — Hayican 3D Portfolio Design System & Art Direction

This file is the **single source of truth** for visual design, color tokens, typography, 3D Blender/Three.js art direction, motion rules, and UI copy standards for **Hayican**. Every frontend, UI, and 3D agent working on this repository must follow these rules strictly.

---

## 1. Creative Direction & North Star

- **Brand:** `Hayican` — Software Developer (Fullstack Web & Mobile · Frontend Specialist)
- **Visual Archetype:** **Hybrid Dark Cinematic + Spatial Interactive Gallery**
  - **Atmosphere & Editorial Scale** inspired by `propagande.studio` (dark volumetric lighting, subtle film grain, monumental display type, `/01–/04` section indices, ultra-thin edge HUD).
  - **Spatial Focal Point** inspired by `6g-studio.com` (one unmistakable floating 3D centerpiece — `Refractive Liquid-Glass Sculpture` — breathing over time and reacting magnetically to cursor and scroll).
  - **Project Exploration UX** inspired by `phantom.land` (3D WebGL gallery paired with a fast List View toggle and floating bottom pill navigation).
- **Emotional Goal:** Precision, restraint, technical authority. A visitor should immediately think: *"If their portfolio is engineered this cleanly, working with them will be effortless."*

---

## 2. Color System (Locked Brand Palette)

The owner locked three core brand colors:
- **Primary Dark / Brand Navy:** `#102C40`
- **Primary Light / Ice White:** `#F7FAFC`
- **Signature Accent / Acid Lime:** `#CBFF00`

### Semantic Token Ramp (CSS Custom Properties)

```css
:root {
  /* Core Surfaces (derived from #102C40 for cinematic depth) */
  --bg-void:          #061119;   /* Deepest canvas / viewport void */
  --bg-base:          #0A1C29;   /* Primary page background */
  --bg-surface:       #102C40;   /* Brand Navy — elevated cards, panels, 3D stage tint */
  --bg-surface-hover: #163B54;   /* Interactive surface hover */
  --bg-glass:         rgba(16, 44, 64, 0.58); /* Floating HUD pills & overlays */

  /* Typography & Foreground */
  --text-primary:     #F7FAFC;   /* Locked Ice White — headings & key copy */
  --text-secondary:   #B8CCD9;   /* Body paragraphs & descriptions */
  --text-muted:       #6E8CA0;   /* Indices (/01), metadata, subtle labels */

  /* Brand Accent */
  --accent-lime:      #CBFF00;   /* Locked Acid Lime — CTAs, active states, 3D core glow */
  --accent-lime-dim:  rgba(203, 255, 0, 0.14); /* Subtle highlight wash / focus ring */
  --accent-lime-text: #061119;   /* Text on #CBFF00 solid buttons (high contrast) */

  /* Borders & Hairlines */
  --border-subtle:    rgba(247, 250, 252, 0.10);
  --border-strong:    rgba(247, 250, 252, 0.22);
  --border-accent:    rgba(203, 255, 0, 0.45);
}
```

### Color Usage Rules (Strict)
1. **90 / 8 / 2 Ratio:** ~90% deep navy/void (`#061119`–`#102C40`), ~8% crisp ice white (`#F7FAFC` / `#B8CCD9`), ~2% acid lime (`#CBFF00`).
2. **Acid Lime Restraint:** Never flood large backgrounds with `#CBFF00`. Reserve it for the primary CTA (`Let's Talk`), active nav indicator, preloader progress hairline, hover accents, and the subtle refractive rim/caustic edge highlight on the 3D `Refractive Liquid-Glass Sculpture`.
3. **Contrast Compliance:** `#F7FAFC` on `#0A1C29` / `#102C40` exceeds WCAG AAA; dark `#061119` text on `#CBFF00` buttons exceeds WCAG AAA. Never place `#CBFF00` text on `#F7FAFC`.
4. **No Off-Palette Gradients:** Zero purple, pink, or generic rainbow SaaS gradients anywhere.

---

## 3. Typography

Load via `next/font/google` (zero external font flicker):

- **Display / Monumental Headings:** `Syne` (700 / 800) or `Space Grotesk` (700) — tight tracking (`-0.03em` to `-0.04em`), uppercase for Hero `HAYICAN` and section titles.
- **Body / UI:** `Plus Jakarta Sans` or `Inter` (400 / 500 / 600) — crisp readability on dark surfaces (`line-height: 1.6`).
- **Technical / HUD / Indices:** `JetBrains Mono` (400 / 500) — used for `/01`–`/04`, project IDs `01–06`, stack tags, coordinates, and preloader percentage.

### Type Scale
- **Hero Monumental Brand (`HAYICAN`):** `clamp(2.5rem, 11.2vw, 10.5rem)`, line-height `0.9`, tracking `-0.04em`.
- **Section Heading (`H2`):** `clamp(2rem, 4.5vw, 4rem)`, line-height `1.02`, tracking `-0.03em`.
- **Project Title (3D / Detail):** `clamp(1.5rem, 2.8vw, 2.5rem)`, line-height `1.1`.
- **Body Copy:** `1rem`–`1.125rem` (`16px`–`18px`), max measure `62ch`.
- **HUD Labels / Tags:** `0.75rem` (`12px`), `JetBrains Mono`, uppercase, tracking `0.12em`.

---

## 4. Layout & HUD Chrome

- **Edge Padding:** Consistent `clamp(1.25rem, 3vw, 2.75rem)` around the viewport.
- **Top Bar (Fixed, transparent, pointer-events on interactive items only):**
  - Left: `HAYICAN` minimal wordmark + subtle geometric core mark.
  - Right: `Let's Talk` pill button (`#CBFF00` background, `#061119` bold text on primary CTA, or crisp hairline pill with `#CBFF00` hover fill).
- **Bottom Bar (Fixed, Phantom-inspired):**
  - Center: Compact frosted-glass pill (`--bg-glass`, `backdrop-filter: blur(14px)`, `1px solid --border-subtle`) containing `Work`, `About`, `Contact` with an active `#CBFF00` dot/pill indicator.
  - Left (in Selected Work): `3D / List` view switcher pill.
  - Right: Subtle `Motion` toggle (Full / Reduced) for accessibility & low-power laptops.
- **Section Rhythm:** One clear visual focus per viewport. Generous dark breathing space around every section.

---

## 5. 3D Art Direction: `Refractive Liquid-Glass Sculpture` (Blender → Three.js)

### Geometry & Topology (`public/models/liquid-sculpture.glb`)
Sculpted in Blender as a sleek, fluid-organic twisted architectural totem / ribbon sculpture (not a default sphere or torus knot):
- **Clean Quad Topology:** Evenly subdivided smooth-shaded quads (target ~12k–25k triangles) so real-time 4D vertex displacement in Three.js deforms fluidly without pinching or faceting.
- **Silhouette:** Asymmetric sculptural flow that reads cleanly from every angle and catches crisp specular highlights along its curved ridges.

### Material & 4D Shader Spec (Matched to Hayican Palette)
- **Primary Surface (Dark Navy Chrome + Refractive Smoked Glass):**
  - Base tint: Deep Navy (`#102C40` / `#0B1E2D`), `Transmission` / refractive glass-chrome hybrid (`Roughness: 0.08–0.14`, `IOR: 1.45–1.55`, subtle chromatic dispersion on grazing angles).
  - Specular Reflections: Crisp Ice White (`#F7FAFC`) studio softbox reflections carving the fluid contours.
  - Fresnel / Rim Caustics: Electric Acid Lime (`#CBFF00`) grazing-angle rim highlight so the silhouette pops sharply against `#061119`–`#0A1C29` void without looking neon-gaudy.
- **4D Behavior (Time + Pointer + Scroll):**
  - *Time (Idle):* Slow, organic simplex/curl-noise vertex breathing + gentle zero-gravity drift.
  - *Pointer:* Smooth damped magnetic tilt + subtle localized surface ripple/energy shift toward cursor coordinates.
  - *Scroll:* Sculpture rotates, stretches/recedes smoothly into depth as `/02 Capabilities` enters view.

### Lighting & Post-Processing (Three.js / R3F)
- **Environment:** Custom dark studio `<Environment>` with `#F7FAFC` softbox lightformers + subtle `#102C40` fill + 1 narrow `#CBFF00` accent rim strip.
- **Post-Processing:** Ultra-fine procedural film grain (`opacity: 0.03–0.05`), subtle vignette, mild thresholded bloom so only the sharpest `#F7FAFC` speculars and `#CBFF00` rim highlights glow softly.

### Asset Budget
- Export with **Draco compression**.
- Total `.glb` size **< 1.5–2 MB** (target ~0.3–1.0 MB since geometry + shaders carry the look without heavy 4K textures).

---

## 6. Selected Work (`01–06`) — 3D Stage, List View & Placeholders

- **3D Stage View (Desktop Default):**
  - Displays the 6 projects as sleek dark cards/planes in WebGL space with subtle perspective tilt, smooth horizontal/scroll-linked focus, and subtle hover distortion + `#CBFF00` index highlight.
- **List View (Toggleable):**
  - High-contrast hairline-divided rows (`1px solid --border-subtle`): `01` | Project Title | Category (`Web` / `Mobile` / `Fullstack`) | Role | Year | Top 3 Stack Tags | Arrow `↗`.
  - Hovering a row highlights the border/index in `#CBFF00` and reveals a crisp thumbnail preview.
- **Procedural Mockup Placeholder (when `mockup.cover` is empty):**
  - Never show broken images or gray "Image coming soon" boxes.
  - Render an intentional dark blueprint card (`#0D2232` → `#102C40` subtle gradient, faint technical grid lines, large translucent index `01`, minimal device silhouette for Web vs Mobile, and `#CBFF00` status dot) so the portfolio looks finished even before final mockups are dropped in.

---

## 7. Motion & Interaction Rules

- **Easing:** Smooth architectural deceleration (`cubic-bezier(0.22, 1, 0.36, 1)` / GSAP `power3.out`). No bouncy cartoon springs.
- **Scroll:** Lenis smooth scroll on desktop; synchronized with GSAP ScrollTrigger for the Hero Sculpture transition into `/02 Capabilities`.
- **Pointer Parallax:** Damped lerp (`0.06–0.08`) on the Hero Sculpture so movement and surface response feel weighted and fluid, never jittery.
- **Reduced Motion:** When `prefers-reduced-motion: reduce` or the user toggles Reduced Motion, disable scroll-jacking, freeze parallax, and keep crisp instant/fade transitions.

---

## 8. Copy & Anti-Slop Rules

- **Voice:** Direct, confident, plain English. Write like a senior engineer, not a marketing agency.
- **Banned Patterns:** No *"Passionate developer"*, *"Crafting seamless digital experiences"*, *"Cutting-edge solutions"*, *"Let's turn your vision into reality"*, emoji labels, `"New ✨"` badges, or AI-style slash/index/kicker eyebrow labels (`"/01"`, `"//"`, `"01 / ..."`) across any section.
- **Good Examples:**
  - Hero subtitle: `Fullstack Web & Mobile · Frontend Specialist`
  - CTA: `Let's Talk` / `View Project` / `Copy Email`
  - Section headers: `HAYICAN`, `What I Build`, `Selected Work`, `Contact`
