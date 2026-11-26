# Aswenna Web Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Aswenna staff web dashboard — admin, technician and extension officer views — as a React + TSX + Tailwind prototype on mock data, in light and dark themes, styled entirely from the Aswenna Design System v1.0.

**Architecture:** One Vite SPA. A single `AppShell` (sidebar + frosted top bar) serves all three roles; the nav config and the router are filtered by the role held in `RoleContext`. All colour, type, radius, shadow and motion values live as CSS custom properties in one stylesheet, exposed to Tailwind v4 through `@theme`, so the dark theme is a second set of variables rather than a second set of classes. Pages read from typed in-memory fixtures shaped to the proposal's data model.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, react-router v7, Recharts, lucide-react, Vitest + Testing Library + jsdom, Playwright (screenshots only).

**Spec:** `docs/superpowers/specs/2026-11-26-aswenna-web-dashboard-design.md`

## Global Constraints

- Project root is `/home/user`; `git init` there in Task 1 and commit after every task.
- Light tokens, exact values: `bg #F4F4E6`, `bg-alt #E9EBD6`, `surface #FFFCF4`, `card-line rgba(26,106,46,0.16)`, `shadow-card 0 2px 12px rgba(26,106,46,0.06)`, `text #1D1D1F`, `text-soft #5F5F64`, `accent #0071E3`, `accent-ink #0063C6`, `tertiary #1A6A2E`, `section-light #EDF2DE`.
- Dark tokens, exact values: `bg #041C13`, `surface #06271B`, `raised #0B3A28`, `card-line rgba(201,226,173,0.14)`, `text #F4F4E6`, `text-soft #A3B29D`, `accent #2988FF`, `accent-ink #51A9FF`, `tertiary #47C264`, `success #28A745`.
- Radii: cards 22px, inner panels 18px, chips and icon tiles 8px, buttons and filter pills 980px.
- Motion: one easing `cubic-bezier(0.28,0.11,0.32,1)`; 200ms fast, 320ms default; all transitions disabled under `prefers-reduced-motion: reduce`.
- Type: heading family `'SF Pro Display','Inter','Noto Sans Sinhala','Noto Sans Tamil',system-ui,sans-serif`; body family `'SF Pro Text',…` same tail. Headings carry `letter-spacing:-0.022em`. The marketing `display`, `hero-title` and `section-title` styles are not used anywhere in the dashboard.
- The hover lift (`translateY(-4px)` + `shadow-lg`) applies only to cards that navigate somewhere. Static panels and table rows never lift.
- English only. Every user-visible string lives in `src/strings.ts`; no literal UI copy in page or component files.
- Accounts are deactivated, never deleted.
- Chip variants are exactly: `measured` (blue), `estimated` (amber), `planned` (purple), `neutral` (grey), `note` (orange), `live` (green, pulsing dot).
- Crops are limited to paddy, chilli, big onion and tomato. Place names are Sri Lankan.

## Review Focus

1. **Theme switched while a chart is on screen** — chart series, axes and grid must repaint in the new theme's colours, not keep the old ones. Test in Task 5.
2. **Role switched while on a route the new role cannot see** — must redirect to that role's overview, never render a blank page or an admin screen to an officer. Test in Task 6.
3. **A device that has never reported** — detail page must show an explicit "no readings yet" state rather than crash on an empty history array. Test in Task 11.
4. **A farmer who has not given consent** — the officer's farmer list and detail must show an explicit consent-not-given state, never blank fields and never the farmer's identity. Test in Task 12.
5. **Empty collections** — a technician with no devices, an officer with an empty review queue, a filter that matches nothing: each shows an `EmptyState`, not an empty table body. Test in Task 4 (table) and Task 11 (page).

---

### Task 1: Project scaffold, design tokens and theming

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `.gitignore`
- Create: `src/main.tsx`, `src/App.tsx`, `src/styles/theme.css`
- Create: `src/lib/theme.ts`
- Create: `src/test/setup.ts`
- Test: `src/lib/theme.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `type ThemeName = 'light' | 'dark'`; `getStoredTheme(): ThemeName | null`; `resolveInitialTheme(): ThemeName`; `applyTheme(theme: ThemeName): void` (toggles `.dark` on `document.documentElement` and writes `localStorage['aswenna-theme']`). CSS variables named in Global Constraints, plus Tailwind colour utilities `bg-bg`, `bg-surface`, `text-text`, `text-soft`, `border-card-line`, `text-accent`, `bg-accent`, `text-tertiary`.

- [ ] **Step 1: Scaffold and install**

```bash
cd /home/user && git init
npm create vite@latest . -- --template react-ts
npm install
npm install tailwindcss @tailwindcss/vite react-router recharts lucide-react
npm install -D vitest @vitest/coverage-v8 jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

