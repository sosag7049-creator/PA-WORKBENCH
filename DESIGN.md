# PA Workbench — Design System (`DESIGN.md`)

> Single source of truth for **PA Workbench** (`web` PWA + Electron desktop wrapper).
> Visual world: **P1 Creamy-White Technical Paper + Deep Industrial Copper** (definitive light-only theme; dark mode retired by user mandate).

---

## 1. Visual World & Principles

- **Surface Mode:** `Operate` (technical hardware education workbench for 40-min classes, 2D/3D labs, diagnostics, and live D1 classrooms).
- **Brand Mark:** Classic Swiss monochrome interlocking **PA** ligature (`src/components/BrandLogo.tsx`, `public/favicon.svg`), strictly monochrome (`#171614` ink on `#e4e0d5` inset frame).
- **Anti-patterns banned permanently:** AI-SaaS navy/electric blue, neon gradients, eyebrows/kickers above `<h1>`, left-edge `side-tab` accent stripes on rounded cards/buttons, text below `11px` (`0.74rem` at `15px` root), and decorative bloat copy.

---

## 2. Color Tokens (`src/index.css` `@layer theme`)

| Role | Hex / Value | CSS Variable | Minimum Contrast |
|---|---|---|---|
| Canvas (Creamy Paper) | `#f4f2ec` | `--bg-canvas` | — |
| Surface (Cards / Sheets / Sidebar) | `#faf9f5` | `--bg-surface` | — |
| Elevated (Sheet Headers / Pills / Active) | `#ebe7de` | `--bg-elevated` | — |
| Inset (Inputs / Tracks / Bars) | `#e4e0d5` | `--bg-inset` | — |
| Hover Tint | `rgba(23, 22, 20, 0.06)` | `--bg-hover` | — |
| Subtle Border | `rgba(23, 22, 20, 0.11)` | `--border-subtle` | — |
| Strong Border | `rgba(23, 22, 20, 0.24)` | `--border-strong` | — |
| Primary Ink | `#171614` | `--text-primary` | `> 16:1` |
| Secondary Ink | `#56534c` | `--text-secondary` | `> 7.0:1` |
| Muted / Meta Ink | `#66625a` | `--text-muted` | `>= 4.8:1` on elevated |
| Primary Accent / Copper CTA | `#b94818` (hover `#993910`) | `--accent-data` | `>= 5.3:1` white text |
| Success / Completed Sage | `#1f693f` | `--accent-mem` | `>= 5.5:1` on elevated |
| Warning / Brass | `#966b12` | `--accent-cpu` | `>= 4.6:1` |
| Danger / Fault | `#b82929` | `--accent-danger` | `>= 5.6:1` |
| 2D Drafting Mat | `#f0ede5` + `24px` `rgba(23,22,20,0.045)` grid | `.lab-canvas` | — |
| Circuit SVG Bezel | `#1b1a18` recessed instrument plate | `.lab-canvas > svg.svg-interactive` | AAA internal telemetry |

---

## 3. Typography & Scale (`1rem = 15px` root)

- **Body & UI Controls:** `IBM Plex Sans` (`400`, `500`, `600`, `700`) — `--font-sans`.
- **Technical Headings, Indices, Timers, Metrics & Badges:** `JetBrains Mono` (Dashboard, Classes, Teacher Console, Command Palette) and `IBM Plex Mono` (`--font-mono`), always with `font-variant-numeric: tabular-nums`.
- **Hard Floor:** No functional UI text below `0.74rem` (`11.1px`); Dashboard/Classes/Teacher metadata uses `>= 0.76rem` (`11.4px`).
- **Heading Hierarchy:** Every main view leads with a single `<h1>` (`clamp(1.36rem, 1.12rem + 0.85vw, 1.82rem)`), with zero eyebrow/kicker above it, followed by `<h2>` section heads wired via `aria-labelledby`.

---

## 4. Layout, Spacing & Component Architecture

- **CSS Cascade Order:** `@layer reset, theme, base, layout, components, studio3d, utilities;`.
- **Spacing Scale:** `4px / 8px / 16px / 24px / 32px` (Density `7/10`).
- **Radii:** Sheets `10px`, inputs/CTAs/pills `7px–8px`, badges/icon frames `5px–6px`, gauge pips `2px`.
- **Collapsible Sidebar (`src/components/AppSidebar.tsx`, adapted from 21st.dev `#50363`):**
  - Expanded `240px` ↔ Collapsed `64px` (`300ms cubic-bezier(0.22, 1, 0.36, 1)`, zero bounce).
  - Fixed-anchor icon column (`48px` row inside `8px` padding; icons stay centered without horizontal jump).
  - Staged label step-aside (`100ms` blur-out on collapse; `120ms` delayed sharpen-in on expand).
  - Sliding active pill (`translateY`), unclipped collapsed tooltip (`400ms` delay, instant neighbor swap), `Ctrl+B`/`⌘B` shortcut, and responsive off-canvas drawer below `980px`.
- **Quick Command Palette (`src/components/CommandPalette.tsx`):** `Ctrl+K` / `⌘K` search across all 10 classes, 2 3D models, 9 diagnostic cases, and glossary terms.
- **Motion & Accessibility:**
  - Spatial motion strictly respects `@media (prefers-reduced-motion: reduce)` / `no-preference`.
  - Visible `2px solid var(--accent-data)` `:focus-visible` outlines (inset `-2px` inside rounded sheets).
  - Primary interactive controls and mobile targets `>= 44px` height; verified at `1440×900` and `390×844`.
