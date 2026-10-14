---
name: Academic Utility
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#444654'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#757685'
  outline-variant: '#c5c5d6'
  surface-tint: '#3452d0'
  primary: '#002dad'
  on-primary: '#ffffff'
  primary-container: '#2948c7'
  on-primary-container: '#bfc8ff'
  inverse-primary: '#b9c3ff'
  secondary: '#4f5c8e'
  on-secondary: '#ffffff'
  secondary-container: '#b7c4fd'
  on-secondary-container: '#435081'
  tertiary: '#00435d'
  on-tertiary: '#ffffff'
  tertiary-container: '#005c7e'
  on-tertiary-container: '#88d4ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b9c3ff'
  on-primary-fixed: '#001257'
  on-primary-fixed-variant: '#1136b8'
  secondary-fixed: '#dce1ff'
  secondary-fixed-dim: '#b7c4fd'
  on-secondary-fixed: '#071747'
  on-secondary-fixed-variant: '#374475'
  tertiary-fixed: '#c4e7ff'
  tertiary-fixed-dim: '#7bd0ff'
  on-tertiary-fixed: '#001e2c'
  on-tertiary-fixed-variant: '#004c69'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: '0'
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: '0'
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system reflects a modern, authoritative, and frictionless campus utility. Built for students, faculty, and administrative staff navigating high-stress moments—such as losing personal electronics, identification, or academic materials—the aesthetic balances absolute institutional credibility with immediate, approachable clarity. 

The aesthetic is rooted in **Corporate / Modern utilitarianism**, borrowing structural clarity from engineering principles while deploying generous whitespace, crisp geometry, and legible data visualizations. It rejects playful gimmicks and heavy decorative distractions, opting instead for high-contrast scannability, rapid status recognition, and transparent operational states.

Key emotional goals:
- **Reassurance & Trust:** Solid, institutional blues convey systemic order, accountability, and security.
- **Clarity under Pressure:** Structured forms, distinct status indicators, and predictable navigational rails minimize cognitive overload during urgent reporting.
- **Empowerment & Inclusion:** Universally accessible type scales, explicit validation feedback, and touch-optimized tap targets serve diverse student and staff cohorts across low-end mobile devices and laboratory workstations alike.

## Colors

The palette balances institutional gravitas with vibrant operational highlights:

- **Primary (`#2948C7` - Deep Indigo):** The core brand anchor. Used for high-emphasis interactive triggers, active navigation items, progress rails, and structural focal points.
- **Secondary (`#172554` - Deep Navy):** Provides architectural anchoring for app shells, headers, dense datagrid headers, and deep container backgrounds.
- **Tertiary (`#38BDF8` - Sky Blue Accent):** Energetic signal color used for interactive focus rings, match notifications, informational callouts, and secondary link hovers.
- **Canvas & Surfaces:**
  - Base canvas: `#F8FAFC` (Soft Cool Slate White) ensures soft contrast against display backlights.
  - Card & Modal surfaces: `#FFFFFF` (Pure White) creates clean, layered planes.
  - Border & Dividers: `#E2E8F0` (Light Slate Border) defines boundaries crisply without visual noise.
- **Text & Content:**
  - Primary text: `#0F172A` (Dark Slate) achieves high contrast and AA/AAA compliance against `#FFFFFF` and `#F8FAFC`.
  - Secondary text: `#64748B` (Muted Slate) handles metadata, helper labels, and inactive placeholders.

### Semantic Status Tokens
Status indicators must pair color with explicit iconography and high-contrast text:
- **Verified / Success (`#16A34A`):** Used for "Approved", "Returned", and positive match confirmations. Tint background: `#F0FDF4`, border: `#BBF7D0`.
- **Pending / Warning (`#D97706`):** Used for "Awaiting Intake", "Potential Match", and "Claim Pending". Tint background: `#FFFBEB`, border: `#FDE68A`.
- **Urgent / Critical (`#DC2626`):** Used for urgent loss alerts, high-value item notices, rejections, and destructive actions. Tint background: `#FEF2F2`, border: `#FECACA`.
- **Neutral / Informative (`#2563EB`):** Used for "Reported" and "Available for Pickup". Tint background: `#EFF6FF`, border: `#BFDBFE`.

## Typography

The design system standardizes completely on **Inter** to ensure maximum typographic cohesion, mechanical precision, and native screen rendering performance across desktop displays and mobile platforms.

- **Headlines & Titles:** Set with tighter negative letter-spacing (`-0.01em` to `-0.02em`) and strong semi-bold to bold weights (`600`/`700`). This ensures clean section hierarchies that command attention without shouting.
- **Body Text:** Renders at `400` weight with standard open line heights (1.4–1.5x) to maintain effortless readability across multi-paragraph property descriptions, intake notes, and verification instructions.
- **Labels, Badges & Interactive Metadata:** Explicitly elevated to `600` weight with subtle positive letter spacing (`0.01em` to `0.03em`) to enhance legibility at small scale within dense status badges, data tables, and input headers.
- **Form Elements:** Field inputs leverage `body-md` (14px) for desktop data density and scale to a minimum `16px` on mobile screens to prevent automated iOS/Android browser zoom triggers.

## Layout & Spacing

The layout model enforces a strict, predictable vertical and horizontal rhythm founded on an 8pt base grid with a 4pt micro-increment.

### Grid Foundations
- **Desktop (>= 1024px):** 12-column responsive fluid grid with `2rem` (32px) margins and `1.5rem` (24px) gutters. Maximum content canvas constrained to `1280px` centered width for dashboard views and `840px` for multi-step intake flows.
- **Tablet (768px – 1023px):** 8-column layout with `1.5rem` (24px) margins and `1rem` (16px) gutters.
- **Mobile (< 768px):** 4-column layout with `1rem` (16px) margins and `1rem` (16px) gutters. Full-width horizontal action bars lock to the viewport bottom for quick finger access.