Add `@tailwindcss/vite` to `vite.config.ts` plugins, and a `test` block with `environment: 'jsdom'`, `globals: true`, `setupFiles: './src/test/setup.ts'`. `src/test/setup.ts` imports `@testing-library/jest-dom/vitest`. Add `"test": "vitest run"` and `"test:watch": "vitest"` to scripts. Delete the Vite demo CSS and assets.

- [ ] **Step 2: Write the failing test**

```ts
// src/lib/theme.test.ts
describe('theme', () => {
  it('resolves to the stored theme when one is stored', () => {
    localStorage.setItem('aswenna-theme', 'dark');
    expect(resolveInitialTheme()).toBe('dark');
  });

  it('falls back to the OS preference when nothing is stored', () => {
    // matchMedia('(prefers-color-scheme: dark)') stubbed to matches: true
    expect(resolveInitialTheme()).toBe('dark');
  });

  it('adds the dark class to the document element and persists the choice', () => {
    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('aswenna-theme')).toBe('dark');
  });

  it('removes the dark class when switching back to light', () => {
    applyTheme('dark');
    applyTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
```

- [ ] **Step 3: Run it to make sure it fails**

Run: `npm test -- src/lib/theme.test.ts`
Expected: FAIL — module `src/lib/theme.ts` not found.

- [ ] **Step 4: Write `src/styles/theme.css`**

Order: `@import "tailwindcss";` then `@custom-variant dark (&:where(.dark, .dark *));` then `:root { … }` with the light values from Global Constraints as plain custom properties (`--bg`, `--surface`, `--raised`, `--card-line`, `--text`, `--text-soft`, `--accent`, `--accent-ink`, `--tertiary`, `--section-light`, `--success`), then `.dark { … }` overriding the same names with the dark values, then `@theme { --color-bg: var(--bg); … }` mapping each to a Tailwind colour, plus `--radius-card: 22px`, `--radius-panel: 18px`, `--radius-chip: 8px`, `--radius-pill: 980px`, `--shadow-card`, `--shadow-lg`, `--ease-brand`, `--font-heading`, `--font-body`. Finish with a `@media (prefers-reduced-motion: reduce)` block setting `transition-duration: 0.01ms !important` and `animation-duration: 0.01ms !important` on `*`.

- [ ] **Step 5: Implement `src/lib/theme.ts`**

The four functions in Interfaces. `resolveInitialTheme` reads storage first, then `window.matchMedia('(prefers-color-scheme: dark)').matches`, defaulting to `'light'`.

- [ ] **Step 6: Run the tests and make sure they pass**

Run: `npm test -- src/lib/theme.test.ts`
Expected: PASS, 4 tests.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite app with Aswenna design tokens and theming"
```

---

### Task 2: Domain types and mock data

**Files:**
- Create: `src/types/index.ts`
- Create: `src/mock/users.ts`, `src/mock/areas.ts`, `src/mock/lands.ts`, `src/mock/cultivations.ts`, `src/mock/devices.ts`, `src/mock/diagnoses.ts`, `src/mock/audit.ts`, `src/mock/services.ts`, `src/mock/broadcasts.ts`, `src/mock/kpis.ts`, `src/mock/cropTemplates.ts`, `src/mock/index.ts`
- Create: `src/strings.ts`
- Test: `src/mock/mock.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: types `Role = 'admin' | 'technician' | 'officer' | 'farmer'`; `AccountStatus = 'active' | 'deactivated'`; `DeviceType = 'soil-node' | 'weather-station' | 'handheld-probe' | 'gateway'`; `DeviceLifecycle = 'in-stock' | 'activated' | 'faulty' | 'retired'`; `Crop = 'paddy' | 'chilli' | 'big-onion' | 'tomato'`; `ServiceState = 'up' | 'degraded' | 'down'`; interfaces `User`, `Area`, `Land`, `Cultivation`, `Device` (with `batteryPercent`, `signalDbm`, `lastSeen: string | null`, `readings: Reading[]`, `farmerId: string | null`, `landId: string | null`, `installedById: string | null`), `Diagnosis` (with `confidence: number`, `candidates`, `reviewStatus`), `AuditEntry`, `ServiceStatus`, `Broadcast`, `Consent`, `PilotKpi` (`{ id, label, value, target, unit, trend: number[] }`), `CropTemplate`. Each mock module exports a named array (`users`, `areas`, `lands`, `cultivations`, `devices`, `diagnoses`, `auditEntries`, `services`, `broadcasts`, `pilotKpis`, `cropTemplates`), re-exported from `src/mock/index.ts`.

