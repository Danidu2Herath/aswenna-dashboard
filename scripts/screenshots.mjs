import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:4173';
const OUT = 'screenshots';

const ROUTES = [
  ['admin', '/admin', 'overview'],
  ['admin', '/admin/users', 'users'],
  ['admin', '/admin/devices', 'device-inventory'],
  ['admin', '/admin/areas', 'areas'],
  ['admin', '/admin/health', 'system-health'],
  ['admin', '/admin/audit', 'audit-log'],
  ['admin', '/admin/model', 'diagnosis-model'],
  ['admin', '/admin/crops', 'crop-templates'],
  ['admin', '/admin/broadcasts', 'broadcasts'],
  ['admin', '/admin/consent', 'consent'],
  ['technician', '/technician', 'overview'],
  ['technician', '/technician/devices', 'devices'],
  ['technician', '/technician/devices/dev-act-1', 'device-detail'],
  ['technician', '/technician/devices/dev-never-reported', 'device-never-reported'],
  ['technician', '/technician/farmers', 'farmers'],
  ['technician', '/technician/activate', 'activate'],
  ['officer', '/officer', 'area-dashboard'],
  ['officer', '/officer/plots', 'plots'],
  ['officer', '/officer/review', 'diagnosis-review'],
  ['officer', '/officer/devices', 'device-health'],
  ['officer', '/officer/broadcasts', 'broadcasts'],
  ['officer', '/officer/farmers', 'farmers'],
  ['shared', '/profile', 'profile'],
];

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

for (const theme of ['light', 'dark']) {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
    deviceScaleFactor: 2,
  });
  await context.addInitScript((t) => localStorage.setItem('aswenna-theme', t), theme);
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });

  let currentRole = null;
  for (const [role, route, name] of ROUTES) {
    const wanted = role === 'shared' ? 'admin' : role;
    if (wanted !== currentRole) {
      await page.evaluate((r) => localStorage.setItem('aswenna-role', r), wanted);
      currentRole = wanted;
    }
    await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${role}-${name}-${theme}.png`, fullPage: true });
    process.stdout.write(`${role}-${name}-${theme} `);
  }

  await context.close();
}

await browser.close();
console.log('\ndone');
