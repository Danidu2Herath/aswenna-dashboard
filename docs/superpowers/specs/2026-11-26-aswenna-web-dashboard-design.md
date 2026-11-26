# Aswenna Web Dashboard — Design

Date: 2026-11-26
Status: awaiting approval
Author: Danidu S Herath (Veyra Solutions) with Claude

---

## 1. Intent and why

Aswenna is an agricultural intelligence platform for Sri Lankan smallholder farmers
(Veyra Solutions, proposal v2.0). Farmers use a mobile-first PWA. This project is the
**staff-facing web dashboard** — the desktop side of the same product — used by three
roles: **admin**, **technician** and **extension officer**.

The proposal (§5.2) states the officer dashboard is "the same web codebase with a desktop
layout". This dashboard is therefore built so it can live alongside, or be merged into,
the farmer app codebase later: same tokens, same component conventions.

Why it matters now: the proposal's gate G2 (end of month 5) requires diagnosis review,
alerts and device monitoring working end to end, and gate G3 requires a field pilot. None
of those work without the staff dashboard. Officers review uncertain AI diagnoses
(FR10), technicians keep devices alive (FR14), and admins need to see whether the pilot
is hitting the §8.5 success measures.

---

## 2. Goals

- One dashboard, three role-based views, sharing a single shell and component set.
- Every screen built from the **Aswenna Design System v1.0** tokens — nothing generic.
- **Light and dark themes**, both first-class.
- Layout patterns grounded in the four approved references (see §5).
- **English only**, but all user-visible strings kept in one place so Sinhala and Tamil
  can be added later without re-touching every screen.
- A working, clickable prototype on realistic mock data — no backend required to view it.

## 3. Non-goals

- The farmer app (mobile PWA, trilingual, SMS, offline queue). Separate work.
- Sinhala and Tamil UI in this phase.
- Real API calls, authentication against a real server, or a database.
- Subscriptions and billing screens — pricing is not decided (proposal §9.1).
- Mobile-first layouts. This is a desktop dashboard; it should degrade gracefully to
  tablet, but phones are the farmer app's job.

## 4. Anti-goals — what would make this a failure even if it works

- **Looking like the references.** Horizon's purple-on-navy and Purity's teal are
  borrowed layouts only. If the result reads as "Horizon UI with different data", it has
  failed.
- **A cold, clinical SaaS grey.** The design system is explicit: warm parchment, not
  sterile white; green-tinted borders, not generic grey. A dashboard that drops the warmth
  because "dashboards are grey" has failed.