- [ ] **Step 1: Write the failing test**

```ts
// src/mock/mock.test.ts
describe('mock data', () => {
  it('gives every activated device a farmer and a land', () => {
    devices.filter(d => d.lifecycle === 'activated').forEach(d => {
      expect(d.farmerId).not.toBeNull();
      expect(d.landId).not.toBeNull();
    });
  });

  it('leaves in-stock devices unassigned', () => {
    devices.filter(d => d.lifecycle === 'in-stock').forEach(d => {
      expect(d.farmerId).toBeNull();
      expect(d.landId).toBeNull();
    });
  });

  it('includes at least one device that has never reported', () => {
    expect(devices.some(d => d.lastSeen === null && d.readings.length === 0)).toBe(true);
  });

  it('includes at least one farmer who has not given consent', () => {
    expect(users.some(u => u.role === 'farmer' && u.consentGiven === false)).toBe(true);
  });

  it('references only existing farmers, lands and areas', () => {
    const ids = new Set(users.map(u => u.id));
    devices.filter(d => d.farmerId).forEach(d => expect(ids.has(d.farmerId!)).toBe(true));
    const areaIds = new Set(areas.map(a => a.id));
    lands.forEach(l => expect(areaIds.has(l.areaId)).toBe(true));
  });

  it('uses only the four launch crops', () => {
    cultivations.forEach(c =>
      expect(['paddy', 'chilli', 'big-onion', 'tomato']).toContain(c.crop));
  });

  it('includes diagnoses both above and below the 0.7 confidence threshold', () => {
    expect(diagnoses.some(d => d.confidence < 0.7)).toBe(true);
    expect(diagnoses.some(d => d.confidence >= 0.7)).toBe(true);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- src/mock/mock.test.ts`
Expected: FAIL — modules not found.

- [ ] **Step 3: Write `src/types/index.ts`**

The types listed in Interfaces, nothing more.

- [ ] **Step 4: Write the mock modules**

Volumes: 4 areas, ~40 users across all four roles, ~30 lands, ~30 cultivations, ~45 devices spread across all four lifecycle states and all four types, ~25 diagnoses, ~60 audit entries, 9 services (API/plan engine, ML diagnosis, landing page, SMS gateway, MQTT broker, PostgreSQL+PostGIS, Open-Meteo, Sentinel-2, HARTI prices), ~15 broadcasts, 4 pilot KPIs matching proposal §8.5 targets (60/70/80/90), 4 crop templates. Dates spread over the last 90 days. Include the edge cases the test demands: a never-reported device, a farmer without consent, a deactivated account, an empty-area case.

- [ ] **Step 5: Write `src/strings.ts`**

A single nested object `strings` holding all UI copy, grouped by area (`nav`, `common`, `admin`, `technician`, `officer`). Pages import from it rather than inlining text.

- [ ] **Step 6: Run the tests and make sure they pass**

