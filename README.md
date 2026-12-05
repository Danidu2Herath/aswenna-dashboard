# Aswenna — Staff Web Dashboard

The desktop side of **Aswenna**, an IoT-enabled agricultural intelligence platform for
Sri Lankan smallholder farmers (Veyra Solutions). Farmers use a mobile PWA; this is the
dashboard for the people behind them: **admins**, **technicians** and **extension officers**.

Built as a working prototype on realistic mock data — no backend required.

## Running it

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

## The three roles

The app signs you straight in as an admin. Switch roles from the **avatar menu** in the top
right — a prototype-only control, clearly marked, and the choice is remembered across reloads.

| Role | What they get |
|---|---|
| **Admin** | Overview with the pilot success measures from the proposal (§8.5), users, device inventory, areas & assignments, system health, diagnosis model and its escalation threshold, crop templates, broadcasts, consent & data requests, audit log |
| **Technician** | Fleet overview led by what needs attention, their installed devices, device detail (farmer, land, battery and signal history, maintenance), farmer accounts, and a guided device-activation flow |
| **Extension officer** | Area dashboard, plots & cultivations with a falling-behind filter, the diagnosis review queue, device health, broadcasts, and a consent-gated farmer list |

Officers only ever see their own area, and a farmer who has not consented to data sharing
is never identified by name (proposal §3.7, PDPA No. 9 of 2022).

## Themes

Terrace Light pairs a parchment page (`#F4F4E6`) with warm-white cards (`#FFFCF4`).
Graphite Dark pairs a charcoal page (`#151716`) with charcoal cards (`#202420`)
and brand-green selected navigation (`#1A6A2E`). Both use Aswenna blue (`#0071E3`)
for primary actions. The theme toggle is in the top bar and the choice persists.

## Where the design lives

Every colour, radius, shadow, font and easing value is a CSS custom property in
**`src/styles/theme.css`**, exposed to Tailwind through `@theme`. Nothing else in the
codebase hard-codes a colour — the chart components are covered by a test that fails if a
hex value appears in them.

- Design spec: `docs/superpowers/specs/2026-11-26-aswenna-web-dashboard-design.md`
- Implementation plan: `docs/superpowers/plans/2026-11-26-aswenna-web-dashboard.md`

## Project layout

```
src/
  auth/         role context (with persistence) and per-role navigation
  components/
    ui/         Button, Card, Chip, Timeline, Drawer, Modal, Toast, …
    data/       DataTable with sort, search, pagination and empty states
    charts/     Recharts wrappers + Sparkline and UptimeBar, themed from CSS variables
    layout/     AppShell, Sidebar, TopBar, ThemeToggle, PageHeader, StatCard
  pages/        admin/ · technician/ · officer/ · shared
  mock/         typed fixtures shaped to the proposal's data model
  lib/          theme, formatting, and the domain rules (KPI status, battery state,
                consent masking, diagnosis escalation, falling-behind)
  strings.ts    every user-visible string, ready for Sinhala and Tamil later
```

## Data

All data is mock and deterministic — the same every load. It covers the edge cases the UI
has to survive: a device that has never reported, farmers who withheld consent,
deactivated accounts, a stale satellite feed, and a service that is down.

## Screenshots

```bash
npm run build && npx vite preview --port 4173
```

```bash
node scripts/screenshots.mjs
```

Writes every route in both themes to `screenshots/`.

## Not in this phase

The farmer app, Sinhala and Tamil interfaces, a real backend or auth, and billing.