- **A dark mode invented from scratch.** Dark must come from the brand's own dark green
  (#06271B) and the existing ramps, not a default slate palette.
- **Density for its own sake.** Extension officers are field staff, not traders. Screens
  should be readable at a glance, not a Bloomberg terminal.

## 5. Constraints

| Constraint | Source |
|---|---|
| React + TypeScript (`.tsx`), Tailwind CSS, kept simple | User |
| Aswenna Design System v1.0 tokens are mandatory | `aswenna-design-system.docx` |
| Feature scope comes from the proposal | `Aswenna_Proposal_v2.docx` |
| Layouts informed by 4 Figma references (all reviewed) | User |
| Logos from the Veyra Drive folder (horizontal / vertical / icon / watermark) | User |
| English only this phase | User |
| Light + dark themes | User |

**References reviewed** (all four opened and read):

1. **CRM Dashboard — Customers List** — sidebar with active-item pill, three stat cards in
   one grouped panel, a single wide table card with search + sort + pagination, soft status
   pills. → the model for every list page.
2. **Analytics Dashboard** — compact filter bar above the content, small stat tiles with
   sparklines, two-column card rows, ranked lists with progress bars. → the model for the
   officer area dashboard and pilot KPIs.
3. **Horizon UI** (light + dark pages) — icon-led stat strip, mixed card grid of charts,
   tables and calendars, and a genuine dark-mode treatment. → the model for the admin
   overview grid and for how dark mode is structured.
4. **Purity UI** (dashboard + tables) — clean breadcrumb + page title, 4-up stat row,
   table with inline status pills and completion bars, timeline/activity list in a right
   rail. → the model for the shell header, audit log and activity feeds.

---

## 6. Approaches considered

**A. Static HTML/CSS mockups first, React afterwards.**
Fastest to a picture, but the work is thrown away and the real build re-litigates every
decision. Two sources of truth for the same screens.

**B. Build the design directly as React + TSX + Tailwind with mock data. (chosen)**
The design artifact *is* the codebase. Review happens on screenshots of the running app,
so what is approved is exactly what exists. Matches the stack already chosen, and the
component library (cards, chips, tables, charts) is the deliverable that the farmer app
can later share. Risk: visual iteration is slightly slower per round than editing a
mockup — accepted, because there is no translation step at the end.

**C. Produce a Figma file via the Figma MCP, then build from it.**
Good for a design handoff to other people, but the user is both designer and developer
here, and it duplicates effort: every change would need making twice.

**Chosen: B.** The tech stack was given, so this is recorded as my call, not a decision
the user was asked to make. The user approved the sequencing ("design first, improve
later") in conversation.

---

## 7. Visual design

### 7.1 Light theme (from the design system, unchanged)

| Role | Token | Value |
|---|---|---|
| Page background | `bg` | `#F4F4E6` parchment |
| Alternate background | `bg-alt` | `#E9EBD6` |
| Card / panel | `surface` | `#FFFCF4` warm white |
| Card border | `card-line` | `rgba(26,106,46,0.16)` |
| Card shadow | `shadow-card` | `0 2px 12px rgba(26,106,46,0.06)` |
| Primary text | `text` | `#1D1D1F` |
| Muted text | `text-soft` | `#5F5F64` |
| Action / link | `accent` | `#0071E3` |
| Action hover | `accent-ink` | `#0063C6` |
| Brand green accent | `brand-tertiary` | `#1A6A2E` |
| Light green band | `section-light` | `#EDF2DE` |

### 7.2 Dark theme (derived from brand-dark and the existing ramps)

Dark mode is **not** a generic slate palette. It is built from the logo disc green
`#06271B` and the leaf accent `#C9E2AD`, with accents lifted one or two steps up the
existing ramps so they stay legible on dark.

| Role | Value | Where it comes from |
|---|---|---|
| Page background | `#041C13` | brand-dark, deepened |
| Card / panel | `#06271B` | `brand-dark` exactly |
| Raised panel / hover | `#0B3A28` | brand-dark, lifted |
| Card border | `rgba(201,226,173,0.14)` | leaf accent `#C9E2AD` at low alpha |
| Primary text | `#F4F4E6` | the parchment `bg`, inverted — ties the themes together |
| Muted text | `#A3B29D` | parchment desaturated toward the leaf green |
| Action / link | `#2988FF` | `primary-500` (brighter than `#0071E3` for dark) |
| Action hover | `#51A9FF` | `primary-400` |
| Brand green accent | `#47C264` | `tertiary-400` (brighter than `#1A6A2E` for dark) |
| Success / positive | `#28A745` | `tertiary-500` |

Implementation: CSS custom properties on `:root` and `.dark`, surfaced to Tailwind via
`@theme`. Theme choice persists in `localStorage` and defaults to the OS setting.

### 7.3 Typography

The design system's `display` / `hero-title` / `section-title` styles are marketing
styles and are **excluded** from the dashboard. The dashboard uses:

| Use | Style | Size / weight |
|---|---|---|
| Page title | `heading-2xl` | 1.875rem / 600 |
| Card title | `heading-lg` | 1.25rem / 600 |
| Section label above a group | `eyebrow`, reduced to 0.75rem, uppercase, letter-spaced | 600, `brand-tertiary` |
| Stat value | 2rem / 600, tabular numerals | heading family |
| Body / table cell | `body-sm` | 0.875rem / 400 |
| Metadata, captions | `body-xs` | 0.75rem / 400 |
| Button | `button` | 1rem / 500 |
| Chip | `chip` | 0.75rem / 500 |

Font stack as specified: SF Pro Display / SF Pro Text with Inter as the web fallback.
Tracking −0.022em on headings. Noto Sans Sinhala / Tamil stay in the stack now so adding
those languages later needs no font work.

### 7.4 Shape, depth, motion

- Cards `radius-lg` 22px; inner panels `radius-md` 18px; chips and icon tiles
  `radius-xs` 8px; buttons and filter pills `radius-pill`.
- `shadow-card` at rest; `shadow-lg` on hover for interactive cards, with the
  `translateY(-4px)` lift from the design system — applied to clickable cards only
  (device cards, diagnosis cards), never to static panels or table rows.
- One easing curve everywhere: `cubic-bezier(0.28,0.11,0.32,1)`; 200ms for
  micro-interactions, 320ms default. `prefers-reduced-motion` respected.
- Glassmorphism (72% white, `blur(20px) saturate(180%)`) is used only on the sticky top
  bar, matching the design system's header tokens — light header on parchment, dark
  header on `#06271B`.

### 7.5 Chips — reused exactly as the design system defines them

The six chip variants map directly onto this product's status vocabulary, which is why
the design system is a good fit for a dashboard at all:

| Variant | Colour | Used for |
|---|---|---|
| Measured | blue | sensor-sourced readings, activated devices |
| Estimated | amber | map/model-derived soil values, predicted stages |
| Planned | purple | scheduled tasks, devices in stock awaiting activation |
| Neutral | grey | retired devices, inactive accounts |
| Note | orange | needs attention: weak battery, plot falling behind |
| Live | green, pulsing | device reporting now, service up |

This is the single strongest tie between the brand and the dashboard: the proposal labels
every soil value as Measured / Estimated / Reported (§3.2), and the design system already
has chips for exactly that.

---

## 8. Shell and navigation

```
┌──────────────┬──────────────────────────────────────────────────────┐
│  [Aswenna]   │  Overview                              ⌕  ☾  🔔  (DH) │  ← sticky glass bar
│              ├──────────────────────────────────────────────────────┤
│  ▸ Overview  │                                                      │
│  ▸ Users     │   ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐        │
│  ▸ Devices   │   │ stat   │ │ stat   │ │ stat   │ │ stat   │        │
│  ▸ Areas     │   └────────┘ └────────┘ └────────┘ └────────┘        │
│              │                                                      │
│  SYSTEM      │   ┌───────────────────────┐ ┌──────────────────┐     │
│  ▸ Health    │   │  chart card           │ │  list card       │     │
│  ▸ Audit log │   └───────────────────────┘ └──────────────────┘     │
│              │                                                      │
│  ┌─────────┐ │   ┌──────────────────────────────────────────┐       │
│  │ DH      │ │   │  table card                              │       │
│  │ Admin   │ │   └──────────────────────────────────────────┘       │
│  └─────────┘ │                                                      │
└──────────────┴──────────────────────────────────────────────────────┘
```

- **Sidebar** 260px, warm-white surface, Aswenna horizontal logo at top. Nav items are
  filtered by role. Active item is a filled pill in `accent` with white text (CRM
  reference). Grouped with small `eyebrow` labels in `brand-tertiary`. User card pinned
  to the bottom (CRM + Analytics references). Collapsible to 72px icons.
- **Top bar** sticky, frosted glass, holds the page title, a search field, the
  **theme toggle**, notifications and the avatar menu (Purity + Horizon references).
- **Content** max-width 1520px with 22px gutters, 24px grid gap.

A single `<AppShell>` serves all three roles; the nav config is per role, so an officer
never sees admin routes.

---

## 9. Pages

### 9.0 Shared (all roles)

| # | Page | Content |
|---|---|---|
| S1 | **Sign in** | A styled sign-in screen — Aswenna logo, email and password, on a split layout with the brand-dark panel (Purity reference). Non-functional in the prototype: any sign-in lands you in the app. |
| S2 | **Role switcher** | A prototype-only control in the avatar menu to jump between admin, technician and officer, so all three views can be reviewed without three logins. Clearly marked as a demo affordance and trivially removable. |
| S3 | **Profile & settings** | The signed-in user's own details, language (English, with the selector present and disabled for Sinhala/Tamil), theme preference, notification preferences. |
| S4 | **Not found / no access** | A plain branded state for a bad route or a page the role cannot see. |

### 9.1 Admin

| # | Page | Content |
|---|---|---|
| A1 | **Overview** | Platform stat strip (farmers, active plots, devices online, diagnoses awaiting review). **Pilot KPI panel** tracking proposal §8.5: weekly active farmers vs 60% target, on-time task completion vs 70%, diagnosis accuracy vs 80%, sensor readings received vs 90% — each as a value with its target and a trend sparkline. Registration trend chart, recent audit activity rail. |
| A2 | **Users** | Every account: farmers, technicians, officers, admins. Table with role filter, area filter, status chip, search, pagination (CRM reference). Add / edit / deactivate; assign role and area. Row click → user detail drawer. |
| A3 | **Device inventory** | Every device the organisation owns, registered by serial before anyone activates it. Type (soil node / weather station / handheld probe / gateway), lifecycle chip: **In stock → Activated → Faulty → Retired**, assigned farmer and land once activated, technician who installed it. Bulk-register new stock. |
| A4 | **Areas & assignments** | Areas, farmer organisations and villages; which officer and technician covers each; farmer counts per area. Drives what officers and technicians can see. |
| A5 | **System health** | Service status board: API / plan engine, ML diagnosis service, landing page, SMS gateway, MQTT broker, PostgreSQL + PostGIS, and the external feeds (Open-Meteo, Sentinel-2, HARTI prices). Each row: Live / degraded / down chip, response time, last check, 24-hour uptime bar. Separate **data-feed freshness** panel showing when each feed last updated and whether the app is serving cached values (proposal §5.3 fallbacks). |
| A6 | **Audit log** | Who did what and when: logins, account changes, role changes, device registration and activation, diagnosis reviews, broadcasts, consent changes. Filter by actor, action type and date; expandable rows for detail; export. |
| A7 | **Diagnosis model** | Active model version and accuracy, the **confidence threshold** below which a diagnosis escalates to an officer (FR10, adjustable here), volume diagnosed vs escalated, per-crop accuracy, model version history. |
| A8 | **Crop templates & treatments** | The crop plan templates (paddy, chilli, big onion, tomato) and the treatment catalogue, each marked expert-reviewed or not (proposal §8.4 requires agronomist review). Read, edit, version. |
| A9 | **Broadcasts & messaging** | Every alert and broadcast sent, by channel (app / SMS), with delivery and failure counts and SMS segment spend — SMS is a named cost driver (§9.2), and Sinhala/Tamil messages cost more segments. |
| A10 | **Consent & data requests** | What each farmer has agreed to share and when; export and deletion requests. Required by Sri Lanka's PDPA No. 9 of 2022 (§6.2 Privacy). |

### 9.2 Technician

| # | Page | Content |
|---|---|---|
| T1 | **Overview** | Their own fleet at a glance: devices online, weak batteries, nodes not reporting, open maintenance tasks. Attention list first — the proposal says a weak device raises a maintenance task *before* it fails (§4.3), so that list is the page's centre of gravity. |
| T2 | **My devices** | Every device they installed on farmer accounts. Table/card hybrid: device ID and type, **battery state**, **reporting or silent**, signal strength, last seen, the **farmer** and the **land** it serves. Filter by status and area. |
| T3 | **Device detail** | Opened by clicking a device, as requested: the farmer and their contact, the land it is linked to (with plot map), battery history, signal history, recent readings, install date and photos, maintenance task history, and actions — replace, mark faulty, retire, recalibrate. |
| T4 | **Farmers** | Farmer accounts the technician manages: create an account for a farmer in the field, edit details, see their lands and devices. |
| T5 | **Farmer detail** | One farmer: contact, organisation, lands, cultivations, devices, consent state. Entry point for linking a new device to one of their lands. |
| T6 | **Activate device** | A short guided flow: scan or enter serial → confirm it exists in admin's inventory → choose farmer → choose land → place and calibrate → confirm first reading received. |

### 9.3 Extension officer

| # | Page | Content |
|---|---|---|
| O1 | **Area dashboard** | Their area only: farmers and plots, crops and growth-stage distribution, plots falling behind, diagnoses waiting on them, device health summary, weather and disease-risk alerts for the area. Modelled on the Analytics reference. |
| O2 | **Plots & cultivations** | Every cultivation in the area: farmer, crop, stage, planting date, satellite crop-health trend vs the expected curve, and a **falling behind** filter. |
| O3 | **Diagnosis review** | The queue of AI diagnoses below the confidence threshold (FR10). Photo, the model's two or three candidate matches with confidences, farmer and plot context, crop stage — and the officer's decision: confirm, change the diagnosis, or request another photo. Confirming pushes treatment tasks into the farmer's plan. |
| O4 | **Device health** | Devices across their area with battery and reporting state, so an officer can chase a technician. Read-only. |
| O5 | **Broadcasts** | Compose advice to every farmer in the area, or a filtered subset (crop, stage, village), choose channel (app / SMS), preview, send; plus the history of what was sent. |
| O6 | **Farmers** | Farmers in the area. **Consent-gated**: without consent, only aggregate and non-identifying information is shown, with an explicit "consent not given" state rather than blank fields (§3.7). |

---

## 10. Components to build

`AppShell`, `Sidebar`, `TopBar`, `ThemeToggle`, `PageHeader`, `Card`, `StatCard`,
`Chip` (6 variants), `StatusDot`, `DataTable` (sort, search, pagination, empty state),
`FilterBar`, `Button` (primary / ghost / light), `Avatar`, `Drawer`, `Modal`, `Tabs`,
`ProgressBar`, `Sparkline`, `LineChart`, `BarChart`, `DonutChart`, `UptimeBar`,
`Timeline`, `EmptyState`, `Toast`.

Charts: **Recharts**, themed from the CSS variables so both themes work without a second
chart config. Icons: **lucide-react**. Routing: **react-router**. Build: **Vite**.
Tailwind v4, CSS-first `@theme` config — this matches the design system's own statement
that components are built with CSS custom properties.

Mock data lives in typed fixtures (`src/mock/`) shaped to the proposal's data model
(§5.4): Land, Cultivation, Task, StageConfirmation, Observation, CropHealthIndex,
Diagnosis, Consent, plus Device, User, Area, AuditEntry, ServiceStatus.

---

## 11. What is left to the builder

- Exact mock values, names and dates (realistic Sri Lankan districts, villages and
  farmer names; crops limited to paddy, chilli, big onion, tomato).
- File and folder naming within `src/`.
- Precise chart configuration and axis formatting.
- Icon choice per nav item and per device type.
- Table column widths and responsive breakpoint behaviour.

## 12. Decisions recorded as mine, not the user's

- Build-as-design (approach B) rather than throwaway mockups.
- The dark palette values in §7.2, derived from brand-dark and the existing ramps.
- Excluding the marketing display type styles from the dashboard.
- Device lifecycle states (In stock / Activated / Faulty / Retired).
- Recharts, lucide-react, react-router, Vite, Tailwind v4.
- Admin pages A4–A10 were suggested by me from the proposal and accepted in conversation;
  billing was deliberately excluded.
- Adding the shared pages S1–S4 (sign-in, prototype role switcher, profile, not-found),
  which the conversation did not cover but which the prototype cannot be reviewed without.
- Accounts are **deactivated, never deleted**, so the audit log and consent history stay
  intact — consistent with the PDPA requirement in §6.2.
- Logo usage: horizontal colour mark in the light sidebar, horizontal white on dark, icon
  mark when the sidebar is collapsed and as the favicon. Files come from the Veyra Drive
  Exports folder (Horizontal / Vertical / Icon / Watermarks).
