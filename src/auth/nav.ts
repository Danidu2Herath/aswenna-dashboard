import {
  Activity,
  BadgeCheck,
  Boxes,
  CircuitBoard,
  ClipboardList,
  Cpu,
  FileClock,
  LayoutDashboard,
  Leaf,
  Map,
  Megaphone,
  MessageSquare,
  Microscope,
  ScanLine,
  ShieldCheck,
  Sprout,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/types';
import { strings } from '@/strings';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

const n = strings.nav;

const ADMIN: NavGroup[] = [
  {
    items: [
      { to: '/admin', label: n.overview, icon: LayoutDashboard, end: true },
      { to: '/admin/users', label: n.users, icon: Users },
      { to: '/admin/devices', label: n.deviceInventory, icon: Boxes },
      { to: '/admin/areas', label: n.areas, icon: Map },
    ],
  },
  {
    label: n.system,
    items: [
      { to: '/admin/health', label: n.health, icon: Activity },
      { to: '/admin/model', label: n.model, icon: Microscope },
      { to: '/admin/crops', label: n.crops, icon: Sprout },
      { to: '/admin/farm-plans', label: 'Pilot farm plans', icon: ClipboardList },
      { to: '/admin/broadcasts', label: n.broadcasts, icon: Megaphone },
      { to: '/admin/consent', label: n.consent, icon: ShieldCheck },
      { to: '/admin/audit', label: n.audit, icon: FileClock },
    ],
  },
];

const TECHNICIAN: NavGroup[] = [
  {
    items: [
      { to: '/technician', label: n.overview, icon: LayoutDashboard, end: true },
      { to: '/technician/devices', label: n.myDevices, icon: Cpu },
      { to: '/technician/farmers', label: n.farmers, icon: Users },
    ],
  },
  {
    label: n.fieldwork,
    items: [{ to: '/technician/activate', label: n.activate, icon: ScanLine }],
  },
];

const OFFICER: NavGroup[] = [
  {
    items: [
      { to: '/officer', label: n.overview, icon: LayoutDashboard, end: true },
      { to: '/officer/plots', label: n.plots, icon: Leaf },
      { to: '/officer/review', label: n.review, icon: ClipboardList },
      { to: '/officer/crop-templates', label: n.cropReview, icon: Sprout },
    ],
  },
  {
    label: n.fieldwork,
    items: [
      { to: '/officer/devices', label: n.deviceHealth, icon: CircuitBoard },
      { to: '/officer/broadcasts', label: n.broadcasts, icon: MessageSquare },
      { to: '/officer/farmers', label: n.farmers, icon: BadgeCheck },
    ],
  },
];

const BY_ROLE: Record<Role, NavGroup[]> = {
  admin: ADMIN,
  technician: TECHNICIAN,
  officer: OFFICER,
  farmer: [{ items: [{ to: '/farmer/plan', label: 'My paddy plans', icon: Sprout }] }],
};

export function navFor(role: Role): NavGroup[] {
  return BY_ROLE[role];
}

export function indexPathFor(role: Role): string {
  return navFor(role)[0].items[0].to;
}

/** Every path the role may open, including detail routes and the shared pages. */
export function routePathsFor(role: Role): string[] {
  const base = navFor(role).flatMap((g) => g.items.map((i) => i.to));
  const detail: Record<string, string[]> = {
    admin: [],
    technician: ['/technician/devices/:id', '/technician/farmers/:id'],
    officer: ['/officer/review/:id'],
  };
  return [...base, ...(detail[role] ?? []), '/profile'];
}

/** True when `path` is reachable by `role` — detail routes match by prefix. */
export function canAccess(role: Role, path: string): boolean {
  if (path === '/profile') return true;
  const prefix = `/${role}`;
  return path === prefix || path.startsWith(`${prefix}/`);
}
