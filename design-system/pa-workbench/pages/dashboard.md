# PA Workbench — Page Override: Dashboard (`CourseMapView`)

> **Scope:** Applies **exclusively** to `src/components/CourseMapView.tsx` via the `.pa-dashboard` CSS namespace (`src/components/CourseMapView.css`).
> Overrides `design-system/pa-workbench/MASTER.md` where specified below.

---

## 1. Palette Override (P1 Creamy-White Technical Paper + Deep Copper · Definitive Light Only)

| Role | Creamy-White Light (P1) | Token | Contrast Check |
|---|---|---|---|
| Canvas | `#f4f2ec` | `var(--bg-canvas)` | — |
| Sheet Surface | `#faf9f5` | `var(--bg-surface)` | — |
| Elevated Header / Chip | `#ebe7de` | `var(--bg-elevated)` | — |
| Primary Text | `#171614` | `var(--text-primary)` | `> 16:1` |
| Secondary Text | `#56534c` | `var(--text-secondary)` | `> 7.0:1` |
| Metadata / Captions | `#57534b` | `var(--ds-text-meta)` | `>= 5.5:1` on surface & elevated |
| Primary CTA Fill (rest) | `#b94818` | `var(--ds-cta-bg)` | `>= 5.3:1` with `#ffffff` |
| Primary CTA Fill (hover) | `#993910` | `var(--ds-cta-bg-hover)` | `>= 6.8:1` with `#ffffff` |
| Completed / Success | `#1f693f` | `var(--accent-mem)` | `>= 5.5:1` on surface & elevated |
| Idle Graphical Border | `rgba(25,24,21,0.36)` | `var(--ds-pip-idle-border)` | `>= 3:1` (WCAG 1.4.11) |

---

## 2. Typography (Inherited from `MASTER.md` · 11px Floor Guarded)

- Root `html` sets `font-size: 15px` (`1rem = 15px`); minimum functional text size inside `.pa-dashboard` is `0.76rem` (`11.4px`).
- **Heading & Technical Data Font:** `JetBrains Mono` (`500`, `600`, `700`, `tabular-nums`) — `<h1>` title, `<h2>` sheet titles, module indices, module titles, session buttons `01`–`10`, KPI percentage, and pills.
- **Body & Controls Font:** `IBM Plex Sans` (`400`, `500`, `600`, `700`) — orientation line, module subtitles, input text, and button labels.

---

## 3. Spacing, Semantics & Interactions (`MASTER.md` + `craft-floor.md`)

- **Spacing Scale:** `--ds-space-xs: 4px`, `--ds-space-sm: 8px`, `--ds-space-md: 16px`, `--ds-space-lg: 24px`, `--ds-space-xl: 32px`.
- **Radii:** Sheet `10px`, primary CTA & input `8px`, secondary controls/badges/frames `6px`, gauge pips `2px`.
- **Craft Floor & A11y Rules:**
  - No eyebrow/kicker above `<h1>Arquitectura de PC</h1>`.
  - Proper heading hierarchy (`<h1>` + `<h2>` linked via `aria-labelledby`), valid `role="progressbar"` track, interactive `01`–`10` session buttons with non-color state legend (`Completada · Actual · Pendiente`), and explicit `<label>` + `maxLength={60}` + clear control for certificate name.
  - Touch targets `>= 44px` on primary CTA, secondary button, and profile input.
  - Branded `::selection` and `caret-color: var(--accent-data)`.
  - Spatial entrance and chevron translation opt in strictly under `@media (prefers-reduced-motion: no-preference)`.