Run: `npm test -- src/mock/mock.test.ts`
Expected: PASS, 7 tests.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: add domain types, mock fixtures and the string table"
```

---

### Task 3: UI primitives

**Files:**
- Create: `src/components/ui/Button.tsx`, `Card.tsx`, `Chip.tsx`, `StatusDot.tsx`, `Avatar.tsx`, `ProgressBar.tsx`, `EmptyState.tsx`, `Tabs.tsx`, `Drawer.tsx`, `Modal.tsx`, `Timeline.tsx`, `Toast.tsx`
- Create: `src/lib/cn.ts`
- Test: `src/components/ui/ui.test.tsx`

**Interfaces:**
- Consumes: Task 1 tokens.
- Produces: `cn(...classes)`; `<Button variant="primary"|"ghost"|"light" size="md"|"lg" withArrow?>`; `<Card interactive?>` (interactive adds the lift); `<Chip variant={ChipVariant} label>` where `ChipVariant = 'measured'|'estimated'|'planned'|'neutral'|'note'|'live'`; `<StatusDot state="up"|"degraded"|"down">`; `<Avatar name src? size?>`; `<ProgressBar value max? tone?>`; `<EmptyState icon title description action?>`; `<Tabs items value onChange>`; `<Drawer open onClose title>`; `<Modal open onClose title>`; `<Timeline entries>` where `entry = { id, icon, title, meta, at }` (the activity rail used by the admin overview and audit log); `<Toast message tone onDismiss>` with a `useToast()` helper for action confirmations.

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/ui/ui.test.tsx
it('renders each chip variant with its label and a dot', () => {
  (['measured','estimated','planned','neutral','note','live'] as const).forEach(v => {
    const { unmount } = render(<Chip variant={v} label={v} />);
    expect(screen.getByText(v)).toBeInTheDocument();
    unmount();
  });
});

it('animates the dot only on the live chip', () => {
  const { container, rerender } = render(<Chip variant="live" label="Live" />);
  expect(container.querySelector('.animate-pulse')).toBeTruthy();
  rerender(<Chip variant="neutral" label="Retired" />);
  expect(container.querySelector('.animate-pulse')).toBeFalsy();
});

it('lifts on hover only when the card is interactive', () => {
  const { container, rerender } = render(<Card interactive>c</Card>);
  expect(container.firstChild).toHaveClass('hover:-translate-y-1');
  rerender(<Card>c</Card>);
  expect(container.firstChild).not.toHaveClass('hover:-translate-y-1');
});

it('fires onClick from the primary button', async () => { /* userEvent.click, expect toHaveBeenCalled */ });

it('renders the empty state title, description and action', () => { /* … */ });
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- src/components/ui`
Expected: FAIL — components not found.

- [ ] **Step 3: Implement the primitives**

Signatures as in Interfaces. Chip variants each get their own tint background and text colour defined as CSS variables in `theme.css` (both themes) and referenced by class, so no variant hard-codes a hex in TSX.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `npm test -- src/components/ui`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add UI primitives built on the design tokens"
```

---

### Task 4: DataTable, filters and pagination

**Files:**
- Create: `src/components/data/DataTable.tsx`, `FilterBar.tsx`, `Pagination.tsx`, `SearchInput.tsx`
- Test: `src/components/data/DataTable.test.tsx`

**Interfaces:**
- Consumes: Task 3 (`EmptyState`, `Chip`, `Button`).
- Produces: `DataTable<T>` with props `{ columns: Column<T>[]; rows: T[]; pageSize?: number; searchKeys?: (keyof T)[]; onRowClick?: (row: T) => void; emptyTitle?: string }`, where `Column<T> = { key: string; header: string; sortable?: boolean; width?: string; render?: (row: T) => ReactNode; sortValue?: (row: T) => string | number }`. `<FilterBar>` renders pill-shaped selects. `<Pagination page total onChange>`.

- [ ] **Step 1: Write the failing test**

```tsx
it('sorts ascending then descending when a sortable header is clicked', async () => { /* click header, read first cell */ });
it('filters rows by the search term across searchKeys', async () => { /* type, expect 1 row */ });
it('paginates and shows "Showing 1 to 5 of 12"', async () => { /* pageSize 5 */ });
it('shows the empty state when no rows match the search', async () => {
  // type a term matching nothing
  expect(screen.getByText(/no results/i)).toBeInTheDocument();
});
it('calls onRowClick with the row that was clicked', async () => { /* … */ });
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- src/components/data`
Expected: FAIL.

- [ ] **Step 3: Implement the table**

Sorting and filtering are `useMemo` over `rows`; state is local. Table rows do not lift on hover — they take a `bg-raised`/tinted hover only.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `npm test -- src/components/data`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add sortable, searchable, paginated DataTable"
```

---

### Task 5: Themed charts

**Files:**
- Create: `src/lib/useThemeColors.ts`
- Create: `src/components/charts/LineChart.tsx`, `BarChart.tsx`, `DonutChart.tsx`, `Sparkline.tsx`, `UptimeBar.tsx`
- Test: `src/components/charts/charts.test.tsx`, `src/lib/useThemeColors.test.ts`

**Interfaces:**
- Consumes: Task 1 (`applyTheme`, CSS variables).
- Produces: `useThemeColors(): { accent: string; tertiary: string; text: string; textSoft: string; cardLine: string; surface: string }` — reads the computed custom properties from `document.documentElement` and re-reads when the `.dark` class changes (MutationObserver on `class`). Chart components take `{ data, dataKey/series, height? }` and pull every colour from the hook; no chart file contains a hex value.

- [ ] **Step 1: Write the failing test**