### Navigation Architecture
- **Public View:** Clean single-tier sticky header showcasing quick-search bar, recent publicly viewable notices, and role-based login entry points.
- **Student Dashboard:** Top utility bar with left-aligned persistent context switcher (My Claims, Reported Items, Match Notifications).
- **Staff & Admin Consoles:** Fixed 260px left sidebar navigation with collapsed icon-only state (64px) for data tables. Multi-column workspace view allows split filtering and inline inspection of claims and matching feeds.

## Elevation & Depth

Visual hierarchy uses a refined hybrid approach: **low-contrast structural outlines** layered with **diffused cool-tinted ambient shadows**. Rather than relying on dramatic elevation jumps, surfaces stay visually grounded to emphasize precision and stability.

- **Level 0 (Canvas Base):** Surface color `#F8FAFC`. Completely flat with zero elevation.
- **Level 1 (Cards, Modules, List Rows):** Pure white `#FFFFFF` surface bounded by a crisp 1px stroke of `#E2E8F0`. Shadow: `0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)`.
- **Level 2 (Dropdowns, Flyouts, Hovered Cards):** `#FFFFFF` surface with a 1px border of `#CBD5E1`. Shadow: `0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)`.
- **Level 3 (Modals, Slide-over Drawers, Floating Bars):** `#FFFFFF` surface with `0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.04)`. Paired with a backdrop dim of `rgba(15, 23, 42, 0.45)` with a subtle `backdrop-blur(4px)` layer to retain campus environment context without visual distraction.

## Shapes

The design system utilizes balanced **Rounded (Level 2)** geometry, standardizing corner radii between `0.5rem` (8px), `0.75rem` (12px), and `1rem` (16px). This delivers a friendly, contemporary aesthetic while maintaining structural stability.

- **Inputs, Buttons, and Chips:** Standardized at `0.75rem` (12px) border radius for unified form alignment.
- **Cards, Panels, and Containers:** Configured with `0.75rem` (12px) to `1rem` (16px) corner radius, matching modern student device expectations.
- **Status Badges & Avatar Containers:** Fully pill-shaped (`9999px`) or `0.5rem` (8px) depending on contextual density. Status badges inside high-density tables use `0.375rem` (6px) for compact alignment.
- **Borders & Dividers:** Standardized at crisp 1px thickness (`#E2E8F0`). High-priority or active focus outlines use 2px solid primary or sky blue stroke (`#38BDF8`).

## Components

### Buttons
- **Primary:** Solid `#2948C7` background, `#FFFFFF` text, `12px` border-radius, `0.75rem 1.25rem` padding. Hover: `#1E3A8A`. Focus: `0 0 0 3px rgba(56, 189, 248, 0.45)`.
- **Secondary / Institutional:** `#172554` background, `#FFFFFF` text. Used for administrative actions, bulk operations, and report exports.
- **Outline / Ghost:** `#FFFFFF` background, 1px `#E2E8F0` border, `#0F172A` text. Hover: `#F1F5F9` background, `#1E293B` text.
- **Destructive:** `#DC2626` background, `#FFFFFF` text. Hover: `#B91C1C`.

### Status Badges (Semantic Reports)
Badges feature an explicit status pill (`0.375rem` radius or pill `9999px`), `font-weight: 600`, `12px` text, and a mandatory 6px leading status dot:
- **Reported:** Background `#EFF6FF`, Border `#BFDBFE`, Text `#1D4ED8`, Dot `#2563EB`.
- **Awaiting Intake:** Background `#FFFBEB`, Border `#FDE68A`, Text `#B45309`, Dot `#D97706`.
- **Available:** Background `#F0FDF4`, Border `#BBF7D0`, Text `#15803D`, Dot `#16A34A`.
- **Potential Match:** Background `#FAF5FF`, Border `#E9D5FF`, Text `#7E22CE`, Dot `#9333EA` (Special alert color indicating algorithmic item correlation).
- **Claim Pending:** Background `#FEF3C7`, Border `#FCD34D`, Text `#92400E`, Dot `#F59E0B`.
- **Approved:** Background `#ECFDF5`, Border `#A7F3D0`, Text `#047857`, Dot `#10B981`.
- **Returned:** Background `#F1F5F9`, Border `#CBD5E1`, Text `#475569`, Dot `#64748B`.

### Form Fields & Inputs
- Inputs feature `44px` minimum height, 1px `#E2E8F0` border, `#FFFFFF` background, and `12px` radius.
- Active focus state: 1px border `#2948C7` accompanied by an outer `0 0 0 3px rgba(56, 189, 248, 0.35)` halo.
- Labels are positioned outside the input at `12px` (`label-md`), semi-bold, color `#0F172A`. Helper text sits below at `12px`, `#64748B`.

### Cards & Item Feed Modules
- Base card: `#FFFFFF` background, 1px `#E2E8F0` border, `16px` radius, `1.25rem` internal padding.
- Item Card features an upper 16:9 media slot with an overlay badge for intake status and timestamp, followed by item title (`headline-sm`), category tag, location found/lost, and clear single primary action ("Claim Item" or "View Evidence").

### Lists & Activity Logs
- Alternating subtle borders (`1px solid #E2E8F0`). Row hover uses `#F8FAFC`.
- Split views display verification timeline stages (Intake -> Custody Locker -> Verification -> Handover) with active stages glowing in `#2948C7` and completed checkmarks in `#16A34A`.