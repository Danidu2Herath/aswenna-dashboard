import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Role, User } from '@/types';
import { users } from '@/mock';

const DEFAULT_BY_ROLE: Record<Exclude<Role, 'farmer'>, string> = {
  admin: 'user-admin-1',
  technician: 'user-tech-1',
  officer: 'user-officer-1',
};

interface RoleValue {
  user: User;
  role: Role;
  setRole: (r: Role) => void;
  signedIn: boolean;
  signIn: () => void;
  signOut: () => void;
}

const Ctx = createContext<RoleValue | null>(null);

const ROLE_KEY = 'aswenna-role';
const STAFF_ROLES: Role[] = ['admin', 'technician', 'officer'];

function storedRole(): Role | null {
  const value = localStorage.getItem(ROLE_KEY);
  return STAFF_ROLES.includes(value as Role) ? (value as Role) : null;
}

export function RoleProvider({
  children,
  initialRole = 'admin',
  initialSignedIn = true,
}: {
  children: ReactNode;
  initialRole?: Role;
  initialSignedIn?: boolean;
}) {
  const [role, setRoleState] = useState<Role>(() => storedRole() ?? initialRole);

  const setRole = (next: Role) => {
    localStorage.setItem(ROLE_KEY, next);
    setRoleState(next);
  };
  const [signedIn, setSignedIn] = useState(initialSignedIn);

  // Prototype hook so the screenshot script can visit all three roles.
  useEffect(() => {
    (window as unknown as { __setRole?: (r: Role) => void }).__setRole = setRole;
  }, []);

  const value = useMemo<RoleValue>(() => {
    const id = DEFAULT_BY_ROLE[role as Exclude<Role, 'farmer'>] ?? 'user-officer-1';
    return {
      user: users.find((u) => u.id === id)!,
      role,
      setRole,
      signedIn,
      signIn: () => setSignedIn(true),
      signOut: () => setSignedIn(false),
    };
  }, [role, signedIn]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRole(): RoleValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useRole must be used inside RoleProvider');
  return ctx;
}