```ts
it('re-reads the colours when the theme class changes', async () => {
  const { result } = renderHook(() => useThemeColors());
  const light = result.current.accent;
  act(() => applyTheme('dark'));
  await waitFor(() => expect(result.current.accent).not.toBe(light));
});
```

```tsx
it('renders a line per series', () => { /* container.querySelectorAll('.recharts-line') */ });
it('contains no hard-coded hex colours in chart sources', () => {
  // read the five chart files from disk, assert !/#[0-9a-f]{3,6}/i.test(source)
});
it('renders an uptime bar segment per sample with its state class', () => { /* 24 segments */ });
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- src/components/charts src/lib/useThemeColors.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement the hook and the five charts**

Recharts for Line, Bar and Donut; `Sparkline` and `UptimeBar` are small hand-written SVGs (no Recharts overhead for a 40px strip). Wrap Recharts in `ResponsiveContainer`.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `npm test -- src/components/charts src/lib/useThemeColors.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add charts themed from CSS custom properties"
```

---

### Task 6: App shell, role context and routing

**Files:**
- Create: `src/auth/RoleContext.tsx`, `src/auth/nav.ts`, `src/routes.tsx`
- Create: `src/components/layout/AppShell.tsx`, `Sidebar.tsx`, `TopBar.tsx`, `ThemeToggle.tsx`, `PageHeader.tsx`, `StatCard.tsx`
- Create: `src/pages/SignIn.tsx`, `src/pages/NotFound.tsx`, `src/pages/Profile.tsx`
- Create: `public/` logo files
- Modify: `src/App.tsx`, `src/main.tsx`
- Test: `src/auth/nav.test.ts`, `src/components/layout/AppShell.test.tsx`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: `RoleProvider`, `useRole(): { user: User; role: Role; setRole(r: Role): void }`; `navFor(role: Role): NavGroup[]` where `NavGroup = { label?: string; items: { to: string; label: string; icon: LucideIcon }[] }`; `routesFor(role: Role)`; `<StatCard label value delta? icon? trend? chip?>`; `<PageHeader title breadcrumb? actions?>`.

- [ ] **Step 1: Download the logos**

Fetch the Aswenna horizontal colour, horizontal white and icon marks from the Veyra Drive `Exports` folder into `public/`. Use the horizontal colour mark in the light sidebar, horizontal white on dark, and the icon mark collapsed and as the favicon.

- [ ] **Step 2: Write the failing test**

```ts
// nav.test.ts
it('gives the admin every admin section', () => {
  const tos = navFor('admin').flatMap(g => g.items.map(i => i.to));
  expect(tos).toEqual(expect.arrayContaining(['/admin','/admin/users','/admin/devices','/admin/areas','/admin/health','/admin/audit','/admin/model','/admin/crops','/admin/broadcasts','/admin/consent']));
});
it('never gives an officer or technician an admin route', () => {
  (['officer','technician'] as const).forEach(r =>
    navFor(r).flatMap(g => g.items.map(i => i.to))
      .forEach(to => expect(to.startsWith('/admin')).toBe(false)));
});
```

```tsx
// AppShell.test.tsx
it('renders only the signed-in role’s nav items', () => { /* render as officer, expect no "Audit log" */ });
it('toggles the theme from the top bar', async () => {
  await userEvent.click(screen.getByRole('button', { name: /theme/i }));
  expect(document.documentElement).toHaveClass('dark');
});
it('redirects to the new role’s overview when the role changes on a route it cannot see', async () => {
  // start as admin on /admin/audit, switch role to officer
  await waitFor(() => expect(window.location.pathname).toBe('/officer'));
});
it('shows the not-found page for an unknown route', () => { /* … */ });
```

- [ ] **Step 3: Run it to make sure it fails**

Run: `npm test -- src/auth src/components/layout`
Expected: FAIL.

- [ ] **Step 4: Implement the shell, nav, routes and the three shared pages**

Sidebar 260px, collapsible to 72px, active item a filled `accent` pill. Top bar sticky with the glass tokens (`header-light-bg` / `header-dark-bg` and their borders), holding title, search, `ThemeToggle`, notifications and the avatar menu; the avatar menu carries the prototype role switcher, labelled as a demo control. The redirect in the test is a guard in `AppShell`: when the current path is not in `routesFor(role)`, navigate to that role's index.

- [ ] **Step 5: Run the tests and make sure they pass**

Run: `npm test -- src/auth src/components/layout`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add app shell, role-filtered navigation and routing"
```

---

### Task 7: Admin — Overview and pilot KPIs

