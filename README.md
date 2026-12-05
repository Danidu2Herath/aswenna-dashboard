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

The dashboard starts with deterministic sample data. The paddy schedules, generated plans,
diagnosis reviews, and inbox state for the pilot are saved in this browser. Other mock workflows
follow their existing in-memory behavior.

## Trying the paddy pilot

1. As Admin, open **Crop templates** and start a new paddy version. Enter the source guide,
   stage and task guidance, and structured day offsets and optional quantities. Submit it for review.
2. Switch to Extension officer and approve the version in **Crop template review**.
3. Switch back to Admin. Open **Pilot farm plans**, select the approved version, a farmer plot, and
   a planting date, then generate the plan.
4. Use **Account menu → Farmer preview** to open the selected farmer’s dated plan and notifications.
   On a plot with an assigned officer, submit a sample crop photo. Review it as the area’s Extension
   officer, then use Farmer preview again to read the decision.

Use sample records and photos for this workflow. The pilot uses calendar offsets, manual photo review,
and this browser’s inbox. The plan, gateway, mobile, and notification services are separate integrations.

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