**Files:**
- Create: `src/pages/admin/Overview.tsx`, `src/components/admin/PilotKpiPanel.tsx`
- Create: `src/lib/kpi.ts`
- Test: `src/lib/kpi.test.ts`, `src/pages/admin/Overview.test.tsx`

**Interfaces:**
- Consumes: Tasks 2–6.
- Produces: `kpiStatus(value: number, target: number): 'met' | 'close' | 'missed'` — `met` at or above target, `close` within 10% below, `missed` otherwise.

- [ ] **Step 1: Write the failing test**

```ts
it('marks a KPI met at or above its target', () => {
  expect(kpiStatus(60, 60)).toBe('met');
  expect(kpiStatus(72, 70)).toBe('met');
});
it('marks a KPI close within ten percent below its target', () => expect(kpiStatus(65, 70)).toBe('close'));
it('marks a KPI missed below that', () => expect(kpiStatus(40, 70)).toBe('missed'));
```

```tsx
it('shows all four pilot measures with their targets', () => {
  render(<Overview />);
  [/60%/, /70%/, /80%/, /90%/].forEach(t => expect(screen.getByText(t)).toBeInTheDocument());
});
```

- [ ] **Step 2: Run it to make sure it fails** — `npm test -- src/lib/kpi.test.ts src/pages/admin`
- [ ] **Step 3: Implement `kpiStatus`, `PilotKpiPanel` and the Overview page**

Overview layout: 4-up `StatCard` strip, then a two-column row (registration trend `LineChart` | recent audit `Timeline`), then the pilot KPI panel as four tiles, each with value, target and `Sparkline`.

- [ ] **Step 4: Run the tests and make sure they pass**
- [ ] **Step 5: Commit** — `git commit -m "feat: add admin overview with pilot KPI tracking"`

---

### Task 8: Admin — Users, Device inventory, Areas

**Files:**
- Create: `src/pages/admin/Users.tsx`, `DeviceInventory.tsx`, `Areas.tsx`
- Create: `src/components/admin/UserDrawer.tsx`, `src/lib/device.ts`
- Test: `src/lib/device.test.ts`, `src/pages/admin/Users.test.tsx`, `src/pages/admin/DeviceInventory.test.tsx`

**Interfaces:**
- Consumes: Tasks 2–6.
- Produces: `lifecycleChip(l: DeviceLifecycle): ChipVariant` — `in-stock→planned`, `activated→measured`, `faulty→note`, `retired→neutral`; `deviceTypeLabel(t: DeviceType): string`.

- [ ] **Step 1: Write the failing test**

```ts
it('maps every lifecycle state to its chip variant', () => {
  expect(lifecycleChip('in-stock')).toBe('planned');
  expect(lifecycleChip('activated')).toBe('measured');
  expect(lifecycleChip('faulty')).toBe('note');
  expect(lifecycleChip('retired')).toBe('neutral');
});
```

```tsx
it('filters the user list by role', async () => { /* choose "Technician", expect only technicians */ });
it('offers deactivate and never delete', () => {
  expect(screen.getByRole('button', { name: /deactivate/i })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /delete/i })).toBeNull();
});
it('shows the assigned farmer and land only for activated devices', () => { /* … */ });
```

- [ ] **Step 2: Run it to make sure it fails** — `npm test -- src/lib/device.test.ts src/pages/admin`
- [ ] **Step 3: Implement the three pages and the drawer**

All three follow the CRM reference: stat strip, then one wide table card with search, filters and pagination. Device inventory adds a "Register devices" action opening a `Modal` for bulk serial entry.

- [ ] **Step 4: Run the tests and make sure they pass**
- [ ] **Step 5: Commit** — `git commit -m "feat: add admin users, device inventory and areas"`

---

### Task 9: Admin — System health and Audit log

**Files:**
- Create: `src/pages/admin/SystemHealth.tsx`, `AuditLog.tsx`
- Create: `src/components/admin/ServiceRow.tsx`, `FeedFreshness.tsx`
- Test: `src/pages/admin/SystemHealth.test.tsx`, `src/pages/admin/AuditLog.test.tsx`

**Interfaces:**
- Consumes: Tasks 2–6. Produces: `feedIsStale(lastUpdated: string, maxAgeHours: number): boolean`.

- [ ] **Step 1: Write the failing test**

```tsx
it('lists all nine services with a state chip each', () => { expect(screen.getAllByTestId('service-row')).toHaveLength(9); });
it('shows a 24-hour uptime bar per service', () => { /* 24 segments */ });
it('flags a feed that has not updated within its window', () => {
  expect(screen.getByText(/showing cached/i)).toBeInTheDocument();
});
it('filters audit entries by actor and by action type', async () => { /* … */ });
it('expands an audit row to show its detail', async () => { /* … */ });
```

- [ ] **Step 2: Run it to make sure it fails**
- [ ] **Step 3: Implement both pages**

System health: service board with `StatusDot`, response time, last check and `UptimeBar`, plus the feed-freshness panel listing Open-Meteo, Sentinel-2 and HARTI with their fallback state from proposal §5.3.

- [ ] **Step 4: Run the tests and make sure they pass**
- [ ] **Step 5: Commit** — `git commit -m "feat: add admin system health and audit log"`

---

### Task 10: Admin — Diagnosis model, Crop templates, Broadcasts, Consent

**Files:**
- Create: `src/pages/admin/DiagnosisModel.tsx`, `CropTemplates.tsx`, `Broadcasts.tsx`, `Consent.tsx`
- Create: `src/lib/diagnosis.ts`
- Test: `src/lib/diagnosis.test.ts`, `src/pages/admin/DiagnosisModel.test.tsx`, `src/pages/admin/Consent.test.tsx`

**Interfaces:**
- Consumes: Tasks 2–6.
- Produces: `needsReview(d: Diagnosis, threshold: number): boolean` (`d.confidence < threshold`); `escalationRate(ds: Diagnosis[], threshold: number): number`.

- [ ] **Step 1: Write the failing test**

```ts
it('escalates a diagnosis below the threshold', () => expect(needsReview({ confidence: 0.62 }, 0.7)).toBe(true));
it('does not escalate at exactly the threshold', () => expect(needsReview({ confidence: 0.7 }, 0.7)).toBe(false));
it('computes the escalation rate across a set', () => expect(escalationRate([{confidence:0.5},{confidence:0.9}], 0.7)).toBe(0.5));
```

```tsx
it('recomputes the escalation count when the threshold slider moves', async () => { /* … */ });
it('marks crop templates that are not expert-reviewed', () => { /* "Awaiting review" chip */ });
it('shows SMS segment counts and failures per broadcast', () => { /* … */ });
it('lists consent and data requests per farmer', () => { /* … */ });
```

- [ ] **Step 2: Run it to make sure it fails**
- [ ] **Step 3: Implement the four pages**
- [ ] **Step 4: Run the tests and make sure they pass**
- [ ] **Step 5: Commit** — `git commit -m "feat: add admin model, crop template, broadcast and consent pages"`

---

### Task 11: Technician views

**Files:**
- Create: `src/pages/technician/Overview.tsx`, `Devices.tsx`, `DeviceDetail.tsx`, `Farmers.tsx`, `FarmerDetail.tsx`, `ActivateDevice.tsx`
- Create: `src/lib/battery.ts`
- Test: `src/lib/battery.test.ts`, `src/pages/technician/DeviceDetail.test.tsx`, `src/pages/technician/ActivateDevice.test.tsx`, `src/pages/technician/Overview.test.tsx`

**Interfaces:**
- Consumes: Tasks 2–6.
- Produces: `batteryState(p: number): 'ok' | 'low' | 'critical'` (>40 ok, 15–40 low, <15 critical); `isSilent(lastSeen: string | null, hours = 24): boolean`.

- [ ] **Step 1: Write the failing test**

```ts
it('classifies battery levels', () => {
  expect(batteryState(80)).toBe('ok');
  expect(batteryState(30)).toBe('low');
  expect(batteryState(9)).toBe('critical');
});
it('treats a device that has never reported as silent', () => expect(isSilent(null)).toBe(true));
```

```tsx
it('shows the farmer and the land when a device is opened', () => {
  render(<DeviceDetail id="dev-activated-1" />);
  expect(screen.getByText(/Sunil Bandara/)).toBeInTheDocument();
  expect(screen.getByText(/Upper paddy plot/)).toBeInTheDocument();
});
it('shows a no-readings-yet state instead of charts for a device that never reported', () => {
  render(<DeviceDetail id="dev-never-reported" />);
  expect(screen.getByText(/no readings yet/i)).toBeInTheDocument();
  expect(screen.queryByTestId('battery-history')).toBeNull();
});
it('shows an empty state when the technician has no devices', () => { /* … */ });
it('refuses activation of a serial that is not in stock', async () => {
  await userEvent.type(screen.getByLabelText(/serial/i), 'UNKNOWN-123');
  expect(await screen.findByText(/not found in inventory/i)).toBeInTheDocument();
});
it('requires a farmer and a land before activation can be confirmed', async () => { /* confirm disabled */ });
```

- [ ] **Step 2: Run it to make sure it fails**
- [ ] **Step 3: Implement the six pages**

Overview leads with the attention list (critical batteries, silent nodes, open maintenance tasks), then the fleet stat strip. Devices is a table with battery and reporting columns. Device detail is a two-column layout: identity, farmer and land on the left; battery and signal history, recent readings and maintenance history on the right. Activate is a four-step flow in a single page with a stepper.

- [ ] **Step 4: Run the tests and make sure they pass**
- [ ] **Step 5: Commit** — `git commit -m "feat: add technician device and farmer management views"`

---

### Task 12: Extension officer views

**Files:**
- Create: `src/pages/officer/AreaDashboard.tsx`, `Plots.tsx`, `DiagnosisReview.tsx`, `DeviceHealth.tsx`, `Broadcasts.tsx`, `Farmers.tsx`
- Create: `src/lib/consent.ts`, `src/lib/cultivation.ts`
- Test: `src/lib/consent.test.ts`, `src/lib/cultivation.test.ts`, `src/pages/officer/Farmers.test.tsx`, `src/pages/officer/DiagnosisReview.test.tsx`

**Interfaces:**
- Consumes: Tasks 2–6, and `needsReview` from Task 10.
- Produces: `visibleFarmer(u: User): { name: string; phone: string | null; consented: boolean }` — returns a masked name and `null` phone when `consentGiven` is false; `isFallingBehind(c: Cultivation): boolean` (overdue open tasks, or crop-health trend below the expected curve).

- [ ] **Step 1: Write the failing test**

```ts
it('masks identity for a farmer who has not consented', () => {
  const v = visibleFarmer({ name: 'Nimal Perera', phone: '0771234567', consentGiven: false });
  expect(v.name).not.toContain('Nimal');
  expect(v.phone).toBeNull();
  expect(v.consented).toBe(false);
});
it('shows identity for a farmer who has consented', () => { /* … */ });
it('flags a cultivation with overdue tasks as falling behind', () => { /* … */ });
```

```tsx
it('shows a consent-not-given state rather than blank fields', () => {
  expect(screen.getByText(/consent not given/i)).toBeInTheDocument();
});
it('queues only diagnoses below the confidence threshold', () => { /* every row confidence < 0.7 */ });
it('offers confirm, change and request-another-photo on a diagnosis', () => { /* three buttons */ });
it('shows the candidate matches with their confidences', () => { /* … */ });
it('scopes every page to the officer’s own area', () => { /* no other-area farmer appears */ });
```

- [ ] **Step 2: Run it to make sure it fails**
- [ ] **Step 3: Implement the six pages**

Area dashboard follows the Analytics reference: filter bar, stat tiles with sparklines, a stage-distribution bar chart, a falling-behind list with progress bars, and the review queue count. Diagnosis review is a queue list plus a detail panel with the photo, candidates and the three actions.

- [ ] **Step 4: Run the tests and make sure they pass**
- [ ] **Step 5: Commit** — `git commit -m "feat: add extension officer area, review and broadcast views"`

---

### Task 13: Visual pass and screenshots

**Files:**
- Create: `scripts/screenshots.mjs`
- Create: `README.md`
- Modify: any page needing visual correction
- Test: `npm test` (whole suite), plus the generated screenshots

- [ ] **Step 1: Write the screenshot script**

`scripts/screenshots.mjs` launches the pre-installed Chromium through Playwright at `deviceScaleFactor: 2`, 1600×1000, visits every route in both themes, and writes `screenshots/<role>-<page>-<theme>.png`.

- [ ] **Step 2: Run the whole suite and the script**

Run: `npm test` then `npm run build` then `node scripts/screenshots.mjs`
Expected: all tests pass, build succeeds, screenshots written for every route in both themes.

- [ ] **Step 3: Review every screenshot against the design doc**

Check specifically: parchment background and warm-white cards in light; `#06271B` cards on `#041C13` in dark; green-tinted borders in both; no leftover Vite or template styling; no marketing display type; chips legible in both themes; charts repainted per theme; the lift only on clickable cards.

- [ ] **Step 4: Fix what the review finds, then re-run Steps 2–3**

- [ ] **Step 5: Write the README**

What it is, how to run it, the three roles and how to switch between them, where the tokens live, and that the data is mock.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add screenshot tooling, visual corrections and README"
```
